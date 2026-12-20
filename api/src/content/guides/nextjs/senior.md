## Security

### Server Actions are endpoints

Every Server Action is a public POST endpoint. Somebody who knows its id can call it with any arguments, from any tool, without your form.

What Next.js does for you:

- It compares the `Origin` header with the host, so another site can’t post to your actions. More origins can be allowed with `serverActions.allowedOrigins`.
- Action ids are encrypted and change with builds. Actions that nothing uses are removed from the bundle.
- Values that an inline action captures are encrypted.
- The body is limited to 1 MB by default.

What Next.js can’t do: know your rules. So each action does four things itself:

```ts
'use server';

export async function deleteProject(projectId: unknown) {
  const session = await requireSession();                  // 1. who is it?
  const id = z.string().uuid().parse(projectId);           // 2. is the input valid?
  const project = await getProject(id);
  if (project.ownerId !== session.userId) throw new Error('Forbidden'); // 3. may they?
  await removeProject(id);
  return { ok: true };                                     // 4. return only what the UI needs
}
```

TypeScript types don’t protect you: the caller can send anything.

### Authorization in the proxy

In March 2025, CVE-2025-29927 showed that a request with a forged `x-middleware-subrequest` header skipped the middleware completely. Apps that checked the login only there were open. It was fixed in 14.2.25 and 15.2.3.

The bug is gone, but the lesson stays. A check that sits only in front of the app can be skipped:

- by a bug like this one
- by a matcher that doesn’t cover a new route
- by a Server Action, which is a POST to whatever page it lives on

The Next.js docs call the proxy a last resort for checks. Use it for quick redirects, and check rights again where the data is read and changed.

### Closures and encryption

An action defined inside a component can use its variables:

```tsx
export default async function Page({ params }) {
  const { id } = await params;
  async function publish() {
    'use server';
    await publishPost(id); // id is captured
  }
  return <form action={publish}><button>Publish</button></form>;
}
```

Next.js sends `id` to the browser **encrypted**, and the browser sends it back with the call. Each build makes a new key. With several instances or a rolling deploy, set the same `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` (base64, 16, 24 or 32 bytes) everywhere, or another instance can’t decrypt the value.

Encryption isn’t permission to capture secrets. Capture an id, and load what you need inside the action.

### What reaches the browser

Everything a Server Component passes to a Client Component is serialized into the page:

```tsx
const user = await db.query('select * from users where id = $1', [id]);
return <ProfileCard user={user.rows[0]} />; // a Client Component
```

The card shows the name, but the password hash, the email and an internal note are in the page source too.

Return small objects from your data layer:

```ts
export async function getProfile(id: string) {
  const { rows } = await db.query('select name, avatar_url from users where id = $1', [id]);
  return { name: rows[0].name, avatarUrl: rows[0].avatar_url };
}
```

React’s taint API (`experimental_taintObjectReference`, `experimental_taintUniqueValue`) can mark objects and values that must never reach the client, as a second line of defense.

### Images from users

The image optimizer fetches and decodes files on your server. With user uploads, that’s an attack surface:

```ts
// next.config.ts
export default {
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'uploads.example-bucket.com' }],
  },
};
```

- Keep `remotePatterns` as narrow as possible. `images.domains` is deprecated.
- Next.js 16 blocks local IP addresses by default (`dangerouslyAllowLocalIP` is off), against server-side request forgery, and follows at most 3 redirects.
- SVG can contain scripts. Serve SVGs with `unoptimized`. If you turn on `dangerouslyAllowSVG`, keep `contentDispositionType: 'attachment'` and a strict `contentSecurityPolicy`.

## Caching

### Runtime data in a cache

```ts
async function getCart() {
  'use cache';
  const id = (await cookies()).get('cart')?.value; // error
  return loadCart(id);
}
```

A cached result is shared by everybody with the same key, and a cookie isn’t part of the key. User A would get user B’s cart. So `cookies()`, `headers()` and `searchParams` are forbidden inside `'use cache'`, including in helpers the function calls.

Two ways out:

