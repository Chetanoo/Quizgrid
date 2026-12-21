## IAM in depth

### How IAM decides

1. Everything starts as **denied**.
2. If any policy explicitly **denies** the action, the answer is no. Nothing can override that.
3. If some policy **allows** it, the answer is yes.
4. If nothing mentions it, it stays denied.

Organization policies and permissions boundaries can only take rights away. That is why guardrails are written as denies.

### Two kinds of policies

| Identity-based policy                 | Resource-based policy                      |
| ------------------------------------- | ------------------------------------------ |
| Attached to a user, group or role     | Attached to a resource: bucket, queue, key |
| Says what this identity may do        | Says who may use this resource             |
| Can’t name other accounts’ identities | Can name principals in other accounts      |

Within one account, one allow is enough. Across accounts, both sides must allow.

### Credentials without keys

You attach a role to the compute:

- Lambda: the **execution role**;
- ECS: the **task role**;
- EC2: an **instance profile**.

The service gets short-lived credentials from STS and exposes them to the runtime. The AWS SDK’s default credential chain finds them, and they are renewed before they expire. No key in code, no key to leak.

## S3

### Presigned URLs

The server, which has permission, signs a URL for one operation on one key:

```ts
const url = await getSignedUrl(
  s3,
  new PutObjectCommand({ Bucket: 'uploads', Key: `users/${userId}/${randomUUID()}.jpg` }),
  { expiresIn: 300 },
);
```

- Choose the key on the server, never from user input alone.
- Keep the expiry short.
- To limit size and type, use a presigned **POST** with conditions such as `content-length-range`.

### Conditional writes in S3

S3 has no locks: the write that finishes last wins. Since 2024, conditional writes stop that:

| Header             | Writes only if                           |
| ------------------ | ---------------------------------------- |
| `If-None-Match: *` | The object doesn’t exist yet             |
| `If-Match: <ETag>` | The object is still the version you read |

The loser gets `412 Precondition Failed` and can read again and retry.

### Private buckets behind CloudFront

1. Keep the bucket private, with Block Public Access on.
2. Give the CloudFront distribution an **origin access control** (OAC).
3. Write a bucket policy that allows `s3:GetObject` only for the CloudFront service principal, with the distribution’s ARN as a condition.

Every request then goes through the CDN, with caching, TLS and WAF.

## Lambda in depth

### Lambda concurrency

Concurrency is the number of calls running at the same moment. Each environment handles one call at a time, so 100 parallel requests need 100 environments. All functions in a region share the account’s limit.

| Setting                 | What it does                                                    |
| ----------------------- | --------------------------------------------------------------- |
| Reserved concurrency    | Guarantees a function part of the limit, and caps it there      |
| Provisioned concurrency | Keeps environments initialized: no cold starts, paid while idle |

Reserved concurrency of 0 is a quick way to stop a function.

### Lambda and database connections

Each environment keeps its own database connection. 500 environments mean 500 connections, far more than Postgres handles well.

- Open the connection **outside** the handler, so warm calls reuse it.
- Put **RDS Proxy** between Lambda and the database: it keeps a small pool and shares it.
- Cap the function’s concurrency if the database is the limit.

## Queues and events

### Visibility timeout and dead letters

1. A consumer receives a message. It becomes **invisible** for the visibility timeout.
2. If the consumer deletes it in time, it’s done.
3. If not, it appears again for another try.
4. After `maxReceiveCount` tries, a **redrive policy** moves it to a dead-letter queue.

Set the timeout longer than the processing takes, or messages run twice at the same time. Alarm on messages in the dead-letter queue.

### SNS, SQS and EventBridge

| Service     | Model                                     | Typical use                                          |
| ----------- | ----------------------------------------- | ---------------------------------------------------- |
| SQS         | A queue; consumers pull at their own pace | Spreading work, absorbing spikes                     |
| SNS         | A topic; every subscriber gets a copy     | Fan-out to several queues, push, email               |
| EventBridge | A bus; rules match events and route them  | Events between services, AWS and SaaS events, replay |

## DynamoDB

### Partition keys

DynamoDB stores items in partitions by the hash of the partition key. Each partition has its own throughput limit.

| Good key                 | Bad key                                |
| ------------------------ | -------------------------------------- |
| `userId`, `orderId`      | `status` with three values             |
| Many values, used evenly | Today’s date: all writes go to one key |

