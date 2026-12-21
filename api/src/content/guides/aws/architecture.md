## Choosing building blocks

### Choosing compute

| Question                                         | Points to                               |
| ------------------------------------------------ | --------------------------------------- |
| Traffic with peaks and quiet hours?              | Lambda: pays nothing while idle         |
| Steady, high traffic all day?                    | Containers, or Lambda Managed Instances |
| WebSockets held for hours, big in-memory caches? | Fargate or EC2                          |
| Very strict latency, no cold starts at all?      | Containers, or provisioned concurrency  |
| Small team, no wish to manage servers?           | Lambda or Fargate                       |
| Lowest price at large scale, special hardware?   | EC2                                     |

### Lambda Managed Instances

Launched at re:Invent 2025. Your functions run on EC2 instances in your account and VPC, while AWS handles provisioning, scaling and patching.

- You can choose instance types, such as Graviton.
- EC2 discounts, such as Savings Plans, apply.
- One environment can handle several requests at once.

They suit steady, high-volume work. Normal Lambda still suits spiky traffic that drops to zero.

### Choosing a database

| Aurora or RDS (Postgres)                 | DynamoDB                           |
| ---------------------------------------- | ---------------------------------- |
| Relational data, joins, reports          | Known access patterns, key lookups |
| Questions change as the product grows    | Steady speed at very large scale   |
| Transactions across many rows and tables | Sessions, carts, events, counters  |

A new product usually starts on Postgres. Many systems add DynamoDB later for one hot path.

### Front doors for Lambda

| Option               | Strengths                                                         |
| -------------------- | ----------------------------------------------------------------- |
| API Gateway REST API | API keys and usage plans, request validation, caching, direct WAF |
| API Gateway HTTP API | Cheaper, simpler: routes, JWT auth, CORS                          |
| Function URL         | Free, one HTTPS endpoint, IAM or no auth                          |
| ALB                  | Fits next to containers; good for steady high traffic             |

## Designs

### Quizgrid on AWS

```text
Browser ──► CloudFront ──► S3 bucket (built React files)
                │
                └── /api/* ──► ALB ──► Fargate service (Express)
                                          │
                                          ├──► RDS Postgres (private subnets)
                                          └──► Secrets Manager (database URL)
```

- React builds to static files: S3 and CloudFront serve them fast and cheaply.
- Express is a long-running server with a connection pool: a small Fargate service fits, for example with ECS Express Mode. Lambda would also work, with RDS Proxy.
- Postgres runs on RDS in private subnets. Keeping Neon is also a fine choice.

### One domain for app and API

One CloudFront distribution, two **behaviors**:

| Path pattern | Origin                         | Caching                                        |
| ------------ | ------------------------------ | ---------------------------------------------- |
| `/api/*`     | API Gateway or a load balancer | Off; cookies and headers passed on             |
| default `*`  | Private S3 bucket              | Long for hashed assets, short for `index.html` |

The browser sees one origin: no CORS, and cookies just work.

### Processing uploads

```text
Browser ──presigned PUT──► S3 ──event──► SQS ──► worker (Lambda or Fargate)
                                                  │
                                       result ◄───┘──► status row in the database
App polls the status, or gets a push when it is done
```

- The queue absorbs bursts; a dead-letter queue catches files that keep failing.
- The worker must be idempotent: the same event can arrive twice.

### Fan-out

```text
Order service ──► SNS topic or EventBridge rule ──┬──► SQS: email service
                                                  ├──► SQS: invoice service
                                                  └──► SQS: analytics
```

Each consumer gets its own queue, pace, retries and dead-letter queue. A slow consumer only builds up its own backlog, and a fourth one can subscribe later without changing the sender.

### Where to cache

| Cache                       | Holds                                           |
| --------------------------- | ----------------------------------------------- |
| CloudFront                  | HTTP answers that many users share, at the edge |
| API Gateway (REST)          | Responses per route, for a short time           |
| ElastiCache (Redis, Valkey) | Computed values, sessions, rate limits          |
| DAX                         | DynamoDB reads, answered in microseconds        |

Cache as close to the user as the data allows.

### Tenants on AWS

| Pool: shared resources                                    | Silo: separate account or stack per tenant   |
| --------------------------------------------------------- | -------------------------------------------- |
| Cheaper, one thing to run                                 | Strongest isolation, simple per-tenant costs |
| Tenant id in every key, query and log                     | More accounts, more deploys, more to monitor |
| Isolation by code, row-level security, IAM tag conditions | For customers who pay for it or need it      |

