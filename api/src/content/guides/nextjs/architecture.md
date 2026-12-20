## Choosing

### Next.js or Vite

Next.js is not the default for every React app. It shines when:

- pages must be found by search engines
- the first load must be fast on slow phones
- much of the content is the same for many users and can be cached
- you want the server and the UI in one project

A React app with Vite and a separate API is often simpler when:

- everything is behind a login, so search engines don’t matter
- the API also serves a mobile app or other clients
- you want to host the frontend as static files anywhere
- the team doesn’t want to learn server caching and its traps

Quizgrid is the second kind: an app behind a login, a separate Express API, and a frontend that is just files. A shop or a blog would be the first kind.

### Hosting options

|                        | What you get                                                              | What it costs                                           |
| ---------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------- |
| Vercel                 | All features, the shell on a CDN, image optimization, previews per branch | You pay per use, and some parts are hard to move        |
| `next start` in Docker | All features too                                                          | You run the CDN, the cache, images and scaling yourself |
| Static export          | Just files on any host, very cheap                                        | Nothing that needs a server at request time             |

Other platforms such as Netlify or Cloudflare sit in between, with their own adapters.

### Static export

```ts
// next.config.ts
export default { output: 'export' };
```

`next build` then writes HTML, CSS and JavaScript into the `out` folder. What stops working is everything that needs a server when a request comes in:

- Server Actions
- the proxy
- `cookies()`, and rewrites, redirects and headers from the config
- ISR and revalidation
- Draft Mode
- dynamic routes without `generateStaticParams`
- image optimization with the default loader
- Cache Components, which aren’t supported with export yet

What stays: pages rendered at build time, and all the code that runs in the browser.

## Pages and data

### A page with three speeds

A product page has:

- a description that changes once a month
- a price that changes every hour
- the cart of the current user

With Cache Components, each part gets its own lifetime:

```tsx
export default async function ProductPage({ params }) {
  return (
    <>
      <Description params={params} />   {/* use cache, cacheLife('max'), tag */}
      <Price params={params} />         {/* use cache, cacheLife('hours') */}
      <Suspense fallback={<CartSkeleton />}>
        <Cart />                        {/* reads cookies, per request */}
      </Suspense>
    </>
  );
}
```

The description and price are part of the shell and come from the CDN. The description is updated by `updateTag` when somebody edits it. The cart streams in per request. None of the three slows down the others.

### Where business logic lives

Not in components, and not in Server Actions directly. Put it into a server-only layer of plain functions:

```text
src/
  server/
    orders.ts      ← rules, rights, queries; import 'server-only'
  app/
    orders/
      page.tsx     ← calls getOrders(), renders
      actions.ts   ← reads the form, calls cancelOrder()
```

```ts
// src/server/orders.ts
import 'server-only';

export async function cancelOrder(orderId: string) {
  const user = await requireUser();
  const order = await findOrder(orderId);
  if (order.userId !== user.id) throw new Forbidden();
  if (order.status === 'shipped') return { error: 'Already shipped' };
  await setStatus(orderId, 'cancelled');
  return { ok: true };
}
```

Then the rules can be tested without React, and every page, action and Route Handler uses the same checks.

### One API for web and mobile

Server Actions are made for your own React code. Their ids change with each build, they aren’t documented, and they aren’t a contract that a mobile app can rely on.

A mobile app needs stable URLs, versions and documentation. Offer them as Route Handlers, or as a separate API service. Both the Route Handlers and the actions of the web app call the same service layer, so the rules exist once.

### Many services behind one page

A page needs data from five services. Next.js can be your **backend for frontend**: the server calls them in parallel, and the browser makes one request.

Don’t call the services directly from components. Put the calls into a server-only layer, so timeouts, retries, auth headers and mapping live in one place:

```ts
export async function getAccountOverview(userId: string) {
  const [profile, plan, invoices] = await Promise.all([
    profiles.get(userId),
    billing.plan(userId),
    billing.invoices(userId, { limit: 5 }),
  ]);
  return { name: profile.name, plan: plan.name, invoices };
}
```

When mobile apps need the same combination, move this layer into its own BFF service.

### Where state lives

| State                                           | Where it belongs                                   |
| ----------------------------------------------- | -------------------------------------------------- |
| Filters, sorting, the open tab, the page number | The URL, so it survives a reload and can be shared |
| A draft that isn’t sent yet, an open dialog     | The browser, maybe in `localStorage`               |
| Data from the database                          | The server, loaded in Server Components            |

Because data lives on the server, a global client store like Redux is needed much less than in a classic React app.

## Structure

### Folders in a big app

```text
src/
  app/
    (shop)/
      products/[id]/
        page.tsx
        _components/gallery.tsx
    (admin)/
      layout.tsx
      orders/page.tsx
  features/
    cart/
    checkout/
  server/        ← data access layer
  ui/            ← buttons, inputs
```

- **Route groups** like `(shop)` and `(admin)` give areas their own layouts without changing URLs.
- Folders starting with `_` are private and never become routes. Use them for code that belongs to one route.
- Shared features, the data layer and UI parts live outside `app`. Then `app` stays a map of the URLs.

### Monorepos

A web app, an admin app and a shared UI library in one repo:

```text
apps/web
apps/admin
packages/ui
packages/config
```

Use workspaces of npm, pnpm or yarn, often with Turborepo for builds and caching. Both apps import `@acme/ui` by name. Next.js can compile such a package from its source with `transpilePackages: ['@acme/ui']`, or you build the package first.