A bad key throttles one partition while the table as a whole looks idle.

### Sort keys and indexes

```text
Table:  pk = customerId   sk = createdAt
        → "orders of customer 7, newest first" is one query

GSI:    pk = status        sk = createdAt
        → "all pending orders, oldest first" is one query
```

- A **sort key** orders items inside one partition key and allows range queries.
- A **global secondary index** copies items under another key, so other questions don’t need a full scan.
- Index reads are eventually consistent, and each index adds write costs.

## Containers

### Task role and execution role

| Role                | Used by                    | For                                              |
| ------------------- | -------------------------- | ------------------------------------------------ |
| Task role           | Your code in the container | Calls to S3, SQS, DynamoDB…                      |
| Task execution role | The ECS agent              | Pulling the image, reading secrets, writing logs |

Keep them apart, so each one stays small.

### Health checks

A load balancer sends traffic only to targets that pass the health check. ECS and Auto Scaling replace targets that keep failing.

- Check that the process can serve requests: it started, its config loaded.
- Don’t fail when a shared dependency is slow. If `/health` checks the database and the database hiccups, every target fails at once, and nothing serves.
- Watch dependencies with metrics and alarms instead.

## Delivery and security

### Infrastructure as code

| CloudFormation                                         | CDK                                      |
| ------------------------------------------------------ | ---------------------------------------- |
| YAML or JSON templates                                 | TypeScript, Python and others            |
| One stack, created and updated together, with rollback | Synthesizes CloudFormation templates     |
| Repetitive for big setups                              | Loops, functions and reusable constructs |

**Drift** is the difference between the template and reality, usually after a change in the console. The next deploy may undo it or fail. CloudFormation can detect drift.

### Rotating secrets

Secrets Manager runs a rotation Lambda that creates a new password, sets it in the database, tests it and marks it current.

- The **alternating users** strategy uses two database users. While one password changes, the other still works.
- Apps cache the secret briefly and fetch it again when a login fails.

### Cognito

| User pool                            | Identity pool                                     |
| ------------------------------------ | ------------------------------------------------- |
| Sign-up, sign-in, MFA, social logins | Trades a login for temporary AWS credentials      |
| Issues JWTs your API checks          | Lets a user call S3 directly, in their own folder |

Many apps need only the user pool.

## Seeing what happens

### Alarms for a Lambda API

Start with what users feel:

| Metric                              | Alarm when                      |
| ----------------------------------- | ------------------------------- |
| API Gateway `5XXError`              | Above a small share of requests |
| Lambda `Errors`                     | Rising                          |
| Lambda `Duration`, p99              | Above your latency target       |
| Lambda `Throttles`                  | Above zero                      |
| SQS `ApproximateAgeOfOldestMessage` | Work falls behind               |

Averages hide slow requests, so use percentiles.

### Tracing

A trace connects the steps of one request across services, with their timings.

- AWS recommends **OpenTelemetry**, through the AWS Distro for OpenTelemetry (ADOT), to send traces to X-Ray. The X-Ray SDKs went into maintenance in February 2026.
- Also put one correlation id in every log line and every message attribute, so logs can be joined too.

### Step Functions

A chain of Lambdas that call each other hides state, pays for waiting and loses track on failure. A state machine:

- stores where each run is;
- retries steps with backoff and catches errors;
- waits for hours or days, or for a human approval, without paying for compute in Standard workflows;
- shows every run as a diagram.

Express workflows are cheaper for short, high-volume flows.

## Check yourself

Say the answer out loud, then open it.

- A role’s policy allows `s3:*`, and an SCP denies `s3:DeleteObject`. Can the role delete?

  No. An explicit deny wins over every allow.

- An SQS consumer needs 2 minutes per message, and the visibility timeout is 30 seconds. What happens?

  The message appears again while it is still being processed, and a second consumer starts on it.

- Your DynamoDB table uses `country` as partition key, and 80% of users are from one country. What happens?

  One partition gets most of the traffic and throttles.

- An ECS task fails to start with an error about a secret, but your code never calls Secrets Manager. Which role is missing a permission?

  The task execution role. ECS reads the secret before your code starts.

- Your `/health` checks the database. The database restarts for 20 seconds. What do users see?

  All targets fail together, and the load balancer has nothing to send traffic to.
