## Targets

### SLI, SLO and SLA

| Term | What it is                             | Example                                               |
| ---- | -------------------------------------- | ----------------------------------------------------- |
| SLI  | An indicator you measure               | Share of requests answered without error under 300 ms |
| SLO  | Your own target for it over a period   | 99.9% of requests in a 30-day window                  |
| SLA  | A promise to customers, with a penalty | 10% credit if availability drops below 99.5%          |

The SLA is looser than the SLO, so there is room to react before money is lost.

### Error budgets

100% is the wrong target. Users can’t tell 99.99% from 100%, because their own Wi-Fi fails more often, and each extra nine costs much more than the one before.

With an SLO of 99.9%, the remaining 0.1% is the **error budget**: room for deploys, experiments and migrations.

- Budget left: ship features at full speed.
- Budget used up: stop risky releases and work on reliability until it recovers.

The budget turns “move fast or be careful?” from an argument into a number.

### Counting nines

| Availability | Downtime per 30-day month | Per year   |
| ------------ | ------------------------- | ---------- |
| 99%          | 7.2 hours                 | 3.65 days  |
| 99.9%        | 43 minutes                | 8.8 hours  |
| 99.99%       | 4.3 minutes               | 53 minutes |

In 4 minutes nobody gets paged, logs in and fixes anything. A fourth nine means every failure is handled automatically: redundant parts, failover, safe deploys.

## Knowing something is wrong

### Alerts

A page should mean “users are hurting now, act now”.

- Alert on **symptoms**: errors or slow requests that burn the error budget much faster than normal.
- Put **causes** such as CPU, disk or queue length on dashboards, or in a ticket for the next day.

A server at 90% CPU that answers fast is fine. Alerts that fire for nothing teach people to ignore alerts.

### The four golden signals

From Google’s SRE book. If you can watch only four things, watch these:

| Signal     | Question it answers                                 |
| ---------- | --------------------------------------------------- |
| Latency    | How long do requests take? Count failed ones apart. |
| Traffic    | How much demand is there?                           |
| Errors     | What share of requests fails?                       |
| Saturation | How close is the most limited resource to full?     |

## Incidents

### During an incident

1. **Declare it** and name one incident lead, who coordinates and decides.
2. **One channel** for everyone, with a running timeline.
3. **Stop the harm first:** roll back, turn off a flag, add capacity. The deep cause can wait.
4. **Communicate:** someone updates support and users at fixed times, also when there is nothing new.

Everyone debugging alone, in silence, makes incidents longer.

### Postmortems

A good postmortem has:

- a timeline: what happened when;
- the impact: how many users, for how long;
- the causes: what made it possible, usually several things;
- what went well;
- a few actions, each with an owner and a date.

It blames no one. If people fear punishment, they hide the details that explain the failure. The useful question is “why did the system let this happen?”

## Deploys

### Deploy strategies

| Strategy   | How it works                                           | Cost                                          |
| ---------- | ------------------------------------------------------ | --------------------------------------------- |
| Rolling    | Replaces copies one by one                             | Old and new versions run together for a while |
| Blue-green | A second full setup; traffic flips at once             | Double the servers during the switch          |
| Canary     | A small share of traffic goes to the new version first | Needs good metrics to compare the two         |

### Rollback or fix forward

Rolling back to the last good version is usually the fastest way to stop the harm. It fails when the new version did something the old one can’t handle:

- a migration dropped a column or wrote data in a new format;
- emails, payments or webhooks already went out.

That is why schema changes come in steps that both versions understand (expand, then contract), and why side effects sit behind flags.

### Deploy is not release

- **Deploy:** the code goes to production, switched off.
- **Release:** a flag turns it on, for 1%, then 10%, then everyone.

Turning a release off takes seconds and needs no deploy. Deploys become small, frequent and boring, and a launch doesn’t depend on a risky deploy that day.

## Failing well

### Graceful degradation

