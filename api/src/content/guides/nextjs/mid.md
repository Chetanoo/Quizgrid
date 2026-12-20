## Actions

### Server Actions

A Server Action is an async function that runs on the server and can be called from the browser. You mark it with `'use server'`:

```tsx
// app/posts/actions.ts
'use server';

export async function createPost(formData: FormData) {
  const title = String(formData.get('title'));
  await db.query('insert into posts (title) values ($1)', [title]);
}
```

A form can call it directly:

```tsx
import { createPost } from './actions';

export default function NewPost() {
  return (
    <form action={createPost}>
      <input name="title" />
      <button>Save</button>
    </form>
  );
}
```

Next.js turns this into a POST request to the current page. The browser doesn’t know the function, only an encrypted **action id**. You don’t write an API route, and the form even works before JavaScript has loaded.

The response can carry the return value and the updated page together, in one round trip.

### Route Handler or Server Action

Both can change data. The difference is who calls them:

|          | Server Action                                        | Route Handler                                    |
| -------- | ---------------------------------------------------- | ------------------------------------------------ |
| Caller   | Your own React UI                                    | Anybody with the URL                             |
| URL      | Hidden id that changes with the build                | Fixed, like `/api/orders`                        |
| Good for | Forms, buttons, an updated page in the same response | Webhooks, mobile apps, other services, downloads |

Use actions for your own UI, and Route Handlers when you need an HTTP contract. Both need the same checks: who is the user, may they do this, is the input valid.

## Forms

### Forms with feedback

`useActionState` connects a form with the result of its action:

```tsx
'use client';

import { useActionState } from 'react';
import { signUp } from './actions';

export function SignUpForm() {
  const [state, formAction, pending] = useActionState(signUp, { error: null });
  return (
    <form action={formAction}>
      <input name="email" />
      {state.error && <p>{state.error}</p>}
      <button disabled={pending}>{pending ? 'Saving…' : 'Sign up'}</button>
    </form>
  );
}
```

The action gets the previous state as its first argument:

```ts
'use server';

export async function signUp(previous: { error: string | null }, formData: FormData) {
  const email = String(formData.get('email'));
  if (!email.includes('@')) return { error: 'Please enter an email address.' };
  await createUser(email);
  return { error: null };
}
```

`useFormStatus` reads the state of the parent form. It’s handy in a reusable button that doesn’t get props:

```tsx
'use client';

import { useFormStatus } from 'react-dom';

export function SubmitButton() {
  const { pending } = useFormStatus();
  return <button disabled={pending}>Save</button>;
}
```

### Errors in Server Actions

There are two kinds of errors:

- **Expected**: an invalid email, a taken username, an empty warehouse. They are part of normal use. **Return** them as data, and the form shows them next to the field.
- **Unexpected**: the database is down, a bug. **Throw** them. They reach the nearest error boundary, such as `error.tsx`.

In production, the browser never sees the message of a server error, only a generic text and a `digest`. That’s another reason to return expected errors: otherwise the user wouldn’t learn what to fix.

### redirect and try

`redirect()` and `notFound()` don’t return. They throw a special error that Next.js catches higher up to stop rendering. A `catch` block catches it first:

```ts
try {
  await saveOrder(data);
  redirect('/orders'); // thrown here…
} catch (error) {
  return { error: 'Saving failed' }; // …and swallowed here
}
```

Call `redirect()` after the `try` block:

```ts
try {
  await saveOrder(data);
} catch {
  return { error: 'Saving failed' };
}
redirect('/orders');
```

If you can’t move it, rethrow the error in `catch` with `unstable_rethrow(error)` from `next/navigation`.

## Showing fresh data

### Refreshing after a change

A Server Action saves a comment, but the page still shows the old list, because the list came from a cache. Next.js 16 gives you three tools:

| Function                           | Where                             | What happens                                                                           |
| ---------------------------------- | --------------------------------- | -------------------------------------------------------------------------------------- |
| `updateTag('comments')`            | Server Actions only               | Expires the tag now. The same response brings the fresh page.                          |
| `revalidateTag('comments', 'max')` | Server Actions and Route Handlers | Marks it stale. The next visitors get old data while new data loads in the background. |
| `refresh()`                        | Server Actions only               | Touches no cache. Renders the uncached parts of the current page again.                |

```ts
'use server';

import { updateTag } from 'next/cache';

export async function addComment(formData: FormData) {
  await saveComment(formData);
  updateTag('comments');
}
```

