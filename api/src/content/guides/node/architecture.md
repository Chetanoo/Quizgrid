Architecture questions have no single right answer. Name the trade-off, pick one side, and say when you would change your mind.

## Structure

### Layers

| Layer        | Knows                                             | Doesn’t know      |
| ------------ | ------------------------------------------------- | ----------------- |
| Routes       | HTTP: addresses, status codes, checking the input | Rules, SQL        |
| Services     | The rules of the business                         | `req`, `res`, SQL |
| Repositories | SQL and tables                                    | Rules, HTTP       |

A test for a good border: could a script or a queue worker call the same service? If the service needs `req`, it can’t.

Dependencies go one way: routes call services, services call repositories. Errors travel back up as meanings, such as “not found”, and only the top layer turns them into a status code.

A small tool doesn’t need this. Add a layer when a file mixes two reasons to change.

### Choosing a framework

| Framework | Strength                                       | Price                                            |
| --------- | ---------------------------------------------- | ------------------------------------------------ |
| Express   | Everybody knows it, a package for everything   | You decide the structure and validation yourself |
| Fastify   | Schemas for input and output, fast, good types | Fewer people know it                             |
| NestJS    | Fixed structure, dependency injection          | Much to learn, much code for a small app         |

In an interview, give reasons from the team: who knows what, how many people, how long the project lives. “It’s faster” is a weak reason, because most requests spend their time in the database.

### Monolith and microservices

A monolith is one app that you deploy as a whole. It doesn’t have to be a mess: modules with clear borders inside one app are called a **modular monolith**.

| When you split                         | What you get                        | What you pay                                   |
| -------------------------------------- | ----------------------------------- | ---------------------------------------------- |
| A function call becomes a network call | Parts can scale and fail separately | It can be slow, fail or arrive twice           |
| One database becomes several           | Teams can change their tables alone | No common transaction, no `join`               |
| One deploy becomes many                | Teams release when they want        | Versions, monitoring and tests across services |

Start with a modular monolith. Split when there is a concrete pain: one part needs ten times more machines, or teams wait for each other’s releases. A part with a clear border is easy to cut out later.

### TypeScript without a build step