Most SaaS products pool most tenants and silo a few.

## Accounts and regions

### Many accounts

An account is a hard border: access, quotas and costs are counted per account. A common layout:

- a **management** account for the organization only;
- **security** and **log archive** accounts;
- **shared services**, such as networking;
- per team, separate **dev**, **test** and **prod** accounts.

Control Tower can set up such a landing zone with guardrails.

### Recovery strategies

| Strategy           | In the second region                 | Recovery time   | Cost    |
| ------------------ | ------------------------------------ | --------------- | ------- |
| Backup and restore | Backups only                         | Hours           | Lowest  |
| Pilot light        | Data replicated, core ready to start | Tens of minutes | Low     |
| Warm standby       | A smaller full copy, running         | Minutes         | Medium  |
| Active-active      | Full copy, serving traffic           | Near zero       | Highest |

### Failing over to another region

- **Route 53 failover routing** points a name at the primary while its health check passes, and at the secondary when it fails.
- DNS only moves traffic. The data must already be in the second region: Aurora Global Database, DynamoDB global tables, S3 replication. They lag by seconds.
- Plan what may be lost, how writes stop in the old region, and how you move back.

### Connecting VPCs

| VPC peering                                | Transit Gateway                              |
| ------------------------------------------ | -------------------------------------------- |
| Joins exactly two VPCs                     | A hub; each VPC attaches once                |
| Not transitive: A–B and B–C don’t give A–C | Central route tables decide who reaches whom |
| 20 VPCs that all talk: 190 connections     | 20 VPCs: 20 attachments                      |
| No hourly fee                              | Fee per attachment and per GB                |

## Running the system

### Login on AWS

| Option                                       | When                                                         |
| -------------------------------------------- | ------------------------------------------------------------ |
| Cognito                                      | Cheap, fits API Gateway and IAM                              |
| An identity provider, such as Auth0 or Clerk | More features and better UX, for a price                     |
| Your own                                     | Rarely: passwords, MFA, resets and SSO are hard to get right |

Business customers will ask for single sign-on with SAML or OIDC.

### Observability on AWS

- **Logs:** CloudWatch Logs.
- **Metrics and alarms:** CloudWatch.
- **Traces:** X-Ray, with CloudWatch Application Signals for service views on top.
- **Instrumentation:** OpenTelemetry through ADOT, which AWS now recommends; the X-Ray SDKs are in maintenance.

Instrumenting with OpenTelemetry once also lets you send the same data to another tool later.

### Well-Architected

The six pillars:

1. Operational excellence
2. Security
3. Reliability
4. Performance efficiency
5. Cost optimization
6. Sustainability

A review walks through questions per pillar, marks high and medium risks, and ends with a short list of improvements.

### From console to code

1. Start with the most important resources.
2. Import them: CloudFormation resource import or its IaC generator, `import` blocks in Terraform.
3. Check that a plan or change set shows no changes.
4. From now on, change them only through code, and watch for drift.

Deleting and rebuilding risks downtime and data.

### Moving to AWS

1. Build the AWS stack next to the old one.
2. Keep the new database in sync, with logical replication or a migration service.
3. Test the new stack with realistic traffic.
4. Lower the DNS TTL in advance, switch, and watch closely.
5. Keep the old stack ready for a quick move back.

### When not to use AWS directly

A platform such as Render or Vercel handles builds, deploys, TLS, scaling and logs for a common stack. A small team ships instead of running infrastructure, which is why Quizgrid runs on Render and Neon.

AWS gives control, more services, compliance options and often lower cost at scale, at the price of more setup and knowledge.

## Check yourself

Say the answer out loud, then open it.

- Four services must react to one event, and one of them is often down. What design keeps the others working?

  A topic or bus in front of one queue per service. The broken one only builds a backlog.

- Your failover drill switched DNS in 2 minutes, but users saw old data. Why?

  Cross-region replication lags. Measure the lag and include it in the recovery point objective.

- A team of two wants Kubernetes for one small API. What do you suggest?

  Lambda or a small Fargate service. Kubernetes is a lot to run for one API.

- Twelve VPCs need to talk to each other. Peering or Transit Gateway?

  Transit Gateway. Peering would need 66 connections.

- The React app calls `api.example.com`, and you fight with CORS and cookies. What simpler setup exists?

  One CloudFront distribution with `/api/*` going to the API. One origin for the browser.