For the user who just wrote something, use `updateTag`: they expect to see their comment at once. For a webhook that updates a price, `revalidateTag` with `'max'` is enough. In Next.js 16, `revalidateTag` without a second argument is deprecated.

### push, refresh and reload

|                     | Keeps                                                    | Loads again                               |
| ------------------- | -------------------------------------------------------- | ----------------------------------------- |
| `router.push('/b')` | Shared layouts and their client state                    | The new page                              |
| `router.refresh()`  | The page, client state like typed text or an open dialog | All Server Components of the current page |
| Full reload         | Nothing                                                  | Everything, the JavaScript too            |

`router.refresh()` is useful when data changed outside a Server Action, for example after a call to a Route Handler.

## Loading data

### Loading the same data twice

Two components need the current user. Do you have to load it once at the top and pass it down? No:

- `fetch` with the same URL and options is called only once during one render.
- A database query has no such magic. Wrap it in `cache` from React:

```ts
import { cache } from 'react';

export const getUser = cache(async (id: string) => {
  return db.query('select id, name from users where id = $1', [id]);
});
```

Now every component can call `getUser(id)`, and it runs once per request. This only lasts for one request. To keep data between requests, you need `'use cache'`.

### Waterfalls

```tsx
const user = await getUser(id);
const orders = await getOrders(id);
const tips = await getTips();
```

Each line waits for the one before, although they don’t depend on each other. If each takes 300 ms, the page needs 900 ms.

Start them together:

```tsx
const [user, orders, tips] = await Promise.all([getUser(id), getOrders(id), getTips()]);
```

Even better for the user: put each part into its own component with its own `<Suspense>`. Each part appears when its data is ready, and a slow one doesn’t hold back the rest.

### Search params

```tsx
// Server: the page gets the query string as a prop
export default async function Products({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  return <ProductList query={q} />;
}
```

```tsx
// Browser: a Client Component reads the URL
'use client';

import { useSearchParams } from 'next/navigation';

const q = useSearchParams().get('q');
```

The prop depends on the request, so the part that reads it renders at request time. The hook updates in the browser without a trip to the server. Put both behind a `<Suspense>` boundary, so the rest of the page can still be prerendered.

## Caching

### use cache

With **Cache Components** switched on, nothing is cached unless you ask for it. `'use cache'` asks:

```ts
import { cacheLife, cacheTag } from 'next/cache';

export async function getProduct(id: string) {
  'use cache';
  cacheLife('hours');
  cacheTag(`product-${id}`);
  return db.query('select * from products where id = $1', [id]);
}
```

It works on a function, a component or a whole file. The cache key is built for you from:

- the function itself
- its arguments
- variables it captures from outside
- a hash of its code
- the environment variables it reads

So `getProduct('1')` and `getProduct('2')` are separate entries, and a deploy with changed code doesn’t serve old results. Arguments and results must be serializable: no class instances, no functions.

### cacheLife

`cacheLife` sets three times:

- **stale**: how long the browser may use the entry without asking the server. At least 30 seconds.
- **revalidate**: after this time, the server still sends the old value, but loads a new one in the background.
- **expire**: after this time without a visit, the next request has to wait for fresh data.

There are profiles with names:

| Profile   | stale | revalidate | expire |
| --------- | ----- | ---------- | ------ |
| `default` | 5 min | 15 min     | never  |
| `minutes` | 5 min | 1 min      | 1 h    |
| `hours`   | 5 min | 1 h        | 1 day  |
| `days`    | 5 min | 1 day      | 1 week |
| `max`     | 5 min | 30 days    | 1 year |

You can also pass your own numbers. A very short cache, such as `'seconds'`, is treated like dynamic data: it isn’t put into the prerendered shell.

### Runtime data and Suspense

With Cache Components, this page gives an error in development:

```tsx
export default async function Page() {
  const theme = (await cookies()).get('theme');
  return <Shop theme={theme} />;
}
```

Cookies exist only when a real request arrives. Without a `<Suspense>` boundary, the whole route would have to wait for the request before it sends a single byte. Next.js wants you to decide. The ways out:

- Wrap the part that reads the cookie in `<Suspense>`, so everything else can be prerendered.
- Read the cookie lower in the tree, in the component that needs it.
- Cache the result per user with `'use cache: private'`.

### Static params

