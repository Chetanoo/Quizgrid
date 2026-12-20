## Async code

### Microtasks, timers and setImmediate

Node has two queues that always go first: `process.nextTick` and promise callbacks, also called **microtasks**. Both are emptied before the event loop continues.

| Call                                   | When it runs                                            |
| -------------------------------------- | ------------------------------------------------------- |
| `process.nextTick(fn)`                 | After the current code, before the event loop continues |
| `promise.then(fn)`, code after `await` | The same, usually right after `nextTick`                |
| `setTimeout(fn, 0)`                    | In the timers phase, after 1 ms or more                 |
| `setImmediate(fn)`                     | In the check phase, right after finished I/O            |

Two details that people like to ask:

- In a CommonJS file, `nextTick` runs before promises. An ES module is itself loaded inside a promise, so at its top level promise callbacks can come first.
- In the main script, the order of `setTimeout(fn, 0)` and `setImmediate` isn’t fixed. Inside a file or network callback, `setImmediate` always wins.

In your own code, don’t build anything on these details. If the order matters, write it with `await`.

### Running many calls

| Way               | Time for 1,000 calls of 100 ms | Problem                                |
| ----------------- | ------------------------------ | -------------------------------------- |
| `await` in a loop | 100 seconds                    | Slow                                   |
| One `Promise.all` | Near 100 ms in theory          | 1,000 calls hit the other side at once |
| 10 at a time      | About 10 seconds               | None, if you choose the limit well     |

```js
async function mapWithLimit(items, limit, work) {
  const results = [];
  const queue = items.entries();

  async function worker() {
    for (const [index, item] of queue) {
      results[index] = await work(item);
    }
  }

  await Promise.all(Array.from({ length: limit }, worker));
  return results;
}
```

All workers take from the same queue, so a slow call holds up only one of them. In a project, `p-limit` does the same.

A loop with `await` is still right when each step needs the result of the one before.

### Promise.all and Promise.allSettled

| Function             | Waits for                    | If one fails                            |
| -------------------- | ---------------------------- | --------------------------------------- |
| `Promise.all`        | All                          | Rejects at once with that error         |
| `Promise.allSettled` | All, always                  | Reports it next to the successful ones  |
| `Promise.any`        | The first success            | Goes on, rejects only if all fail       |
| `Promise.race`       | The first result of any kind | Rejects if the first result is an error |

Ask what the user gets if one part is missing. A page with a user and her orders needs both: `all`. A dashboard with five independent boxes can show four: `allSettled`.

**Trap:** a promise can’t be cancelled. After `Promise.all` rejects, the other calls still run to their end. To stop them, give them an `AbortSignal`.

### Unhandled rejections

If a promise fails and nobody handles it, Node prints the error and ends the process. Most of these come from a forgotten `await`:

```js
app.post('/orders', async (req, res) => {
  const order = await saveOrder(req.body);
  sendEmail(order); // no await: if it fails, the whole process stops
  res.status(201).json(order);
});
```

If it may run in the background, add `.catch(logError)`. The lint rule `no-floating-promises` finds such places.

You can listen to `unhandledRejection` and `uncaughtException` to log the error and shut down cleanly. Don’t use them to carry on: you don’t know which work stopped halfway.

## Express in depth

### Order matters

Express goes through a list from top to bottom and stops when somebody answers.

```js
app.use(express.json());         // 1. read the body
app.use('/api/login', login);    // 2. open to everybody
app.use('/api', requireLogin);   // 3. from here on, only with a login
app.use('/api/orders', orders);  // 4. protected
app.use(notFound);               // 5. nothing matched
app.use(errorHandler);           // 6. last
```

A route above the login check is open, and no error tells you. So write one test that calls every route without a login and expects 401.

### Error handlers

```js
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  logger.error(error);
  res.status(500).json({ error: 'server_error' });
});
```

Express recognises it only by the **four parameters**. If your linter removes the unused one, errors go to the default handler of Express instead, which answers with HTML.

Put it after all routes. Everything that throws, rejects or calls `next(error)` before it ends up there. `res.headersSent` covers the case that the response has already started: then Express closes the connection.

### Data for one request

Middleware often finds something that the handler needs, such as the current user.

```js
async function requireLogin(req, res, next) {
  const user = await findUserBySession(req);
  if (!user) return res.status(401).end();
  res.locals.user = user;
  next();
}
```

`res.locals` and properties on `req` belong to one request. A variable outside the function belongs to all of them: during every `await`, another request can change it. That kind of bug never shows up when you test alone.

### Validation

TypeScript checks your code, not the data that arrives. `req.body as CreateUser` is a claim that nobody checks.

```ts
const createUser = z.object({
  name: z.string().min(1).max(100),
  email: z.email(),
});

app.post('/users', async (req, res) => {
  const user = createUser.parse(req.body); // throws if it doesn’t fit
  res.status(201).json(await saveUser(user));
});
```

The schema is the check and the type in one: `z.infer<typeof createUser>`. It also drops fields you didn’t ask for, such as `isAdmin: true`. Turn its error into a 400 in your error handler, and name the wrong field.

