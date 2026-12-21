## Calls over a network

### A call is not a function

A function call returns or throws, in nanoseconds. A network call:

- takes milliseconds, sometimes seconds;
- can fail halfway, or succeed while the answer gets lost;
- talks to code that another team deploys on its own schedule.

The classic “fallacies of distributed computing” say it short: the network is not reliable, not fast, not free, and it changes.

### Timeouts and unknown results

After a timeout there are three possibilities, and they look the same to the caller:

1. The request never arrived.
2. It arrived and failed.
3. It ran, and only the answer was lost.

So a retry must be safe to repeat (an idempotency key), or you must be able to ask the other side what happened.

Every call needs a timeout, or a hanging dependency holds your threads, connections and memory until you fall over too. Along a chain, inner calls get less time than outer ones: pass the remaining **deadline** along, so nobody works on an answer that the caller has given up on.

### Retries

Retries help with short failures and hurt during overload. If three layers retry three times each, one request becomes 27 calls, just when the service is struggling.

| Tool         | What it does                                                  |
| ------------ | ------------------------------------------------------------- |
| Backoff      | Waits longer after each failure: 100 ms, 200 ms, 400 ms…      |
| Jitter       | Adds randomness, so thousands of clients don’t retry together |
| Retry budget | Allows retries only for a share of traffic, such as 10%       |

Retry in one layer, not in all of them.

### Circuit breakers

A circuit breaker watches calls to a dependency:

```text
closed  → calls go through; failures are counted
open    → after too many failures, calls fail at once for a while
half-open → a few test calls; success closes it, failure opens it again
```

The sick service gets time to recover, and your threads don’t wait for nothing. It hurts when it counts the wrong errors: a `400` caused by your own bad input is not the other service’s fault. One breaker for many endpoints can also cut off healthy ones.

### Backpressure

If a producer sends 1,000 items a second and the consumer handles 800, the rest piles up in memory, queues or connections until something breaks. Backpressure lets the slow side slow down the fast side:

- bounded queues that refuse new work when full;
- `429` or `503` answers that tell clients to wait;
- consumers that pull work instead of getting it pushed;
- Node streams, which pause the source when the target is full.

## Consistency

### Strong and eventual

| Strong consistency                          | Eventual consistency               |
| ------------------------------------------- | ---------------------------------- |
| Every read sees the latest write            | Copies catch up after a short time |
| Slower, may refuse requests during failures | Faster, keeps answering            |
| Bank balance, bookings, stock counts        | Likes, comments, view counts       |

With eventual consistency, your new comment may show on your phone and appear on your laptop a second later.

### CAP and PACELC

**CAP:** when the network splits the nodes into groups, a system must choose:

- **Consistency:** some nodes refuse requests, so nobody reads old data.
- **Availability:** all nodes answer, some with old data.

Splits are not optional, networks fail. When there is no split, nothing forces the choice. “Pick two of three” is misleading for that reason.

**PACELC** adds the normal case: if Partition, choose Availability or Consistency; Else, choose Latency or Consistency. Waiting for copies in other regions makes writes consistent and slow; answering from the nearest copy is fast and maybe stale.

### Guarantees for one user

Users rarely care that others see their change a second later. They do care about two things:

- **Read your own writes:** after saving, a reload shows the change.
- **Monotonic reads:** a refresh never shows older data than before.

Read from the primary for a few seconds after a user writes, or remember the version they last saw and only read from copies that have it.

### Exactly once

If a consumer handled a message but its acknowledgement got lost, the sender can’t tell this apart from a lost message, so it sends again. True exactly-once delivery is impossible. What systems offer is:

```text
at-least-once delivery + deduplication = the effect happens once
```

For example, store the message id in the same transaction as the work, with a unique index on it.

### Time and order

Clocks on different machines drift by milliseconds or seconds, and NTP can move a clock backwards. An effect can then look older than its cause.