Shared packages must never import from an app, only the other way round.

### Several apps in one site

**Multi-zones** put separate Next.js apps under one domain with rewrites: `/blog` is one app, `/shop` another.

What you get: each team builds and deploys on its own.

What it costs:

- Moving between zones loads a full page.
- Shared parts like the header exist in each app and can drift apart.
- Versions of Next.js and libraries can differ.

It pays off for big organizations with separate teams, not for one team with a big app.

## Running it

### Several instances

Three instances of your app behind a load balancer must share:

- **The same build.** Use one Docker image, or a fixed `generateBuildId`.
- **The encryption key** for Server Actions: `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY`.
- **A `deploymentId`**, so old tabs reload instead of failing.
- **A shared cache.** By default each instance caches on its own disk and memory. A cache handler, for example for Redis, gives them one cache, and tag invalidations must reach all of them.

Also check that the load balancer and proxies pass streaming through without buffering, and that `after()` callbacks can finish when an instance shuts down.

### Vercel and adapters

All features run with `next start`. But some only shine with infrastructure behind them:

- the static shell served from a CDN while the rest streams from the server
- a durable cache that all instances share
- image optimization at scale
- skew protection between deploys

Vercel builds these in. On other platforms, you build or buy them. **Build adapters**, an alpha API in Next.js 16, let a platform hook into the build output and offer the same.

Before you choose, list the features you use, and what each would cost you elsewhere.

## Change

### From Pages to App Router

Both routers work in one app, so you can move route by route:

1. Create `app/layout.tsx` with what `_app` and `_document` did.
2. Move shared UI and data functions to places both routers can use.
3. Move simple pages first. Replace `getServerSideProps` and `getStaticProps` with data loading in Server Components.
4. Move complex pages later, one by one, with tests.

One URL can’t exist in both routers. Navigating between the routers loads a full page, so move groups of pages that link to each other together. Feature work continues on both sides all the time.

### Upgrading Next.js

1. Read the upgrade guide. Next.js 16 removed AMP and `next lint`, renamed middleware, and made `params` async everywhere.
2. Fix deprecation warnings first, while they are only warnings.
3. On a branch, run the codemods: `npx @next/codemod@canary upgrade latest`. Since 16.5, `next upgrade --agent` can hand this to a coding agent.
4. Go one major version at a time.
5. Run the tests and a production build, and click through the main flows.

### Authentication

You can use a library like Auth.js, a hosted service like Clerk or Auth0, or your own sessions.

A library or service saves you from writing password storage, OAuth flows and email links, and a hosted one also runs them. Your own sessions are fine when you only need email and password.

What stays in your hands either way: **authorization**. Which user may see which order, and who may cancel it. No provider knows your business rules, so these checks live in your data layer.

## Features

### Languages

```text
app/
  [lang]/
    layout.tsx
    page.tsx
    products/page.tsx
```

- The proxy reads the `Accept-Language` header or a cookie, and redirects `/` to `/es`.
- `generateStaticParams` returns `[{ lang: 'en' }, { lang: 'es' }]`, so each language can be prerendered.
- Dictionaries are loaded on the server, so only the texts of the page reach the browser.

Don’t forget `<html lang={lang}>` and `alternates.languages` in the metadata, so search engines find each version.

### A domain per customer

Every customer has their own domain, but one app serves them all:

```ts
// proxy.ts
export async function proxy(request: NextRequest) {
  const host = request.headers.get('host');
  const tenant = await findTenantByHost(host); // fast, from a cache
  return NextResponse.rewrite(new URL(`/${tenant}${request.nextUrl.pathname}`, request.url));
}
```

The user sees `shop.customer-a.com/products`. Inside, it’s `app/[tenant]/products/page.tsx`. Pages read the tenant from `params`, so caching works per customer.

Every query must check that the data belongs to this tenant. One missing `where tenant_id = $1` shows one customer’s data to another.

### A/B tests

If the page reads the experiment cookie, it becomes dynamic, and you lose the static shell.

Instead, let the proxy decide:

1. The proxy reads or sets a cookie with the variant.
2. It rewrites `/` to `/home/a` or `/home/b`.
3. Both variants are prerendered and come from the CDN.

Keep the number of variants small, because each one is a page that is built and cached.

### Long work

A form starts something that takes ten minutes, like sending 1,000 emails.

- A **Server Action** that runs ten minutes hits the time limit of the platform, and it blocks the other actions of this user.
- **`after()`** is best effort. A restart or a timeout loses the rest.
- A **queue** is the answer. The action adds a job and returns a job id at once. A worker does the work, with retries, and saves its progress. The page shows the status.

## Check yourself

Say the answer out loud, then open it.

- Your company builds an internal dashboard behind a login, and the API is shared with an Android app. Next.js or Vite?

  Vite is often simpler here. There’s no SEO, and the API is a separate product anyway.

- A teammate exports a static site and wonders why the login stopped working. Why?

  Cookies, the proxy and Server Actions need a server at request time.

- You scale from one to three instances, and users sometimes see old prices after an update. Why?

  Each instance has its own cache. Use a shared cache handler, and let invalidations reach all of them.

- Where does the rule “only the owner may cancel an order” live?

  In the server-only data layer that every page, action and Route Handler calls.

- Marketing wants an A/B test on the home page. How do you keep it fast?

  The proxy picks the variant and rewrites to one of two prerendered pages.
