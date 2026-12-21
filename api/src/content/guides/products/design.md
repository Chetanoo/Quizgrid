## The method

### The first five minutes

A design task is vague on purpose. Asking good questions is part of what is graded.

1. **Features:** what must it do, and what not? Custom links? Expiry? Statistics?
2. **Scale:** how many users, how many reads and writes, how much data?
3. **Scope:** agree on a small core and write it down where both of you can see it.

Only then draw boxes. Designing before you know the numbers means designing for the wrong system.

### Requirements besides features

Often called non-functional requirements. They decide the design more than the features do.

| Question                             | Changes                                      |
| ------------------------------------ | -------------------------------------------- |
| How many requests and how much data? | Caches, splitting data, number of servers    |
| How fast must answers be?            | Caches, regions, what runs in the background |
| How bad is a short outage?           | Copies, failover, cost                       |
| May users see slightly old data?     | Strong or eventual consistency               |
| What does it cost per user?          | Which managed services are affordable        |

A booking needs one place that decides; a like counter may be seconds behind.

### Rough numbers

Turn users into requests and storage:

```text
10 million users × 5 actions a day = 50 million actions a day
50 million ÷ ~100,000 seconds      = ~500 requests a second on average
peak (× 2 to 3)                    = ~1,500 requests a second
storage = items × size × years
```

Numbers worth knowing by heart:

| Thing                           | Roughly       |
| ------------------------------- | ------------- |
| Seconds in a day                | 86,400 (~10⁵) |
| Read from memory                | 100 ns        |
| Read from an SSD                | 100 µs        |
| Round trip inside a data center | 0.5 ms        |
| Round trip across an ocean      | 100 ms        |

### Finding what breaks first

When the interviewer says “now 100 times more users”, go through each part with the new numbers:

1. Stateless app servers usually scale by adding copies.
2. Parts with state break first: database writes, connection limits, one hot key, one queue.
3. Name the first limit, then the fix: a cache for reads, a queue for spikes, splitting the data.
4. Then look for the next limit.

### Ending well

End with a short summary: the main decisions and their trade-offs. Then name the weak points yourself: “One database is the limit around X writes a second; then I would split it by user. Monitoring would watch Y.” Every design has limits, and the interviewer sees them anyway. Naming them shows judgment.

## Short links

### Unique codes

Several servers must create short codes that never collide:

- **Counter in blocks:** each server takes a block of, say, 1,000 numbers from a shared counter and hands them out from memory. Base 62 (`a–z`, `A–Z`, `0–9`) turns a number into a short code; 7 characters give about 3.5 trillion codes.
- **Random codes:** fine if a unique index rejects the rare duplicate and you try again.
- **Shortened hashes** of the long URL collide, and the same URL always gets the same code.

### Caching reads

Reads outnumber writes by far, so most clicks never reach the database:

1. A CDN answers popular links at the edge.
2. A shared cache such as Redis sits in front of the database.
3. On delete, purge both, or the link keeps working.

Redirect with **302**, not 301. A 301 is permanent: browsers keep it, you can’t take it back, and you don’t see those clicks.

## Court booking

### One slot, one booking

Two people press “Book” in the same second. A check in code (“is it free?”) followed by an insert lets both pass. The check must be part of the write:

```sql
create unique index on bookings (court_id, starts_at);
-- the second insert fails with a unique violation
```

For overlapping time ranges, an exclusion constraint does the same. The loser gets a clear message and the free slots.

### Holding a slot

While the user pays, hold the slot with an end time:

```sql
insert into holds (court_id, starts_at, user_id, held_until)
values ($1, $2, $3, now() + interval '10 minutes');
```

Queries treat holds whose `held_until` has passed as free, so a closed tab frees the slot by itself. A paid hold becomes a booking. Never keep a database transaction open while a person is on a payment page.

## Checkout

### When the payment doesn’t answer

A timeout says only that no answer arrived. The charge may have happened.

