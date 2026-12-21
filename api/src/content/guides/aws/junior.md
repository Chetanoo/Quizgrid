## The account

### Regions and zones

- A **region**, such as `eu-central-1` (Frankfurt), is a geographic area. Regions are far apart and mostly independent.
- Each region has several **availability zones**: separate data centers with their own power and network, linked by fast connections.

A fire or power cut can take out one zone. An app with servers and a database copy in two zones keeps running. Most services live in one region, so choose the one near your users.

### Shared responsibility

| AWS secures                                | You secure                                     |
| ------------------------------------------ | ---------------------------------------------- |
| Buildings, hardware, network               | Who has access, and with which rights          |
| The software of managed services           | Which buckets are public, which ports are open |
| The operating system on Lambda and Fargate | The operating system on EC2                    |
|                                            | Your data, its encryption and backups          |

The split moves with the service: the more managed it is, the more AWS takes over.

### The root user

The root user is the email address that created the account. No policy can limit it, so a stolen root password means a lost account.

1. Turn on MFA for it.
2. Never create access keys for it.
3. Use it only for the few tasks that need it, such as closing the account or changing the support plan.

### Users and roles

| IAM user                           | IAM role                                            |
| ---------------------------------- | --------------------------------------------------- |
| Has a password and long-lived keys | Has neither                                         |
| Keys can leak and must be rotated  | Gives short-lived credentials to whoever assumes it |
| Old way for people and scripts     | The way for apps, services and people               |

Apps on Lambda, ECS or EC2 use a role. People sign in through IAM Identity Center, which also gives temporary credentials.

### Least privilege

Give each identity only the actions and resources it needs:

```json
{
  "Effect": "Allow",
  "Action": "s3:GetObject",
  "Resource": "arn:aws:s3:::reports/*"
}
```

`s3:*` on `*` would let a bug or an attacker do anything with every bucket. IAM Access Analyzer shows which permissions a role actually used, so you can remove the rest.

## Running code

### Three ways to run code

| Service | What runs                          | You manage                  | Good for                         |
| ------- | ---------------------------------- | --------------------------- | -------------------------------- |
| EC2     | Virtual machines                   | Size, OS, patches, software | Full control, steady load        |
| Lambda  | A function per event, up to 15 min | The code and its settings   | Spiky traffic, events, glue code |
| Fargate | Containers on ECS or EKS           | The image, CPU and memory   | Long-running services            |

### Lambda basics

Lambda runs your function in an **environment** that handles one request at a time.

- A **cold start** happens when no environment is free: Lambda downloads the code, starts the runtime and runs everything outside your handler. Later calls reuse the warm environment.
- One call may run at most **15 minutes**. Longer work needs a container, a queue of smaller steps, or a durable function.
- You pay per request and per GB-second of memory and duration.

### Auto Scaling

An Auto Scaling group keeps a number of EC2 instances running, between a minimum and a maximum.

- It starts instances from a **launch template**.
- A **target tracking** policy, such as “average CPU 50%”, adds instances under load and removes them later.
- It replaces instances that fail their health checks.

The app must be stateless enough that any instance can disappear.

## The network

### VPC and subnets

A VPC is your own private network in a region, split into subnets, each in one zone.

- **Public subnet:** its route table sends `0.0.0.0/0` to an internet gateway. Load balancers live here.
- **Private subnet:** no such route. Databases and internal services live here. They reach the internet only through a NAT gateway, if at all.

### Security groups

| Security group                          | Network ACL                            |
| --------------------------------------- | -------------------------------------- |
| Attached to a resource                  | Attached to a subnet                   |
| Only allow rules                        | Allow and deny rules                   |
| Stateful: answers go back automatically | Stateless: return traffic needs a rule |

A common pattern: the database’s security group allows port 5432 only from the app’s security group, not from IP ranges.

### Load balancers

