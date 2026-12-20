import { readGuide } from './guides.ts';
import type { TopicContent } from './types.ts';

// Texts use inline Markdown: `code`, **bold** and [links](https://example.com).
export const node: TopicContent = {
  slug: 'node',
  name: 'Node and Express',
  sections: [
    {
      name: 'Junior',
      description: 'Runtime, modules, requests, HTTP',
      color: 'blue',
      guide: readGuide('node/junior'),
      questions: [
        {
          key: 'node-j1',
          guideHeading: 'One thread and the event loop',
          text: 'Node runs your JavaScript on one thread. How can it still handle many requests at the same time?',
          explanation:
            'Most of a request is waiting: for the database, a file or another service. Node hands that waiting to the system and runs other code meanwhile. When the result is there, the event loop runs your callback. Code that only computes is different: it blocks everyone.',
          options: [
            {
              text: 'It starts a new thread for every request and closes it after the response is sent',
            },
            {
              text: 'It splits your JavaScript code into small parts that run on all processor cores',
            },
            { text: 'It puts requests in a line and fully finishes one before it starts the next' },
            {
              text: 'While one request waits for the database or a file, the thread works on other requests',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'node-j2',
          guideHeading: 'Blocking and non-blocking code',
          text: 'What is the difference between `fs.readFileSync` and `await fs.promises.readFile` inside a request handler?',
          explanation:
            'Both give you the same content. But `readFileSync` holds the only JavaScript thread until the file is read, so no other request moves. `await` pauses only this handler. The sync version is fine while the app starts, before requests arrive.',
          options: [
            {
              text: 'There is no difference, because `await` also stops the thread until the file is read',
            },
            {
              text: 'The sync version reads the whole file at once, and the other reads it line by line',
            },
            {
              text: 'The sync version stops all requests until the file is read; with `await`, others continue',
              isCorrect: true,
            },
            {
              text: 'The sync version is slower for this request only, and other requests don’t notice it',
            },
          ],
        },
        {
          key: 'node-j3',
          guideHeading: 'The order of callbacks',
          text: 'A script logs `A`, starts `setTimeout` with 0 ms that logs `B`, adds a resolved promise that logs `C`, then logs `D`. What is the order, and why?',
          explanation:
            'First the script runs to its end: A and D. Then Node empties the queue of promise callbacks: C. Only after that does the event loop get to timers: B. A delay of 0 means “as soon as possible”, not “now”.',
          options: [
            {
              text: 'A, B, C, D: a delay of 0 ms and a resolved promise both run their callbacks at once',
            },
            { text: 'A, C, D, B: a resolved promise runs its callback at once, and a timer waits' },
            { text: 'A, D, B, C: first the script itself, then timers, then promise callbacks' },
            {
              text: 'A, D, C, B: first the script itself, then promise callbacks, then timers',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'node-j4',
          guideHeading: 'ES modules and CommonJS',
          text: 'What is the difference between `import` and `require`, and how does Node decide which one a file may use?',
          explanation:
            '`import` belongs to ES modules, the standard of the language. `require` belongs to CommonJS, the older system of Node. `.mjs` is always an ES module and `.cjs` always CommonJS. For `.js`, the nearest `package.json` decides with `"type"`. Without it, Node looks at the syntax in the file.',
          options: [
            {
              text: '`import` is TypeScript syntax, `require` is plain JavaScript; the settings in your `tsconfig.json` file decide',
            },
            {
              text: '`import` is for ES modules, `require` for CommonJS; the extension, `"type"` in `package.json`, or the syntax decides',
              isCorrect: true,
            },
            {
              text: 'They do the same, and a file may use both freely; only the code style of the team decides',
            },
            {
              text: '`import` is for npm packages, `require` for your own files; the path in the statement decides',
            },
          ],
        },
        {
          key: 'node-j5',
          guideHeading: 'Dependencies',
          text: 'What belongs in `dependencies` and what in `devDependencies`? What goes wrong if you mix them up?',
          explanation:
            'On a server you often install without dev packages, for example with `npm ci --omit=dev`. If `express` is listed as a dev package, the app crashes there with “Cannot find module”, although it works on your computer. The other mistake only makes the install bigger and slower.',
          options: [
            {
              text: 'Libraries with a fixed version, and libraries that update; a wrong entry breaks the lock file for everybody',
            },
            {
              text: 'What the running app needs, and what only development needs; a wrong entry can crash production',
              isCorrect: true,
            },
            {
              text: 'Code for the server, and code for the browser; a wrong entry makes the bundle too big',
            },
            {
              text: 'Packages you import, and packages they import; a wrong entry installs two versions of each',
            },
          ],
        },
        {
          key: 'node-j6',
          guideHeading: 'The lock file',
          text: 'Why do you commit `package-lock.json`, and when do you run `npm ci` instead of `npm install`?',
          explanation:
            '`package.json` allows ranges such as `^5.0.0`, so two installs can give different versions. The lock file stores the exact ones. `npm ci` installs exactly those and fails if the two files don’t match. `npm install` may change the lock file, so use it when you add or update packages.',
          options: [
            {
              text: 'It stores the downloaded files; `npm ci` works without internet, so use it on a train',
            },
            {
              text: 'It stops other people from changing packages; `npm ci` unlocks it, so use it before updates',
            },
            {
              text: 'It stores the licenses of all dependencies; `npm ci` checks each of them, so use it before a release',
            },
            {
              text: 'It stores the exact versions; `npm ci` installs exactly them, so use it in CI and for deploys',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'node-j7',
          guideHeading: 'Settings and secrets',
          text: 'Where do a database address and an API key belong, and how does the app read them?',
          explanation:
            'Secrets change between your computer and production, and everybody who sees the repository could copy them. Keep them in environment variables, which the app reads from `process.env`. Locally, a `.env` file that Git ignores is enough. A secret that was committed once must be replaced, because it stays in the history.',
          options: [
            {
              text: 'In environment variables, read with `process.env`; a local `.env` file stays out of Git',
              isCorrect: true,
            },
            {
              text: 'In `package.json` under `config`, read with `require`; npm hides these values from other people',
            },
            {
              text: 'In the database itself, read with a query at the start; then nothing has to be stored in files',
            },
            {
              text: 'In a `config.ts` file in the repository, read with `import`; the repository must be private',
            },
          ],
        },
        {
          key: 'node-j8',
          guideHeading: 'Middleware',
          text: 'What is middleware in Express? What happens if it neither calls `next()` nor sends a response?',
          explanation:
            'Middleware gets `req`, `res` and `next`. It can change the request, end it with a response, or pass it on with `next()`. If it does neither, nobody ever answers, and the client sees a request that loads until a timeout. A missing `next()` is a classic cause of such hanging requests.',
          options: [
            {
              text: 'A function that runs after the response is sent; nothing happens, because the client has it already',
            },
            {
              text: 'A function that runs on the way to the handler; the request hangs until it times out',
              isCorrect: true,
            },
            {
              text: 'A server between the browser and the app; Express answers with a 404 after a short time',
            },
            {
              text: 'A function that runs on the way to the handler; Express goes on with the next one by itself',
            },
          ],
        },
        {
          key: 'node-j9',
          guideHeading: 'Reading the request',
          text: 'A `POST` handler reads `req.body` and gets `undefined`, although the client sends JSON with `Content-Type: application/json`. What is missing?',
          explanation:
            'Express doesn’t read the body by itself. `express.json()` reads it, parses it and puts the result into `req.body`. It must be registered before the routes. It also looks at the header: without `Content-Type: application/json`, it skips the request.',
          options: [
            {
              text: 'The middleware `app.use(express.json())`, registered before the routes',
              isCorrect: true,
            },
            { text: 'The line `const data = JSON.parse(req)` at the start of the handler' },
            { text: 'The option `{ body: true }` in the call of `app.post`, next to the path' },
            {
              text: 'The keyword `await` in front of `req.body`, to wait until the data has arrived',
            },
          ],
        },
        {
          key: 'node-j10',
          guideHeading: 'Reading the request',
          text: 'What is the difference between `req.params`, `req.query` and `req.body`?',
          explanation:
            "For `POST /users/42/notes?draft=true`, `req.params.id` is `'42'`, `req.query.draft` is `'true'`, and the note itself is in `req.body`. Values from the address are strings, never numbers or booleans. All three come from the client, so check them before you use them.",
          options: [
            {
              text: 'Named parts of the path, the part after `?`, and the data sent with the request',
              isCorrect: true,
            },
            {
              text: 'The data of a `GET`, the data of a `DELETE`, and the data of a `POST` or `PUT`',
            },
            {
              text: 'Values checked by Express, values not checked yet, and the raw text of the request',
            },
            {
              text: 'The part after `?`, named parts of the path, and the data sent with the request',
            },
          ],
        },
        {
          key: 'node-j11',
          guideHeading: 'Status codes',
          text: 'Pick a status code for each: created, invalid input, not logged in, not allowed, not found.',
          explanation:
            '401 is called “Unauthorized”, but it means “I don’t know who you are”. 403 means “I know who you are, and you may not do this”. 2xx is success, 4xx is a mistake of the client, 5xx is a mistake of the server. Some teams use 422 for invalid input, which is fine too.',
          options: [
            { text: '201, 400, 403, 401, 404' },
            { text: '201, 400, 401, 403, 404', isCorrect: true },
            { text: '200, 500, 401, 403, 404' },
            { text: '204, 404, 401, 405, 410' },
          ],
        },
        {
          key: 'node-j12',
          guideHeading: 'Methods and idempotency',
          text: 'What is the difference between `POST`, `PUT` and `PATCH`? Which of them can a client safely repeat?',
          explanation:
            'Sending the same `PUT` twice leaves the same result, so a client can repeat it after a timeout. That’s called **idempotent**. A repeated `POST` can create a second record. `PATCH` depends: “set the name to Ann” is safe to repeat, “add 1 to the counter” is not. The names are rough: `POST` can do more than create, and `PUT` can also create a record at an address the client chooses.',
          options: [
            {
              text: '`POST` creates, `PUT` replaces, `PATCH` changes a part; `PUT` is safe to repeat',
              isCorrect: true,
            },
            {
              text: '`POST` sends data in the body, the others in the address; `POST` is safe to repeat',
            },
            {
              text: '`POST` creates, `PUT` changes a part, `PATCH` replaces; `PATCH` is safe to repeat',
            },
            {
              text: 'They differ only in their names for the reader; all three are always safe to repeat',
            },
          ],
        },
        {
          key: 'node-j13',
          guideHeading: 'Errors in async handlers',
          text: 'An async handler awaits a database query that fails. What happens in Express 5, and what happened in Express 4?',
          explanation:
            'Express 5 waits for the promise of the handler and sends an error to the error handler by itself. Express 4 ignored that promise. The client waited for an answer that never came, and in modern Node the unhandled rejection even stopped the process. That’s why old code has `try/catch` with `next(error)` everywhere.',
          options: [
            {
              text: 'Express 5 stops the process to be safe; Express 4 passed the error to the error handler',
            },
            {
              text: 'Both send a 500 response by themselves; Express 5 only shows a nicer error page',
            },
            {
              text: 'Express 5 repeats the query up to three times; Express 4 sent the error to the client at once',
            },
            {
              text: 'Express 5 passes the error to the error handler; Express 4 did not, and the request got no answer',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'node-j14',
          guideHeading: 'One response per request',
          text: 'A handler sends a 404 when the user is missing, and then Node logs “Cannot set headers after they are sent”. Why?',
          explanation:
            '`res.json()` sends the response, but it doesn’t end your function. The code below it runs and tries to send a second response. Write `return` after the first one, or use `else`. The headers go out first, so after that neither the status nor the headers can change.',
          options: [
            {
              text: 'The browser has closed the connection after the 404, so Node can’t send the headers',
            },
            {
              text: 'There is no `await` before the 404, so the response goes out before the handler is ready',
            },
            {
              text: 'There is no `return` after the 404, so the code goes on and sends a second response',
              isCorrect: true,
            },
            {
              text: 'A 404 response must not have a body, so Node refuses the headers that describe it',
            },
          ],
        },
        {
          key: 'node-j15',
          guideHeading: 'CORS',
          text: 'A page on `localhost:5173` gets a CORS error from the API on `localhost:3000`. Who stops the page from reading the answer, and how do you fix it?',
          explanation:
            'Another port is another **origin**. The browser protects the user: it doesn’t let a page read answers from other origins unless the API allows it with `Access-Control-Allow-Origin`. The server may even have done the work already. In `curl` there is no error, because only browsers check this.',
          options: [
            {
              text: 'The operating system; its firewall needs a rule that connects the two ports on your computer',
            },
            {
              text: 'The API; it refuses unknown ports until you add the port of the page to `app.listen`',
            },
            {
              text: 'The browser; the API allows this origin with a header, or a dev proxy makes both the same origin',
              isCorrect: true,
            },
            {
              text: "The browser; the page switches the check off with `mode: 'no-cors'` in its `fetch` call",
            },
          ],
        },
      ],
    },
    {
      name: 'Mid',
      description: 'Async, errors, streams, security',
      color: 'teal',
      guide: readGuide('node/mid'),
      questions: [
        {
          key: 'node-m1',
          guideHeading: 'Microtasks, timers and setImmediate',
          text: 'At the top level of a CommonJS file, you schedule `process.nextTick`, a promise callback, `setTimeout(fn, 0)` and `setImmediate`. Which run first, and which order is not guaranteed?',
          explanation:
            'Node empties the queues of `nextTick` and promises before it goes on with the event loop. In a CommonJS file `nextTick` comes first. In an ES module the first promise callback can come before it. From the main script, a timer of 0 ms and `setImmediate` can swap, depending on how fast the process started. Inside a file callback, `setImmediate` is always first.',
          options: [
            {
              text: '`setTimeout` runs before all others, because 0 ms are over at once; the rest has no fixed order',
            },
            {
              text: '`setImmediate` runs before all others, as its name says; the order of `nextTick` and promises can change',
            },
            {
              text: 'They run in the order in which you wrote them; only several promises can change their order',
            },
            {
              text: '`nextTick` and promises run before both others; the order of `setTimeout` and `setImmediate` can change',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'node-m2',
          guideHeading: 'Running many calls',
          text: 'You call an API for 1,000 users. What is wrong with `await` in a loop, what is wrong with one big `Promise.all`, and what do you do instead?',
          explanation:
            'In a loop, the second call starts after the first one ends: at 100 ms each, that’s 100 seconds. `Promise.all` starts all 1,000 at once, and the other side may block you or break. Strictly, `map` starts the calls, and `Promise.all` only waits for them. With a limit of 10, it takes about 10 seconds. Packages such as `p-limit` do this, or you work through the list in groups.',
          options: [
            {
              text: 'The loop needs too much memory; `Promise.all` works for 100 promises at most; use 10 groups of 100 at once',
            },
            {
              text: 'The loop loses errors of single calls; `Promise.all` is slow, one after another; use `Promise.race`',
            },
            {
              text: 'The loop blocks the thread for other requests; `Promise.all` loses the original order; use `setTimeout` between calls',
            },
            {
              text: 'The loop is slow, one after another; `Promise.all` starts all at once; use a limit, for example 10 at a time',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'node-m3',
          guideHeading: 'Promise.all and Promise.allSettled',
          text: 'Five calls run together and one fails. What do you get from `Promise.all`, and what from `Promise.allSettled`?',
          explanation:
            '`Promise.all` rejects at the first error. The other calls are not cancelled: they go on, but you don’t see their results. `allSettled` never rejects. It waits for all and gives `{ status, value }` or `{ status, reason }` for each. Use `all` if you need everything, and `allSettled` if a part is still useful.',
          options: [
            {
              text: '`all` rejects with the first error; `allSettled` waits and reports success or failure for each call',
              isCorrect: true,
            },
            {
              text: '`all` cancels the other four calls; `allSettled` repeats the failed call until it succeeds',
            },
            {
              text: '`all` returns four results and `undefined`; `allSettled` returns only the four that succeeded',
            },
            {
              text: '`all` waits for all and then rejects; `allSettled` rejects at once and drops the other results',
            },
          ],
        },
        {
          key: 'node-m4',
          guideHeading: 'Error handlers',
          text: 'How does Express recognise an error handler, and where do you register it?',
          explanation:
            'Express counts the parameters of the function. With four, `(error, req, res, next)`, it’s an error handler. If you leave out the unused `next`, it becomes normal middleware and never gets an error. It catches what happens before it, so it goes to the very end.',
          options: [
            { text: 'By its four parameters; before all routes, so that it can watch them' },
            {
              text: 'By the status code 500 in its response; right after each route that can fail',
            },
            {
              text: 'By its four parameters; after all routes and other middleware',
              isCorrect: true,
            },
            { text: 'By its name `errorHandler`; anywhere, because Express finds it by itself' },
          ],
        },
        {
          key: 'node-m5',
          guideHeading: 'Unhandled rejections',
          text: 'What does Node do after an unhandled promise rejection? Should you catch it globally and carry on?',
          explanation:
            'Since Node 15, an unhandled rejection stops the process with exit code 1. After an unexpected error, nobody knows what is half done: an open transaction, a lock, a broken variable. Log it, finish cleanly and let the host start a fresh process. The real fix is to handle the error where it happens.',
          options: [
            {
              text: 'It repeats the promise once; stop the app only if the second attempt fails as well',
            },
            {
              text: 'It stops the process; catch the error globally and go on, because a restart loses requests',
            },
            {
              text: 'It stops the process; log the error and let the app restart, because its state may be broken',
              isCorrect: true,
            },
            {
              text: 'It only prints a warning; ignore it, because a promise can’t damage the rest of the app',
            },
          ],
        },
        {
          key: 'node-m6',
          guideHeading: 'Order matters',
          text: 'The login check is registered after the routes. What happens, and what does that say about middleware order?',
          explanation:
            'Express goes through middleware and routes in the order of your code. A route that answers ends the trip, so a check below it never runs, and everything is open to everybody. Nothing warns you. That’s why a test that calls each route without a login is so useful.',
          options: [
            {
              text: 'The check runs after the route and takes the response back if the user is not logged in',
            },
            {
              text: 'The routes answer without any check, because Express runs everything in the order of registration',
              isCorrect: true,
            },
            {
              text: 'The app doesn’t start, because Express reports middleware that stands in the wrong place',
            },
            {
              text: 'The routes are still protected, because Express runs all middleware before it looks for a route',
            },
          ],
        },
        {
          key: 'node-m7',
          guideHeading: 'Validation',
          text: 'TypeScript says `req.body` is a `CreateUser`. Why do you still validate it, and what does the client get when it is wrong?',
          explanation:
            'Types are removed at build time. At runtime, `req.body` is whatever somebody sent: an empty object, a number, an extra `isAdmin: true`. A schema, for example with Zod, checks the real value and gives you the type as well. Invalid input is a mistake of the client, so it’s a 400 with a clear message, not a 500.',
          options: [
            {
              text: 'Types don’t exist at runtime, so anything can arrive; the client gets a 400 that names the problem',
              isCorrect: true,
            },
            {
              text: 'Validation is only needed for public APIs; for your own frontend the type is enough, so nothing is sent',
            },
            {
              text: 'Validation makes the code faster, because V8 knows the shape; the client gets a 200 with a warning',
            },
            {
              text: 'Types are checked at runtime, but only for strings; the client gets a 500 from the TypeScript check',
            },
          ],
        },
        {
          key: 'node-m8',
          guideHeading: 'Data for one request',
          text: 'Where do you put data that middleware finds, such as the current user, so that the handler can use it?',
          explanation:
            '`res.locals` lives exactly as long as one request, and Express made it for this. Many projects extend `req` instead, for example `req.user`, which works the same way. A global variable is dangerous: while one request waits for the database, another one overwrites it, and Ann sees the data of Ben.',
          options: [
            {
              text: 'In `res.locals` or on `req`, because both belong to one single request',
              isCorrect: true,
            },
            { text: 'In a cookie, because the handler can then read it from the same request' },
            { text: 'In `app.locals`, because Express clears it again after every response' },
            { text: 'In a global variable, because Node works on only one request at a time' },
          ],
        },
        {
          key: 'node-m9',
          guideHeading: 'Why streams',
          text: 'You send a 2 GB file to a client. Compare `readFile` with a stream.',
          explanation:
            '`readFile` loads everything first. Ten clients would need 20 GB, and the client sees nothing until the file is read. A stream reads a small piece, sends it and reads the next one, so memory stays at a few hundred kilobytes. `res.sendFile` uses a stream for you.',
          options: [
            {
              text: 'Both need the same memory, but a stream uses all processor cores, so the file arrives sooner',
            },
            {
              text: '`readFile` keeps all 2 GB in memory before sending; a stream sends small pieces and needs little memory',
              isCorrect: true,
            },
            {
              text: '`readFile` sends small pieces and needs little memory; a stream keeps all 2 GB in memory before sending',
            },
            {
              text: 'Both need the same memory, but a stream packs the file, so fewer bytes go over the network',
            },
          ],
        },
        {
          key: 'node-m10',
          guideHeading: 'pipeline',
          text: 'Why is `pipeline` safer than `.pipe()`?',
          explanation:
            'If one stream fails, `.pipe()` leaves the others open. The client disconnects, the file stays open, and after a while the process has no file handles left. `pipeline` closes all streams after an error and reports it once. The version from `node:stream/promises` works with `await`.',
          options: [
            {
              text: 'It repeats a piece that got lost on the network; `.pipe()` goes on with a hole left in the file',
            },
            {
              text: 'It checks the data for dangerous content on the way; `.pipe()` sends every byte as it is',
            },
            {
              text: 'It passes on errors and closes all streams when one fails; `.pipe()` leaves the others open',
              isCorrect: true,
            },
            {
              text: 'It runs the streams in their own thread; `.pipe()` blocks other requests while it copies',
            },
          ],
        },
        {
          key: 'node-m11',
          guideHeading: 'Sessions and cookies',
          text: 'How does a login with a session cookie work? Which cookie flags do you set, and what does each one stop?',
          explanation:
            'After the login, the server saves a session and sends its random id in a cookie. The browser sends it with every request, and the server looks it up. `HttpOnly` keeps injected scripts from reading it, `Secure` keeps it off unencrypted connections, and `SameSite` keeps it out of requests that other websites start (CSRF). Set it explicitly: `Lax` still sends it when a user follows a link to you, `Strict` doesn’t.',
          options: [
            {
              text: 'The cookie holds a random id of a saved session; `HttpOnly` stops scripts, `Secure` plain HTTP, `SameSite` other sites',
              isCorrect: true,
            },
            {
              text: 'The cookie holds the password in a hashed form; `HttpOnly` stops plain HTTP, `Secure` scripts, `SameSite` other users',
            },
            {
              text: 'The cookie holds the user as JSON for the server; `HttpOnly` stops copies, `Secure` changes, `SameSite` other tabs',
            },
            {
              text: 'The cookie holds a random id of a saved session; `HttpOnly` stops other sites, `Secure` scripts, `SameSite` plain HTTP',
            },
          ],
        },
        {
          key: 'node-m12',
          guideHeading: 'Storing passwords',
          text: 'How do you store passwords that users choose, and why is SHA-256 the wrong tool?',
          explanation:
            'People choose passwords that can be guessed. With a stolen database, an attacker tries billions of guesses per second against SHA-256, because it’s made to be fast. argon2, scrypt and bcrypt are slow on purpose. A random **salt** for each user also makes equal passwords look different.',
          options: [
            {
              text: 'With AES and a secret key; SHA-256 can’t be turned back, so nobody could send a forgotten password',
            },
            {
              text: 'With Base64 over HTTPS; SHA-256 gives a different result each time, so a login could not be checked',
            },
            {
              text: 'With argon2, scrypt or bcrypt and a salt; SHA-256 is so fast that an attacker can try billions of guesses',
              isCorrect: true,
            },
            {
              text: 'With SHA-512 and a salt; SHA-256 is broken, so an attacker can calculate the password from the hash',
            },
          ],
        },
        {
          key: 'node-m13',
          guideHeading: 'SQL injection',
          text: 'What is SQL injection, and why does a `$1` placeholder prevent it when escaping by hand does not?',
          explanation:
            "With a text like `... where name = '${name}'`, a user can send `' or true --` and change the query. With `$1`, the database gets the query and the value separately, so the value can never become a command. By hand, one forgotten place or one unusual character is enough. Table and column names can’t be placeholders: choose them from a fixed list.",
          options: [
            {
              text: 'Input becomes part of the command; `$1` removes quotes and other dangerous characters from the value',
            },
            {
              text: 'A script in the input runs in the browser of other users; `$1` stores it as text instead of HTML',
            },
            {
              text: 'Somebody reads the query on the network; `$1` encrypts the value on its way to the database',
            },
            {
              text: 'Input becomes part of the command; with `$1` the value travels separately and is never read as SQL',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'node-m14',
          guideHeading: 'Calling other services',
          text: 'Your API calls another service with `fetch`. What happens on a 500, what happens when it never answers, and how do you handle both?',
          explanation:
            '`fetch` rejects only if there is no response at all. A 404 or 500 is a normal response with `ok: false`. Without your own limit, a silent service can hold your request for minutes, and waiting requests pile up. `AbortSignal.timeout(3000)` ends it after 3 seconds with a `TimeoutError`.',
          options: [
            {
              text: 'A 500 throws an error, and a silent service fails after a second; one `try/catch` around it is enough',
            },
            {
              text: 'A 500 is repeated by `fetch` itself, and a silent service returns `null`; check the result for `null`',
            },
            {
              text: 'A 500 does not throw, and a silent service stops the whole process; check `response.status` before the call',
            },
            {
              text: 'A 500 does not throw, and a silent service can block for minutes; check `response.ok` and set a timeout',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'node-m15',
          guideHeading: 'Testing an API',
          text: 'How do you test a route without calling `listen()` yourself or picking a fixed port? Would you mock the database?',
          explanation:
            'If `createApp()` only builds the app and another file calls `listen`, Supertest takes the app and opens a free port for each test by itself. A mocked database only repeats what you believe about your SQL, so a broken query still passes. A real Postgres in the test, for example PGlite or a container, finds those mistakes.',
          options: [
            {
              text: 'Call the handler with your own `req` and `res` objects; mock the database, because SQL needs no tests',
            },
            {
              text: 'Build the app in one function, start it elsewhere and use Supertest; use a real test database for SQL',
              isCorrect: true,
            },
            {
              text: 'Test only the functions below the route, never the route; use the production database in read-only mode',
            },
            {
              text: 'Start the app on port 0 in every test file and use a browser; mock the database to keep the tests honest',
            },
          ],
        },
      ],
    },
    {
      name: 'Senior',
      description: 'Event loop, memory, races, shutdown',
      color: 'sand',
      guide: readGuide('node/senior'),
      questions: [
        {
          key: 'node-s1',
          guideHeading: 'Phases of the event loop',
          text: 'Walk through the phases of the event loop. When do promise callbacks run between them?',
          explanation:
            'The main phases are timers, then poll (finished I/O, such as files and sockets), then check (`setImmediate`), then close callbacks. Promise callbacks are not a phase. Node empties their queue each time a callback returns to it. Two listeners of one `emit` still run one after the other, because together they are one call. So a promise chain that never ends keeps the loop from ever reaching the next phase.',
          options: [
            {
              text: 'Promise callbacks, timers, finished I/O; each phase runs one callback and then goes on to the next',
            },
            {
              text: 'Finished I/O first, then everything else by age; promise callbacks run when the loop has no other work',
            },
            {
              text: 'Timers, finished I/O, `setImmediate`, close events; promise callbacks run whenever a callback returns to Node',
              isCorrect: true,
            },
            {
              text: 'Timers, finished I/O, `setImmediate`, close events; promise callbacks have their own phase at the end',
            },
          ],
        },
        {
          key: 'node-s2',
          guideHeading: 'The libuv thread pool',
          text: 'Which work goes to the libuv thread pool? What happens when ten slow `scrypt` hashes start at once?',
          explanation:
            'Files, `dns.lookup`, zlib and slow crypto functions use the pool. Network sockets don’t: the system handles them. The pool has 4 threads by default, so the hashes finish in groups of four. Reading a file has to wait in the same line. `UV_THREADPOOL_SIZE` changes the size.',
          options: [
            {
              text: 'Files, `dns.lookup`, zlib and slow crypto; one hash runs after another, and all requests wait',
            },
            {
              text: 'All network requests and database queries; ten hashes run at once, and new connections wait',
            },
            {
              text: 'Every `async` function of your code; ten hashes run at once, because the pool grows when needed',
            },
            {
              text: 'Files, `dns.lookup`, zlib and slow crypto; four hashes run, the others wait, and so do file reads',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'node-s3',
          guideHeading: 'CPU-heavy work',
          text: 'One endpoint parses a 50 MB JSON body, and every other request slows down. Why, and what are your options?',
          explanation:
            '`JSON.parse` is plain JavaScript on the main thread, so nothing else runs until it’s done. `await` around it changes nothing, because there is nothing to wait for. First ask if the body must be that big. If yes, read it in pieces with a stream, or parse it in a worker thread.',
          options: [
            {
              text: 'The garbage collector stops the process; give Node more memory, so that it has to run less often',
            },
            {
              text: 'Parsing blocks the only thread; limit the size, read the data as a stream, or use a worker thread',
              isCorrect: true,
            },
            {
              text: 'The network is busy with the upload; compress the body, or send it at night when nobody is there',
            },
            {
              text: 'Parsing blocks the only thread; put it into an `async` function, so that other requests run in between',
            },
          ],
        },
        {
          key: 'node-s4',
          guideHeading: 'Workers, cluster and child processes',
          text: 'Worker threads, `cluster` and child processes: when do you use each?',
          explanation:
            'Worker threads live in one process and can share memory, so they suit heavy calculations. `cluster` starts several copies of your server that share a port. Today, many teams let containers do that job. A child process runs something separate, for example `ffmpeg` or a script in another language. None of them is needed for waiting on I/O.',
          options: [
            {
              text: 'Workers for heavy calculations, `cluster` for several copies of a server, child processes for other programs',
              isCorrect: true,
            },
            {
              text: 'Workers for other programs, `cluster` for several computers, child processes for waiting on the database',
            },
            {
              text: 'Workers for database queries, `cluster` for shared memory, child processes for code that may block',
            },
            {
              text: 'Workers for many open connections, `cluster` for heavy calculations, child processes for several servers',
            },
          ],
        },
        {
          key: 'node-s5',
          guideHeading: 'Backpressure',
          text: 'What is backpressure, and what does it mean when `write()` returns `false`?',
          explanation:
            'A fast source and a slow target: without a brake, the data collects in memory until the process dies. `write()` returning `false` is that brake. The data was still accepted, nothing is lost, but you should wait for the `drain` event before you write more. `pipeline` does this for you.',
          options: [
            {
              text: 'The target is slower than the source; the last piece was lost, so write the same piece again',
            },
            {
              text: 'The connection is broken in the middle; the stream can’t be used again, so create a new one',
            },
            {
              text: 'The target is slower than the source; the buffer is full, so wait for `drain` before you write more',
              isCorrect: true,
            },
            {
              text: 'The source is slower than the target; nothing is left to write, so end the stream and close it',
            },
          ],
        },
        {
          key: 'node-s6',
          guideHeading: 'AsyncLocalStorage',
          text: 'Every log line should carry the request id, but you don’t want to pass it through 20 functions. How?',
          explanation:
            '`AsyncLocalStorage` keeps a value for everything that starts inside its callback, also after `await`, in timers and in promises. Middleware starts it with the id, and the logger reads it. Two requests never see each other’s value. Tracing tools work the same way. Use it for logs and context, not to hide normal parameters.',
          options: [
            {
              text: 'Put it into the `Error` object in middleware; the logger finds the id in the stack of each line',
            },
            {
              text: 'Put it into a global variable in middleware; each request sets it again before it writes a log',
            },
            {
              text: 'Put it into an environment variable in middleware; `process.env` is separate for each request',
            },
            {
              text: 'Put it into an `AsyncLocalStorage` in middleware; the logger reads it there, also after an `await`',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'node-s7',
          guideHeading: 'The error event',
          text: 'An `EventEmitter` emits `error` and nobody listens. What happens, and where does this surprise people in production?',
          explanation:
            '`error` is special: without a listener, Node throws it, and the process stops. Sockets, streams and database pools are all emitters. A typical case: the database closes an unused connection at night, the pool emits `error`, and the whole app goes down although no request was running.',
          options: [
            {
              text: 'Node writes a warning and goes on; for example when a database pool fills the whole disk with its logs',
            },
            {
              text: 'Node throws it and the process stops; for example when a database pool loses an unused connection',
              isCorrect: true,
            },
            {
              text: 'Node waits until somebody listens; for example when a database pool holds back all new queries',
            },
            {
              text: 'Node ignores it, like any other event; for example when a database pool silently loses its data',
            },
          ],
        },
        {
          key: 'node-s8',
          guideHeading: 'Graceful shutdown',
          text: 'The host sends `SIGTERM` during a deploy. What should the app do before it exits?',
          explanation:
            '`server.close()` stops new connections and lets running requests finish. After that, close the database pool, so that nothing is cut off in the middle. Add a limit, for example 10 seconds, because the host sends `SIGKILL` sooner or later, and nothing can catch that one.',
          options: [
            {
              text: 'Exit at once, because the host has started a new copy and repeats the lost requests over there',
            },
            {
              text: 'Accept no new requests, finish the running ones, close the database, then exit; all with a time limit',
              isCorrect: true,
            },
            {
              text: 'Save all running requests to a file, exit at once, and continue each of them after the next start of the app',
            },
            {
              text: 'Ignore the signal and go on, because the host only asks if the app still works, and stops it later',
            },
          ],
        },
        {
          key: 'node-s9',
          guideHeading: 'Memory leaks',
          text: 'Memory grows for hours until the process crashes with “heap out of memory”. How do you find the leak?',
          explanation:
            'One snapshot only shows what is big. The comparison shows what keeps growing, and the list of **retainers** shows who still holds it. The usual suspects are a `Map` used as a cache without a limit, listeners that are added on every request, and timers that are never cleared. More memory only moves the crash.',
          options: [
            {
              text: 'Set all variables to `null` at the end of each handler, and remove that line again where it doesn’t help',
            },
            {
              text: 'Raise the memory limit step by step until it stops crashing, and keep the last value that worked',
            },
            {
              text: 'Take heap snapshots some time apart, compare what grew, and look at what still holds those objects',
              isCorrect: true,
            },
            {
              text: 'Take a CPU profile during the crash, find the slowest function, and call the garbage collector in it',
            },
          ],
        },
        {
          key: 'node-s10',
          guideHeading: 'Race conditions',
          text: 'Two requests check that a seat is free, and both book it. Why doesn’t the single thread prevent this, and what does?',
          explanation:
            'At every `await`, another request can run. Both read “free” before either of them writes. Only the database sees all requests, also from other copies of the app. So put the condition into the write: `update seats set user_id = $1 where id = $2 and user_id is null`, or use a unique constraint. Then exactly one wins.',
          options: [
            {
              text: 'Others run during each `await`; let the database decide, with a condition in the update or a unique rule',
              isCorrect: true,
            },
            {
              text: 'Others run during each `await`; check twice in JavaScript, right before the booking and right after it',
            },
            {
              text: 'The thread handles both in the same moment; a short random delay makes sure that one comes first',
            },
            {
              text: 'The thread handles one after the other, so it can’t happen; the cause must be a second browser tab',
            },
          ],
        },
        {
          key: 'node-s11',
          guideHeading: 'Idempotency keys',
          text: 'A client retries a payment after a timeout. How do you make sure the card is charged once?',
          explanation:
            'After a timeout, the client can’t know if the first request arrived. So it sends the same **idempotency key** with every attempt. The server stores the key with a unique rule, in the same transaction as the payment. If the key is known, it returns the first result. Pass the key on to the card provider too: if you crash after the charge but before you saved it, the provider recognizes the repeat. Disabling the button doesn’t help against a retry of the network.',
          options: [
            {
              text: 'The client sends the same unique key with each attempt; the server stores it and returns the first result',
              isCorrect: true,
            },
            {
              text: 'The client waits longer before each attempt; the server is then always finished with the first request',
            },
            {
              text: 'The server compares the amount and the card; two equal payments within a minute are always a mistake',
            },
            {
              text: 'The server answers before it charges the card; then the client never sees a timeout and never repeats',
            },
          ],
        },
        {
          key: 'node-s12',
          guideHeading: 'Cancelling work',
          text: 'The user closes the tab while a slow report is being built. How do you stop the work?',
          explanation:
            'Node doesn’t stop your handler by itself. `res` emits `close` when the connection ends, also before you are done, and after a normal answer too. So abort only if `res.writableFinished` is false. Connect it to an `AbortController` and pass its `signal` to `fetch`, streams and timers. In your own loops, check `signal.aborted`. A database query usually needs its own way to be cancelled.',
          options: [
            {
              text: 'Nothing to do: Node stops the handler at its next `await` as soon as the connection is closed',
            },
            {
              text: 'Listen for `close` on the response and pass an `AbortSignal` to the work, which must react to it',
              isCorrect: true,
            },
            {
              text: 'Ask the browser every second if the tab is still open, and throw an error when no answer comes',
            },
            {
              text: 'Listen for `close` on the response and call `process.exit()`, so that the host starts a fresh copy',
            },
          ],
        },
        {
          key: 'node-s13',
          guideHeading: 'JWT and sessions',
          text: 'JWT or server-side sessions: how do you log a user out immediately in each?',
          explanation:
            'The server checks only the signature of a JWT and asks no database. That’s its advantage, and also the problem: it stays valid until it expires, even after a logout. So you use short lifetimes plus a refresh token you can delete, or a list of blocked tokens. With that list you ask a database again, as with sessions.',
          options: [
            {
              text: 'Change the password of the user in both cases; each token and each session contains the old password',
            },
            {
              text: 'Send a new cookie in both cases; the server then accepts only the newest token or the newest session of a user',
            },
            {
              text: 'Delete the saved session; a JWT stays valid until it expires, unless you keep a list of blocked tokens',
              isCorrect: true,
            },
            {
              text: 'Delete the saved session; a JWT ends when the browser deletes it, so nothing else has to be done',
            },
          ],
        },
        {
          key: 'node-s14',
          guideHeading: 'ES modules in CommonJS',
          text: 'An old CommonJS service needs a package that ships only ES modules. What works today, and when does it still fail?',
          explanation:
            'For years, this was the error `ERR_REQUIRE_ESM`. Current Node versions can load ES modules with `require`. But `require` must return at once, so it can’t wait for a module that uses `await` at its top level. That also counts for any module it imports. Then you get `ERR_REQUIRE_ASYNC_MODULE`. `await import()` works in both cases.',
          options: [
            {
              text: 'Nothing works without a change; the whole service must first move to ES modules in one step',
            },
            {
              text: 'Only a copy of the package works, with its `import` lines changed by hand after each update',
            },
            {
              text: '`require` works in current Node versions; it fails if the package also has a default export',
            },
            {
              text: '`require` works in current Node versions; it fails if the package uses `await` at its top level',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'node-s15',
          guideHeading: 'Hacked packages',
          text: 'One of your 900 npm packages gets hacked. How could it hurt you, and how do you lower the risk?',
          explanation:
            'A package runs with all rights of your app: it can read `process.env` and send your secrets away. Install scripts run even before your app starts, on your computer and in CI. Nothing makes this impossible. Fewer packages, a lock file with `npm ci`, updates with some delay and secrets with few rights all reduce the damage.',
          options: [
            {
              text: 'It can only change the frontend, where users see it; use a strict CSP, and test the page after updates',
            },
            {
              text: 'It can only hurt new projects, since yours is installed; use `npm install` daily to get the repaired version',
            },
            {
              text: 'Its code runs in a sandbox, but it can be slow; use a lock file, and let `npm audit` repair it each night',
            },
            {
              text: 'Its code runs with your rights, even at install time; use few packages, a lock file, and block install scripts',
              isCorrect: true,
            },
          ],
        },
      ],
    },
    {
      name: 'Architecture',
      description: 'Layers, queues, APIs, scaling',
      color: 'orange',
      guide: readGuide('node/architecture'),
      questions: [
        {
          key: 'node-a1',
          guideHeading: 'Layers',
          text: 'You split an API into routes, services and repositories. What does each layer know, and what must it not know?',
          explanation:
            'Routes read the request and send the reply. Services hold the rules, such as “only the first answer counts”. Repositories hold the SQL. So you can test a rule without HTTP, and change a query without touching the rules. In a tiny app, three layers can be too much.',
          options: [
            {
              text: 'Routes know the rules, services HTTP, repositories the SQL; a route knows neither `req` nor SQL',
            },
            {
              text: 'Routes know HTTP, services the rules, repositories the SQL; a service knows neither `req` nor SQL',
              isCorrect: true,
            },
            {
              text: 'Each layer knows all the others, so that it can call any of them; only the folders are separate',
            },
            {
              text: 'Routes know the addresses, services the SQL, repositories the files; only a service may send the reply',
            },
          ],
        },
        {
          key: 'node-a2',
          guideHeading: 'Choosing a framework',
          text: 'Express, Fastify or NestJS: what would make you pick each one?',
          explanation:
            'Express is small and everybody knows it, but every team builds its own structure on top. Fastify is faster and checks input and output with schemas out of the box. NestJS brings modules, dependency injection and fixed rules, which helps many developers and is heavy for a small service. The slowest part is usually the database, so speed alone is rarely the reason.',
          options: [
            {
              text: 'Express for big teams with fixed rules, Fastify for pages with templates, NestJS for the smallest services',
            },
            {
              text: 'Express for JavaScript, Fastify for WebSockets, NestJS for TypeScript; each one supports only its own case',
            },
            {
              text: 'Express for something small and well known, Fastify for speed and schemas, NestJS for fixed rules in a big team',
              isCorrect: true,
            },
            {
              text: 'Express for old browsers, Fastify for mobile apps, NestJS for apps that also have a frontend in Angular',
            },
          ],
        },
        {
          key: 'node-a3',
          guideHeading: 'Monolith and microservices',
          text: 'A team of six starts a new product. Monolith or microservices, and what would make you split it later?',
          explanation:
            'Between services, every call can fail, be slow or arrive twice, and one transaction can’t cover two databases. Six people pay that price every day for nothing. In a monolith with clear modules, you can cut out a part later. Good reasons are a part that needs a different scale, or teams that block each other’s releases.',
          options: [
            {
              text: 'A monolith with clear modules; split a part when its load or its team really needs to be independent',
              isCorrect: true,
            },
            {
              text: 'Microservices from the first day; six people can then work without ever talking about their interfaces',
            },
            {
              text: 'A monolith with clear modules; split everything into services as soon as the code has 50,000 lines',
            },
            {
              text: 'Microservices from the first day; it is impossible to take a monolith apart once it is in production',
            },
          ],
        },
        {
          key: 'node-a4',
          guideHeading: 'Queues and the outbox',
          text: 'An order is saved and a confirmation email must be sent, but the mail service is down. How do you design this?',
          explanation:
            'The customer shouldn’t wait for the mail service, and the order shouldn’t fail because of it. Save the order and the job “send email” in one transaction. This is called the **outbox** pattern. A worker sends the email and tries again later if it fails. It may be sent twice in rare cases, so the job needs an id.',
          options: [
            {
              text: 'Send the email first and save the order after it; then no customer has an order without an email',
            },
            {
              text: 'Save the order and an email job in one transaction; a worker sends it later and tries again if it fails',
              isCorrect: true,
            },
            {
              text: 'Save the order and send the email without `await`; if it fails, the customer can ask for it again',
            },
            {
              text: 'Save the order and the email in one `Promise.all`; if the email fails, delete the order again',
            },
          ],
        },
        {
          key: 'node-a5',
          guideHeading: 'REST, GraphQL and tRPC',
          text: 'REST, GraphQL or tRPC: choose for your own React app, and for an API that other companies use.',
          explanation:
            'tRPC shares TypeScript types between server and client without a build step, which is great if one team owns both. Other companies use other languages, so they need something stable and well known: REST with an OpenAPI description. GraphQL pays off when many different clients need different data, and it makes caching and limits harder.',
          options: [
            {
              text: 'REST for your own app, where types don’t matter; tRPC for others, so that they get your types',
            },
            {
              text: 'tRPC or REST for your own app, where you own both sides; REST with an OpenAPI description for others',
              isCorrect: true,
            },
            {
              text: 'GraphQL for both, because one address for everything makes caching and rate limits much simpler',
            },
            {
              text: 'GraphQL for your own app, since React needs it; tRPC for others, since it works in every language',
            },
          ],
        },
        {
          key: 'node-a6',
          guideHeading: 'Changing an API',
          text: 'A response field must be renamed, and old mobile apps still use it. How do you change the API?',
          explanation:
            'You can’t force people to update a mobile app. Adding a field breaks nobody, removing one does. So send both names, tell the clients, measure who still uses the old one, and remove it when nobody does. A new version such as `/v2` is the answer for big changes, because you have to run both for a long time.',
          options: [
            {
              text: 'Send the old and the new field together, measure the use of the old one, and remove it when nobody needs it',
              isCorrect: true,
            },
            {
              text: 'Rename it and answer old apps with a 410, so that they show an error and their users look for an update',
            },
            {
              text: 'Copy the whole API to `/v2` for this field, and switch the old version off on the day of the release',
            },
            {
              text: 'Rename it on a quiet Sunday and send a push message, so that all users update the app before Monday',
            },
          ],
        },
        {
          key: 'node-a7',
          guideHeading: 'Pagination',
          text: 'Compare offset and cursor pagination for a feed that gets new items every second.',
          explanation:
            'With `offset 20`, new items push everything down, so page 2 repeats items from page 1. A high offset is also slow, because the database reads and drops all rows before it. A cursor says “20 items older than this one”: stable, and fast with an index. The price: you can’t jump to page 57.',
          options: [
            {
              text: 'Offset is right for feeds, since users jump to pages; a cursor is right for tables that never change',
            },
            {
              text: 'Offset stays correct when new items arrive; a cursor repeats items, because it counts from the top each time',
            },
            {
              text: 'Offset and cursor give the same pages; a cursor only makes the address shorter and hides the page number',
            },
            {
              text: 'Offset repeats items when new ones arrive and gets slow; a cursor stays correct but can’t jump to a page',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'node-a8',
          guideHeading: 'Authorization',
          text: 'A user changes the id in the URL and sees another person’s invoice. What is missing, and where do you put that check?',
          explanation:
            'The app knows **who** the user is, but doesn’t check **what** this user may see. The safest place is next to the data: `where id = $1 and user_id = $2`. Then no route can forget it. Answer with 404, so nobody learns which ids exist. Random ids make guessing harder, but they are not a permission.',
          options: [
            {
              text: 'A check that hides links to other invoices; put it into the frontend, where the list is created',
            },
            {
              text: 'A random id instead of a number; put it into the address, so that nobody can guess the next invoice',
            },
            {
              text: 'A check that the user is logged in; put it into middleware, so that it runs before all the routes',
            },
            {
              text: 'A check that the invoice belongs to the user; put it into the query, so that no route can forget it',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'node-a9',
          guideHeading: 'More than one copy',
          text: 'You go from one copy of the app to five behind a load balancer. What breaks if it lives in memory?',
          explanation:
            'Each copy has its own memory. A session saved in copy 1 doesn’t exist in copy 3, so the user is logged out at random. A rate limit of 10 becomes 50. A job planned with `setInterval` runs five times. Move such data to a shared place, for example Postgres or Redis, so that any copy can answer any request.',
          options: [
            {
              text: 'Nothing breaks, because the load balancer copies the memory between all five copies after each request',
            },
            {
              text: 'Database connections and environment variables, because only one copy may use them; give them to copy one',
            },
            {
              text: 'Sessions, rate limits, caches and timers, because each copy has its own; move them to a shared store',
              isCorrect: true,
            },
            {
              text: 'Only uploaded files break, because the load balancer keeps sessions, limits and caches in sync for you',
            },
          ],
        },
        {
          key: 'node-a10',
          guideHeading: 'Real-time updates',
          text: 'WebSockets, Server-Sent Events or polling: choose for a chat, a price board that changes every second, and a report that takes two minutes.',
          explanation:
            'In a chat, both sides send all the time, so WebSockets fit. A price board only receives. SSE is plain HTTP and reconnects by itself. For the report, start a job, return its id and let the client ask every few seconds. Polling is simple and works everywhere, so it’s a good first choice when a few seconds don’t matter.',
          options: [
            {
              text: 'Polling for the chat, WebSockets for the report, Server-Sent Events for nothing',
            },
            {
              text: 'WebSockets for all three, because the other two are old and browsers will remove them',
            },
            {
              text: 'WebSockets for the chat, Server-Sent Events for the prices, polling for the report',
              isCorrect: true,
            },
            {
              text: 'Server-Sent Events for the chat, polling for the prices, WebSockets for the report',
            },
          ],
        },
        {
          key: 'node-a11',
          guideHeading: 'One error format',
          text: 'How do you give clients one error format, while the details go only to your logs?',
          explanation:
            "Services throw errors with a meaning, for example `HttpError(404, 'not_found')`. One error handler at the end turns them into the same JSON shape. Everything unknown becomes a 500 with a neutral text, because a stack trace or an SQL message helps attackers. Add a request id to both, so support can find the log.",
          options: [
            {
              text: 'One error handler turns known errors into one shape; unknown ones are logged and become a neutral 500',
              isCorrect: true,
            },
            {
              text: 'One error handler sends the stack trace to the client, so that users can attach it when they write to you',
            },
            {
              text: 'Each route has its own `try/catch` and builds its own answer from the error it caught',
            },
            {
              text: 'Every answer has status 200 with an `error` field, so that the client needs to check only one place',
            },
          ],
        },
        {
          key: 'node-a12',
          guideHeading: 'Logs, metrics and traces',
          text: 'A customer says “it was slow at 14:05”. Which logs, metrics and traces do you need to answer why?',
          explanation:
            'Metrics show the whole system over time: were all requests slow, or only this one? A trace shows one request from start to end: 40 ms in your code, 3 seconds in one query. Logs with the request id and the user explain what happened inside. None of them can be added after the fact.',
          options: [
            {
              text: 'Only logs, if each line is long enough; metrics and traces are for teams with their own data center',
            },
            {
              text: 'Metrics to see who the customer is, a trace to see the code that ran, logs to see if everything was slow',
            },
            {
              text: 'Metrics to see if everything was slow, a trace to see where the time went, logs with a request id for details',
              isCorrect: true,
            },
            {
              text: 'Only a trace from today; the same request takes the same way, so you can simply repeat it and measure',
            },
          ],
        },
        {
          key: 'node-a13',
          guideHeading: 'Changing a database without downtime',
          text: 'You rename a database column while the old and the new version of the app run side by side. What are the steps?',
          explanation:
            'During a deploy, both versions use the same database. A direct rename breaks the old one at once. So first add, then move, then remove. This is called **expand and contract**. Copy the old rows only when no running version writes just the old column, or a change made during the copy is lost. It takes several small releases, but you can stop or go back after each step.',
          options: [
            {
              text: 'Add the new column, drop the old one in the same release, and let the old version read the new name',
            },
            {
              text: 'Add the column, make every writer fill both, copy old rows, read the new one, drop the old one later',
              isCorrect: true,
            },
            {
              text: 'Rename the column in one transaction, so that both versions of the app see the change in the same moment',
            },
            {
              text: 'Deploy the new version first, rename the column right after it, and repeat the requests that failed between',
            },
          ],
        },
        {
          key: 'node-a14',
          guideHeading: 'TypeScript without a build step',
          text: 'Node can run `.ts` files directly, without any flags. When would you drop the build step, and what do you give up?',
          explanation:
            "Node only removes the types and runs the rest. It never checks them, so `const n: number = 'text'` runs without a word, and you still need `tsc --noEmit` in CI. Syntax that creates code, such as `enum`, doesn’t work. It’s great for scripts and many services. Packages for others should still contain JavaScript.",
          options: [
            {
              text: 'For packages on npm; Node removes the types for every user, so nobody has to publish JavaScript again',
            },
            {
              text: 'Never; Node turns the types into checks at runtime, so every function call gets slower in production',
            },
            {
              text: 'For scripts and services; Node checks the types at each start, so it starts slower but finds all mistakes',
            },
            {
              text: 'For scripts and services; Node only removes the types, so `tsc` must still check, and `enum` doesn’t work',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'node-a15',
          guideHeading: 'Receiving webhooks',
          text: 'Design a webhook receiver: the sender retries, events arrive out of order, and you must answer within 5 seconds.',
          explanation:
            'Answer fast and work later. Verify the signature, because everybody can send requests to a public address. Store the event with its id under a unique rule, so a repeated one changes nothing, and reply with 200. A worker handles it. For the order, the worker applies an event only if its version of the object is newer than the stored one, or it asks the sender’s API for the current state. The time of arrival says nothing about the order of the changes.',
          options: [
            {
              text: 'Check the signature, save the event by its unique id, answer 200; a worker applies only newer versions',
              isCorrect: true,
            },
            {
              text: 'Process the event at once, answer 200 at the end, and return a 500 for events that arrive too early',
            },
            {
              text: 'Answer 200 at once, keep the events in memory, sort them by arrival, and apply them every minute',
            },
            {
              text: 'Check the sender’s IP address, process the event, and answer 409 to each event that arrives twice',
            },
          ],
        },
      ],
    },
    {
      name: 'Performance',
      description: 'Measuring, caching, load, profiling',
      color: 'silver',
      guide: readGuide('node/performance'),
      questions: [
        {
          key: 'node-p1',
          guideHeading: 'Percentiles',
          text: 'The average response time is 80 ms, but users complain. Which numbers do you look at instead?',
          explanation:
            'An average hides the slow ones: 95 requests of 20 ms and 5 of 1,200 ms give about 80 ms. **p95** says that 5% of the requests are slower than this value. One page makes many requests, so almost every user meets a slow one. Look at each endpoint separately, and at the errors too.',
          options: [
            {
              text: 'Percentiles such as p95 and p99 for each endpoint, and the share of errors, because an average hides slow ones',
              isCorrect: true,
            },
            {
              text: 'The average over a whole month for all endpoints, because a single day has too much noise to say anything',
            },
            {
              text: 'The processor load of the server, because response times depend on the network and on the users’ devices',
            },
            {
              text: 'The fastest response time for each endpoint, and its share of users, because it shows what is possible',
            },
          ],
        },
        {
          key: 'node-p2',
          guideHeading: 'Find where the time goes',
          text: 'An endpoint takes 2 seconds. How do you find out where the time goes before you change any code?',
          explanation:
            'Measure first, because the guess is usually wrong. A trace or a few timers split the 2 seconds into parts: waiting for the database, waiting for other services, your own code. If the time is spent waiting, look at the query with `explain analyze`. If the processor is busy, take a CPU profile.',
          options: [
            {
              text: 'Run the endpoint on your own computer; if it is fast there, the server needs a bigger processor',
            },
            {
              text: 'Read the code from top to bottom and improve each loop; the sum of small changes will be visible',
            },
            {
              text: 'Split it with a trace or timers into database, other services and own code, then look into the biggest part',
              isCorrect: true,
            },
            {
              text: 'Add a cache in front of it and measure the endpoint again; if it gets faster, the database was the slow part',
            },
          ],
        },
        {
          key: 'node-p3',
          guideHeading: 'Event loop lag',
          text: 'What is event loop lag, how do you measure it, and what does a high value tell you?',
          explanation:
            'A timer for 20 ms that fires after 300 ms tells you that the thread was busy for 280 ms, and every request waited that long. `monitorEventLoopDelay` from `node:perf_hooks` measures it. Slow queries don’t cause lag, because waiting doesn’t block. Typical causes are big JSON, sync functions and bad regular expressions. Pauses of the garbage collector raise it too. Lag says that the loop was late, not why: a CPU profile shows the function.',
          options: [
            {
              text: 'How long a request waits for the database; a high value means that a query is missing an index',
            },
            {
              text: 'How long data needs from the server to the browser; a high value means that users are far away',
            },
            {
              text: 'How many callbacks wait in the queue; a high value means that Node needs more threads in its pool',
            },
            {
              text: 'How much later than planned callbacks run; a high value means a busy thread, often your own code',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'node-p4',
          guideHeading: 'The N+1 problem',
          text: 'A page shows 50 orders and runs 51 queries. What is this problem called, and how do you fix it?',
          explanation:
            'One query gets the list, and then a loop asks for the customer of each order. With 2 ms per query nobody notices it on a laptop. With 20 ms, it’s a second. Ask once with a `join`, or with `where id = any($1)` for all ids. ORMs hide this problem well, so log the number of queries per request.',
          options: [
            {
              text: 'A cache stampede; keep the 50 customers in memory, so that the queries run only once every hour',
            },
            {
              text: 'The N+1 problem; get everything with a `join`, or with one second query for all ids together',
              isCorrect: true,
            },
            {
              text: 'The N+1 problem; start all 50 queries together with `Promise.all`, so that they count as one query',
            },
            {
              text: 'A deadlock; run them one after another in a transaction, so that they don’t wait for each other',
            },
          ],
        },
        {
          key: 'node-p5',
          guideHeading: 'Connection pools',
          text: 'Why do you use a connection pool? What happens if every one of ten app copies sets its size to 100?',
          explanation:
            'Opening a connection costs several network round trips, so the pool keeps some open and lends them out. Postgres allows only 100 connections by default, and each one is a process that needs memory. More connections than the database can work on make everything slower. Ten per copy is often enough. For many copies, use a pooler such as PgBouncer.',
          options: [
            {
              text: 'It repeats failed queries; ten times 100 is slow: each query is sent to all of the connections',
            },
            {
              text: 'It reuses open connections; ten times 100 is ideal: then no request ever has to wait for a connection',
            },
            {
              text: 'It reuses open connections; ten times 100 is more than Postgres allows by default, so at a peak they fail',
              isCorrect: true,
            },
            {
              text: 'It splits big queries into parts; ten times 100 is dangerous: the parts of a query can get mixed up',
            },
          ],
        },
        {
          key: 'node-p6',
          guideHeading: 'What to cache',
          text: 'What would you cache in an API, where would you keep it, and how does old data get out?',
          explanation:
            'Good candidates are read often, change rarely and are expensive to make. Memory is the fastest place, but each copy of the app has its own. Redis is shared. Give every entry a time limit, and delete it when the data changes. Always include the user in the key for personal data, or Ann sees Ben’s page.',
          options: [
            {
              text: 'Data that is written often and read rarely, in the browser, with a time limit that the user can choose',
            },
            {
              text: 'All responses of all endpoints, in a file on the server, until somebody restarts the app after a complaint',
            },
            {
              text: 'Data that changes all the time, in memory or Redis, without a time limit, because it gets replaced anyway',
            },
            {
              text: 'Data that is read often and changes rarely, in memory or Redis, with a time limit and a delete on change',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'node-p7',
          guideHeading: 'Cache stampede',
          text: 'A popular cache entry expires, and a second later the database is overloaded. Why, and how do you prevent it?',
          explanation:
            'This is a **cache stampede**. At one moment, 500 requests find nothing and all start the same expensive query. Let the first one do the work and keep its promise, so the others wait for the same result. It also helps to return the old value while a new one is made, and to spread the time limits a little.',
          options: [
            {
              text: 'The cache writes all its entries to the database when one expires; use a cache that stays only in memory',
            },
            {
              text: 'The cache is empty after each expired entry; set the same time limit for all entries, so they end together',
            },
            {
              text: 'All requests miss it together and run the same query; let one run it, and share its result with the others',
              isCorrect: true,
            },
            {
              text: 'All requests miss it together and run the same query; make the pool bigger, so that all of them get through',
            },
          ],
        },
        {
          key: 'node-p8',
          guideHeading: 'HTTP caching',
          text: 'How do `ETag` and `Cache-Control` save work for an API, and which responses must not be stored by a shared cache?',
          explanation:
            '`Cache-Control: max-age=60` means no request at all for a minute. An `ETag` is a fingerprint of the content. The client sends it back, and if nothing changed, the server answers 304 without a body. Express adds it by itself, but your handler still does all its work. Personal data needs `private` or `no-store`, or a CDN may show it to others.',
          options: [
            {
              text: '`Cache-Control` avoids requests, `ETag` avoids sending the same body again; personal responses must not be shared',
              isCorrect: true,
            },
            {
              text: '`Cache-Control` avoids sending the same body again, `ETag` avoids requests; error responses must not be shared',
            },
            {
              text: '`Cache-Control` packs the response, `ETag` checks it for mistakes; responses over 1 MB must not be shared',
            },
            {
              text: 'Both avoid every request until the next release of the app; only responses to a `GET` must not be shared',
            },
          ],
        },
        {
          key: 'node-p9',
          guideHeading: 'Flame graphs',
          text: 'You open a CPU flame graph of a slow service. What does a wide block mean, and what do you do next?',
          explanation:
            'The width shows how much processor time a function used, together with everything it calls. The order from left to right is not time. Look for wide blocks that have nothing above them: there the work really happens. A flame graph doesn’t show waiting. If the service is slow but the graph is almost empty, look at the database instead.',
          options: [
            {
              text: 'It waited for a long time; look for the query or the request that this function was waiting for',
            },
            {
              text: 'It used much processor time, with all it calls; follow it to the function that does the work itself',
              isCorrect: true,
            },
            {
              text: 'It was called very often; reduce the number of its calls, starting with the widest block on the left side',
            },
            {
              text: 'It used much memory; take a heap snapshot and look for the objects that this function has created',
            },
          ],
        },
        {
          key: 'node-p10',
          guideHeading: 'Load tests',
          text: 'How do you run a load test that tells you something true? Name three ways to fool yourself.',
          explanation:
            'A test with ten rows says nothing about a table with ten million. Use data and a mix of requests like in production. Run it long enough for caches, garbage collection and the pool to settle. Raise the load step by step until p95 breaks: that’s your limit. And check that the machine that sends the load is not the slow part.',
          options: [
            {
              text: 'Use one endpoint and one user; it fools you with too much data, long runs, or several test machines',
            },
            {
              text: 'Use the production system at noon; it fools you with a copy, with test users, or with a fresh cache',
            },
            {
              text: 'Use the highest load from the start; it fools you with small steps, with p95, or with a mix of requests',
            },
            {
              text: 'Use realistic data and traffic; it fools you with a tiny database, a run of seconds, or a weak test machine',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'node-p11',
          guideHeading: 'Overload',
          text: 'Ten times more requests arrive than the server can handle. What should it do, and what happens if it accepts them all?',
          explanation:
            'If it accepts everything, all requests wait in one growing line. After 30 seconds the clients have given up, but the server still works on their old requests and finishes nothing useful. It’s better to say no early, with 429 or 503 and `Retry-After`. Then the accepted requests stay fast. Clients should wait longer after each failed attempt.',
          options: [
            {
              text: 'Refuse some early with 429 or 503; if it takes them all, everybody waits and nearly all requests time out',
              isCorrect: true,
            },
            {
              text: 'Accept all and answer in order; if it refuses some, the clients repeat them, which makes it even worse',
            },
            {
              text: 'Start more `async` handlers; if it has enough of them, all requests run at once and nobody has to wait',
            },
            {
              text: 'Close the app until the wave is over; if it takes them all, the waiting requests damage the database',
            },
          ],
        },
        {
          key: 'node-p12',
          guideHeading: 'Compression',
          text: 'Should Node compress the responses, or the proxy in front of it? What does compression cost?',
          explanation:
            'Compression costs processor time, and in Node it uses threads that files and crypto need too. nginx or a CDN does it better and can keep the result. Text such as JSON and HTML gets much smaller. Images and videos are already packed, and for very small responses it isn’t worth it. For static files, do it once during the build.',
          options: [
            {
              text: 'Both, one after the other; it costs a little more time, but the response gets smaller each time',
            },
            {
              text: 'The proxy, if there is one; it costs processor time, and it is useless for images and tiny responses',
              isCorrect: true,
            },
            {
              text: 'Node, because only the app knows the content; it costs nothing, since zlib runs outside of JavaScript',
            },
            {
              text: 'The proxy, if there is one; it costs memory in the browser, and it is useless for JSON and HTML',
            },
          ],
        },
        {
          key: 'node-p13',
          guideHeading: 'Large exports',
          text: 'A client needs an export of 500,000 rows. Why is `res.json(rows)` a bad idea, and what do you do instead?',
          explanation:
            'First all rows are in memory, then also one huge string, and `JSON.stringify` blocks the thread while it makes it. Read the rows with a database cursor and stream them, for example as CSV, with `pipeline`. For really big exports, create the file in a background job and send a link when it’s ready.',
          options: [
            {
              text: 'It blocks only the database, not Node; run the query on a copy of the database and keep `res.json(rows)`',
            },
            {
              text: 'It holds all rows in memory and blocks the thread; stream them in pieces, or make a file in the background',
              isCorrect: true,
            },
            {
              text: 'It breaks, since HTTP responses have a limit of 100 MB; raise that limit in Express and in the browser',
            },
            {
              text: 'It is slow only because JSON is long; send the rows in a binary format, still in one single response',
            },
          ],
        },
        {
          key: 'node-p14',
          guideHeading: 'Reusing connections',
          text: 'Your service makes 200 calls a second to another one, and each opens a new connection. What does that cost, and what fixes it?',
          explanation:
            'Every new HTTPS connection needs several round trips before the first byte of your request leaves, and processor time for encryption. With **keep-alive**, the connection stays open for the next call. Node’s `fetch` and current `http` do this by default. You lose it if you create a new agent for each call, or if you never read the response body.',
          options: [
            {
              text: 'One port for each connection, forever; start more copies of the service, so that each needs fewer ports',
            },
            {
              text: 'One thread for each connection; raise `UV_THREADPOOL_SIZE` to 200, so that all calls can run together',
            },
            {
              text: 'Almost nothing, since connections are free inside a data center; look for the slow part somewhere else',
            },
            {
              text: 'Round trips for TCP and TLS on each call; keep connections open and share one agent for all calls',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'node-p15',
          guideHeading: 'Using all cores',
          text: 'The server has 8 cores, and Node keeps one busy. How do you use the others, and what will not get faster?',
          explanation:
            'Start one copy per core, with containers, a process manager or `cluster`. Then eight times more requests fit in. But one request still runs on one core, so a slow calculation takes just as long. For that, you need worker threads or better code. And if the database is the limit, more copies only push it harder.',
          options: [
            {
              text: 'Make all functions `async`; Node then spreads them over all cores, but sync functions don’t get faster',
            },
            {
              text: 'Run several copies; each request is split between all of them, but the start of the app doesn’t get faster',
            },
            {
              text: 'Run several copies; more requests fit in, but a single request and a slow database don’t get faster',
              isCorrect: true,
            },
            {
              text: 'Raise the memory limit; Node then uses more cores by itself, but the garbage collector doesn’t get faster',
            },
          ],
        },
      ],
    },
  ],
};