Validate where data enters: requests, environment variables, answers of other services.

### Calling other services

`fetch` has two surprises: a response with status 500 is not an error, and there is no short timeout.

```js
const response = await fetch(url, { signal: AbortSignal.timeout(3000) });
if (!response.ok) throw new Error(`Prices answered ${response.status}`);
const prices = await response.json();
```

Then decide what your own client gets. If you can’t work without the other service, answer 502 or 504. If you can, use an older value or leave that part out.

Try again only for errors that can go away, such as a timeout or a 503, only a few times, and with a growing pause. Repeat a `POST` only if the other side can recognise a duplicate.

## Streams

### Why streams

A stream handles data in small pieces. Memory stays low and the first piece leaves at once, no matter how big the whole is.

|                 | `readFile`               | Stream                      |
| --------------- | ------------------------ | --------------------------- |
| Memory for 2 GB | 2 GB for each request    | Less than 1 MB              |
| First byte      | After reading everything | At once                     |
| Good for        | Small files, settings    | Big files, uploads, exports |

There are four kinds: **readable** (a file, a request), **writable** (a response), **duplex** (a socket, both ways) and **transform** (changes data on the way, such as gzip).

To send a file, `res.sendFile` is enough. It uses a stream and also handles caching and partial downloads.

### pipeline

```js
import { createReadStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { createGzip } from 'node:zlib';

await pipeline(createReadStream('report.csv'), createGzip(), res);
```

`source.pipe(target)` moves the data too, but it doesn’t clean up. If the client disconnects, the file stays open. After thousands of such cases the process can’t open files any more, and the error `EMFILE` appears far away from the cause.

`pipeline` closes every part when one of them fails, and reports the error once. Use it always.

## Security and tests

### Sessions and cookies

1. The user sends the password once.
2. The server saves a session and sends its random id in a cookie.
3. The browser adds the cookie to every request, and the server looks up the session.

| Flag           | What it stops                                               |
| -------------- | ----------------------------------------------------------- |
| `HttpOnly`     | Scripts in the page can’t read the cookie                   |
| `Secure`       | It never travels over plain HTTP                            |
| `SameSite=Lax` | Other sites can’t send it with their `POST` requests (CSRF) |

Make the id long and random, for example 32 bytes from `crypto.randomBytes`. Create a new one at each login. If you store only a hash of it, a stolen database doesn’t contain usable sessions.

### Storing passwords

Assume that your database will be stolen one day. Then the only protection is the time that each guess costs.

- **Fast hash (SHA-256, MD5):** billions of guesses per second on a graphics card. Wrong for passwords.
- **Slow hash (argon2, scrypt, bcrypt):** made to need time, and the first two also memory. `scrypt` is built into `node:crypto`.

A **salt** is a random value for each user. It’s stored next to the hash and isn’t secret. Because of it, two users with the same password have different hashes, and nobody can prepare a table of hashes in advance.

A fast hash is fine for long random values, such as session ids or API keys. Nobody can guess them.

### SQL injection

```js
// Wrong: the input becomes a part of the command
db.query(`select * from users where name = '${name}'`);

// Right: the command and the value travel separately
db.query('select * from users where name = $1', [name]);
```

With `$1`, the database reads the command before it sees the value. So the value can contain anything, and it still stays a value.

Placeholders work only for values. For a column name, for example to sort, compare the input with a fixed list:

```js
const columns = { name: 'name', date: 'created_at' };
const column = columns[req.query.sort] ?? 'name';
```

### Testing an API

Separate building the app from starting it:

```js
// app.js
export function createApp(db) {
  const app = express();
  // middleware and routes
  return app;
}

// server.js
createApp(connect(process.env.DATABASE_URL)).listen(3000);
```

A test can then send real requests without `listen` and without a fixed port. Supertest opens a free port for each request by itself:

```js
const response = await request(createApp(testDb)).get('/users/1');
expect(response.status).toBe(200);
```

Use a real database in these tests, for example Postgres in a container or PGlite. Most bugs of an API sit in its queries, and a mock can’t find them. Fake what you don’t control: payments, emails, other companies.

## Check yourself

Say the answer out loud, then open it.

- You start ten calls with `Promise.all`. The third one fails. Are the other seven stopped?

  No. They keep running, and their results are thrown away. Only an `AbortSignal` can stop them.

- An error handler exists, but the client gets an HTML page with the error. Name two reasons.

  It has fewer than four parameters, or it’s registered before the routes.

- Why isn’t the salt of a password a secret?

  It doesn’t have to be. Its job is to make every hash different, so an attacker has to attack each user separately.

- Where would you use SHA-256 and not argon2?

  For long random values, such as session tokens. There is nothing to guess, and the check runs on every request, so it should be fast.

- A client disconnects in the middle of a download. What is the difference between `pipe` and `pipeline`?

  With `pipeline`, the file is closed and you get an error to log. With `pipe`, the file stays open.
