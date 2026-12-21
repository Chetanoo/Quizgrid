import { readGuide } from './guides.ts';
import type { TopicContent } from './types.ts';

// Texts use inline Markdown: `code`, **bold** and [links](https://example.com).
export const aws: TopicContent = {
  slug: 'aws',
  name: 'AWS',
  sections: [
    {
      name: 'Junior',
      description: 'Accounts, IAM and the main services',
      color: 'blue',
      guide: readGuide('aws/junior'),
      questions: [
        {
          key: 'aws-j1',
          guideHeading: 'Regions and zones',
          text: 'What are regions and availability zones, and why would you run an app in more than one zone?',
          explanation:
            'Each region, such as `eu-central-1`, has several availability zones: separate data centers with their own power and network, close enough for fast links. A fire or power cut can take out one zone. An app with servers and a database copy in two zones keeps running. Regions are far apart and mostly independent.',
          options: [
            {
              text: 'A region is one big data center and a zone is a rack inside it; two zones double the speed of the app',
            },
            {
              text: 'A region is a country and a zone is a city in it; two zones make logins faster for users there',
            },
            {
              text: 'A region is an area of isolated data centers, each a zone; two zones survive one failing',
              isCorrect: true,
            },
            {
              text: 'A region is a price list and a zone is a discount level; two zones give the app a lower monthly price',
            },
          ],
        },
        {
          key: 'aws-j2',
          guideHeading: 'Shared responsibility',
          text: 'What does the shared responsibility model say AWS secures, and what is still your job?',
          explanation:
            'AWS runs the buildings, hardware, network and the software of managed services. You decide who has access, which buckets are public, which ports are open, and how your data is encrypted. The split moves with the service: on EC2 you patch the operating system, on Lambda AWS does.',
          options: [
            {
              text: 'AWS secures the hardware and its services; your data, access rights and settings are yours',
              isCorrect: true,
            },
            {
              text: 'AWS secures everything in your account, so a leaked key or an open bucket is its job',
            },
            { text: 'You secure the data centers and servers; AWS only keeps the power on' },
            {
              text: 'AWS secures only paid services; anything in the free tier must be protected by you from the start',
            },
          ],
        },
        {
          key: 'aws-j3',
          guideHeading: 'The root user',
          text: 'Why shouldn’t you use the root user for daily work, and what do you do with it instead?',
          explanation:
            'The root user is the email address that created the account. No policy can restrict it, so a stolen root password means a lost account. Turn on MFA, don’t create access keys for it, and log in with it only for the few tasks that need it, such as closing the account. People work with their own users or roles.',
          options: [
            {
              text: 'It is slower than other users; delete it after the first login, so that the account runs faster',
            },
            {
              text: 'It can only read data; make a second root user with write rights for all of the daily work',
            },
            {
              text: 'It costs extra per hour of use; share its password with the team, so the cost is split fairly',
            },
            {
              text: 'It can do anything and can’t be limited; use it only for rare tasks, with MFA turned on',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'aws-j4',
          guideHeading: 'Users and roles',
          text: 'What is the difference between an IAM user and an IAM role, and which one should your app use?',
          explanation:
            'A role has no password and no permanent key. A Lambda function, an ECS task or an EC2 instance assumes it and gets credentials that expire after a while, renewed automatically. Nothing to leak in the code or the repository. For people, AWS recommends sign-in through IAM Identity Center, which also gives temporary credentials.',
          options: [
            {
              text: 'A user belongs to a person and a role to a team; apps use a user with a key stored in the code',
            },
            {
              text: 'A user has long-lived keys; a role hands out short-lived credentials; apps use roles',
              isCorrect: true,
            },
            {
              text: 'A user can only read and a role can only write; apps need both of them, one for each direction',
            },
            { text: 'A user is free and a role costs per hour; small apps use users' },
          ],
        },
        {
          key: 'aws-j5',
          guideHeading: 'Least privilege',
          text: 'What does “least privilege” mean for a policy that lets a function read one S3 bucket?',
          explanation:
            'A policy names actions and resources. `s3:GetObject` on `arn:aws:s3:::reports/*` lets the function read objects in one bucket and nothing else. If its code is ever abused, the damage stays inside that permission. IAM Access Analyzer can show which permissions a role actually used, so you can cut the rest.',
          options: [
            {
              text: 'Give the function the `AdministratorAccess` policy, and remove rights later if something goes wrong',
            },
            {
              text: 'Allow only `s3:GetObject` on that bucket’s objects, not `s3:*` on every bucket',
              isCorrect: true,
            },
            {
              text: 'Allow every action on every bucket, but only on weekdays, when the team can watch what happens',
            },
            { text: 'Use the policy with the fewest lines; short policies are safest' },
          ],
        },
        {
          key: 'aws-j6',
          guideHeading: 'Three ways to run code',
          text: 'EC2, Lambda or Fargate: what does each one run, and what do you manage yourself?',
          explanation:
            'With EC2 you get a virtual machine: you choose the size, install software and patch it. Lambda runs your function when an event arrives, for up to 15 minutes, and you pay per call and duration. Fargate runs your container image on ECS or EKS: you pick CPU and memory, AWS manages the machines.',
          options: [
            {
              text: 'EC2 runs only Windows, Lambda only Python, Fargate only Java; you manage nothing',
            },
            { text: 'All three run the same servers, and you patch the system in each' },
            {
              text: 'EC2 is for databases, Lambda is for websites, and Fargate is for email; you manage the network only',
            },
            {
              text: 'EC2 runs servers you patch; Lambda runs functions per event; Fargate runs containers for you',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'aws-j7',
          guideHeading: 'VPC and subnets',
          text: 'What is a VPC, and what makes a subnet public or private?',
          explanation:
            'A VPC is an isolated network with your IP ranges, split into subnets per zone. A public subnet has a route to an internet gateway, so resources with a public IP there can be reached. A private subnet has no such route: databases and internal services live there, and reach the internet only through a NAT gateway, if at all.',
          options: [
            {
              text: 'Your own network; a subnet is public when its route table points to an internet gateway',
              isCorrect: true,
            },
            { text: 'A paid VPN for your laptop; a subnet is public when its name says “public”' },
            {
              text: 'A list of all your servers; a subnet is public when one of them has a password',
            },
            {
              text: 'A backup of network settings; a subnet is public in the first zone of a region',
            },
          ],
        },
        {
          key: 'aws-j8',
          guideHeading: 'Security groups',
          text: 'What is a security group, and how is it different from a network ACL?',
          explanation:
            'Security groups attach to resources, such as an instance or a database. They have only allow rules and are stateful: an allowed request’s answer goes back automatically. A network ACL applies to a subnet, has allow and deny rules, and is stateless, so return traffic needs its own rule. Most setups rely on security groups.',
          options: [
            {
              text: 'A group of IAM users with equal rights; an ACL is servers sharing a password',
            },
            {
              text: 'A list of blocked countries for a site; an ACL blocks email addresses in SES',
            },
            {
              text: 'A per-resource firewall with allow rules that remembers connections; an ACL guards a subnet',
              isCorrect: true,
            },
            {
              text: 'A team of AWS staff that watches your account; an ACL is the contract that lists their duties',
            },
          ],
        },
        {
          key: 'aws-j9',
          guideHeading: 'Managed databases',
          text: 'Why use RDS instead of installing Postgres on an EC2 instance yourself?',
          explanation:
            'On EC2 you install, patch, back up, monitor and fail over the database yourself, at 3 a.m. too. RDS does automated backups with point-in-time restore, minor version patches, a standby in another zone with Multi-AZ, and metrics. You pay a bit more per hour and give up some control, such as root access to the machine.',
          options: [
            {
              text: 'Postgres can’t be installed on EC2 at all, so RDS is the only way to run it on AWS',
            },
            {
              text: 'RDS is always cheaper than EC2, and it also writes the SQL queries for your application',
            },
            {
              text: 'RDS stores the data in S3 as files, which makes every query faster than on a normal disk',
            },
            {
              text: 'RDS handles backups, patches, failover and monitoring; on EC2, all of that is your job',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'aws-j10',
          guideHeading: 'S3 objects',
          text: 'What is S3, and how is an object different from a file on a disk?',
          explanation:
            'You put and get objects by key, such as `photos/42/original.jpg`. The slashes only look like folders. To change an object, you upload a new version of the whole thing. S3 keeps the data in several zones and is built for very high durability. Reads after a write see the new data.',
          options: [
            {
              text: 'A database for tables; an object is a row, which can be updated one column at a time',
            },
            {
              text: 'Storage for objects under keys in buckets; an object is replaced whole, never edited in place',
              isCorrect: true,
            },
            {
              text: 'A disk attached to one server; an object is a file that only that server can read and change',
            },
            {
              text: 'A cache in memory; an object is a value that disappears when the server that wrote it restarts',
            },
          ],
        },
        {
          key: 'aws-j11',
          guideHeading: 'Block public access',
          text: 'A new S3 bucket blocks all public access. Why is that the default, and how do you share one file safely?',
          explanation:
            'For years, buckets that were public by mistake leaked personal data. Since 2023, new buckets block public access by default. To share one file, the server creates a presigned URL: anyone with the link can read that object until it expires. For a public website, put CloudFront in front of a private bucket.',
          options: [
            {
              text: 'Public buckets cost more per request; share a file by turning the protection off for the whole account',
            },
            { text: 'Only paid accounts may share files; send the account’s access key instead' },
            {
              text: 'Open buckets leaked a lot of data; share a file with a presigned URL that expires',
              isCorrect: true,
            },
            { text: 'Defaults are for tests; copy the file to a new bucket named “public”' },
          ],
        },
        {
          key: 'aws-j12',
          guideHeading: 'Secrets',
          text: 'Where do you keep a database password for an app on AWS, and why not in an environment variable in the code?',
          explanation:
            'A secret in code or in a committed `.env` file ends up in every clone, every log of the build and every fork. Secrets Manager or SSM Parameter Store keeps it encrypted; the app’s role may read only that secret, and every read is logged. Secrets Manager can also rotate it.',
          options: [
            {
              text: 'In Secrets Manager or Parameter Store, read with the app’s role; code gets copied and leaked',
              isCorrect: true,
            },
            {
              text: 'In a text file next to the code in the repository, so that every developer always has the same one',
            },
            {
              text: 'In the name of the S3 bucket; bucket names are hidden from everybody except the owner',
            },
            {
              text: 'In a comment at the top of the main file, where the build removes it before the code goes live',
            },
          ],
        },
        {
          key: 'aws-j13',
          guideHeading: 'Lambda basics',
          text: 'What is a Lambda cold start, and what is the longest a single Lambda call may run?',
          explanation:
            'Lambda keeps environments that handle one request at a time. When none is free, it creates one: downloads your code, starts the runtime and runs the code outside your handler. That extra time is the cold start. Later calls reuse the warm environment. Work longer than 15 minutes needs another tool, such as a container or a durable function.',
          options: [
            {
              text: 'The first call to a new environment loads your code first; one call may run up to 15 minutes',
              isCorrect: true,
            },
            {
              text: 'A call made on a cold day in the data center; one call may run as long as the account allows',
            },
            {
              text: 'An error when the function has no memory left; one call may run up to one hour by default',
            },
            {
              text: 'The first deploy of a function after creation; one call may run at most 30 seconds in any setup',
            },
          ],
        },
        {
          key: 'aws-j14',
          guideHeading: 'API Gateway',
          text: 'What does API Gateway add in front of a Lambda function?',
          explanation:
            'The function only gets an event; API Gateway turns HTTP into events. It handles routes, custom domains, JWT or IAM authorization, CORS, throttling per client and, on REST APIs, request validation and caching. Simpler options exist too: Lambda function URLs give one endpoint per function without the extras.',
          options: [
            {
              text: 'A second copy of the function in another region, so every request runs twice and the faster wins',
            },
            {
              text: 'A database for the function’s data, which keeps every request and answer for a full year by default',
            },
            {
              text: 'An HTTPS endpoint with routes, auth, throttling and request checks before the function runs',
              isCorrect: true,
            },
            {
              text: 'A code editor in the browser, where the function can be changed while it answers live requests',
            },
          ],
        },
        {
          key: 'aws-j15',
          guideHeading: 'Queues',
          text: 'What does SQS do, and why would you put a queue between two parts of an app?',
          explanation:
            'The sender puts a message and moves on. Consumers take messages at their own speed, and a failed message comes back for another try. A spike of 10,000 orders becomes a backlog, not an outage. The price: the work happens later, and the same message can arrive more than once.',
          options: [
            {
              text: 'It sends emails to users; placed inside an app, it stops spam from reaching the inbox',
            },
            {
              text: 'It holds messages until a consumer takes them; the sender stays fast when the consumer is slow',
              isCorrect: true,
            },
            {
              text: 'It sorts database rows; with it in the middle, every query returns its results in order',
            },
            {
              text: 'It shows live charts; with it in the middle, the team can watch every request by eye',
            },
          ],
        },
        {
          key: 'aws-j16',
          guideHeading: 'CloudFront',
          text: 'What does CloudFront do, and what kind of content benefits most?',
          explanation:
            'CloudFront is a CDN with hundreds of edge locations. A user in Asunción gets the JavaScript bundle from a nearby location instead of a server in Ohio. Images, scripts and pages that are the same for everyone cache well. Personal answers pass through to your origin, still with faster TLS and connection reuse.',
          options: [
            { text: 'It keeps the only copy of your files; fast-changing content gains most' },
            { text: 'It translates your site into other languages; long texts gain most' },
            {
              text: 'It compresses the database before backups; tables with many columns benefit from it the most',
            },
            {
              text: 'It caches content near users; static files and answers shared by all gain most',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'aws-j17',
          guideHeading: 'Load balancers',
          text: 'Application Load Balancer or Network Load Balancer: when do you pick each one?',
          explanation:
            'An ALB understands HTTP: it routes `/api` to one target group and `/` to another, terminates TLS, and can send traffic to containers, instances or Lambda. An NLB works on TCP and UDP connections, keeps static IPs, and handles millions of requests with very low latency, but it doesn’t look inside the requests.',
          options: [
            {
              text: 'ALB for apps with fewer than 100 users and NLB for more; the protocol of the app doesn’t matter',
            },
            {
              text: 'ALB for HTTP with routing by path or host; NLB for raw TCP or UDP, static IPs or extreme volume',
              isCorrect: true,
            },
            {
              text: 'ALB for websites in Europe and NLB for websites in America; both read the same HTTP headers',
            },
            {
              text: 'ALB for databases and NLB for queues; neither one can send traffic to a container or a function',
            },
          ],
        },
        {
          key: 'aws-j18',
          guideHeading: 'Auto Scaling',
          text: 'What does an Auto Scaling group do, and what does it need to know to add or remove servers?',
          explanation:
            'The group starts instances from a launch template, keeps between a minimum and a maximum, and replaces unhealthy ones. A target tracking policy, such as “average CPU 50%”, adds instances under load and removes them later. The app must be stateless enough that any instance can go away.',
          options: [
            {
              text: 'It keeps a number of instances running and changes it; it needs a template and a metric',
              isCorrect: true,
            },
            {
              text: 'It makes one server bigger when it is busy; it needs the price of every instance size per hour',
            },
            {
              text: 'It moves servers between regions at night; it needs the time zone of the users in each region',
            },
            { text: 'It deletes servers older than a month; it needs each start date' },
          ],
        },
        {
          key: 'aws-j19',
          guideHeading: 'Logs',
          text: 'Where do the logs of a Lambda function or a container go, and how do you find one request in them?',
          explanation:
            'Each Lambda function writes to its log group, `/aws/lambda/<name>`, and ECS tasks can use the `awslogs` driver. Structured JSON logs with a request id make them searchable: CloudWatch Logs Insights can filter all lines of one request across many streams. Set a retention period, because logs are kept forever by default.',
          options: [
            {
              text: 'To an email inbox of the account owner; search for one request by its arrival time in the subject',
            },
            {
              text: 'Nowhere by default; Lambda functions and containers can’t write any logs on a free account plan',
            },
            {
              text: 'To a text file on the developer’s laptop, where the request can be found with a normal text search',
            },
            {
              text: 'To CloudWatch Logs; log the request id in every line and search for it with Logs Insights',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'aws-j20',
          guideHeading: 'Avoiding surprise bills',
          text: 'How do you avoid a surprise bill in a new AWS account?',
          explanation:
            'AWS Budgets sends an email when spending passes a limit or is forecast to. Accounts created since July 2025 choose a free or a paid plan at sign-up and get credits instead of the old 12-month free tier. Typical surprises: a NAT gateway or a database left running after a tutorial, logs that are never deleted, and resources in a region you forgot about.',
          options: [
            {
              text: 'Use only the console, never the CLI; console resources are free in new accounts',
            },
            {
              text: 'Create resources in many regions at once, so the costs are spread thin and stay below the limits',
            },
            {
              text: 'Set a budget with alerts, tag what you create, and delete test resources when you are done',
              isCorrect: true,
            },
            { text: 'Do nothing; AWS stops every service when the bill passes ten dollars' },
          ],
        },
      ],
    },
    {
      name: 'Mid',
      description: 'Policies, Lambda, queues, DynamoDB, containers',
      color: 'teal',
      guide: readGuide('aws/mid'),
      questions: [
        {
          key: 'aws-m1',
          guideHeading: 'How IAM decides',
          text: 'One policy allows `s3:GetObject`, another denies it. How does IAM decide, and what happens when no policy mentions the action?',
          explanation:
            'IAM starts from “no”. A request is allowed only if some policy allows it and no policy denies it. An explicit deny anywhere, in an identity policy, a resource policy or an organization policy, beats every allow. That is why guardrails are written as denies.',
          options: [
            {
              text: 'The newer policy wins over the older one; with no policy at all, every request is allowed',
            },
            {
              text: 'An explicit deny always wins; with no allowing policy, the request is denied by default',
              isCorrect: true,
            },
            {
              text: 'The longer policy wins over the shorter one; with no policy at all, AWS asks the root user by email',
            },
            {
              text: 'Allow and deny cancel each other out, so the request is allowed once; with no policy, it waits',
            },
          ],
        },
        {
          key: 'aws-m2',
          guideHeading: 'Two kinds of policies',
          text: 'What is the difference between an identity-based policy and a resource-based policy, such as a bucket policy?',
          explanation:
            'An identity policy on a role says “this role may read bucket X”. A bucket policy on X says “role Y may read me”, and it can name principals from other accounts. Within one account, either one is usually enough. Across accounts, both sides must allow the access.',
          options: [
            { text: 'One is in JSON and the other in YAML; AWS reads both the same way' },
            {
              text: 'One sits on a user or role and says what it may do; the other sits on the resource and names who',
              isCorrect: true,
            },
            {
              text: 'One is for people and the other for computers; a role can never have an identity-based policy of its own',
            },
            { text: 'One is free and the other is paid; bucket policies are billed per read' },
          ],
        },
        {
          key: 'aws-m3',
          guideHeading: 'Credentials without keys',
          text: 'How does an app on Lambda or ECS get AWS credentials without any keys in its code?',
          explanation:
            'You attach an execution role to a Lambda function or a task role to an ECS task. The service calls STS for short-lived credentials and exposes them to the runtime. The AWS SDK’s default credential chain finds them without any code, and they rotate before they expire.',
          options: [
            {
              text: 'The SDK reads the root user’s keys from the account settings, which every service can see',
            },
            {
              text: 'AWS sends the keys by email to the app at start, and the app saves them in a file for later',
            },
            {
              text: 'The app logs in with the developer’s password, which the console stores in each function',
            },
            {
              text: 'The service assumes the app’s role and gives it short-lived credentials that the SDK finds',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'aws-m4',
          guideHeading: 'Presigned URLs',
          text: 'How does a presigned S3 URL work, and what limits should you set on one for uploads?',
          explanation:
            'The server, which has permission, signs a URL for one operation on one key, valid for a few minutes. Whoever holds the URL can do exactly that, with the server’s rights. For uploads, choose the key on the server, keep the expiry short, and use a presigned POST with conditions to limit the size and type.',
          options: [
            {
              text: 'Your server signs one request with its credentials; limit the key, the expiry and the size',
              isCorrect: true,
            },
            {
              text: 'S3 creates a public folder per URL; limit nothing, the folder closes in an hour',
            },
            {
              text: 'The browser signs it with the user’s password; limit the number of users who know that password',
            },
            {
              text: 'A presigned URL is a shortened link to the bucket; limit how many characters the link may have',
            },
          ],
        },
        {
          key: 'aws-m5',
          guideHeading: 'Conditional writes in S3',
          text: 'Two requests write the same S3 object at the same time. Which one wins, and how can you stop the second from overwriting the first?',
          explanation:
            'S3 has no locks: the request that finishes last replaces the object. Since 2024, S3 supports conditional writes. `If-None-Match: *` creates the object only if it doesn’t exist; `If-Match` with an ETag replaces it only if it is still the version you read. The loser gets `412 Precondition Failed`.',
          options: [
            {
              text: 'The first write wins, and the second is always rejected: S3 locks every object while writing it',
            },
            {
              text: 'Both are merged line by line, the way Git merges two branches, so no data is ever lost',
            },
            {
              text: 'The last write wins; a conditional write with `If-None-Match` or `If-Match` rejects the second',
              isCorrect: true,
            },
            { text: 'Neither wins: S3 deletes the object, and the client writes it again' },
          ],
        },
        {
          key: 'aws-m6',
          guideHeading: 'Lambda concurrency',
          text: 'What is Lambda concurrency, and what do reserved and provisioned concurrency each do?',
          explanation:
            'Each environment handles one request at a time, so 100 parallel requests need 100 environments. The account has a limit per region shared by all functions. Reserved concurrency guarantees a function part of that limit and also caps it. Provisioned concurrency keeps environments initialized, which removes cold starts and costs money while idle.',
          options: [
            {
              text: 'The number of functions in an account; reserved costs less per call, and provisioned runs code in a VPC',
            },
            {
              text: 'The number of regions a function runs in; reserved is one, provisioned is all',
            },
            {
              text: 'The number of times a call is retried; reserved retries once, and provisioned retries until it succeeds',
            },
            {
              text: 'The number of calls running at once; reserved sets aside and caps it, provisioned keeps them warm',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'aws-m7',
          guideHeading: 'Lambda and database connections',
          text: 'Lambda functions open connections to RDS and run out of them under load. Why, and what helps?',
          explanation:
            'One environment handles one request at a time, so it keeps one connection. A spike to 500 environments means 500 connections, while Postgres handles far fewer well. RDS Proxy keeps a pool to the database and shares it among all environments. Also open the connection outside the handler, so warm calls reuse it.',
          options: [
            {
              text: 'Lambda closes every connection after each call; turning on Multi-AZ keeps the connections open longer',
            },
            {
              text: 'Each environment holds its own connection, hundreds of connections in all; RDS Proxy pools them',
              isCorrect: true,
            },
            {
              text: 'RDS refuses connections from serverless code; moving the database into a public subnet fixes this',
            },
            {
              text: 'Connections leak during cold starts only; a larger memory size for the function stops the leak for good',
            },
          ],
        },
        {
          key: 'aws-m8',
          guideHeading: 'Visibility timeout and dead letters',
          text: 'SQS: what is the visibility timeout, and what happens to a message that keeps failing?',
          explanation:
            'A consumer receives a message, and it becomes invisible for the timeout. If the consumer deletes it in time, it’s done. If not, it reappears for another try. Set the timeout longer than the processing takes. With `maxReceiveCount`, a message that fails, say, five times moves to a dead-letter queue for a human to look at.',
          options: [
            {
              text: 'How long a message waits before its first delivery; a failing message is deleted after one try',
            },
            {
              text: 'How long the queue keeps a message at most; a failing message is sent back to the sender by email',
            },
            {
              text: 'How long a received message stays hidden; a failing one moves to a dead-letter queue after N tries',
              isCorrect: true,
            },
            {
              text: 'How long a consumer may stay connected; a failing message stops the queue until someone fixes it',
            },
          ],
        },
        {
          key: 'aws-m9',
          guideHeading: 'SNS, SQS and EventBridge',
          text: 'SNS, SQS and EventBridge: what does each one do, and when do you pick which?',
          explanation:
            'SQS: one queue, consumers pull at their own pace, good for spreading work. SNS: publish once, and every subscriber, such as several SQS queues, gets a copy. EventBridge: events with a structure are matched by rules and sent to targets, including events from AWS services and SaaS partners, with retries and replay.',
          options: [
            {
              text: 'SQS buffers work, SNS fans out copies, EventBridge routes events by rules',
              isCorrect: true,
            },
            {
              text: 'SQS stores files, SNS stores logs and EventBridge stores metrics; the data type decides',
            },
            {
              text: 'All three are the same queue at different prices; the cheapest one is always right',
            },
            {
              text: 'SQS is for mobile apps, SNS for websites and EventBridge for games; the client decides',
            },
          ],
        },
        {
          key: 'aws-m10',
          guideHeading: 'Partition keys',
          text: 'How do you choose a partition key for a DynamoDB table, and what goes wrong with a bad one?',
          explanation:
            'DynamoDB spreads items over partitions by the hash of the partition key, and each partition has a throughput limit. A key such as `userId` spreads load. A key such as `status` with three values, or today’s date, sends most traffic to one partition, which throttles while the table looks mostly idle.',
          options: [
            {
              text: 'Pick a key with many values used evenly; with a few hot values, one partition throttles',
              isCorrect: true,
            },
            {
              text: 'Pick the shortest attribute of the item; with a long one, every write costs twice as much',
            },
            {
              text: 'Pick the date of the item; with any other key, items can’t be sorted by time when they are read',
            },
            {
              text: 'Pick a random value for each read; with a fixed key, DynamoDB can’t find a row twice',
            },
          ],
        },
        {
          key: 'aws-m11',
          guideHeading: 'Sort keys and indexes',
          text: 'You need to find DynamoDB orders by customer and by status. What do a sort key and a global secondary index give you?',
          explanation:
            'With `customerId` as partition key and `createdAt` as sort key, one query returns a customer’s orders, newest first. A global secondary index copies items under another key, such as `status`, so “all pending orders” is a query, not a scan. Index reads are eventually consistent, and each index costs writes.',
          options: [
            {
              text: 'A sort key sorts the whole table by name, and an index makes every scan of the table free of cost',
            },
            { text: 'A sort key encrypts items, and an index keeps a backup in another region' },
            {
              text: 'Customer and a sort key list one customer’s orders; an index on status adds a second way in',
              isCorrect: true,
            },
            {
              text: 'Both only work with SQL queries, which DynamoDB translates into scans of the whole table',
            },
          ],
        },
        {
          key: 'aws-m12',
          guideHeading: 'Task role and execution role',
          text: 'In ECS, what is the difference between the task role and the task execution role?',
          explanation:
            'Your Node code uses the task role, for example to write to S3. The execution role is used by the ECS agent before your code starts: pull the image from ECR, fetch secrets for the container, and send logs to CloudWatch. Keeping them apart keeps both small.',
          options: [
            {
              text: 'The task role runs in the day and the execution role at night, so that each one has fewer permissions',
            },
            {
              text: 'The task role is for your code; the execution role lets ECS pull the image, read secrets and log',
              isCorrect: true,
            },
            {
              text: 'The task role is for Fargate and the execution role is for EC2; a service never uses both of them',
            },
            {
              text: 'The task role is for developers who deploy and the execution role is for users who call the API',
            },
          ],
        },
        {
          key: 'aws-m13',
          guideHeading: 'Health checks',
          text: 'What does a load balancer’s health check decide, and what should your `/health` endpoint check?',
          explanation:
            'Failing targets are taken out of rotation, and an Auto Scaling group or ECS replaces them. If `/health` also fails when a shared database is slow, all targets fail together and the load balancer has nothing left. Keep it shallow and fast; watch dependencies with metrics and alarms instead.',
          options: [
            {
              text: 'Whether the target is billed this month; check that the account has a valid payment method',
            },
            {
              text: 'Whether the code has tests; check that the test coverage of the project is above 80 percent',
            },
            {
              text: 'Whether the user is logged in; check the session cookie of the request and return its user id',
            },
            {
              text: 'Whether a target gets traffic; check that the process can serve, not every dependency it calls',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'aws-m14',
          guideHeading: 'Infrastructure as code',
          text: 'CloudFormation or CDK: what does each one give you, and what is drift?',
          explanation:
            'CloudFormation creates and updates resources from a template, as one stack with rollback. CDK lets you write that infrastructure in TypeScript with loops and functions, and synthesizes CloudFormation. If someone changes a resource in the console, the real state drifts from the template, and the next deploy may undo or fail on it.',
          options: [
            {
              text: 'A backup tool and a testing tool; drift is the time a backup takes to reach another region',
            },
            {
              text: 'Templates and code that turns into templates; drift is a change made by hand outside them',
              isCorrect: true,
            },
            {
              text: 'Two consoles for the same settings; drift is the delay before the console shows a new setting',
            },
            {
              text: 'Two billing reports; drift is the difference between the forecast and the final bill each month',
            },
          ],
        },
        {
          key: 'aws-m15',
          guideHeading: 'Rotating secrets',
          text: 'How do you rotate a database password in Secrets Manager without downtime?',
          explanation:
            'A rotation Lambda creates the new password, sets it in the database, tests it, and marks it current. With the alternating users strategy, two database users take turns, so the old password keeps working while apps pick up the new one. Apps should cache the secret briefly and fetch it again when a login fails.',
          options: [
            {
              text: 'Let rotation keep two valid passwords for a while, and have the app read the secret again on failure',
              isCorrect: true,
            },
            {
              text: 'Change the password in the database first and in the secret a day later, so that both match in the end',
            },
            {
              text: 'Restart the database with a new password at night; nobody uses the app between 2 and 4 a.m.',
            },
            {
              text: 'Never rotate it; a secret stored in Secrets Manager can’t leak and never needs a change',
            },
          ],
        },
        {
          key: 'aws-m16',
          guideHeading: 'Cognito',
          text: 'Cognito user pools and identity pools: what does each one do?',
          explanation:
            'The user pool is the login: sign-up, passwords, MFA, social logins, and JWTs that your API checks. An identity pool gives a signed-in user temporary AWS credentials, for example to upload to their own S3 folder directly. Many apps need only the user pool.',
          options: [
            {
              text: 'A user pool stores the users’ files, and an identity pool stores their photos in a separate bucket',
            },
            {
              text: 'A user pool is for admins, and an identity pool is for customers; they can’t be used together',
            },
            { text: 'A user pool sends marketing emails; an identity pool tracks clicks' },
            {
              text: 'A user pool signs users in and issues tokens; an identity pool trades them for AWS credentials',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'aws-m17',
          guideHeading: 'Alarms for a Lambda API',
          text: 'Which CloudWatch metrics and alarms would you set up first for an API on Lambda?',
          explanation:
            'Users feel errors and slow answers, so alarm on those: API Gateway 5xx, Lambda `Errors`, and a high percentile of `Duration`. `Throttles` shows that concurrency ran out. For queues, `ApproximateAgeOfOldestMessage` shows work falling behind. Averages hide the slow requests, so use percentiles.',
          options: [
            {
              text: 'The number of lines in each function and the size of each deployment package, checked weekly',
            },
            {
              text: 'The CPU temperature of the servers that run the functions, which AWS shows for each request',
            },
            {
              text: 'Errors and 5xx rates, p99 latency, throttles, and the age of messages in any queue',
              isCorrect: true,
            },
            { text: 'Who opened the console today and which pages they looked at' },
          ],
        },
        {
          key: 'aws-m18',
          guideHeading: 'Tracing',
          text: 'A request goes through API Gateway, Lambda, SQS and another Lambda. How do you follow it end to end?',
          explanation:
            'A trace links the spans of one request across services, with timings, so you see where time went. AWS now recommends OpenTelemetry, through the ADOT distribution, for sending traces to X-Ray; the X-Ray SDKs are in maintenance. Also put one id in every log line and message attribute, so logs can be joined too.',
          options: [
            {
              text: 'Compare the timestamps of all log lines by hand; every service writes the same clock time',
            },
            {
              text: 'Ask each service owner by chat when they saw the request, and draw the path on a whiteboard',
            },
            {
              text: 'Trace it with OpenTelemetry and X-Ray, and pass one correlation id through every log and message',
              isCorrect: true,
            },
            {
              text: 'Turn on debug mode in the console, which prints the full path of every request on the screen',
            },
          ],
        },
        {
          key: 'aws-m19',
          guideHeading: 'Private buckets behind CloudFront',
          text: 'How do you serve a private S3 bucket through CloudFront, so that nobody can read the bucket directly?',
          explanation:
            'With origin access control, CloudFront signs its requests to S3. The bucket policy allows `s3:GetObject` only for the CloudFront service principal with that distribution’s ARN as a condition. The bucket stays private, and every request goes through the CDN, with its caching, TLS and WAF.',
          options: [
            {
              text: 'Use origin access control and a bucket policy that allows only that distribution',
              isCorrect: true,
            },
            {
              text: 'Make the bucket public and give it a long random name, so that nobody can guess it',
            },
            {
              text: 'Put the bucket in a private subnet of the VPC, so that only CloudFront can reach the network',
            },
            {
              text: 'Copy every file into CloudFront once a day, so that the bucket can be deleted after each copy',
            },
          ],
        },
        {
          key: 'aws-m20',
          guideHeading: 'Step Functions',
          text: 'When is Step Functions the right tool instead of one Lambda that calls the next?',
          explanation:
            'A chain of Lambdas calling each other hides state, pays for waiting, and loses track on failure. A state machine stores where each run is, retries steps with backoff, waits for days without cost in Standard workflows, and shows every run visually. For short, high-volume flows, Express workflows are cheaper.',
          options: [
            {
              text: 'Always: one Lambda may never call another one directly under the rules of the account',
            },
            {
              text: 'Only for workflows with exactly two steps; three or more steps need a container on Fargate instead',
            },
            {
              text: 'Only when the code is written in Java, the single language that Step Functions can run as a step',
            },
            {
              text: 'When steps need retries, waits, branches or human approval, and you want to see where each run is',
              isCorrect: true,
            },
          ],
        },
      ],
    },
    {
      name: 'Senior',
      description: 'Networks, accounts, encryption, safe deploys',
      color: 'sand',
      guide: readGuide('aws/senior'),
      questions: [
        {
          key: 'aws-s1',
          guideHeading: 'Leaving a private subnet',
          text: 'A Lambda in a private subnet must call S3 and an external API. What does it need for each, and why is a NAT gateway not always the answer?',
          explanation:
            'A private subnet has no route to the internet. A NAT gateway gives it one, but you pay per hour and per GB that passes through. A gateway endpoint for S3 or DynamoDB is free and keeps that traffic inside AWS. Interface endpoints do the same for many other services, at a smaller price than NAT for heavy traffic.',
          options: [
            {
              text: 'A gateway endpoint for S3 and a NAT gateway for the API; S3 traffic then avoids NAT fees',
              isCorrect: true,
            },
            {
              text: 'A public IP on the function for both; a NAT gateway works for EC2 instances, never for Lambda',
            },
            {
              text: 'Nothing for either; private subnets reach the internet by default, and NAT only adds a second route',
            },
            {
              text: 'A VPN to the office for both; a NAT gateway can only send traffic to other AWS regions, not outside',
            },
          ],
        },
        {
          key: 'aws-s2',
          guideHeading: 'Access across accounts',
          text: 'How does a role in account A get access to a bucket in account B, and which side must allow it?',
          explanation:
            'Within one account, one allow is enough. Across accounts, the caller’s side must allow the call and the resource’s side must trust the caller. The other common pattern: B creates a role that trusts A, and A assumes it. Then all permissions live in B, and A gets B’s rules.',
          options: [
            {
              text: 'Only account A: a role may read any bucket in any account once its own policy names the bucket',
            },
            {
              text: 'Only account B: the bucket policy is enough, and the role in account A needs no policy at all',
            },
            {
              text: 'Both: A’s role needs a policy for the action, and B’s bucket policy must name A’s role',
              isCorrect: true,
            },
            {
              text: 'Neither: buckets in the same region are shared between all accounts that belong to one company',
            },
          ],
        },
        {
          key: 'aws-s3',
          guideHeading: 'Organizations and SCPs',
          text: 'What do AWS Organizations and service control policies add on top of IAM?',
          explanation:
            'Organizations groups accounts, gives one bill and lets you create accounts by code. A service control policy sets the maximum permissions for the accounts below it, for example “no regions outside the EU” or “nobody may turn off CloudTrail”. It grants nothing: IAM policies inside the account still have to allow each action.',
          options: [
            {
              text: 'A chat for the teams of each account, plus emojis that mark which policies were approved by a manager',
            },
            {
              text: 'Faster logins for the console, plus a cache that keeps each IAM policy in memory for one hour',
            },
            {
              text: 'A second password for every IAM user, plus a weekly report of all the logins made in each account',
            },
            {
              text: 'Central accounts and billing, plus limits that no one inside an account can pass, even its root',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'aws-s4',
          guideHeading: 'Permissions boundaries',
          text: 'What is a permissions boundary, and when do you need one?',
          explanation:
            'Developers often need to create roles for their Lambda functions. Without a boundary, they could create a role with admin rights and use it. A boundary policy attached to every role they create caps what those roles can ever do. The effective rights are the overlap of the role’s policies and the boundary.',
          options: [
            {
              text: 'A list of the IP addresses a role may use; you need it whenever a role is used from home',
            },
            {
              text: 'A ceiling on one user’s or role’s rights; you need it so developers can create roles safely',
              isCorrect: true,
            },
            {
              text: 'The time of day a user may log in; you need it for teams that work in several time zones',
            },
            {
              text: 'A limit on the size of a policy document; you need it when a policy grows past one page',
            },
          ],
        },
        {
          key: 'aws-s5',
          guideHeading: 'KMS and envelope encryption',
          text: 'How does KMS envelope encryption work, and what does a key policy control?',
          explanation:
            'The KMS key never leaves KMS. For each object, KMS generates a data key: you encrypt the data with the plain copy, throw it away, and store the encrypted copy with the data. To read, KMS decrypts the data key. The key policy decides who may use or manage the key, and every use is logged in CloudTrail.',
          options: [
            {
              text: 'KMS stores all your data inside its own servers and returns it on request; the key policy sets its price',
            },
            {
              text: 'KMS emails each user a private key that unlocks the data; the key policy sets how often emails go out',
            },
            {
              text: 'A KMS data key encrypts the data and is kept encrypted beside it; the key policy sets who uses it',
              isCorrect: true,
            },
            {
              text: 'KMS encrypts only the file names in S3 and leaves the content as it is; the key policy sets the file names',
            },
          ],
        },
        {
          key: 'aws-s6',
          guideHeading: 'Multi-AZ and read replicas',
          text: 'RDS Multi-AZ and a read replica: what does each one protect against, and what does each one not?',
          explanation:
            'A Multi-AZ instance keeps a standby in another zone, written synchronously, and fails over automatically; the standby serves no reads. A read replica is updated asynchronously, takes read traffic and may be a little behind. A `delete` without `where` is copied to both within seconds, so you still need backups.',
          options: [
            {
              text: 'Multi-AZ survives a lost zone with a standby; a read replica scales reads; neither undoes a delete',
              isCorrect: true,
            },
            {
              text: 'Multi-AZ makes queries faster in each zone, and a replica protects from deleted rows by keeping copies',
            },
            {
              text: 'Multi-AZ copies the database to another region, and a replica copies it to another cloud provider',
            },
            {
              text: 'Both are only labels in the console, so they protect against nothing and only change the price',
            },
          ],
        },
        {
          key: 'aws-s7',
          guideHeading: 'Aurora failover',
          text: 'An Aurora writer fails. What happens to the app’s connections, and what must the app do?',
          explanation:
            'The cluster endpoint is a DNS name. On failover, a replica becomes the writer and the name points to it. Connections to the old writer are gone. The app needs connection retries with backoff, must not cache the old IP for long, and must retry or fail cleanly the transactions that were in flight. RDS Proxy can hide much of this.',
          options: [
            {
              text: 'A reader is promoted, often within a minute; open connections break, so the app must reconnect',
              isCorrect: true,
            },
            {
              text: 'Nothing happens to the connections; Aurora moves them to the new writer without the app noticing',
            },
            {
              text: 'The whole cluster stops until a human starts it again, and the app must wait in read-only mode',
            },
            {
              text: 'The app must switch to a new database name, which Aurora sends to the developers by email',
            },
          ],
        },
        {
          key: 'aws-s8',
          guideHeading: 'Conditions and transactions in DynamoDB',
          text: 'DynamoDB: how do you make “book this slot only if it is still free” safe, and when do you need a transaction?',
          explanation:
            '`PutItem` with `attribute_not_exists(pk)` succeeds only for the first request; the second gets `ConditionalCheckFailedException`. When the booking and, say, the user’s booking counter must change together, `TransactWriteItems` writes up to 100 items all or nothing, with conditions on each.',
          options: [
            {
              text: 'Read the item first and write it if it was free; use a transaction for every single write',
            },
            {
              text: 'Lock the whole table during each booking; transactions are for reads, never for writes',
            },
            {
              text: 'A conditional write that fails if the item exists; a transaction for several items',
              isCorrect: true,
            },
            {
              text: 'Write it twice to be sure; transactions matter only when the table is in two regions',
            },
          ],
        },
        {
          key: 'aws-s9',
          guideHeading: 'Partial batch failures',
          text: 'Lambda reads an SQS batch of 10, and message 7 fails. What happens to the other nine, and how do you report partial failures?',
          explanation:
            'By default, a batch succeeds or fails as a whole. A throw puts all ten back, so nine good messages run again. With `ReportBatchItemFailures` turned on, the handler returns `{ batchItemFailures: [{ itemIdentifier }] }`, and only those come back. Handlers must still be idempotent, since delivery is at least once.',
          options: [
            {
              text: 'Only message 7 returns, and the other nine are always deleted, whatever the function returns',
            },
            {
              text: 'A throw returns all ten, none deleted; report only message 7 with `ReportBatchItemFailures`',
              isCorrect: true,
            },
            {
              text: 'All ten are deleted, and message 7 is lost unless the function writes it to a file by itself',
            },
            {
              text: 'The queue stops until message 7 is deleted by hand, and the other nine wait for that to happen',
            },
          ],
        },
        {
          key: 'aws-s10',
          guideHeading: 'FIFO queues',
          text: 'An SQS FIFO queue keeps order. What is a message group, and how does it limit throughput?',
          explanation:
            'Messages with the same `MessageGroupId`, such as one customer’s orders, are delivered in order, and the next one waits until the previous is done. Different groups run in parallel. One group for the whole queue means one message at a time. FIFO queues also deduplicate messages within five minutes.',
          options: [
            {
              text: 'A group is a copy of the queue in another zone; more groups make every single message arrive faster',
            },
            {
              text: 'A group is a set of consumers that share a password; more groups need more passwords, not more speed',
            },
            {
              text: 'A group is a time window of one minute; messages in the same minute arrive in a random order',
            },
            {
              text: 'Order holds within a group, which is handled one message at a time; more groups run in parallel',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'aws-s11',
          guideHeading: 'EventBridge retries and replay',
          text: 'An EventBridge rule’s target is down for an hour. What happens to the events, and how do you get them back?',
          explanation:
            'By default, EventBridge retries delivery with backoff for up to 24 hours. After that, an event without a dead-letter queue on the target is dropped. Archives keep events for a period you choose and let you replay them to the bus, for example after fixing a bug in the consumer.',
          options: [
            {
              text: 'The events are lost at once; EventBridge never retries, so the sender must publish each event again',
            },
            {
              text: 'Retries for up to a day, then the events are dropped unless a DLQ is set; archives allow replay',
              isCorrect: true,
            },
            {
              text: 'The events wait forever in the bus, and the target receives all of them in one batch when it is back',
            },
            {
              text: 'EventBridge sends the events to the account owner by email, and someone forwards them by hand',
            },
          ],
        },
        {
          key: 'aws-s12',
          guideHeading: 'Long workflows',
          text: 'Lambda durable functions or Step Functions: how does each one keep the state of a long workflow?',
          explanation:
            'Durable functions, launched at re:Invent 2025, let you write a workflow as normal code: completed steps are saved as checkpoints, and after a failure or a wait the function replays and skips them. Waits can last up to a year without paying for compute. Step Functions describes the flow as a separate state machine, with a visual view of every run.',
          options: [
            {
              text: 'Durable functions checkpoint steps in your code and replay; Step Functions keeps state in a machine',
              isCorrect: true,
            },
            {
              text: 'Both keep everything in the function’s memory, so neither one survives a restart of the environment',
            },
            {
              text: 'Durable functions save state in a local file, and Step Functions save it in the browser of the user',
            },
            {
              text: 'Neither keeps state; a long workflow must always run in one call that stays open for several days',
            },
          ],
        },
        {
          key: 'aws-s13',
          guideHeading: 'Gradual deploys',
          text: 'How do you deploy a new Lambda or ECS version to 10% of traffic first, and roll back automatically?',
          explanation:
            'For Lambda, an alias can send a share of calls to a new version; CodeDeploy automates the shift, for example 10% for 5 minutes, then all, and rolls back if a CloudWatch alarm fires. ECS has built-in blue/green, linear and canary deployments since 2025, with the same idea: shift, watch the alarms, and go back on errors.',
          options: [
            {
              text: 'Deploy to all users at once and ask 10% of them by email whether everything works',
            },
            {
              text: 'Create a second AWS account for each version, and move every tenth customer there by hand',
            },
            {
              text: 'Set the function’s memory to 10% for the new version, which also limits it to 10% of the traffic',
            },
            {
              text: 'Shift traffic in steps with a weighted alias or an ECS canary, and roll back when alarms fire',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'aws-s14',
          guideHeading: 'Secrets in containers',
          text: 'How do you get a secret into an ECS container without writing it into the task definition?',
          explanation:
            'The task definition holds only a reference, such as a Secrets Manager or Parameter Store ARN. When the task starts, ECS uses the execution role to read the value and passes it to the container as an environment variable. Anyone who can read the task definition sees the ARN, not the password. Secrets in images leak through every registry pull.',
          options: [
            {
              text: 'Bake it into the container image at build time, where it stays hidden from anyone who pulls it',
            },
            {
              text: 'Pass it as a command line argument, which ECS hides from every log and from the console',
            },
            {
              text: 'Reference the secret’s ARN in `secrets`; ECS fetches it at start with the execution role',
              isCorrect: true,
            },
            {
              text: 'Write it into the README of the repository, which only developers with access can read',
            },
          ],
        },
        {
          key: 'aws-s15',
          guideHeading: 'A leaked access key',
          text: 'An access key leaked to a public repository. What do you do in the first hour, and which logs show what it was used for?',
          explanation:
            'Bots scan public repositories within minutes. Removing the commit doesn’t help: the key is compromised. Deactivate it, give the app a new one or, better, a role. CloudTrail shows every API call with that access key id: look for new users, keys, instances in unusual regions, and changes to policies.',
          options: [
            {
              text: 'Delete the commit from the repository and keep the key; nobody could have copied it that fast',
            },
            {
              text: 'Wait for the next monthly bill, which lists every action that each access key performed that month',
            },
            {
              text: 'Deactivate and replace the key now, then search CloudTrail by its key id for every call it made',
              isCorrect: true,
            },
            {
              text: 'Change the console password of the user, which also blocks every access key that the user owns',
            },
          ],
        },
        {
          key: 'aws-s16',
          guideHeading: 'Security services',
          text: 'What do GuardDuty, Security Hub and IAM Access Analyzer each look for?',
          explanation:
            'GuardDuty reads CloudTrail, VPC flow logs and DNS logs and reports threats, such as a key used from an unusual country or an instance mining crypto. Security Hub collects findings from many services and checks your setup against standards. IAM Access Analyzer shows resources shared outside your account and permissions nobody uses.',
          options: [
            {
              text: 'GuardDuty: threats in activity; Security Hub: findings and settings; Access Analyzer: outside access',
              isCorrect: true,
            },
            {
              text: 'GuardDuty backs up data, Security Hub stores passwords, and Access Analyzer speeds up IAM logins',
            },
            {
              text: 'All three are one service with three names in different regions, and each finds the same problems',
            },
            {
              text: 'GuardDuty checks code style, Security Hub runs unit tests, and Access Analyzer reviews pull requests',
            },
          ],
        },
        {
          key: 'aws-s17',
          guideHeading: 'AWS WAF',
          text: 'What does AWS WAF protect a public API from, and what does it not protect from?',
          explanation:
            'WAF rules inspect HTTP requests: managed rule groups for SQL injection and cross-site scripting patterns, IP and country lists, and rate-based rules that block a client sending too much. It can’t know that user 5 may not read invoice 9, so authorization stays in your code. Shield handles network-level DDoS.',
          options: [
            {
              text: 'Every possible attack, so the API code needs no input checks or permission checks of its own',
            },
            {
              text: 'Only attacks from outside the region; requests from the same region pass without any check',
            },
            {
              text: 'Only slow requests; it blocks every request that takes longer than one second to arrive',
            },
            {
              text: 'Known attack patterns, bad bots and floods of requests; not broken authorization or logic bugs',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'aws-s18',
          guideHeading: 'Two tools for infrastructure',
          text: 'CDK and Terraform both manage the same account. What can go wrong, and how do you split the work between them?',
          explanation:
            'Each tool believes its state is the truth. If both manage a security group, every deploy of one reverts the other. Split by ownership, for example the network in Terraform and the app stacks in CDK, and share values such as subnet ids through SSM parameters or outputs, read-only on the other side.',
          options: [
            {
              text: 'Nothing: both tools merge their changes into one shared file, so they can never disagree',
            },
            {
              text: 'Both may change one resource and undo each other; give each resource exactly one owner tool',
              isCorrect: true,
            },
            {
              text: 'The account is locked when both are used, and AWS support must open it for each new deploy',
            },
            {
              text: 'Both tools double every resource, so the bill grows twice as fast as with only one of them',
            },
          ],
        },
        {
          key: 'aws-s19',
          guideHeading: 'Testing Lambda',
          text: 'How do you test Lambda code locally, and what can only a test in a real AWS account catch?',
          explanation:
            'Keep the logic in plain functions, test them fast with sample events, and fake the AWS clients. Tools such as SAM local or LocalStack get closer. But a missing IAM permission, a security group that blocks the database, a real event shape or a service limit only shows up in AWS, so run integration tests in a test account.',
          options: [
            {
              text: 'Lambda code can’t be tested locally at all, so every change goes straight to production for testing',
            },
            {
              text: 'Unit tests with sample events; only real AWS catches missing permissions, network rules and limits',
              isCorrect: true,
            },
            {
              text: 'Local tests catch everything, so a test in a real account only repeats the same results again',
            },
            {
              text: 'Test it in the browser console of AWS, which runs the code on your laptop and shows the output',
            },
          ],
        },
        {
          key: 'aws-s20',
          guideHeading: 'Debugging timeouts',
          text: 'A Lambda times out every few hours while calling another service. How do you find the cause?',
          explanation:
            'A trace or a log around each call shows which one hangs. Without its own timeout, an HTTP call waits until Lambda kills the whole function, and you learn nothing. A common cause is a kept-alive connection that the other side closed while the environment was idle. Set client timeouts, retry once on a reset, and alarm on timeouts.',
          options: [
            {
              text: 'Raise the function’s timeout to 15 minutes; a timeout every few hours always means the limit is too low',
            },
            {
              text: 'Move the code to another region; timeouts that come every few hours are caused by the region',
            },
            {
              text: 'Turn off all logs of the function; writing logs is what makes a function hang every few hours',
            },
            {
              text: 'Trace which call hangs every few hours, give it its own timeout, and check reused idle connections',
              isCorrect: true,
            },
          ],
        },
      ],
    },
    {
      name: 'Architecture',
      description: 'Compute, data, events, recovery, hosting',
      color: 'orange',
      guide: readGuide('aws/architecture'),
      questions: [
        {
          key: 'aws-a1',
          guideHeading: 'Choosing compute',
          text: 'Lambda, Fargate or EC2 for a new Node API: what decides it?',
          explanation:
            'Lambda fits traffic with peaks and quiet times, and pays nothing when idle; very steady high traffic can be cheaper in containers. WebSockets held for hours, big in-memory caches or very strict latency fit containers. Fargate removes server management; EC2 gives full control and the lowest price at scale, with the most work.',
          options: [
            {
              text: 'The programming language alone; Node APIs must run on Lambda, and every other language runs on EC2',
            },
            {
              text: 'The traffic shape, long connections, latency needs and the team; spiky and small suits Lambda',
              isCorrect: true,
            },
            {
              text: 'The color of the AWS console theme; dark mode means containers and light mode means Lambda',
            },
            {
              text: 'The age of the company; startups must use EC2 for the first year and only then move to Lambda',
            },
          ],
        },
        {
          key: 'aws-a2',
          guideHeading: 'Lambda Managed Instances',
          text: 'What are Lambda Managed Instances, and when would you choose them over normal Lambda?',
          explanation:
            'Launched at re:Invent 2025, they run your functions on EC2 instances in your account and VPC, while AWS handles provisioning, scaling and patching. You can pick instance types, such as Graviton, and use EC2 discounts such as Savings Plans. They suit steady, high-volume work; normal Lambda still suits spiky traffic that scales to zero.',
          options: [
            {
              text: 'A paid support plan where AWS engineers write your Lambda code; for teams without any developers',
            },
            {
              text: 'Lambda functions that run on your own laptop during tests; for debugging code without the cloud',
            },
            {
              text: 'Lambda on EC2 capacity in your account that AWS manages; for steady load or special hardware',
              isCorrect: true,
            },
            {
              text: 'A setting that keeps one copy of each function in every region; for apps with users worldwide',
            },
          ],
        },
        {
          key: 'aws-a3',
          guideHeading: 'Choosing a database',
          text: 'Aurora, DynamoDB or both: how do you choose for a new product?',
          explanation:
            'A new product with changing questions, reports and joins usually starts on Postgres, for example Aurora or RDS. DynamoDB shines when you know the access patterns and need steady speed at huge scale, such as sessions, carts or event data. Many systems use both: the relational core plus DynamoDB for one hot path.',
          options: [
            {
              text: 'Aurora for relational data and flexible queries; DynamoDB for known key lookups at any scale',
              isCorrect: true,
            },
            {
              text: 'Aurora for products in Europe and DynamoDB for products in America; data models don’t matter',
            },
            { text: 'DynamoDB for every product: SQL databases can’t serve more than 100 users' },
            {
              text: 'Aurora for images and videos, DynamoDB for text; the size of the files decides between the two',
            },
          ],
        },
        {
          key: 'aws-a4',
          guideHeading: 'Quizgrid on AWS',
          text: 'How would you host Quizgrid on AWS: React app, Express API and Postgres? Name the services and why.',
          explanation:
            'The built React files are static: S3 with CloudFront serves them fast and cheaply. Express is a long-running server with a connection pool, which fits a small Fargate service, for example with ECS Express Mode; Lambda would work too, with RDS Proxy. Postgres goes on RDS in private subnets. Keeping Neon is also fine.',
          options: [
            {
              text: 'React on S3 and CloudFront, Express on Fargate behind it, Postgres on RDS, secrets in Secrets Manager',
              isCorrect: true,
            },
            {
              text: 'React, Express and Postgres together on one Lambda function, which keeps the database in its memory',
            },
            {
              text: 'React on DynamoDB, Express on SQS and Postgres on CloudWatch, which together form a full stack',
            },
            {
              text: 'Everything on one EC2 instance in a public subnet with port 5432 open, the cheapest working setup',
            },
          ],
        },
        {
          key: 'aws-a5',
          guideHeading: 'One domain for app and API',
          text: 'A static React app and an API under one domain: how do CloudFront, S3 and the API fit together?',
          explanation:
            'CloudFront behaviors route by path. The default behavior serves the React files from a private bucket, with long caching for hashed assets. A `/api/*` behavior forwards to API Gateway or a load balancer, without caching and with cookies and headers passed on. One origin for the browser means no CORS, and cookies just work.',
          options: [
            {
              text: 'Two domains are required: CloudFront can never send requests to more than one origin',
            },
            {
              text: 'The API runs inside the S3 bucket as a static file, which CloudFront executes for each request',
            },
            {
              text: 'One CloudFront distribution, two origins: `/api/*` to the API, everything else to the bucket',
              isCorrect: true,
            },
            {
              text: 'React calls the API through a VPN from the browser, so CloudFront only serves the images',
            },
          ],
        },
        {
          key: 'aws-a6',
          guideHeading: 'Processing uploads',
          text: 'Users upload files that need processing. Design the flow from upload to a finished result.',
          explanation:
            'The browser uploads directly to S3. An S3 event goes to SQS, so bursts wait instead of failing. A Lambda or Fargate worker processes it, writes the result to S3, and updates a status row. The app polls the status or gets a push. A dead-letter queue catches files that keep failing, and the worker must be idempotent.',
          options: [
            {
              text: 'Upload through the API to the database as a base64 string, then process it in the same HTTP request',
            },
            {
              text: 'Presigned upload to S3, an event to a queue, a worker saves the result, the app reads a status',
              isCorrect: true,
            },
            {
              text: 'Email the file to a support address, where a person downloads it and processes it on their laptop',
            },
            {
              text: 'Keep the file in the browser’s local storage and process it there whenever the user opens the page',
            },
          ],
        },
        {
          key: 'aws-a7',
          guideHeading: 'Fan-out',
          text: 'One event must reach three services. Why put SNS or EventBridge in front of three SQS queues?',
          explanation:
            'With one shared queue, the services would steal messages from each other. With direct calls, the sender must know all three and fails when one is down. A topic or bus delivers a copy to each queue; a slow or broken consumer only builds up its own backlog, and a fourth service can subscribe later without changing the sender.',
          options: [
            {
              text: 'It makes the event three times smaller: each queue gets a third of its fields',
            },
            {
              text: 'It sorts the three services by priority, so the first service must finish before the next starts',
            },
            {
              text: 'It is required by AWS for every event; a single queue can’t ever have more than one consumer',
            },
            {
              text: 'The sender publishes once, and each service gets its own queue, pace, retries and dead letters',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'aws-a8',
          guideHeading: 'Front doors for Lambda',
          text: 'API Gateway REST API, HTTP API, a Lambda function URL or an ALB in front of Lambda: what decides it?',
          explanation:
            'REST APIs have API keys with usage plans, request validation, caching and direct WAF support. HTTP APIs cost less and cover routes, JWT auth and CORS. A function URL is free and gives one HTTPS endpoint with IAM or no auth. An ALB fits when you already run one for containers, or for steady high traffic.',
          options: [
            {
              text: 'The number of developers: one developer uses a URL, two use HTTP, three use REST, four use an ALB',
            },
            {
              text: 'Features versus price: REST has the most, HTTP costs less, a URL is simplest, ALB fits setups',
              isCorrect: true,
            },
            {
              text: 'The region: REST works only in the US, HTTP in Europe, URLs in Asia and ALB in every other region',
            },
            {
              text: 'Nothing: all four are the same product, and the console picks one at random for each function',
            },
          ],
        },
        {
          key: 'aws-a9',
          guideHeading: 'Many accounts',
          text: 'Why do companies use many AWS accounts, and how would you split them?',
          explanation:
            'A mistake or a breach in the dev account can’t touch production. Quotas and costs are counted per account. A common layout: a management account for the organization only, a security and log archive account, shared services, and per team separate dev, test and prod accounts. Control Tower can set this up.',
          options: [
            {
              text: 'An account is a hard border for access, limits and costs; split by environment, team and purpose',
              isCorrect: true,
            },
            {
              text: 'Each account gets its own free tier, so more accounts mean a smaller bill for the same company',
            },
            {
              text: 'One account can only hold ten resources, so a company needs a new account for every ten servers',
            },
            {
              text: 'Accounts exist only for billing; access, limits and errors are always shared across all of them',
            },
          ],
        },
        {
          key: 'aws-a10',
          guideHeading: 'Recovery strategies',
          text: 'Backup and restore, pilot light, warm standby, active-active: what does each recovery strategy cost and give?',
          explanation:
            'Backup and restore: copies in another region, hours to rebuild. Pilot light: data replicated, core pieces ready to start, tens of minutes. Warm standby: a smaller full copy running, scale it up in minutes. Active-active: both regions serve traffic, near-instant, at double cost and with hard data consistency questions.',
          options: [
            {
              text: 'All four cost the same and recover in the same time; they differ only in the names of the backups',
            },
            {
              text: 'They are four AWS services that must all be bought together, or none of them works at all',
            },
            {
              text: 'They are steps of one migration, done once when an app moves from one cloud provider to another',
            },
            {
              text: 'From cheap and slow to costly and instant: restore, keep data live, run a small copy, run two',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'aws-a11',
          guideHeading: 'Failing over to another region',
          text: 'How do you fail over to a second region with Route 53, and what about the data?',
          explanation:
            'Failover routing points a name at the primary while its health check passes and at the secondary when it fails. DNS only moves traffic: the data must be there already, with Aurora Global Database, DynamoDB global tables or S3 replication, which lag behind by seconds. Plan what is lost, how writes stop, and how you move back.',
          options: [
            {
              text: 'Route 53 copies the database to the second region during the failover, within a few seconds',
            },
            {
              text: 'The browser of each user chooses a region at random, so failover happens without any setup',
            },
            {
              text: 'For failover, health checks switch DNS to the second region; data must already be there',
              isCorrect: true,
            },
            {
              text: 'Failover needs a phone call to AWS, who move the app and its data to the new region by hand',
            },
          ],
        },
        {
          key: 'aws-a12',
          guideHeading: 'Where to cache',
          text: 'Where would you cache in an AWS app: CloudFront, API Gateway, ElastiCache or DAX? What fits where?',
          explanation:
            'Cache as close to the user as the data allows. CloudFront caches responses that many users share, at the edge. API Gateway REST APIs can cache responses per route. ElastiCache, Redis or Valkey, holds computed values, sessions and rate limits for your app. DAX sits in front of DynamoDB and answers reads in microseconds.',
          options: [
            {
              text: 'CloudFront for passwords, ElastiCache for images, DAX for emails; API Gateway caches every database',
            },
            {
              text: 'All four at once for every request; more cache layers mean more correct data',
            },
            {
              text: 'CloudFront for shared HTTP answers, ElastiCache for app data and sessions, DAX for DynamoDB reads',
              isCorrect: true,
            },
            { text: 'None; AWS caches everything itself, and a cache only raises the bill' },
          ],
        },
        {
          key: 'aws-a13',
          guideHeading: 'Tenants on AWS',
          text: 'A SaaS product serves 200 companies. One account per company, or shared resources with a tenant id? How do you isolate them?',
          explanation:
            'Pooling is cheaper and simpler to run, so most tenants share resources. Isolation then comes from the tenant id in every key, query and log, row-level security, and IAM conditions on tags. Separate accounts or stacks give the strongest isolation for customers who pay for it or need it by contract.',
          options: [
            {
              text: 'Share resources with a tenant id checked everywhere; give each strict company its own',
              isCorrect: true,
            },
            {
              text: 'One account per company in every case; sharing a database between companies is not allowed on AWS',
            },
            {
              text: 'Shared resources with no tenant id at all; each company is trusted to read only its own data',
            },
            {
              text: 'A new region for every company; regions are the only way to separate customers on AWS',
            },
          ],
        },
        {
          key: 'aws-a14',
          guideHeading: 'Connecting VPCs',
          text: 'Two VPCs need to talk, and later twenty. What changes between VPC peering and Transit Gateway?',
          explanation:
            'A peering connection joins two VPCs, and traffic can’t pass through one VPC to reach a third. Twenty VPCs that all talk need 190 connections. A Transit Gateway connects each VPC once to a central hub with route tables, which is easier to manage and audit, at a price per attachment and per GB.',
          options: [
            {
              text: 'Peering works only between two accounts of the same person, and Transit Gateway only between regions',
            },
            {
              text: 'Peering is for databases and Transit Gateway is for load balancers; neither one carries normal traffic',
            },
            {
              text: 'Nothing changes; twenty VPCs talk to each other by default once they are in the same organization',
            },
            {
              text: 'Peering links pairs and doesn’t chain; Transit Gateway is one hub that routes between them all',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'aws-a15',
          guideHeading: 'Login on AWS',
          text: 'Cognito, an outside identity provider or your own login: what would you choose for a new product on AWS?',
          explanation:
            'Passwords, MFA, resets, social logins and SAML for business customers are a lot of work to get right. Cognito is cheap and fits API Gateway and IAM well. Providers such as Auth0 or Clerk offer more features and better UX for a price. Building your own is rarely worth the risk.',
          options: [
            {
              text: 'Your own login always; outside services can read the passwords of every user they store',
            },
            {
              text: 'Cognito or a provider for most products; your own only with a strong reason and security skills',
              isCorrect: true,
            },
            {
              text: 'No login at all; AWS checks each visitor automatically by the IP address of the request',
            },
            {
              text: 'The root user’s password shared by all customers, which keeps the setup simple for everyone',
            },
          ],
        },
        {
          key: 'aws-a16',
          guideHeading: 'Observability on AWS',
          text: 'Which AWS services would you use for logs, metrics and traces, and where would OpenTelemetry fit?',
          explanation:
            'CloudWatch Logs and Metrics come with most services. Traces go to X-Ray, and CloudWatch Application Signals builds service views on top. AWS now recommends OpenTelemetry, through ADOT, for instrumentation; the X-Ray SDKs are in maintenance. Instrumenting with OpenTelemetry also keeps you free to send data to another tool later.',
          options: [
            {
              text: 'S3 for logs, Route 53 for metrics and IAM for traces, which together show how a request went',
            },
            {
              text: 'CloudWatch for logs and metrics, X-Ray for traces, and OpenTelemetry to instrument the code once',
              isCorrect: true,
            },
            {
              text: 'Only the AWS bill, which lists every request with its duration and the errors it caused',
            },
            {
              text: 'OpenTelemetry replaces all AWS services, so CloudWatch and X-Ray are turned off when you use it',
            },
          ],
        },
        {
          key: 'aws-a17',
          guideHeading: 'Well-Architected',
          text: 'What are the six pillars of the Well-Architected Framework, and how is a review used in practice?',
          explanation:
            'The pillars are operational excellence, security, reliability, performance efficiency, cost optimization and sustainability. A review walks through questions per pillar, such as “how do you back up data?”, marks high and medium risks, and ends with a short list of improvements. It is a structured conversation, not an exam.',
          options: [
            {
              text: 'Speed, beauty, price, fame, size and age; a review gives the app a grade for the company website',
            },
            {
              text: 'Six AWS regions that every app must run in; a review checks that the app is deployed in all six',
            },
            {
              text: 'Six certificates that each developer must pass; a review checks which ones the team members hold',
            },
            {
              text: 'Operations, security, reliability, performance, cost, sustainability; a review finds risks to fix next',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'aws-a18',
          guideHeading: 'From console to code',
          text: 'An app was built in one AWS account by clicking in the console. How do you bring it under infrastructure as code?',
          explanation:
            'CloudFormation can import existing resources into a stack, and its IaC generator can scan an account and write a template. Terraform has `import` blocks. Start with the most important parts, check that a plan shows no changes, then stop console changes and watch for drift. Rebuilding from scratch risks downtime and data.',
          options: [
            {
              text: 'Import the resources into CloudFormation or Terraform, then change them only through code',
              isCorrect: true,
            },
            {
              text: 'Delete everything and build it again by hand, more carefully this time, without any downtime',
            },
            {
              text: 'Take screenshots of every console page and keep them in the repository as the documentation',
            },
            {
              text: 'Leave it as it is; infrastructure as code works only for accounts that were created empty at the start',
            },
          ],
        },
        {
          key: 'aws-a19',
          guideHeading: 'Moving to AWS',
          text: 'How would you move a running app from Render and Neon to AWS without downtime?',
          explanation:
            'Run both stacks in parallel. Keep the new database in sync with logical replication or a migration service, and test the AWS stack with real traffic patterns. Lower the DNS TTL in advance, switch, and watch closely. The old stack stays ready for a quick move back until the new one has proved itself.',
          options: [
            {
              text: 'Stop the old app on Friday, copy everything over the weekend, and start the new one on Monday',
            },
            {
              text: 'Move the frontend first and leave the API and database on Render for good, which is enough',
            },
            {
              text: 'Run both stacks side by side, replicate the data, test, then switch DNS and keep a way back',
              isCorrect: true,
            },
            {
              text: 'Ask the users to export their data and import it again in the new app after the move is done',
            },
          ],
        },
        {
          key: 'aws-a20',
          guideHeading: 'When not to use AWS directly',
          text: 'When would you choose a simpler platform, such as Render or Vercel, over building on AWS directly?',
          explanation:
            'A platform handles builds, deploys, TLS, scaling and logs for a common stack, so a small team ships instead of running infrastructure. That is why Quizgrid runs on Render and Neon. AWS gives control, more services, compliance options and often lower cost at scale, at the price of much more setup and knowledge.',
          options: [
            {
              text: 'Never; simpler platforms can’t run Node, React or Postgres, so every real app needs AWS',
            },
            {
              text: 'Only above a million users; below that, building it yourself is always cheaper',
            },
            {
              text: 'Always; AWS can’t host web apps at all, only machine learning models and data warehouses',
            },
            {
              text: 'For a small team with a standard web app, when shipping fast matters more than control',
              isCorrect: true,
            },
          ],
        },
      ],
    },
    {
      name: 'Cost and performance',
      description: 'Pricing, hidden costs, tuning, caching',
      color: 'silver',
      guide: readGuide('aws/performance'),
      questions: [
        {
          key: 'aws-p1',
          guideHeading: 'Pricing models',
          text: 'On-demand, Savings Plans, Reserved Instances and Spot: how does each one price compute, and what does each one ask of you?',
          explanation:
            'On-demand has no commitment and the highest price. Savings Plans give a discount for committing to a dollar amount per hour for one or three years; Compute Savings Plans also cover Fargate and Lambda. Reserved Instances tie the discount to an instance family. Spot uses spare capacity at a large discount but can be reclaimed.',
          options: [
            {
              text: 'Pay as you go; commit to spend per hour; commit to an instance type; use spare capacity',
              isCorrect: true,
            },
            {
              text: 'All four cost the same per hour; they only differ in the support level you get from AWS',
            },
            {
              text: 'Pay per user; pay per developer; pay per region; pay per day, whatever the size of the instances',
            },
            {
              text: 'On-demand is for tests only, Savings Plans for databases only, Reserved for Lambda only, Spot for S3',
            },
          ],
        },
        {
          key: 'aws-p2',
          guideHeading: 'Spot',
          text: 'When is Spot a good fit, and what must your app handle when an instance is taken back?',
          explanation:
            'Spot instances can be interrupted with a two-minute notice when AWS needs the capacity. Stateless workers, CI runners, rendering and queue consumers handle that well: finish or checkpoint, let the message return, and continue on another instance. Spreading over several instance types and zones lowers the chance of losing many at once.',
          options: [
            {
              text: 'For the main database, which needs the cheapest servers; nothing must be handled, Spot never stops',
            },
            {
              text: 'For login servers, which must always be up; the app must buy the instance back at a higher price',
            },
            {
              text: 'For work that can stop and resume; it must handle a two-minute warning and restart elsewhere',
              isCorrect: true,
            },
            {
              text: 'For anything with a GPU; the app must email the users before the instance goes away at night',
            },
          ],
        },
        {
          key: 'aws-p3',
          guideHeading: 'Graviton',
          text: 'What does moving to Graviton (ARM) change in price and speed, and what can break?',
          explanation:
            'Graviton instances and arm64 Lambda functions cost less for the same size and often run Node faster. Plain JavaScript runs unchanged. Packages with native code, such as image or crypto libraries, need arm64 builds, and container images must be built for arm64 or as multi-arch images. Test before you switch.',
          options: [
            {
              text: 'Prices double and speed halves; nothing breaks, every program runs on every processor',
            },
            {
              text: 'Lower prices, often faster; native x86 binaries and single-arch images break',
              isCorrect: true,
            },
            {
              text: 'Nothing changes at all; Graviton is the old name of the same Intel processors with a new logo',
            },
            {
              text: 'Prices stay the same and only memory grows; every Node package must be rewritten in Rust first',
            },
          ],
        },
        {
          key: 'aws-p4',
          guideHeading: 'NAT gateway costs',
          text: 'Why can a NAT gateway cost more than the servers behind it, and how do you cut that cost?',
          explanation:
            'Each NAT gateway costs an hourly fee in each zone plus a fee for every GB it processes. A service that downloads a lot from S3 through NAT pays per GB for traffic that could be free. Gateway endpoints for S3 and DynamoDB cost nothing; interface endpoints help for other services. Lambda functions that need no VPC shouldn’t be in one.',
          options: [
            {
              text: 'It is billed per developer in the account; cut the cost by giving fewer people console access',
            },
            {
              text: 'It is billed per security group rule; cut the cost by merging all rules into a single big group',
            },
            {
              text: 'It is free in every region; the cost on the bill is a mistake that AWS support refunds on request',
            },
            {
              text: 'You pay per hour and per GB through it; cut the cost with gateway endpoints for S3 and DynamoDB',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'aws-p5',
          guideHeading: 'Data transfer',
          text: 'Which data transfer costs money on AWS: into AWS, out to the internet, between zones, between regions?',
          explanation:
            'Traffic from the internet into AWS is free. Traffic out to the internet is charged per GB after a small free amount. Traffic between availability zones costs a little in each direction, which adds up for chatty services and database replicas. Between regions it costs more. CloudFront often lowers the price of serving users.',
          options: [
            {
              text: 'Only data into AWS costs money; everything that leaves AWS is free, so downloads cost nothing',
            },
            {
              text: 'Data in is free; each GB out to the internet, across zones or across regions costs money',
              isCorrect: true,
            },
            {
              text: 'Nothing costs money; data transfer is always included in the price of the servers that send it',
            },
            {
              text: 'Only traffic between regions costs money; the internet and other zones are free in every case',
            },
          ],
        },
        {
          key: 'aws-p6',
          guideHeading: 'S3 storage classes',
          text: 'S3 storage classes and lifecycle rules: how do you store logs that are read often for a week and almost never after?',
          explanation:
            'Standard suits data that is read often. A lifecycle rule can move objects after some days to Standard-IA or Glacier Instant Retrieval, which cost less to store and more to read, and later expire them. Watch the minimum storage durations and retrieval fees. Intelligent-Tiering moves objects by itself when access patterns are unknown.',
          options: [
            {
              text: 'Standard first; a lifecycle rule moves them to a cheaper class, then deletes them',
              isCorrect: true,
            },
            {
              text: 'Glacier Deep Archive from the first day; reading logs in the first week is always free',
            },
            { text: 'Standard forever; objects can’t move between classes once they are written' },
            {
              text: 'One Zone storage in a second account, which is both the cheapest and the most durable option',
            },
          ],
        },
        {
          key: 'aws-p7',
          guideHeading: 'Lambda memory',
          text: 'How does Lambda memory affect CPU, speed and cost, and how do you find the best setting?',
          explanation:
            'Lambda gives CPU in proportion to memory, from 128 MB up to 10 GB; around 1.8 GB a function gets one full vCPU. You pay for memory times duration, so doubling memory can halve the time at the same price. The open-source Lambda Power Tuning tool runs your function at several settings and charts cost and speed.',
          options: [
            {
              text: 'Memory changes only the space for variables; CPU and price stay the same at every memory setting',
            },
            {
              text: 'More memory always costs more and is always slower: big environments start slowly',
            },
            { text: 'The best setting is always 128 MB, the cheapest and also the fastest one' },
            {
              text: 'CPU grows with memory, so more can finish faster for the same cost; measure with Power Tuning',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'aws-p8',
          guideHeading: 'Cold starts',
          text: 'How do you make cold starts of a Node Lambda shorter?',
          explanation:
            'Most of a Node cold start is loading and running code before the handler. A bundler such as esbuild drops unused code; importing single AWS SDK v3 clients instead of whole packages helps; lazy-load rare dependencies. More memory gives more CPU for the start. SnapStart doesn’t support Node zip functions. For strict needs, provisioned concurrency removes cold starts.',
          options: [
            {
              text: 'Turn on SnapStart for the zip package, which works for Node functions just like it does for Java',
            },
            {
              text: 'Add more layers with big libraries; layers load before the cold start begins',
            },
            {
              text: 'Bundle and tree-shake, import only the clients you use, and do less at start',
              isCorrect: true,
            },
            { text: 'Put the function in one file of 50,000 lines; one big file loads fastest' },
          ],
        },
        {
          key: 'aws-p9',
          guideHeading: 'Provisioned concurrency',
          text: 'When is provisioned concurrency worth its price?',
          explanation:
            'You pay for the environments kept ready, used or not, plus a lower rate for the calls. It pays off for a checkout or login API where a cold start would be felt, and on a schedule for known peaks. For a function that is idle most of the time, you pay for nothing; for background work, cold starts don’t matter.',
          options: [
            { text: 'Always: provisioned concurrency is free for the first year in every account' },
            {
              text: 'Only for functions that run once a month; rare calls need the most environments',
            },
            {
              text: 'When cold starts hurt users on a critical path and traffic is steady enough to use it',
              isCorrect: true,
            },
            { text: 'Only for background jobs; users never notice how long a request takes' },
          ],
        },
        {
          key: 'aws-p10',
          guideHeading: 'Reusing connections',
          text: 'Why should a Node Lambda reuse connections and SDK clients between calls, and how?',
          explanation:
            'Code outside the handler runs once per environment. An SDK client or a database pool created there survives between calls, and its connections stay open. The AWS SDK for JavaScript v3 keeps connections alive by default. Creating them inside the handler adds a TLS handshake, or a database login, to every request.',
          options: [
            {
              text: 'New TLS connections cost time each call; create clients outside the handler for warm calls',
              isCorrect: true,
            },
            {
              text: 'Reuse is forbidden by AWS, so every call must create and close its own clients inside the handler',
            },
            {
              text: 'Clients are reused only on Sundays, when traffic is low and the environments are kept for longer',
            },
            {
              text: 'Reuse only makes logs shorter, so it matters for the bill of CloudWatch and not for the speed',
            },
          ],
        },
        {
          key: 'aws-p11',
          guideHeading: 'DynamoDB capacity modes',
          text: 'DynamoDB on-demand or provisioned capacity: what decides it?',
          explanation:
            'On-demand charges per request and scales by itself, which suits new apps and bursty traffic. Provisioned capacity sets reads and writes per second, can auto scale, and is cheaper for steady load, with reserved capacity even more so. AWS cut on-demand prices by half in late 2024, so it is the default for many teams.',
          options: [
            {
              text: 'On-demand for tables with fewer than ten items, provisioned for every larger table in the account',
            },
            {
              text: 'On-demand for reads and provisioned for writes; a table always uses both modes at the same time',
            },
            {
              text: 'The region decides it: on-demand exists only in the US, and provisioned everywhere else',
            },
            {
              text: 'On-demand for spiky or unknown traffic; provisioned with auto scaling for steady, known load',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'aws-p12',
          guideHeading: 'Hot partitions',
          text: 'A DynamoDB table throttles although its total capacity is high. What is going on?',
          explanation:
            'Capacity is spread over partitions, and one partition serves at most about 3,000 reads and 1,000 writes per second. If one key, such as a popular product or today’s date, gets most traffic, it throttles while the rest of the table idles. Add a suffix to spread hot keys, cache hot reads, or rethink the key.',
          options: [
            { text: 'The table has too many items: DynamoDB throttles tables over a million rows' },
            {
              text: 'Traffic hits one partition key, and each partition has its own limit; spread the key',
              isCorrect: true,
            },
            { text: 'Old SDK versions cause it; newer ones never throttle' },
            {
              text: 'The table is in the wrong region; throttling disappears when the table moves closer to the users',
            },
          ],
        },
        {
          key: 'aws-p13',
          guideHeading: 'RDS storage and IOPS',
          text: 'What do RDS storage types and IOPS settings change, and when is the disk the bottleneck?',
          explanation:
            'gp3 volumes give a baseline of 3,000 IOPS and 125 MB/s whatever their size, and you can buy more separately; io2 is for heavy, steady IO. When queries wait on IO, CloudWatch shows a growing `DiskQueueDepth`, high read or write latency and IOPS at the limit, while CPU may look fine.',
          options: [
            {
              text: 'Only the color of the instance in the console; the disk never limits anything on RDS',
            },
            {
              text: 'How many reads and writes per second the disk does; watch queue depth and latency',
              isCorrect: true,
            },
            {
              text: 'The number of tables you may create; the disk starts to limit you above 100 tables',
            },
            {
              text: 'The SQL dialect of the engine; the disk slows down whenever queries use `join`',
            },
          ],
        },
        {
          key: 'aws-p14',
          guideHeading: 'Aurora Serverless v2',
          text: 'Aurora Serverless v2: how does it scale, and when is it cheaper or more expensive than a fixed instance?',
          explanation:
            'Capacity is measured in Aurora capacity units, each with about 2 GB of memory and matching CPU, and changes in half-unit steps within seconds. A minimum of 0 lets idle databases pause. Per hour, a capacity unit costs more than the same size as a fixed instance, so steady busy databases are cheaper on provisioned instances.',
          options: [
            {
              text: 'It adds a new database each hour; it is always cheaper, whatever the load on the database is',
            },
            {
              text: 'It never scales after creation; it is cheaper only on weekends, when AWS lowers all prices',
            },
            {
              text: 'It scales only the disk, not CPU or memory; it is more expensive only for empty databases',
            },
            {
              text: 'In small steps of capacity units with the load, even to zero; cheaper only for uneven load',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'aws-p15',
          guideHeading: 'CloudFront and the bill',
          text: 'How does CloudFront lower both the load on your servers and your bill, and what decides the cache hit rate?',
          explanation:
            'A request answered at the edge costs no origin CPU, and transfer from AWS origins to CloudFront is free. Every header, cookie or query parameter in the cache key splits the cache, so include only what changes the answer. Long TTLs with hashed file names such as `app.3f9a.js` give a high hit rate and instant updates.',
          options: [
            {
              text: 'Cached answers never reach the origin; the hit rate is decided by the cache key and TTLs',
              isCorrect: true,
            },
            {
              text: 'It compresses the servers themselves; the hit rate is decided by the number of developers on the team',
            },
            {
              text: 'It moves your database to the edge; the hit rate is decided by the size of the largest table in it',
            },
            {
              text: 'It doubles every request for safety; the hit rate is decided by how often the AWS bill is paid',
            },
          ],
        },
        {
          key: 'aws-p16',
          guideHeading: 'CloudWatch Logs costs',
          text: 'Why can CloudWatch Logs become one of the biggest lines on the bill, and what do you change?',
          explanation:
            'Ingestion is charged per GB, and debug logs in production, full request bodies or one line per loop add up fast. Log groups keep data forever unless you set a retention period. Use log levels, sample noisy logs, set retention, and use the Infrequent Access class or S3 for logs you rarely search.',
          options: [
            {
              text: 'Each log line is checked by a person at AWS; you change it by writing logs only in capital letters',
            },
            {
              text: 'Logs are billed per developer who reads them; you change it by sharing one console login in the team',
            },
            {
              text: 'You pay per GB of logs written and stored, forever by default; change levels, retention and class',
              isCorrect: true,
            },
            {
              text: 'Logs are free, but the console charges for each search; you change it by never searching the logs',
            },
          ],
        },
        {
          key: 'aws-p17',
          guideHeading: 'Costs per team',
          text: 'How do you find out which team or feature costs what on AWS?',
          explanation:
            'Accounts give the clearest split. Inside an account, tags such as `team` and `feature` must be activated as cost allocation tags; then Cost Explorer and the cost and usage data can group by them. Enforce tags in infrastructure code or with tag policies, because untagged resources end up in an “unknown” pile.',
          options: [
            {
              text: 'Divide the total bill by the number of teams; every team uses the same amount',
            },
            { text: 'Ask each team to guess its share at the end of the month' },
            {
              text: 'Use one account and one tag for everything, so the bill stays as short and simple as possible',
            },
            {
              text: 'Separate accounts, cost allocation tags on every resource, then group costs by them',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'aws-p18',
          guideHeading: 'Finding a cost jump',
          text: 'Cost Explorer shows a sudden jump yesterday. How do you find the cause, and how do you hear about it sooner next time?',
          explanation:
            'Drill down: which service, which usage type, such as NAT bytes or log ingestion, which region, which tag. CloudTrail shows who created or changed the resource. Next time, Cost Anomaly Detection learns normal spending and alerts on unusual jumps, and budgets with forecasts warn before the month ends.',
          options: [
            {
              text: 'Wait for the end of the month, when AWS sends a letter that explains every change on the bill',
            },
            {
              text: 'Group by service, usage type, region and tag, check CloudTrail; turn on Cost Anomaly Detection',
              isCorrect: true,
            },
            {
              text: 'Delete the newest resources in each region; the newest one always causes a jump',
            },
            {
              text: 'Call the bank and stop the payment, which also stops the resources that caused the jump',
            },
          ],
        },
        {
          key: 'aws-p19',
          guideHeading: 'A small app that costs too much',
          text: 'A small app with little traffic costs $150 a month on AWS. Which parts usually cause that, and what is cheaper?',
          explanation:
            'Each NAT gateway, load balancer, database instance and public IPv4 address bills every hour, with or without traffic, and a Multi-AZ database doubles its part. For a small app: Lambda with API Gateway, no NAT, a small or serverless database that can pause, CloudFront for static files, or a simpler platform.',
          options: [
            { text: 'The number of users: AWS charges a fee per visitor, even on the home page' },
            { text: 'The length of the domain name: longer names cost more per month in Route 53' },
            {
              text: 'Always-on parts: NAT gateways, a load balancer, a database left running; go serverless or smaller',
              isCorrect: true,
            },
            {
              text: 'The programming language: Node apps are billed at twice the price of Java apps',
            },
          ],
        },
        {
          key: 'aws-p20',
          guideHeading: 'Slow requests at the tail',
          text: 'An API on Lambda answers in 50 ms on average but 2 seconds at the 99th percentile. Where do you look?',
          explanation:
            'An average hides the slow tail, and one in a hundred is a lot of users. Look at traces of the slowest requests: `Init Duration` in the logs marks cold starts; a slow database or partner API, a retry after a timeout, throttling, or a new TLS connection each add their own delay. Fix the biggest cause, then measure again.',
          options: [
            {
              text: 'At the slow requests: cold starts, slow downstream calls, retries, throttling, new connections',
              isCorrect: true,
            },
            {
              text: 'Nowhere: the average is what users feel, so the slowest percent of the requests can be ignored',
            },
            {
              text: 'At the color scheme of the frontend: dark pages make the API slower at night',
            },
            {
              text: 'At the size of the source code: each extra file adds one second to every request',
            },
          ],
        },
      ],
    },
  ],
};
