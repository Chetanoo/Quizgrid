Start every performance answer with measuring. Interviewers listen for that before any fix.

## Measure first

### Percentiles

Sort all response times. **p50** is the value in the middle, and 95% of the requests are faster than **p95**.

| Requests                       | Average | p50   | p99      |
| ------------------------------ | ------- | ----- | -------- |
| 95 take 20 ms, 5 take 1,200 ms | 79 ms   | 20 ms | 1,200 ms |
| All take 79 ms                 | 79 ms   | 79 ms | 79 ms    |

The average is the same, but the users aren’t equally happy. Slow requests also hit more people than you think: if a page makes 20 requests, and 1% are slow, about 18% of the page views contain a slow one.

Look at each endpoint separately, and at the share of errors next to it. Errors are often very fast and make the numbers look better.

**Trap:** you can’t calculate the average of percentiles. The p95 of two servers isn’t the middle of their p95 values.

### Find where the time goes

1. Pick one endpoint and write down its p95.
2. Split the time into parts: database, other services, your own code.
3. Work on the biggest part only.
4. Measure again and compare.

```js
const start = performance.now();
const rows = await db.query(sql);
logger.info({ query: 'orders', ms: performance.now() - start });
```

| The time goes into | Next tool                                        |
| ------------------ | ------------------------------------------------ |
| The database       | `explain analyze` for the query                  |
| Another service    | Its own traces, a timeout, calls in parallel     |
| Your own code      | A CPU profile                                    |
| None of them       | Event loop lag, or waiting for a free connection |

If a part takes 5% of the time, making it twice as fast saves 2.5%. Nobody will notice.

### Event loop lag

Lag is the time between “this callback should run” and “it runs”. It tells you how long other code held the thread.

```js
import { monitorEventLoopDelay } from 'node:perf_hooks';

const delay = monitorEventLoopDelay();
delay.enable();

setInterval(() => {
  logger.info({ lagP99: delay.percentile(99) / 1e6 }); // nanoseconds to ms
  delay.reset();
}, 10_000);
```

| Lag  | Response time | Meaning                                                 |
| ---- | ------------- | ------------------------------------------------------- |
| Low  | High          | You are waiting for something: database, other services |
| High | High          | Your own code blocks: JSON, sorting, `Sync` functions   |

This one number tells you which half of the problem to look at. It says that the loop was late, not why: pauses of the garbage collector raise it too. A CPU profile shows the function, and `node --trace-gc` shows the pauses.

### Flame graphs

A CPU profile asks many times a second: which function runs right now? The flame graph shows the answers. `node --cpu-prof server.js` writes such a profile when the process ends, and Chrome DevTools opens it.

- **Width** is processor time, including everything the function calls.
- **Height** is only how deep the calls go. A high tower isn’t a problem.
- **Wide, with nothing above it:** this function does the work itself. Start there.

Waiting doesn’t appear, because nothing runs. An almost empty graph of a slow service is an answer too: the time goes somewhere else.

### Load tests

A load test should answer a question, for example “how many requests per second until p95 goes above 300 ms?”

- **Data like in production.** A query on 100 rows is always fast.
- **Requests like in production.** Not one address again and again, which only tests the cache.
- **Long enough.** The first seconds show a cold start, and leaks need an hour.
- **Step by step.** Raise the load until something breaks. That’s your limit, and you learn what breaks first.
- **From another machine.** Otherwise the test and the server fight for the same processor.

Tools such as `autocannon` are good for one address, and `k6` for whole flows.

## The database

### The N+1 problem

```js
// 1 query for the orders, then 1 for each customer
const orders = await db.query('select * from orders limit 50');
for (const order of orders) {
  order.customer = await findCustomer(order.customer_id);
}

// 2 queries, no matter how many orders
const ids = orders.map((order) => order.customer_id);
const customers = await db.query('select * from customers where id = any($1)', [ids]);
```

Each query is fast, so no slow query appears in any log. The time is in the trips to the database and back. `Promise.all` makes it look better, but the database still does 51 times the work, and one request takes many connections from the pool.

With an ORM, the loop hides inside `order.customer`. Count the queries of each request in development, and you’ll see it at once.

### Connection pools

A new connection to Postgres costs several round trips and a new process on the database server. A pool opens some and lends them out.

If all are in use, the next query waits. That waiting looks like a slow database, although the database is bored. So log how many queries are waiting.

More isn’t better. A database with 4 cores can really work on only a handful of queries at once, and the others just compete. Count across all copies:

```text
copies of the app × size of the pool < limit of the database (100 by default)
```

Remember the deploy, when old and new copies run together. With many copies or serverless functions, put a pooler such as PgBouncer in between.

**Trap:** a transaction keeps its connection until it ends. If you call another service inside a transaction, one slow service can empty the whole pool.

## Caching

### What to cache

A cache makes reading faster and the truth harder. Add it after you have made the query itself fast.

Good candidates are read often, change rarely and cost much. Ask for each one: **how old may this be?** If the answer is “one minute is fine”, a time limit is enough. If the answer is “never old”, don’t cache it.

| Place                 | Speed                    | Note                                        |
| --------------------- | ------------------------ | ------------------------------------------- |
| Memory of the process | Fastest                  | Each copy has its own, gone after a restart |
| Redis                 | About 1 ms               | Shared, one more system to run              |
| CDN or browser        | No request to you at all | Hard to delete                              |