| Application Load Balancer              | Network Load Balancer                       |
| -------------------------------------- | ------------------------------------------- |
| HTTP and HTTPS                         | TCP, UDP and TLS                            |
| Routes by path, host and headers       | Forwards connections, doesn’t read requests |
| Targets: instances, containers, Lambda | Static IPs, very high volume, low latency   |

Most web apps use an ALB.

### CloudFront

CloudFront is a CDN with hundreds of edge locations. A user in Asunción gets files from a nearby location instead of a server in Ohio.

- Static files and answers that are the same for everyone cache well.
- Personal answers pass through to your origin, still with faster TLS and connection reuse.

## Data

### Managed databases

| Postgres on EC2          | RDS                                          |
| ------------------------ | -------------------------------------------- |
| You install and patch it | AWS patches it in a maintenance window       |
| You script backups       | Automated backups with point-in-time restore |
| You build failover       | Multi-AZ standby with automatic failover     |
| Full root access         | No access to the machine itself              |

### S3 objects

S3 stores **objects** under **keys** in **buckets**.

- The key `photos/42/original.jpg` only looks like a folder path.
- An object is replaced as a whole; there is no “edit line 3”.
- Data is stored across several zones, and a read after a write sees the new data.

### Block public access

Since 2023, new buckets block public access by default, after years of leaks from buckets made public by mistake.

- To share **one file**, the server creates a presigned URL that expires.
- For a **public website**, keep the bucket private and put CloudFront in front of it.

### Secrets

Never put passwords in code or in a committed `.env` file: they end up in every clone, build log and fork.

- **Secrets Manager:** encrypted, can rotate secrets automatically, small fee per secret.
- **SSM Parameter Store:** encrypted `SecureString` parameters, free for standard ones.

The app’s role may read only its own secret, and every read is logged in CloudTrail.

## Connecting parts

### API Gateway

API Gateway turns HTTP requests into events for Lambda and adds:

- routes and custom domains;
- authorization with JWTs, IAM or a custom authorizer;
- throttling per client, CORS, and on REST APIs request validation and caching.

For one simple endpoint, a Lambda function URL is enough.

### Queues

SQS keeps messages until a consumer takes them.

- The sender puts a message and moves on, even when the consumer is slow or down.
- A spike of 10,000 orders becomes a backlog, not an outage.
- Failed messages come back for another try.

The price: the work happens later, and a message can arrive more than once.

## Running it

### Logs

- Lambda writes to the log group `/aws/lambda/<function name>`.
- ECS tasks send logs to CloudWatch with the `awslogs` driver.

Write JSON logs with a request id in every line. CloudWatch Logs Insights can then find all lines of one request:

```text
fields @timestamp, level, message
| filter requestId = "4f2c9a"
| sort @timestamp asc
```

Logs are kept forever by default, so set a retention period.

### Avoiding surprise bills

1. Create a budget in AWS Budgets with an email alert.
2. Tag what you create, so you know what belongs to what.
3. Delete test resources when you are done, in every region you used.

Typical surprises: a NAT gateway or a database left running after a tutorial, and logs that are never deleted. Accounts created since July 2025 choose a free or a paid plan at sign-up and get credits instead of the old 12-month free tier.

## Check yourself

Say the answer out loud, then open it.

- Your Lambda has an IAM user’s access key in an environment variable. What is wrong?

  Long-lived keys can leak. Give the function an execution role instead.

- The database must be reachable only by the app. Which two settings make that true?

  A private subnet, and a security group that allows the database port only from the app’s security group.

- A teammate made a bucket public to share one PDF. What should they have done?

  Kept the bucket private and sent a presigned URL that expires.

- A job takes 40 minutes. Can it run as one Lambda call?

  No. One call runs at most 15 minutes. Use a container, split the work, or use a durable function.

- Your log bill grows every month, but traffic stays the same. What did you forget?

  A retention period. Without it, logs are kept forever.