[Node 22.18 and later](https://nodejs.org/api/typescript.html) can run `.ts` files directly. It removes the types and runs what is left.

- **It checks nothing.** Keep `tsc --noEmit` in CI.
- **Only syntax that can be removed works.** `enum` and parameter properties fail. The option `erasableSyntaxOnly` in `tsconfig.json` warns you early.
- **No `.tsx`, and no `.ts` inside `node_modules`.** A package for others still has to ship JavaScript.

It fits services and scripts. The gain is one step less in the setup, and stack traces that point to your real lines.

## Designing an API

### REST, GraphQL and tRPC

| Style   | Good for                                    | Price                                      |
| ------- | ------------------------------------------- | ------------------------------------------ |
| REST    | Public APIs, simple caching, every language | Sometimes too much or too little data      |
| GraphQL | Many clients that need different data       | Caching, limits and permissions get harder |
| tRPC    | One team, TypeScript on both sides          | Only TypeScript clients                    |

Ask first who uses the API and who can change the clients. If you own both sides, choose comfort. If strangers depend on it, choose something stable, and describe it with OpenAPI.

### Changing an API

You control your server, but not when people update their apps.

- **Safe:** a new field, a new optional parameter, a new address.
- **Breaks clients:** removing or renaming a field, another type, a new required parameter.

So a rename is three steps: add the new name next to the old one, wait and measure who still uses the old one, then remove it. A field costs almost nothing while you wait. A whole new version like `/v2` is for changes that don’t fit into this, because every fix then has to be made twice.

### Pagination

```sql
-- Offset: page 3
select * from posts order by id desc limit 20 offset 40;

-- Cursor: what comes after the last item the client has
select * from posts where id < $1 order by id desc limit 20;
```

|                         | Offset                                     | Cursor                      |
| ----------------------- | ------------------------------------------ | --------------------------- |
| New items while reading | Items repeat or are missing                | Stays correct               |
| Far into the list       | Slow, the database counts through all rows | Equally fast, with an index |
| Jump to page 57         | Yes                                        | No                          |

Offset is fine for an admin table with page numbers. For a feed or an endless list, use a cursor. The cursor needs a unique order, so for a date add the id as a second column.

### Authorization

**Authentication** asks who you are. **Authorization** asks what you may do. A missing check of the second kind is one of the most common security holes in APIs, because the app seems to work perfectly.

```sql
select * from invoices where id = $1 and user_id = $2;
```

With the owner in the query, nobody can forget the check in a new route. If nothing is found, answer 404: the client can’t tell “doesn’t exist” from “not yours”.

Test it with two users: the second one asks for the data of the first one.

### One error format

```js
export class HttpError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

app.use((error, req, res, next) => {
  if (error instanceof HttpError) {
    const { code, message } = error;
    return res.status(error.status).json({ error: { code, message } });
  }
  logger.error({ requestId: res.locals.requestId, error });
  res.status(500).json({ error: { code: 'server_error', message: 'Something went wrong' } });
});
```

- The **code** is for programs and never changes. The **message** is for people.
- Known errors are part of the API. Unknown ones are bugs: log everything, tell the client nothing.
- A request id in the response and in the log connects the complaint of a user with the right line.

### Real-time updates

| Way                | Direction                       | Good for                                              |
| ------------------ | ------------------------------- | ----------------------------------------------------- |
| Polling            | The client asks again and again | Job status, data that may be some seconds old         |
| Server-Sent Events | Server to client                | Prices, notifications, text that appears word by word |
| WebSocket          | Both, at any time               | Chat, games, editing together                         |

Start with the simplest one that is good enough. Open connections have a price: after a lost connection, the client must catch up on what it missed, and with several copies of the server, a message must reach the copy that holds the connection, for example through Redis.

## Systems that survive failures

### Queues and the outbox

Ask for each step: does the user have to wait for this? Saving the order, yes. The email, no.

The naive version has a hole. If you save the order and then call the queue, a crash between the two loses the email. The **outbox** pattern closes it:

1. In one transaction, save the order and a row “send this email” in a table of jobs.
2. A worker reads the table and sends the email.
3. If it works, the worker marks the job as done. If not, it tries again later, with growing pauses.

The worker can crash after sending and before marking. Then the email goes out twice. That’s called **at least once**, and it’s the normal guarantee of queues, so every job must be safe to repeat.

In Postgres, `for update skip locked` lets several workers share one table. Use a special queue when that isn’t enough.

### Receiving webhooks

A webhook is a request that another company sends you when something happens. You don’t control when, how often or in which order.

1. **Check the signature** over the raw body. Your address is public.
2. **Save the event** with its id and a unique constraint. A repeated event changes nothing.
3. **Answer 200** at once. Slow answers count as failures, and the sender tries again.
4. **Process it later** in a worker.

For the order, don’t trust the arrival. Compare the version or the change time of the object inside the event with what you stored, and apply only newer ones. Or use the event only as a hint and ask their API for the current state.

**Trap:** `express.json()` changes the body into an object, and the signature no longer fits. Use `express.raw()` for this route.

### More than one copy

Memory belongs to one process. As soon as there are two, everything you keep there exists twice and differs.

| In memory                       | What happens with five copies            | Better place                         |
| ------------------------------- | ---------------------------------------- | ------------------------------------ |
| Sessions                        | Users are logged out at random           | Database or Redis                    |
| Rate limit of 10                | Up to 50 are allowed                     | Redis                                |
| Cache                           | Different answers, depending on the copy | Redis, or accept it for a short time |
| `setInterval` for a nightly job | Runs five times                          | A job with a lock in the database    |
| Uploaded files on the disk      | Found only on one copy                   | Object storage such as S3            |

An app that keeps nothing important in memory is called **stateless**. Any copy can answer any request, and any copy can be stopped. This also helps with one copy, because each deploy starts a new process.

### Changing a database without downtime

During a deploy, the old and the new version run side by side for some minutes. Both need a database that fits. So every change must work for the version before it.

To rename `name` to `full_name` (**expand and contract**):

1. Add the new column, and allow it to be empty.
2. Deploy code that writes both columns and still reads the old one. Wait until no old version runs any more, background jobs included, or keep the columns in sync with a trigger.
3. Copy the old rows, in small groups. Only now: a change that an old version writes during the copy would otherwise be lost.
4. Deploy code that reads the new column.
5. Deploy code that no longer writes the old column, and then drop it.

Ask yourself if the rename is worth it. Often a better name in the code is enough.

### Logs, metrics and traces

| Tool    | Question it answers                       | Example                                 |
| ------- | ----------------------------------------- | --------------------------------------- |
| Metrics | Is something wrong, since when, how much? | p95 went from 200 ms to 3 s at 14:02    |
| Traces  | Where in this request did the time go?    | 2.8 s in one query of the order service |
| Logs    | What exactly happened?                    | This user, this order, this error       |

Go in this order: the metric wakes you up, the trace shows the place, the log explains it.

Write logs as JSON with fields such as `requestId`, `userId` and `duration`, so you can filter them. Never log passwords, tokens or whole request bodies. **OpenTelemetry** is the common standard for collecting all three.

## Check yourself

Say the answer out loud, then open it.

- A service function gets `req` as a parameter. What is the problem?

  It can now be called only from HTTP. A worker, a script or a simple test would have to invent a request.

- Two teams want to split a monolith because “the code is a mess”. What do you say?

  Splitting doesn’t clean it. It puts a network between the messy parts. First draw borders inside the monolith, then decide again.

- A queue promises “at least once”. What does that mean for your code?

  The same job can arrive twice, so running it twice must give the same result as running it once.

- You add a required column without a default value in the same release as the new code. What can go wrong?

  If the table has rows, the migration itself fails. And the old version, which still runs during the deploy, doesn’t know the column, so its inserts fail.

- When is polling better than a WebSocket?

  When some seconds of delay don’t matter. It needs no open connections, works through every proxy, and recovers by itself.
