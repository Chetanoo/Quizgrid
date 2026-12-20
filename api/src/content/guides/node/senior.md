## Inside the runtime

### Phases of the event loop

Each turn of the loop goes through the same phases:

1. **Timers:** callbacks of `setTimeout` and `setInterval` whose time has come.
2. **Poll:** finished I/O, such as files and sockets. If there is nothing to do, Node waits here.
3. **Check:** callbacks of `setImmediate`.
4. **Close:** `close` events, for example of a destroyed socket.

Microtasks are not a phase. After **every single callback**, Node first empties the queues of `nextTick` and promises, and only then takes the next callback.

```js
function forever() {
  Promise.resolve().then(forever); // the loop never gets to the next phase
}

function polite() {
  setImmediate(polite); // timers and requests get their turn
}
```

### The libuv thread pool

Your JavaScript has one thread, but Node has more. The library **libuv** runs some slow work in a pool of 4 threads.

| Uses the pool                                            | Doesn’t use it                                    |
| -------------------------------------------------------- | ------------------------------------------------- |
| File access with `fs`                                    | Network sockets: HTTP, database connections       |
| `dns.lookup`, the default for host names                 | `dns.resolve`                                     |
| `crypto.scrypt`, `pbkdf2`, `randomBytes` with a callback | Hashes with `createHash`: they run on your thread |
| Compression with `zlib`                                  | Timers                                            |

All of them share the same 4 places. Many logins with a slow password hash can therefore make file reads and DNS slower, although the processor looks half free. You can raise `UV_THREADPOOL_SIZE` when the process starts, but more threads than cores don’t make calculations faster.

### CPU-heavy work

A calculation of 500 ms stops every user for 500 ms. `async` doesn’t help, because there is nothing to wait for. Go through these options in order:

1. **Do less.** Limit the size of the input, ask the database to do the sum, keep the result.
2. **Work in pieces.** Read a stream, or pause with `setImmediate` after each group of items.
3. **Use a worker thread** for a real calculation.
4. **Move it to a job queue** if the user doesn’t need the answer at once.

The quiet cases are the most common ones: `JSON.parse` and `JSON.stringify` of big data, sorting long lists, and regular expressions that try millions of combinations on a strange input (**ReDoS**).

### Workers, cluster and child processes

|               | Worker thread                            | Cluster                | Child process            |
| ------------- | ---------------------------------------- | ---------------------- | ------------------------ |
| What it is    | A second thread with its own JavaScript  | Copies of your server  | Any other program        |
| Memory        | Own, but can share a `SharedArrayBuffer` | Separate               | Separate                 |
| Use it for    | Calculations                             | All cores for requests | `ffmpeg`, `git`, scripts |
| If it crashes | The error arrives as an event            | Other copies go on     | Your app goes on         |

Starting a worker takes time and memory. Don’t create one for each request: keep a small pool, for example with `piscina`.

In containers, several containers usually replace `cluster`. The platform starts, watches and restarts them.

### Backpressure

Backpressure is the signal “slow down, I can’t follow”. Without it, everything that the slow side hasn’t taken yet collects in memory.

```js
import { once } from 'node:events';

for (const row of rows) {
  if (!file.write(row)) await once(file, 'drain');
}
file.end();
```

`write()` returns `false` when its buffer is above the limit, the `highWaterMark`. The data is accepted anyway, so ignoring the signal works in every test with small data, and fails with big data.

`pipeline` and `for await` over a stream do this for you.

### AsyncLocalStorage

It gives every request its own small storage that follows the code through `await`, timers and callbacks.

```js
import { AsyncLocalStorage } from 'node:async_hooks';

const context = new AsyncLocalStorage();

app.use((req, res, next) => {
  context.run({ requestId: crypto.randomUUID() }, next);
});

export function log(message) {
  console.log(context.getStore()?.requestId, message);
}
```

It fits things that every layer needs and no layer cares about: request ids, tracing. Keep the user and the database as normal parameters. Then everybody sees what a function needs, and a test can call it directly.

### The error event

Streams, sockets, servers and database pools are event emitters. Their errors arrive as an `error` event, not as a rejected promise, so `try/catch` doesn’t see them. An `error` event without a listener is thrown and ends the process.

```js
pool.on('error', (error) => {
  logger.error(error); // a connection in the pool was lost; the next query opens a new one
});
```

Think of this whenever an app dies at night without any traffic.

## Running in production

### Graceful shutdown

Each deploy stops the old process. The host sends `SIGTERM`, waits some seconds, and then sends `SIGKILL`.

```js
process.on('SIGTERM', () => {
  setTimeout(() => process.exit(1), 10_000).unref(); // never wait forever

  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
});
```

1. Take no new connections.
2. Let running requests finish.
3. Close the database and other connections.
4. Exit, at the latest after your time limit.

WebSockets and Server-Sent Events never finish by themselves, so close them yourself.

**Trap:** if the container starts your app with `npm start`, the signal goes to npm, and your app may never see it. Start it with `node server.js`, and test that the signal arrives.

### Memory leaks

Memory that goes up and down is normal. A leak is memory that still grows after each garbage collection.

