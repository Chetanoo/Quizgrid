## Paying for compute

### Pricing models

| Model              | How you pay                                           | What it asks of you                                                     |
| ------------------ | ----------------------------------------------------- | ----------------------------------------------------------------------- |
| On-demand          | Per second or hour, no commitment                     | Nothing; highest price                                                  |
| Savings Plans      | A discount for committing to $ per hour, 1 or 3 years | A steady base load; Compute Savings Plans also cover Fargate and Lambda |
| Reserved Instances | A discount tied to an instance family                 | Less flexibility than Savings Plans                                     |
| Spot               | Spare capacity at a large discount                    | Work that survives being stopped                                        |

A common mix: Savings Plans for the base, on-demand for peaks, Spot for batch work.

### Spot

AWS can reclaim a Spot instance with a **two-minute** warning. Good fits:

- stateless workers and queue consumers: the message simply returns;
- CI runners, rendering, batch jobs with checkpoints.

Bad fits: a single database, the only copy of anything. Spread over several instance types and zones, so you rarely lose many at once.

### Graviton

Graviton instances and arm64 Lambda functions cost less for the same size and often run Node faster.

- Plain JavaScript runs unchanged.
- Packages with native code, such as image or crypto libraries, need arm64 builds.
- Container images must be built for arm64 or as multi-arch images.

Test before you switch, then enjoy the lower bill.

### Lambda memory

Lambda gives CPU in proportion to memory, from 128 MB to 10 GB. Around 1.8 GB a function gets one full vCPU.

```text
cost = memory (GB) × duration (s) × price per GB-second + price per request
```

Doubling memory can halve the duration at the same price, or even lower. The open-source **Lambda Power Tuning** tool runs your function at several settings and shows cost and speed side by side.

### Cold starts

Most of a Node cold start is loading and running code before the handler:

- **Bundle** with esbuild and drop unused code.
- Import single AWS SDK v3 clients, not whole packages.
- **Lazy-load** dependencies that few requests need.
- Do less at start; give the function enough memory for a faster start.

SnapStart doesn’t support Node zip functions. When cold starts must not happen at all, use provisioned concurrency.

### Provisioned concurrency

You pay for environments kept ready, used or not, plus a lower rate per call.

- Worth it: a checkout or login API where users feel a cold start, and scheduled for known peaks.
- Not worth it: a function that is idle most of the time, or background work where nobody waits.

### Reusing connections

Code outside the handler runs once per environment, so create clients there:

```ts
const s3 = new S3Client({});        // once per environment
const pool = new Pool({ max: 1 });  // one database connection, reused

export const handler = async (event) => {
  // warm calls reuse s3 and pool
};
```

The AWS SDK for JavaScript v3 keeps HTTP connections alive by default. Clients created inside the handler add a TLS handshake, or a database login, to every request.

## Hidden costs

### NAT gateway costs

A NAT gateway costs an hourly fee in each zone plus a fee for every GB it processes.

| Traffic                       | Cheaper path                     |
| ----------------------------- | -------------------------------- |
| To S3 and DynamoDB            | Gateway endpoints: free          |
| To other AWS services         | Interface endpoints              |
| From Lambda that needs no VPC | Take the function out of the VPC |

### Data transfer

| Direction                        | Cost                               |
| -------------------------------- | ---------------------------------- |
| From the internet into AWS       | Free                               |
| Out to the internet              | Per GB, after a small free amount  |
| Between availability zones       | A little per GB, in each direction |
| Between regions                  | More per GB                        |
| From an AWS origin to CloudFront | Free                               |

Chatty services in different zones and replicas across regions add up quietly.

### CloudWatch Logs costs

You pay per GB ingested and per GB stored, and log groups keep data forever unless you set retention.

- Use log levels; no debug logs in production by default.
- Don’t log full request bodies or one line per loop.
- Set a retention period on every log group.
- Use the Infrequent Access log class, or export to S3, for logs you rarely search.

### A small app that costs too much

Parts that bill every hour, with or without traffic:

| Part                  | Why it adds up                 |
| --------------------- | ------------------------------ |
| NAT gateway           | Per hour per zone, plus per GB |
| Load balancer         | Per hour, plus capacity units  |
| Database instance     | Per hour; Multi-AZ doubles it  |
| Public IPv4 addresses | Per hour, each                 |

For a small app: Lambda with API Gateway, no NAT, a small or serverless database that can pause, CloudFront for static files, or a simpler platform.

## Storage and databases

### S3 storage classes

