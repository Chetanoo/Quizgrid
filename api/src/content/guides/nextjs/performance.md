## JavaScript in the browser

### Client boundaries

`'use client'` is a border in the import graph. The file and **everything it imports** become browser code:

```tsx
'use client'; // at the top of app/layout.tsx: everything below ships to the browser

import { formatDate } from 'date-fns';
import { Menu } from './menu';
```

A big layout with `'use client'` sends all its helpers to the browser, and it can’t read the database any more.

Keep the layout a Server Component, and make only the interactive leaves Client Components:

```tsx
// layout.tsx, a Server Component
import { MenuButton } from './menu-button'; // 'use client' in this file only

export default function Layout({ children }) {
  return (
    <>
      <header>
        <Logo />
        <MenuButton />
      </header>
      {children}
    </>
  );
}
```

`children` passed into a Client Component can still be Server Components. They are rendered on the server and passed in as a finished result.

### Finding what is in the bundle

Since Next.js 16.5, the build can analyze itself:

```text
next build --analyze
```

It shows the JavaScript of each route, and why a module is included: the chain of imports that pulled it in.

Typical findings:

- a big library imported in a `'use client'` file that only needed one function
- a whole icon set instead of three icons
- a date library with all its languages
- server code that should never be there, which `import 'server-only'` would have stopped

### Loading code later

A small widget uses a big chart library. Load it only when the widget renders:

```tsx
'use client';

import dynamic from 'next/dynamic';

const SalesChart = dynamic(() => import('./sales-chart'), {
  ssr: false,
  loading: () => <div style={{ height: 320 }} />,
});
```

The chart becomes its own file, loaded only when needed. `ssr: false` skips it on the server, which helps with libraries that need `window`. The placeholder has the same height as the chart, so nothing jumps.

You can go further and render the widget only when it scrolls into view, or after a click.

### Third-party scripts

```tsx
import Script from 'next/script';

<Script src="https://chat.example.com/widget.js" strategy="lazyOnload" />
```

| Strategy            | When it loads                                                                |
| ------------------- | ---------------------------------------------------------------------------- |
| `beforeInteractive` | Before the page is interactive. Only for scripts that really must run first. |
| `afterInteractive`  | After hydration. The default, good for analytics.                            |
| `lazyOnload`        | When the browser is idle. Good for chat widgets.                             |

A later start doesn’t make a script cheap. It still takes time on the main thread and slows down clicks. Remove scripts nobody uses, and measure INP before and after.

### React Compiler

The React Compiler memoizes components and values for you at build time. You need far fewer `memo`, `useMemo` and `useCallback`.

Next.js 16 supports it as stable, but it’s **off by default**:

```ts
// next.config.ts
export default { reactCompiler: true };
```

It’s off because it runs through Babel, which makes development and builds slower. Turn it on, then measure both: how many re-renders you save, and how much longer the build takes.

## Images and fonts

### Preloading images

The biggest image above the fold is often the **LCP** element: the largest thing the user sees first. Tell the browser to start loading it early:

```tsx
<Image src="/hero.jpg" alt="" width={1600} height={900} preload sizes="100vw" />
```

`preload` replaced `priority` in Next.js 16. Use it for one image per page, maybe two. Preloading many images makes them compete for bandwidth.

`sizes` tells the browser how wide the image will be displayed:

```tsx
sizes="(max-width: 768px) 100vw, 33vw"
```

Then the browser picks a smaller file from the `srcset`. Without `sizes`, an image with `fill` is assumed to be as wide as the screen, and a phone downloads a much bigger file than it needs.

### Image defaults

Use `unoptimized` when optimizing adds nothing:

- SVGs, which are already small and can scale
- tiny icons
- images that a CDN or service already optimizes

Next.js 16 changed some defaults:

- `images.qualities` is `[75]`. Other qualities must be allowed in the config.
- Optimized images are cached for 4 hours (`minimumCacheTTL`), not 60 seconds.
- The size 16 was removed from `imageSizes`.
- At most 3 redirects are followed.
- Local IP addresses are blocked.
- A local image with a query string needs `images.localPatterns`.

### Fonts without layout shift

The browser first shows text in a fallback font. If the real font is wider or taller, the lines move when it arrives. That’s **layout shift**, and it’s counted in CLS.

`next/font` adjusts the fallback font with `size-adjust` and similar settings, so it takes up the same space as the real font. It also serves the real font from your own domain and preloads it, so it arrives earlier.

## Server time

### Finding a slow await

A page needs 3 seconds on the server. Which `await` is it?

In development, **Request Insights** (Next.js 16.5, `experimental.requestInsights`) shows how long compiling, data fetching and rendering took for each request.

In production, use **OpenTelemetry**:

```ts
// instrumentation.ts
import { registerOTel } from '@vercel/otel';

export function register() {
  registerOTel({ serviceName: 'shop' });
}
```

Next.js creates spans for rendering and `fetch`. Add your own spans around database calls. In the trace, you see the slow call, and whether calls wait for each other when they could run in parallel.

### The static shell and the first byte

|                       | Static shell                    | Fully dynamic page                        |
| --------------------- | ------------------------------- | ----------------------------------------- |
| First byte            | At once, from a CDN             | After the server starts rendering         |
| Waits for data?       | No, the dynamic parts stream in | Without boundaries, for its slowest query |
| Server work per visit | Only for the dynamic parts      | For the whole page                        |

Streaming only helps if every layer passes the chunks on. A proxy or load balancer that buffers the response waits for the end, and the user gets the same slow first byte again.

### Fetching the same URL twice

