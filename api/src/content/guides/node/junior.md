## How Node works

### One thread and the event loop

Node runs your JavaScript on one thread, so two lines of your code never run at the same moment. It can still serve many users, because a typical request does very little computing. Most of its time is waiting for a database, a file or another service.

Node gives that waiting to the operating system. When a result arrives, the **event loop** picks it up and runs your callback, or continues after your `await`.

Think of one waiter with ten tables. He takes an order, gives it to the kitchen and goes to the next table. That works as long as he never stands still at one table.

### Blocking and non-blocking code

Code blocks when it keeps the thread and gives nothing back until it is done. During that time, no other request moves.

| Blocks everybody              | Lets others continue               |
| ----------------------------- | ---------------------------------- |
| `fs.readFileSync(path)`       | `await fs.promises.readFile(path)` |
| A loop over millions of items | A database query                   |
| `JSON.parse` of a huge text   | `await fetch(url)`                 |

`Sync` functions are fine in scripts and while the app starts, because nobody is waiting yet.

**Trap:** `await` doesn’t make slow code faster or move it somewhere else. It only helps when there is something to wait for.

### The order of callbacks

1. The current code runs to its end.
2. Then come promise callbacks, and everything after an `await`.
3. Then the event loop goes on: timers, files, network.

```js
console.log('start');
setTimeout(() => console.log('timer'), 0);
Promise.resolve().then(() => console.log('promise'));
console.log('end');
// start, end, promise, timer
```

The delay of a timer is the earliest time, not the exact one. If the thread is busy, the timer is late.

## Modules and packages

### ES modules and CommonJS

|                            | ES modules                    | CommonJS                           |
| -------------------------- | ----------------------------- | ---------------------------------- |
| Syntax                     | `import` and `export`         | `require` and `module.exports`     |
| Origin                     | The standard of the language  | Made for Node, before the standard |
| `await` outside a function | Yes                           | No                                 |
| `__dirname`                | No, use `import.meta.dirname` | Yes                                |
| Always this type           | `.mjs`                        | `.cjs`                             |

For a `.js` file, Node reads the nearest `package.json`. `"type": "module"` means ES modules, and `"type": "commonjs"` means CommonJS. Without this field, Node checks the syntax of the file.

Choose ES modules for new projects.

### Dependencies

- **`dependencies`:** the running app needs them. Express, the database driver.
- **`devDependencies`:** only people and CI need them. Test tools, ESLint, TypeScript types.

A production install often leaves out the second group, for example with `npm ci --omit=dev`. That’s why a package in the wrong group can work on your computer and crash on the server.

### The lock file

`"express": "^5.0.0"` in `package.json` allows every 5.x version. `package-lock.json` stores the exact version of every package, including the packages of your packages.

| Command       | What it does                                                        | Use it                           |
| ------------- | ------------------------------------------------------------------- | -------------------------------- |
| `npm install` | Installs, and may change the lock file                              | When you add or update a package |
| `npm ci`      | Deletes `node_modules` and installs exactly what the lock file says | In CI and for deploys            |

Commit the lock file. Without it, the server can get other versions than the ones you tested.

### Settings and secrets

Everything that differs between your computer and production belongs in environment variables: addresses, keys, passwords. The code reads them from `process.env`, and every value there is a string or `undefined`.

```js
const port = Number(process.env.PORT ?? 3000);

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error('DATABASE_URL is missing');
```

Check them once at the start. An app that refuses to start is easier to fix than one that fails at the first request.

Locally, put them into a `.env` file, add it to `.gitignore`, and start with `node --env-file=.env app.js`. If a secret was ever committed, deleting the line isn’t enough, because Git keeps the history. Create a new secret.

## Express

### Middleware

Middleware is a function that sees the request on its way to the handler. It has three choices: change something, answer, or pass the request on.

```js
app.use((req, res, next) => {
  console.log(req.method, req.url);
  next(); // pass it on
});
```

Logging, reading JSON and checking the login are typical examples. If a request loads forever and the log shows no error, look for a path that neither answers nor calls `next()`.

### Reading the request

