## Networks

### Leaving a private subnet

A private subnet has no route to the internet. What a function there needs depends on where it calls:

| Destination        | Option                           | Cost                               |
| ------------------ | -------------------------------- | ---------------------------------- |
| S3, DynamoDB       | Gateway endpoint                 | Free                               |
| Other AWS services | Interface endpoint (PrivateLink) | Per hour and per GB, less than NAT |
| The internet       | NAT gateway in a public subnet   | Per hour per zone and per GB       |

Sending S3 traffic through NAT pays per GB for traffic that could be free. A Lambda that needs nothing inside the VPC shouldn’t be in one.

### Access across accounts

Two ways for a role in account A to use a bucket in account B:

1. **Resource policy:** B’s bucket policy names A’s role, and A’s role has a policy that allows the action. Both sides must allow.
2. **Role assumption:** B creates a role that trusts A. A assumes it and acts inside B with B’s rules.

The second keeps all permissions in B, which is easier to audit.

## Many accounts

### Organizations and SCPs

AWS Organizations groups accounts: one bill, accounts created by code, policies on groups of accounts.

A **service control policy** sets the maximum permissions for the accounts under it, root users included:

```json
{
  "Effect": "Deny",
  "Action": "cloudtrail:StopLogging",
  "Resource": "*"
}
```

An SCP grants nothing. IAM inside the account must still allow each action.

### Permissions boundaries

Developers often need to create roles for their functions. Without limits, they could create an admin role and use it.

A **permissions boundary** is a policy attached to a user or role that caps its rights. The effective rights are the overlap of its own policies and the boundary. A rule such as “you may create roles only with this boundary attached” lets developers move fast without escalating.

## Encryption

### KMS and envelope encryption

```text
1. Ask KMS for a data key → get it in plain text and encrypted
2. Encrypt the data with the plain data key, then forget it
3. Store the encrypted data key next to the encrypted data
4. To read: ask KMS to decrypt the data key, then decrypt the data
```

The KMS key never leaves KMS. Every KMS key has a **key policy** that decides who may use and manage it, and every use is logged in CloudTrail. S3, EBS and RDS encryption all work this way under the hood.

## Databases under failure

### Multi-AZ and read replicas

| Multi-AZ instance                        | Read replica                            |
| ---------------------------------------- | --------------------------------------- |
| Standby in another zone, synchronous     | Copy, asynchronous, may lag             |
| Automatic failover                       | Promoted by hand, or by your automation |
| Standby serves no reads                  | Serves read traffic                     |
| Protects against a lost zone or instance | Scales reads                            |

A `delete` without `where` reaches both within seconds. Only backups and point-in-time restore undo it.

### Aurora failover

1. The writer fails.
2. Aurora promotes a replica, often within a minute.
3. The cluster endpoint, a DNS name, now points to the new writer.
4. Old connections are broken.

The app needs connection retries with backoff, must not cache the old IP for long, and must retry or fail cleanly the transactions that were in flight. RDS Proxy keeps client connections and hides much of this.

### Conditions and transactions in DynamoDB