```tsx
// layout.tsx
const user = await fetch('https://api.example.com/me').then((r) => r.json());
// page.tsx
const user = await fetch('https://api.example.com/me').then((r) => r.json());
```

During one render, Next.js shares `fetch` calls with the same URL and options. The request runs once.

This only lasts for that render. The next request fetches again, unless the data is cached with `'use cache'`. Database calls aren’t shared at all, unless you wrap them in React’s `cache`.

### Serverless cost

On a serverless platform you pay for compute time, invocations and data transfer.

Expensive:

- rendering whole pages on each request
- a function that waits 2 seconds for a slow API, because you pay while it waits
- cold starts with big bundles
- large responses

Cheap:

- the static shell from the CDN, which never wakes a function
- cache hits
- small dynamic parts that stream in

More caching is usually the biggest lever, both for speed and for the bill.

### Cached Route Handlers

With Cache Components, `GET` Route Handlers follow the same model as pages:

```ts
// app/api/products/route.ts
import { cacheLife, cacheTag } from 'next/cache';

async function getProducts() {
  'use cache';
  cacheLife('hours');
  cacheTag('products');
  return loadProducts();
}

export async function GET() {
  return Response.json(await getProducts());
}
```

The response can be prerendered and is revalidated like a page. A handler that reads the request, such as headers, cookies or the query string, runs at request time.

## Navigation

### Prefetching cost

A page with 50 links: each visible link may start a request, and for a dynamic route, a render on the server.

Next.js 16 made this cheaper:

- **Layout deduplication**: a layout shared by all 50 links is downloaded once, not 50 times.
- **Incremental prefetching**: only parts that aren’t in the cache yet are fetched.
- A prefetch is cancelled when the link leaves the screen.

You may see more requests, but they are much smaller. For long lists of links that people rarely click, `prefetch={false}` is still the right choice.

### Web Vitals on navigation

- **LCP** measures how fast the main content appears. It’s measured for the first load of a document. A client navigation doesn’t create a new document, so the standard tools don’t record a new LCP.
- **INP** measures how fast the page reacts to input, across the whole visit. The click that starts a navigation counts too.
- **CLS** measures how much the layout jumps.

So a page can have a great LCP and still feel slow: if client navigations take long, INP shows it. Use `loading.tsx` or `<Suspense>` to give immediate feedback after a click.

## Build

### Turbopack

Since Next.js 16, Turbopack is the default for `next dev` and `next build`. Builds and Fast Refresh are much faster, and 16.5 cut cold compile times again.

What can break:

- a custom `webpack` function in `next.config.ts`
- webpack loaders and plugins

Turbopack doesn’t run them. Move what you can to Turbopack’s own options (`turbopack.rules` for loaders), or keep webpack with `next build --webpack` until you can.

### Long builds

50,000 product pages make the build take 20 minutes. Don’t prerender them all:

```ts
export async function generateStaticParams() {
  const top = await getMostVisitedProducts(1000);
  return top.map((product) => ({ id: product.id }));
}
```

The rest are rendered on the first visit and kept for the next visitors. Also check:

- Does each page query the database many times? One query per page is 50,000 queries.
- Does the build machine have enough cores and memory?
- Is the build cache kept between builds on your CI?

## Rendering

### Large data for the client

```tsx
const rows = await getAllOrders(); // 5,000 rows
return <OrdersTable rows={rows} />; // a Client Component
```

All rows are serialized into the RSC payload, which travels with the HTML. The data is sent at least twice: once as HTML, once as data. Then the browser parses all of it and hydrates the table.

Fixes:

- Paginate or filter on the server. Nobody reads 5,000 rows.
- Send only the fields that the table shows.
- Render the table rows in Server Components, and make only the sorting header or a row menu a Client Component.

### One component that changes the route

You add a small `<Greeting />` that reads `cookies()`. Suddenly the whole page shows a skeleton first.

The component has no `<Suspense>` boundary of its own, so its waiting goes to the nearest boundary above it, maybe `loading.tsx` around the whole page. Everything inside that boundary leaves the static shell and waits.

Fixes:

- Give the component its own `<Suspense>` boundary.
- Cache its data, if it doesn’t really depend on the request.
- Read the request value lower, in the smallest component that needs it.

## Real users

### Real user data

Lab tests on your fast laptop miss slow phones and bad networks. Collect numbers from real users:

```tsx
'use client';

import { useReportWebVitals } from 'next/web-vitals';

export function WebVitals() {
  useReportWebVitals((metric) => {
    navigator.sendBeacon('/api/vitals', JSON.stringify(metric));
  });
  return null;
}
```

Collect **LCP**, **INP**, **CLS** and **TTFB**, and split them by page and device type. Look at the 75th percentile, not the average. On the server, add traces and error rates, so a slow page can be linked to its cause.

## Check yourself

Say the answer out loud, then open it.

- The bundle analyzer shows `moment` with all locales in the checkout page. What do you check first?

  Which `'use client'` file imports it, and whether the server could format the dates instead.

- Five images on the home page have `preload`. Is that a problem?

  Yes. They compete for bandwidth, and the real LCP image arrives later. Preload one.

- Your Lighthouse score is 98, but users complain that clicks feel slow. Which number do you look at?

  INP from real users, and how long client navigations take.

- Prices load in a `use cache` function on Vercel. Why are there still many cache misses at runtime?

  On serverless, memory of one instance doesn’t last. Use `'use cache: remote'`, or put the price into the shell.

- After switching to Next.js 16, your SVG loader doesn’t work any more. Why?

  Turbopack is the default and doesn’t run webpack loaders. Configure it in `turbopack.rules`, or build with `--webpack`.