```ts
// 1. Read outside, pass the value in. Now it’s part of the key.
const id = (await cookies()).get('cart')?.value;
const cart = await getCart(id);

// 2. Cache only for this user, in their browser.
async function getCart() {
  'use cache: private';
  const id = (await cookies()).get('cart')?.value;
  return loadCart(id);
}
```

### Three kinds of use cache

| Directive              | Where the result lives                                            | Good for                                         |
| ---------------------- | ----------------------------------------------------------------- | ------------------------------------------------ |
| `'use cache'`          | In the prerendered shell, otherwise in the memory of one instance | Data that is the same for everybody              |
| `'use cache: remote'`  | In a shared cache handler, such as Redis                          | Shared data on serverless or with many instances |
| `'use cache: private'` | Only in the browser of one user                                   | Data per user, so it can be part of a prefetch   |

On serverless, the memory of one instance is gone quickly, so plain `'use cache'` hits are rare at runtime. `remote` fixes that, but every read is a network call, and on some platforms a paid one. It pays off when many requests hit the same entry, and the work behind it is slow.

### Leaking cached data

```ts
let currentUser: string; // set by some middleware code for each request

async function Orders() {
  'use cache';
  return <OrderList orders={await getOrders(currentUser)} />;
}
```

`currentUser` is a module variable, not an argument or a captured value of the function, so it isn’t in the key. The first user’s orders are cached and shown to everybody.

Rules that prevent it:

- Pass who the user is as an argument: `<Orders userId={id} />`.
- Check rights **before** the cached part, not inside it.
- Never put private pages into a shared CDN cache.

### revalidatePath or tags

`revalidatePath('/')` after each change works, but:

- It throws away everything on that path, also data that didn’t change.
- You must know every path that shows the data. A product is on its page, in lists, in search results and on the home page.

Tags follow the **data**:

```ts
async function getProduct(id: string) {
  'use cache';
  cacheTag('products', `product-${id}`);
  return loadProduct(id);
}

// after a change
updateTag(`product-${id}`);
```

Every page that used this product is updated, and nothing else.

## Rendering

### The static shell

With Cache Components, Next.js renders each route at build time as far as it can:

- layouts and static markup
- results of `'use cache'`
- the **fallbacks** of `<Suspense>` boundaries

This is the **static shell**. It’s served at once, often from a CDN. Parts that need the request stream in later. This is called Partial Prerendering.

Each `<Suspense>` boundary is a border: what’s above it can be in the shell, what’s inside it may wait. Content that needs the request without a boundary above it gives a "blocking route" error in development.

### Awaiting params lower

```tsx
export default async function Layout({ params, children }) {
  const { team } = await params; // everything below waits for the URL
  return <Shell title={<TeamName team={team} />}>{children}</Shell>;
}
```

Everything after the `await` depends on the request. Pass the promise down instead:

```tsx
export default function Layout({ params, children }) {
  return (
    <Shell title={<Suspense fallback="…"><TeamName params={params} /></Suspense>}>
      {children}
    </Shell>
  );
}

async function TeamName({ params }) {
  const { team } = await params;
  return <h1>{team}</h1>;
}
```

The shell and `children` stay static. With `generateStaticParams`, known teams can even be prerendered completely.

### Random values and time

```tsx
const id = crypto.randomUUID();
const now = Date.now();
```

At build time, these values would be frozen into the shell. Everybody would see the same id and an old time forever. With Cache Components, Next.js makes you choose:

- A new value per request: wait for the request first, with `await connection()` from `next/server`, inside `<Suspense>`.
- One shared value: put it inside `'use cache'`, so it’s cached on purpose.

In a Client Component, generate it in the browser.

### Streaming and status codes

With `<Suspense>`, the server sends the shell and the fallbacks first. When a boundary’s data is ready, it sends that HTML with a small script that swaps it in, all in one response.

The status line goes out with the first bytes. So:

- An error after that leaves the status at 200, and `error.tsx` shows in place of the part.
- A late `notFound()` adds `<meta name="robots" content="noindex">` instead of a 404.
- A late `redirect()` happens in the browser.