```tsx
// app/blog/[slug]/page.tsx
export async function generateStaticParams() {
  const posts = await getMostReadPosts(100);
  return posts.map((post) => ({ slug: post.slug }));
}
```

These 100 pages are rendered at build time. A slug that isn’t in the list is rendered on the first visit and kept, so the next visitor gets a ready page.

If unknown slugs must not exist, set `export const dynamicParams = false`. They get a 404.

## Auth and safety

### Where to check the login

There are four places, and they aren’t equal:

- **Proxy**: good for a quick redirect when there’s no session cookie. It can’t be the only check: a wrong matcher can skip routes.
- **Layout**: a layout isn’t rendered again on each navigation below it, and Server Actions don’t go through it.
- **Page**: better, but every page must remember to check.
- **Where data is read and changed**: the check that counts.

Build a small **data access layer** that every page and action uses:

```ts
import 'server-only';

export async function getMyOrders() {
  const session = await getSession();
  if (!session) throw new Error('Not logged in');
  return db.query('select id, total from orders where user_id = $1', [session.userId]);
}
```

### server-only

```ts
import 'server-only';
```

If a Client Component imports this module, even through three other files, the build fails. Put it at the top of files with database code, secrets or internal rules. They can’t end up in the browser bundle by accident.

`client-only` does the same in the other direction, for code that needs `window`.

## Routing patterns

### Parallel routes

A folder starting with `@` is a **slot**. The layout gets each slot as a prop:

```text
app/dashboard/
  layout.tsx
  page.tsx
  @stats/page.tsx
  @news/page.tsx
```

```tsx
export default function Layout({ children, stats, news }) {
  return (
    <>
      {children}
      <aside>{stats}{news}</aside>
    </>
  );
}
```

Each slot loads and fails on its own, with its own `loading.tsx` and `error.tsx`.

On a client navigation, a slot that doesn’t match the new URL keeps what it showed. After a reload, Next.js doesn’t know that any more, so it renders `default.tsx` of the slot. In Next.js 16, every slot needs one, otherwise the build fails. Often it just returns `null`.

### Intercepting routes

In a photo gallery, a click on a photo should open it in a modal, but the URL `/photo/42` should also work alone:

```text
app/
  gallery/page.tsx
  photo/[id]/page.tsx         →  the full page
  @modal/(.)photo/[id]/page.tsx  →  the modal
  @modal/default.tsx
```

`(.)` means: intercept this route when the user comes from the same level. A click in the app shows the modal, and the gallery stays behind it. The URL changes, so the link can be shared. A reload or a direct visit shows the normal full page.

## Navigation

### Prefetching

In production, `<Link>` loads the next page when the link becomes visible:

- a static route: the whole page
- a dynamic route: the part up to its loading state, or its static shell

You can change this per link:

```tsx
<>
  <Link href="/checkout" prefetch={true}>Checkout</Link>
  <Link href={`/archive/${year}`} prefetch={false}>{year}</Link>
</>
```

`true` loads more for a link that is very likely to be clicked. `false` saves requests in long lists of links that people rarely use.

## After the response

### Work after the response

```ts
import { after } from 'next/server';

export async function POST(request: Request) {
  const order = await saveOrder(await request.json());
  after(() => logEvent('order_created', order.id));
  return Response.json(order);
}
```

The callback runs after the response is sent, so the user doesn’t wait. Good for logs, analytics or warming a cache.

It isn’t a job queue. If the server stops, or the platform’s time limit is reached, unfinished work is lost. Work that must happen, like sending an invoice, belongs in a queue.

## Check yourself

Say the answer out loud, then open it.

- A user saves their profile, and the page still shows the old name. You used `revalidateTag('profile', 'max')`. Why, and what fixes it?

  It serves the old value while it refreshes in the background. `updateTag('profile')` shows the change in the same response.

- Your action does `redirect('/done')` inside `try`, and the user stays on the form. Why?

  `redirect` throws, and the `catch` swallows it. Call it after the `try` block.

- The header and the page both call `getUser()`, which runs a SQL query. How many queries run?

  Two, unless `getUser` is wrapped in React’s `cache`.

- You protect `/admin` in the proxy only. A Server Action on another page deletes users. Is it protected?

  No. The action is a POST to its own page. Check the session in the action, or in the data layer it calls.

- After a reload, your `@modal` slot breaks the build. What’s missing?

  A `default.tsx` for the slot.