```js
async function getProduct(id) {
  const cached = await cache.get(`product:${id}`);
  if (cached) return cached;

  const product = await findProduct(id);
  await cache.set(`product:${id}`, product, { ttl: 60 });
  return product;
}
```

On a change, delete the entry and let the next read fill it. And put everything that changes the answer into the key: the user, the language, the filters.

### Cache stampede

While a popular entry exists, the database sees nothing. When it expires, every request misses it in the same moment.

```js
const running = new Map();

function loadOnce(key, load) {
  if (!running.has(key)) {
    running.set(key, load().finally(() => running.delete(key)));
  }
  return running.get(key);
}
```

The first request starts the query, and the others get the same promise. With ten copies of the app, that’s ten queries and not five hundred.

Two more tools:

- **Serve the old value** while one request makes a new one. In HTTP, this is `stale-while-revalidate`.
- **Spread the time limits,** for example 60 seconds plus a random part, so that not everything expires together.

### HTTP caching

| Header                      | Effect                                                    |
| --------------------------- | --------------------------------------------------------- |
| `Cache-Control: max-age=60` | For 60 seconds, no request at all                         |
| `ETag: "abc"`               | The client asks “still abc?”, and gets 304 without a body |
| `Cache-Control: private`    | Only the browser of this user may store it                |
| `Cache-Control: no-store`   | Nobody may store it                                       |
| `Cache-Control: no-cache`   | Store it, but ask before each use                         |

Express adds an `ETag` to its responses. That saves data on the way, but no work on the server: the handler builds the whole answer and then finds out that it wasn’t needed.

Files with a hash in their name, such as `app.3f9a.js`, can be stored for a year. If the content changes, the name changes.

## Handling load

### Overload

If more work arrives than you can finish, a line forms. If nobody limits it, everybody waits longer than they are willing to, and the server works on answers that nobody reads any more.

- **Limit the line.** Above a certain number of running requests, answer 503 at once.
- **Limit each client** with 429, so that one can’t use up everything.
- **Say when to come back** with `Retry-After`.
- **Set time limits** for everything you wait for.

Clients can make it worse: if thousands try again after exactly one second, the next wave is as big as the first. So wait longer after each attempt and add a random part (**exponential backoff with jitter**).

### Compression

Compression trades processor time for smaller responses. JSON often shrinks to less than a fifth.

| Response                    | Compress it?                               |
| --------------------------- | ------------------------------------------ |
| JSON, HTML, CSS, JavaScript | Yes                                        |
| Images, video, ZIP files    | No, they are compressed already            |
| Less than about 1 kB        | No, it fits into one network packet anyway |

Let nginx or the CDN do it. They are faster at it and can store the result. For files that never change, compress them once during the build, with the strongest level.

### Large exports

`res.json(rows)` needs memory three times: the rows, the objects, and one huge string. While the string is made, nobody else gets an answer.

```js
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

async function* csvLines() {
  yield 'id,total\n';
  for await (const row of readOrders()) { // a cursor: some hundred rows at a time
    yield `${row.id},${row.total}\n`;
  }
}

res.type('text/csv');
await pipeline(Readable.from(csvLines()), res);
```

Memory stays the same for a thousand rows or a million, and a slow client slows down the reading by itself.

A stream has one weakness: after the first piece, the status 200 is already sent, so you can’t report an error any more. For very big exports, create the file in a background job and send a link.

### Reusing connections

A new HTTPS connection costs two or three round trips before your request even leaves. If one round trip takes 50 ms, that’s 100 ms or more for nothing.

With **keep-alive**, the connection stays open for the next call. `fetch` and the `http` module of current Node versions do this by default. You lose it in two ways:

- You create a new `Agent` or client for each call. Create one and share it.
- You don’t read the body of a response. Then the connection can’t be used again. Read it, or cancel it with `response.body.cancel()`.

The same thought holds for the database, which is why pools exist.

### Using all cores

One Node process uses about one core for your JavaScript. Start several copies to use the rest, with containers, a process manager or `cluster`.

|                                     | Faster with more copies?             |
| ----------------------------------- | ------------------------------------ |
| Number of requests per second       | Yes, if the processor was the limit  |
| One single slow request             | No, it still runs on one core        |
| Requests that wait for a slow query | No, the database gets even more work |

So first find out what the limit is. For one long calculation, use a worker thread. And before you start copies, move sessions, limits and timers out of memory.

## Check yourself

Say the answer out loud, then open it.

- Response times are high, the processor is at 5%, and there is no event loop lag. Where do you look?

  At everything the app waits for: the database, other services, and the line for a free connection in the pool.

- You add an index and the query is ten times faster, but the endpoint is as slow as before. What happened?

  The query wasn’t the biggest part. Measure the parts first, and work on the biggest one.

- The pool is always full, so you double its size. Why can this make things worse?

  The database gets more work at the same time than it can handle, and every query becomes slower. First ask why the connections are held so long.

- An `ETag` gives you 304 for most requests, but the server is still busy. Why?

  The handler still builds the full answer to calculate the fingerprint. To save the work, you need `max-age` or a cache in the server.

- When would you not add a cache?

  When the data must never be old, when it’s read rarely, or when the query can simply be made fast.