| Where        | Example for `POST /shops/7/orders?gift=true`            | Type              |
| ------------ | ------------------------------------------------------- | ----------------- |
| `req.params` | `{ shopId: '7' }` for the route `/shops/:shopId/orders` | Strings           |
| `req.query`  | `{ gift: 'true' }`                                      | Strings or arrays |
| `req.body`   | What the client sent as data                            | Anything          |

The body arrives only if a parser runs first:

```js
app.use(express.json()); // before the routes
```

It reads a request only if its `Content-Type` header says JSON. Without a parser, `req.body` is `undefined` in Express 5.

Never trust any of the three. `'false'` is a non-empty string, so `if (req.query.gift)` is true for it.

### Status codes

| Code | Meaning           | Typical case                                 |
| ---- | ----------------- | -------------------------------------------- |
| 200  | OK                | Data in the response                         |
| 201  | Created           | A `POST` made something new                  |
| 204  | No content        | It worked, there is nothing to send          |
| 400  | Bad request       | Invalid input                                |
| 401  | Unauthorized      | Not logged in                                |
| 403  | Forbidden         | Logged in, but not allowed                   |
| 404  | Not found         | No such thing, or not for you                |
| 409  | Conflict          | The name is already taken                    |
| 429  | Too many requests | Rate limit                                   |
| 500  | Server error      | A bug, or something the server needs is down |

The first digit says who has to act: with 4xx the client, with 5xx the server.

### Methods and idempotency

An action is **idempotent** if doing it twice leaves the same result as doing it once. That matters because networks fail: after a timeout, the client doesn’t know if the request arrived.

| Method   | Meaning                    | Safe to repeat        |
| -------- | -------------------------- | --------------------- |
| `GET`    | Read                       | Yes                   |
| `PUT`    | Replace with this          | Yes                   |
| `DELETE` | Remove                     | Yes, it’s still gone  |
| `PATCH`  | Change a part              | Depends on the change |
| `POST`   | Create, or start something | No                    |

These are promises that you have to keep. A `GET` route that deletes something breaks them, and a crawler or a browser may call it.

### Errors in async handlers

In Express 5, a handler can simply throw:

```js
app.get('/users/:id', async (req, res) => {
  const user = await findUser(req.params.id); // if this fails,
  res.json(user);
}); // Express calls the error handler
```

Express 4 didn’t look at the promise of a handler. There, you needed `try/catch` with `next(error)` in each async handler, or a helper package. You will still meet that code.

**Trap:** this works only for promises that the handler waits for. An error in a `setTimeout`, or in a promise without `await`, gets lost for Express.

### One response per request

Sending a response doesn’t end the function. Use `return` to end it.

```js
app.get('/users/:id', async (req, res) => {
  const user = await findUser(req.params.id);
  if (!user) {
    res.status(404).json({ error: 'not_found' });
    return; // without this, the next line runs too
  }
  res.json(user);
});
```

The status and the headers travel before the body. After they are sent, they can’t be changed, and a second response throws an error.

### CORS

An **origin** is the protocol, the host and the port together. `http://localhost:5173` and `http://localhost:3000` are two different origins.

The browser lets a page send requests to another origin, but hides the answer from the page unless the server agrees. For anything unusual, such as JSON in a `POST`, it asks first with an `OPTIONS` request. That’s called a **preflight**.

Two ways to fix it:

- The API sends `Access-Control-Allow-Origin` with the origin of the page, for example with the `cors` package.
- The page and the API share one origin: a proxy in development, one server or domain in production.

CORS protects users in their browsers. It doesn’t protect your API: `curl` and other servers ignore it, so you still need a login.

## Check yourself

Say the answer out loud, then open it.

- A handler sorts a list of five million numbers. You add `async` to the function. Does that help other users?

  No. Sorting is computing, not waiting. The thread is busy until the sort is done, with or without `async`.

- Your app works locally and crashes on the server with “Cannot find module”. What do you check first?

  If the package is in `devDependencies`, and if the server installs without them.

- `req.query.limit` is `'10'`, and you write `req.query.limit + 5`. What do you get?

  The text `'105'`, because both parts become one string. Convert it to a number and check it first.

- A user is logged in and opens a page only for admins. 401 or 403?

  403. The server knows who it is, and the answer is still no.

- A request works in `curl` and fails in the browser with a CORS error. Is the API broken?

  Probably not. Only browsers check CORS, so the API must allow the origin of the page, or both need the same origin.