If you need a real 404, check that the thing exists before any boundary, or in the proxy. Behind nginx, turn off buffering with the `X-Accel-Buffering: no` header, or nothing streams.

### The RSC payload

Server Components produce the **RSC payload**: a compact description of the rendered tree, with places for Client Components and their props.

- **First visit**: the browser gets HTML to paint at once, with the payload inside it. React uses the payload to hydrate the Client Components.
- **Client navigation**: the browser gets only the payload, and React updates the page in place.

Everything in the payload can be read by the user. That’s why props of Client Components matter for security and for size.

## Navigation and actions

### The router cache in the browser

The browser keeps server results of visited and prefetched pages for their **stale** time, at least 30 seconds. Back and forward are instant, but they can show old data.

To update it:

- A Server Action that calls `updateTag`, `revalidateTag`, `revalidatePath` or `refresh` updates it for you.
- After a change outside of an action, for example through a Route Handler, call `router.refresh()`.

### Actions run one at a time

Next.js sends the Server Actions of one browser one after another. Three quick clicks mean the third waits for the first two. `Promise.all` over three actions doesn’t make them parallel.

So:

- Keep actions short. Do parallel work inside one action.
- Don’t load data with actions. Server Components load in parallel, and Route Handlers suit requests from the client.
- Use optimistic UI with `useOptimistic`, so the user doesn’t feel the waiting.

## Errors and deploys

### What error.tsx doesn’t catch

`error.tsx` wraps the page and nested segments of its folder, but:

- Not the `layout.tsx` of the **same** folder. An error there goes to the boundary one level up.
- An error in the root layout needs `global-error.tsx`, which must render its own `<html>` and `<body>`.
- Errors in event handlers and in async code after rendering aren’t render errors at all. Catch them yourself.

In production, a server error message could contain secrets, like a SQL query. So the browser gets a generic message and a `digest`. The same digest is in the server log, which is how you find the real error.

### Version skew

A user has a tab open from yesterday. You deploy. The old tab knows yesterday’s action ids and JavaScript file names. The new server doesn’t, and the next click fails with “Failed to find Server Action”.

What helps:

- Set a `deploymentId` in the config. When the browser and server versions differ, Next.js does a full reload instead of a client navigation.
- Keep `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` the same between deploys.
- Prefer rolling deploys, and keep old static files for a while.
- In the UI, turn this error into a “please reload” message.

### Proxy on Node.js

Middleware used to run on the **Edge runtime**: it started fast, but it lacked many Node.js APIs. Database drivers, many npm packages and parts of auth libraries didn’t work there, and it behaved differently from the rest of the app.

In Next.js 16, `proxy.ts` runs on Node.js, like the rest of your server. A `runtime` setting in it throws an error. If you really need Edge, the old `middleware.ts` still works, but it’s deprecated.

## Tests

### Testing

Each layer needs its own tool:

- **Logic**: plain functions in your data layer and inside actions. Test them with Vitest or Jest, with a real test database where SQL matters.
- **Async Server Components**: hard to render in unit tests. Keep logic out of them, so there’s little to test.
- **Client Components**: React Testing Library.
- **Whole flows**: Playwright, against `next build` and `next start`.

Caching, prefetching and streaming behave differently in `next dev`. A flow that works there can fail in production.

## Check yourself

Say the answer out loud, then open it.

- Your action takes `projectId: string` in TypeScript. Is the type a protection?

  No. Anybody can call the action with any value. Validate it at runtime.

- A layout awaits `cookies()` to read the theme. What happens to the static shell?

  Everything below that point waits for the request. Read the cookie in a small component inside `<Suspense>`.

- A product page streams, and the product doesn’t exist. Why does Google still see status 200?

  The status was sent with the first bytes. Call `notFound()` before the first boundary.

- After a deploy, Sentry shows “Failed to find Server Action”. Is this a bug in your code?

  Version skew: old tabs use old action ids. Set a `deploymentId`, and show a reload message.

- Production shows “An error occurred” with a digest. Where is the real message?

  In the server log, under the same digest.