Decide in advance which parts are essential and which are extras. An extra that fails gets a short timeout and a fallback:

| Part fails        | Fallback                                    |
| ----------------- | ------------------------------------------- |
| Recommendations   | Bestsellers from a cache, or hide the block |
| Reviews           | “Reviews are not available right now”       |
| Shipping estimate | A general range such as “3 to 5 days”       |

Search and checkout keep working. A page that waits 30 seconds for an extra sells nothing.

### Recovery targets

- **RPO**, recovery point objective: how much data you may lose, measured in time.
- **RTO**, recovery time objective: how long the restore may take.

| Targets                   | Typical setup                                 |
| ------------------------- | --------------------------------------------- |
| RPO 24 hours, RTO 1 day   | Nightly backups                               |
| RPO 5 minutes, RTO 1 hour | Continuous log archiving, a practiced restore |
| RPO near 0, RTO minutes   | A replica that takes over automatically       |

A backup you never restored is a hope, not a backup.

### Losing a region

Surviving the loss of a whole cloud region needs:

- data copied to another region;
- enough capacity there, or a plan to start it quickly;
- a way to move traffic, such as DNS or a global load balancer;
- regular practice.

That costs money and complexity. Many products choose several **availability zones** in one region instead, which covers the common failures much cheaper.

### Single points of failure

Go through each box and arrow and ask “what if this disappears?” Typical ones:

- one database primary, one load balancer, one region;
- one DNS provider, one expired certificate;
- the one person who knows how deploys work.

Then decide which ones are worth a second copy.

### Load shedding

An overloaded server that tries to serve everyone serves no one in time. Rejecting some requests early with `503` or `429` keeps the rest fast. Drop in order of value:

1. prefetches, background jobs and crawlers;
2. retries;
3. anonymous browsing;
4. last: logins, carts and checkouts.

### Planning for a peak

For a known peak such as Black Friday:

1. Load test with realistic traffic to find what breaks first.
2. Add capacity ahead and warm the caches. Automatic scaling takes minutes and doesn’t help a database or a partner’s rate limit.
3. Freeze risky deploys for the period.
4. Agree which extras to turn off, and who is on call.

### Chaos engineering

Breaking things on purpose, as an experiment:

1. Predict: “If one database replica dies, requests keep working.”
2. Break it, in staging or for a small share of traffic, during working hours.
3. Watch, and stop at once if users are hurt.

It needs clear monitoring and a stop button first. Without them, it only creates outages.

## People and money

### Cloud cost

- Tag every resource with its team, and show each team its own costs.
- Set budget alerts that fire when costs jump.

Servers are rarely the surprise. These are: traffic out of the cloud, NAT gateways, log and metric volume, and test environments nobody turned off.

### On call

A sustainable rotation has:

- enough people that each shift comes rarely;
- few pages, each of which needs a human;
- a runbook for every alert;
- time after a bad night to rest.

Signs that it is broken: the same page every week without a fix, tired people, and one person who has to solve every real problem.

### Toil

Toil is manual, repeated work that grows with usage and teaches nothing: restarting a stuck job by hand, copying data for each new customer, rotating keys manually.

Automate it when the time per month, plus the risk of mistakes, is higher than the cost of the automation.

## Check yourself

Say the answer out loud, then open it.

- Your SLA promises 99.9%, and your SLO is also 99.9%. What is the problem?

  No room to react. Every miss of the internal target already costs money.

- An alert fires every night at 2 a.m. when a backup runs, and nobody does anything. What do you change?

  Delete or fix the alert. A page that needs no action teaches people to ignore pages.

- A deploy dropped a column, and the deploy has a bug. Can you roll back?

  Not safely. The old code expects the column. Fix forward, and next time drop columns in a later step.

- Your backups run every night, and nobody has ever restored one. What is the RTO?

  Unknown. Restore one into a test database and time it.

- The database is the limit on Black Friday. Does automatic scaling of the app servers help?

  No. More app servers send more load to the same database.