| Class                     | Storage price   | Reading          | Use for                     |
| ------------------------- | --------------- | ---------------- | --------------------------- |
| Standard                  | Highest         | Cheap            | Data read often             |
| Standard-IA               | Lower           | Fee per GB       | Read rarely, needed quickly |
| Glacier Instant Retrieval | Lower still     | Higher fee       | Read a few times a year     |
| Glacier Deep Archive      | Lowest          | Hours to restore | Kept for compliance         |
| Intelligent-Tiering       | Moves by itself | No retrieval fee | Unknown access patterns     |

A **lifecycle rule** moves objects to a cheaper class after some days and expires them later. Watch minimum storage durations: a log deleted after 10 days in Standard-IA is billed for 30.

### DynamoDB capacity modes

| On-demand                          | Provisioned                                                     |
| ---------------------------------- | --------------------------------------------------------------- |
| Pay per request, scales by itself  | Set reads and writes per second, with auto scaling              |
| New apps, spiky or unknown traffic | Steady, predictable traffic; reserved capacity is cheaper still |

AWS cut on-demand prices by half in late 2024, so it is the default for many teams.

### Hot partitions

Each partition serves at most about 3,000 reads and 1,000 writes per second. When one key, such as a popular product or today’s date, gets most of the traffic, it throttles while the rest of the table idles.

- Add a suffix to spread a hot key over several keys.
- Cache hot reads, for example with DAX.
- Rethink the key.

### RDS storage and IOPS

- **gp3:** a baseline of 3,000 IOPS and 125 MB/s whatever the size; buy more separately.
- **io2:** for heavy, steady IO with guaranteed IOPS.

When the disk is the limit, CloudWatch shows a growing `DiskQueueDepth`, high read or write latency, and IOPS at the ceiling, while CPU may look fine.

### Aurora Serverless v2

- Capacity is measured in Aurora capacity units (ACUs), each about 2 GB of memory with matching CPU.
- It scales in half-unit steps within seconds, and a minimum of 0 lets an idle database pause.
- One ACU costs more per hour than the same capacity as a fixed instance.

Cheaper for uneven load, dev databases and quiet nights; more expensive for a database that is busy all day.

## Faster and cheaper together

### CloudFront and the bill

- A request answered at the edge costs no CPU at your origin.
- Transfer from AWS origins to CloudFront is free.
- The **cache key** decides the hit rate: every header, cookie or query parameter in it splits the cache. Include only what changes the answer.
- Long TTLs with hashed file names, such as `app.3f9a.js`, give a high hit rate and instant updates.

### Slow requests at the tail

An average of 50 ms can hide a p99 of 2 seconds: one in a hundred users waits forty times longer. Look at the slow requests themselves:

| Cause                  | Where you see it                          |
| ---------------------- | ----------------------------------------- |
| Cold starts            | `Init Duration` in the Lambda report line |
| Slow downstream calls  | Traces, spans around each call            |
| Retries after timeouts | Logs, retry counters                      |
| Throttling             | `Throttles`, 429 answers                  |
| New connections        | Time spent in TLS handshakes              |

Fix the biggest cause, then measure again.

## Watching the money

### Costs per team

- Separate accounts give the clearest split.
- Inside an account, tags such as `team` and `feature` must be **activated as cost allocation tags**.
- Cost Explorer and the cost and usage data can then group by them.

Enforce tags in infrastructure code or with tag policies; untagged resources end up in an “unknown” pile.

### Finding a cost jump

1. In Cost Explorer, group by service, then usage type, region and tag, until the jump has a name, such as NAT bytes in one region.
2. CloudTrail shows who created or changed the resource.
3. Next time: **Cost Anomaly Detection** learns your normal spending and alerts on unusual jumps, and budgets with forecasts warn before the month ends.

## Check yourself

Say the answer out loud, then open it.

- A Lambda at 128 MB takes 4 seconds. At 1,024 MB it takes 0.4 seconds. Which one is cheaper?

  1,024 MB: 8 times the memory for a tenth of the time, so less in total.

- Your NAT gateway bill is higher than your EC2 bill. What is the first thing to check?

  Traffic to S3 or DynamoDB through NAT. Add gateway endpoints.

- A cache key includes the `User-Agent` header. What happens to the hit rate?

  It collapses. Almost every browser version gets its own copy.

- A DynamoDB table throttles at 5% of its capacity. What do you look at?

  The partition key. One hot key is taking most of the traffic.

- An Aurora Serverless v2 database runs at high load all day. What could be cheaper?

  A fixed instance, maybe with a reservation.