1. Keep the order as `pending`.
2. Retry with the **same idempotency key**, so the provider returns the first result instead of charging twice.
3. Confirm with the provider’s webhook or a status query.
4. A daily job compares your orders with the provider’s list and fixes the differences.

### Order states

An order is a state machine. Only some moves are valid:

```text
created → paid → shipped → delivered
created → cancelled
paid → refunded
```

Write each move with a condition on the current state:

```sql
update orders set status = 'shipped'
where id = $1 and status = 'paid';
-- 0 rows: the move is not allowed or already happened
```

Keep a history of the moves for support and audits.

## Photo sharing

### Uploads

A 20 MB photo through your app server costs memory and bandwidth for nothing. Instead:

1. The browser asks your server for permission.
2. The server returns a **presigned URL**: valid for a few minutes, for one path, with limits on size and type.
3. The browser uploads straight to object storage.
4. An event or a call tells your server the file is there, and a job checks it.

### Image sizes

| A background job                             | Resizing on request behind a CDN            |
| -------------------------------------------- | ------------------------------------------- |
| Every size exists before the first view      | The first view of each size is slow         |
| A new size means processing all photos again | New sizes and formats cost nothing up front |
| Good when sizes are fixed                    | Good when sizes change often                |

## Chat

### Many devices

Each open app keeps a WebSocket to a gateway server. A registry knows which gateways hold the connections of each user. After a message is saved, it is published to those gateways, which send it to every open device. A device without a connection gets a push notification.

### Message order

Phone clocks are wrong by seconds or minutes. The server or the database gives each message a **sequence number per conversation** when it is saved. All devices sort by it, so everyone sees the same order: the order in which the server accepted the messages.

### Catching up

Each device remembers the last sequence number it saw in each chat and asks for the rest:

```text
GET /chats/42/messages?after=1830&limit=100
```

The answer comes in pages. After a long absence, load the newest page first and older ones when the user scrolls up.

## Feeds and more

### Building a feed

| Build when someone posts                  | Build when someone reads                        |
| ----------------------------------------- | ----------------------------------------------- |
| Each post is copied into followers’ feeds | Each read collects posts from followed accounts |
| Fast reads, expensive writes              | Cheap writes, slow reads                        |

An account with 10 million followers would need 10 million writes per post. So the usual answer is a mix: copy posts of normal accounts, and merge posts of the few huge accounts at read time.

### Notifications

One event, three channels: email, push, in the app.

- One notification service reads the event and the user’s settings and decides the channels.
- A unique record per event, user and channel stops a retry from sending twice.
- A queue per channel retries failures without blocking the others.
- Limits stop one user from getting 50 pushes in a minute.

### Search as you type

Suggestions feel instant below about 100 ms from key press to screen:

1. The client waits a short moment after typing and cancels outdated requests.
2. A search index stores prefixes, so “pho” finds “phone” at once.
3. Popular prefixes come from a cache.

A `like '%text%'` query on every key press doesn’t scale.

### Rate limiting

- **Where:** at the gateway, before the expensive work, keyed by API key or user.
- **How:** a token bucket allows short bursts and a steady rate.
- **Several servers:** ten servers counting alone allow ten times the limit, so the counters live in a shared store such as Redis, with atomic increments.
- **Answer:** `429 Too Many Requests` with a `Retry-After` header.

## Check yourself

Say the answer out loud, then open it.

- The interviewer gives no numbers. What do you do?

  Ask for them, or propose your own and write them down: “Let’s assume 10 million users and 100 writes a second.”

- Your short links use 301 redirects. A customer deletes a link, and it still works for some users. Why?

  Browsers keep a 301 forever. Use 302 if links can change or be deleted.

- Two servers each count 100 requests a minute for the same API key. What is the real limit?

  200. The counters must be shared, for example in Redis.

- A chat shows messages in a different order on two phones. What is the likely cause?

  Sorting by the phones’ clocks. Sort by the sequence number from the server.

- Your feed design copies each post to all followers. Which account breaks it?

  One with millions of followers. Merge its posts at read time instead.