1. Take a heap snapshot, for example in Chrome DevTools after `node --inspect`.
2. Send some thousand requests.
3. Take a second snapshot and compare them.
4. Pick a type that grew, and read its **retainers**: the chain of objects that keeps it alive.

| Suspect                                     | Fix                            |
| ------------------------------------------- | ------------------------------ |
| A `Map` as a cache                          | A maximum size or a time limit |
| Listeners added in each request             | Add them once, or remove them  |
| `setInterval` without an end                | `clearInterval`                |
| A big object used in a long-living function | Keep only the field you need   |

Taking a snapshot stops the process for a moment and needs a lot of memory. Do it on one copy that gets no traffic.

### Cancelling work

When a client leaves, your handler goes on. To stop it, turn the event into an `AbortSignal` and pass it on.

```js
app.get('/report', async (req, res) => {
  const controller = new AbortController();
  res.on('close', () => controller.abort());

  const report = await buildReport({ signal: controller.signal });
  res.json(report);
});
```

A signal stops nothing by itself. It’s a message, and the code must listen: `fetch`, streams and the timers of `node:timers/promises` do. In your own loop, call `signal.throwIfAborted()`.

`close` also comes after a normal response. An abort after the work is done does no harm.

For the database, also set a limit there, for example `statement_timeout` in Postgres.

### ES modules in CommonJS

For years, a CommonJS project couldn’t `require` a package that ships only ES modules. [Since Node 20.19 and 22.12](https://nodejs.org/api/modules.html#loading-ecmascript-modules-using-require) it works without a flag.

| You write             | Normal ES module | With `await` at the top level |
| --------------------- | ---------------- | ----------------------------- |
| `require('pkg')`      | Works            | `ERR_REQUIRE_ASYNC_MODULE`    |
| `await import('pkg')` | Works            | Works                         |

`require` must return the finished module at once, so it can’t wait. `import()` returns a promise, so it can.

In the other direction there was never a problem: an ES module can `import` a CommonJS package.

### Hacked packages

A package has all the rights of your app. It can read environment variables, files and the network. With its packages and their packages, a small project easily contains hundreds.

- **Use fewer.** For a small function, write the ten lines yourself.
- **Install exactly the lock file** with `npm ci`.
- **Block install scripts** with `--ignore-scripts`, and allow only the packages that need them.
- **Wait some days before updating.** Most attacks are found quickly. Security fixes are the exception.
- **Give secrets few rights.** A token that can only read does less damage.

`npm audit` finds known weaknesses. It doesn’t find a package that was hacked this morning.

## Correct under load

### Race conditions

One thread doesn’t mean one request at a time. At each `await`, another request may run.

```js
// Wrong: two requests can both see "free"
const seat = await findSeat(id);
if (seat.userId === null) await bookSeat(id, userId);

// Right: check and write in one step
const { rowCount } = await db.query(
  'update seats set user_id = $1 where id = $2 and user_id is null',
  [userId, id],
);
if (rowCount === 0) throw new HttpError(409, 'seat_taken');
```

A lock in memory helps only as long as there is exactly one process. The database is the one place that all requests share, so let it decide:

- **A condition in the write,** as above.
- **A unique constraint,** for example one booking for each seat and date.
- **A row lock** with `select … for update`, when several steps belong together.

### Idempotency keys

A client can’t distinguish “the request got lost” from “the answer got lost”. So it will try again, and your server must survive that.

1. The client creates a random key for the action, for example when the payment form opens.
2. Each attempt sends the same key in a header.
3. The server inserts the key into a table with a unique constraint, together with the payment.
4. If the key exists already, the server returns the saved result.

The key belongs to the action, not to the request. A new key for each attempt is the classic mistake, because then every attempt looks new.

If another company does the charging, pass the key on. The big payment providers accept one.

### JWT and sessions

|                     | Session                       | JWT                                |
| ------------------- | ----------------------------- | ---------------------------------- |
| What the client has | A random id                   | Signed data: who it is, until when |
| Check               | One database lookup           | Only the signature                 |
| Log out now         | Delete the row                | Not possible without extra work    |
| Change of rights    | Works at once                 | Works when the token expires       |
| Fits                | A web app with its own server | Several services, other companies  |

A JWT is signed, not encrypted. Everybody who has it can read it.

The usual compromise is an access token for some minutes and a refresh token in the database. Logging out deletes the refresh token, and the rest ends after those minutes.

For a normal web app, choose sessions. The lookup costs about a millisecond, and logging out simply works.

## Check yourself

Say the answer out loud, then open it.

- Four users log in at the same moment, and a file read becomes slow. How are the two connected?

  The slow password hashes fill the 4 threads of the pool. File access needs the same pool, so it waits.

- A function wraps a stream in `try/catch`, and the process still crashes with an error of that stream. Why?

  The error arrives later, as an `error` event. Use `pipeline` with `await`, or add a listener.

- You have one server process and no plans for more. Is check-then-write safe?

  No. Between the check and the write is an `await`, and there another request can run.

- A user is blocked by an admin but can still use the app for ten minutes. What kind of login is this?

  Probably a JWT that is valid until it expires. With a session, the next request would already fail.

- You stop the container and it always takes 30 seconds. What do you suspect?

  The app never gets `SIGTERM` or doesn’t react to it, so the host waits and then kills it.