```ts
await ddb.send(
  new PutCommand({
    TableName: 'Bookings',
    Item: { pk: `court#3#${slot}`, userId },
    ConditionExpression: 'attribute_not_exists(pk)',
  }),
);
// the second request fails with ConditionalCheckFailedException
```

When several items must change together, such as the booking and a counter on the user, `TransactWriteItems` writes up to 100 items all or nothing, each with its own condition.

## Events that fail

### Partial batch failures

By default, a Lambda that reads SQS treats a batch as one unit. If it throws, all messages return, also the ones that succeeded.

With `ReportBatchItemFailures` turned on in the event source mapping, return only the failed ones:

```ts
return { batchItemFailures: [{ itemIdentifier: failed.messageId }] };
```

Handlers must still be idempotent: delivery is at least once.

### FIFO queues

- Messages with the same `MessageGroupId` arrive in order, and the next waits until the previous one is done.
- Different groups are processed in parallel.
- FIFO queues remove duplicates sent within five minutes.

Use one group per entity that needs order, such as a customer. One group for the whole queue means one message at a time.

### EventBridge retries and replay

- If a target fails, EventBridge retries with backoff for up to **24 hours** by default.
- After that, the event is dropped, unless the target has a **dead-letter queue**.
- An **archive** keeps events for a period you choose, and you can **replay** them, for example after fixing a consumer.

### Long workflows

| Lambda durable functions (re:Invent 2025)                        | Step Functions                                      |
| ---------------------------------------------------------------- | --------------------------------------------------- |
| The workflow is normal code in your function                     | The workflow is a separate state machine            |
| Completed steps are saved as checkpoints                         | The service stores the state of each run            |
| After a wait or a failure, the code replays and skips done steps | Each step is its own state                          |
| Waits up to a year without paying for compute                    | Visual view of every run, many service integrations |

Replayed code must be deterministic: the same inputs must lead to the same steps.

## Releasing safely

### Gradual deploys

- **Lambda:** an alias can split calls between two versions. CodeDeploy automates it, for example 10% for 5 minutes, then everything, and rolls back when a CloudWatch alarm fires.
- **ECS:** built-in blue/green, linear and canary deployments since 2025, with lifecycle hooks and automatic rollback on alarms.

Choose alarms that would really catch a bad version: errors and latency of the new version, not only the averages.

### Secrets in containers

```json
"secrets": [
  { "name": "DATABASE_URL", "valueFrom": "arn:aws:secretsmanager:eu-central-1:123456789012:secret:db-url" }
]
```

The task definition holds only the ARN. At start, ECS uses the execution role to read the value and passes it to the container as an environment variable. A secret baked into an image leaks with every pull of that image.

### Two tools for infrastructure

Each tool believes its own state is the truth. If CDK and Terraform both manage one security group, every deploy of one undoes the other.

- Give every resource exactly one owner tool, for example the network in Terraform and the app stacks in CDK.
- Share values such as subnet ids through SSM parameters or stack outputs, read-only for the other tool.

### Testing Lambda

| Local tests catch               | Only a real account catches                   |
| ------------------------------- | --------------------------------------------- |
| Logic errors in your code       | Missing IAM permissions                       |
| Wrong handling of sample events | Security groups and routes that block traffic |
| Fast feedback on every change   | Real event shapes, quotas and timeouts        |

Keep logic in plain functions, test them with sample events and fake clients, and run integration tests in a test account.

## Security incidents

### A leaked access key

Bots scan public repositories within minutes. Treat the key as stolen.

1. Deactivate the key, then delete it.
2. Give the app a new key, or better, a role.
3. Search CloudTrail for every call made with that access key id.
4. Look for new users, keys and roles, instances in unusual regions, and changed policies.

Removing the commit doesn’t help: the key was already copied.

### Security services

| Service             | Looks for                                                        |
| ------------------- | ---------------------------------------------------------------- |
| GuardDuty           | Threats in activity: odd API calls, crypto mining, known bad IPs |
| Security Hub        | Collects findings and checks settings against standards          |
| IAM Access Analyzer | Resources shared outside the account, unused permissions         |

### AWS WAF

WAF inspects HTTP requests before they reach CloudFront, an ALB or API Gateway.

- **It blocks:** SQL injection and cross-site scripting patterns, known bad IPs, countries you exclude, clients over a rate limit, many bots.
- **It can’t block:** user 5 reading invoice 9, or any other bug in your logic. Authorization stays in your code.

Shield protects against network-level DDoS attacks.

### Debugging timeouts

1. Find which call hangs: a trace, or a log line before and after each call.
2. Give every outgoing call its own timeout, shorter than the function’s. Without one, Lambda kills the whole function and you learn nothing.
3. Suspect reused connections that the other side closed while the environment was idle; retry once on a reset.
4. Alarm on timeouts, so you hear about them before users do.

## Check yourself

Say the answer out loud, then open it.

- A Lambda in a private subnet downloads 2 TB a month from S3 through a NAT gateway. What do you change?

  Add a gateway endpoint for S3. The traffic stops going through NAT and its per-GB fee.

- The standby of a Multi-AZ instance is idle. Can you send reports to it?

  No. A Multi-AZ instance standby serves no reads. Use a read replica for that.

- One message in a batch of ten fails, and nine payments are charged twice. What was missing?

  Partial batch responses, and idempotent processing.

- An SCP denies all regions except two. A developer with admin rights creates a server in a third. What happens?

  It fails. The SCP caps everyone in the account, admins and the root user too.

- Someone pasted an access key into a public issue and deleted it a minute later. Is it safe?

  No. Deactivate the key and check CloudTrail for what it did.