- One writer gives one order: a database sequence, a partition of a log.
- **Logical clocks**, such as Lamport clocks, count events instead of seconds: each node increases its counter and takes the higher one when it receives a message.

## Working together

### Sagas

Two-phase commit locks data in every participant until a coordinator decides. If the coordinator fails, everyone waits, and most external APIs, such as payment providers, can’t take part anyway.

A **saga** is a chain of local transactions, each with an undo step:

| Step              | Undo step         |
| ----------------- | ----------------- |
| Create the order  | Cancel the order  |
| Charge the card   | Refund the charge |
| Reserve the stock | Release the stock |

If step 3 fails, steps 2 and 1 are undone in reverse order.

- **Orchestration:** one coordinator knows the steps, their state and the undo steps. Easy to follow and change; one more thing to run.
- **Choreography:** each service reacts to events. Loose coupling, but nobody sees the whole flow, and failures halfway are hard to trace.

### Leaders and quorums

Some work needs exactly one owner: a scheduled job, the writer of a partition. **Leader election** picks it. Danger: a leader that paused or lost the network may not know it was replaced and keep writing. A **fencing token**, a number that grows with each new leader, lets storage reject writes with an older number.

A **quorum** is a majority. It stops two halves of a split network from both deciding.

| Nodes | Majority | Failures it survives |
| ----- | -------- | -------------------- |
| 3     | 2        | 1                    |
| 4     | 3        | 1                    |
| 5     | 3        | 2                    |

The fourth node adds cost and no safety, so such clusters have 3, 5 or 7 nodes.

### Caches on many servers

When several servers cache the same data:

1. A **time to live** sets the upper limit for how old data can be.
2. A message such as “product 42 changed” lets each server drop its copy at once.
3. Messages can arrive late or get lost, so keep the time limit too.

Decide per kind of data how old it may be: a price in a cart must be fresh, a product description can be minutes old.

## Events

### Changing an event

Events are an API, and you often don’t know all their consumers.

| Change                   | Safe?                                   |
| ------------------------ | --------------------------------------- |
| Add an optional field    | Yes, if consumers ignore unknown fields |
| Rename or remove a field | No, consumers break, maybe days later   |
| Change a field’s meaning | No, and it is the hardest one to notice |

For breaking changes, publish a second version beside the first until every consumer has moved. A schema registry can check each change automatically.

### Event sourcing

Instead of the current state, store every change:

```text
AccountOpened   { id: 7 }
MoneyDeposited  { id: 7, amount: 100 }
MoneyWithdrawn  { id: 7, amount: 30 }
→ balance 70
```

You can rebuild any past state and add new views later. The price: every query needs a projection built from the events, old events must stay readable forever, and most developers find the model unfamiliar. Worth it when history and audits are central, such as money or legal records.

### CQRS

Command Query Responsibility Segregation: writes and reads use different models.

- The **write side** checks the rules on a model built for changes.
- **Read models** are built for screens: often denormalized, sometimes in another store such as a search index, updated from events.

A read replica gives more copies of the same tables. CQRS gives different shapes, with a delay between write and read to handle.

## Check yourself

Say the answer out loud, then open it.

- Your service calls a partner with a 30-second timeout, and your own users give up after 10 seconds. What is wrong?

  The inner timeout is longer than the outer one. Use the remaining deadline, a few seconds at most.

- A payment call timed out, and your code tries again with a new request id. What can happen?

  The customer is charged twice. Retry with the same idempotency key.

- A cluster of 2 nodes loses one. Can it still decide?

  No. The majority of 2 is 2. That’s why clusters have 3 or more nodes.

- A consumer processes each message, then crashes before it acknowledges. What happens next, and what must the consumer do?

  The message is delivered again. The consumer must notice the duplicate, for example by its id.

- You renamed `total` to `amount` in an event. Which consumers break, and when?

  Every consumer that reads `total`, also later when old events are replayed. Add the new field and keep the old one for a while.
