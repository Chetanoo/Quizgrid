## Routing

### Folders and pages

In the App Router, the folders inside `app` are the URL. A folder becomes a page only when it has a `page.tsx`:

```text
app/
  page.tsx              →  /
  blog/
    page.tsx            →  /blog
    post-card.tsx       →  (no URL, just a component)
  settings/
    profile/
      page.tsx          →  /settings/profile
```

A folder without `page.tsx` adds a part to the path but can’t be opened. So you can keep components, styles and tests right next to the page that uses them, and nothing becomes public by accident.

Some file names have a special meaning in each folder:

- `page.tsx`: the content of the URL
- `layout.tsx`: a frame around this folder and everything below it
- `loading.tsx`: what to show while the page waits
- `error.tsx`: what to show when rendering fails
- `not-found.tsx`: what to show for a 404
- `route.ts`: an HTTP endpoint instead of a page

### Route groups

A folder name in brackets is left out of the URL:

```text
app/
  (marketing)/
    layout.tsx          →  big header, footer
    about/page.tsx      →  /about
  (app)/
    layout.tsx          →  sidebar, user menu
    dashboard/page.tsx  →  /dashboard
```

You use groups for two reasons: to give parts of the site their own layout, and to sort many folders. Two groups must not contain the same URL, because Next.js wouldn’t know which page to show.

### Dynamic routes

A folder in square brackets catches any value. The page gets it in `params`:

```tsx
// app/products/[id]/page.tsx
export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProduct(id);
  return <h1>{product.name}</h1>;
}
```

Since Next.js 15, `params` is a promise, and Next.js 16 removed the old way of reading it without `await`. The idea: everything that doesn’t need the id can be rendered before the request is known. Only the part that awaits it has to wait.

`[...slug]` catches several parts, such as `/docs/a/b/c`, and `[[...slug]]` also matches the folder itself.

### App Router or Pages Router

Next.js has two routers:

- The **Pages Router** in `pages/` is the older one. Data comes from `getServerSideProps` or `getStaticProps`, and every component also runs in the browser.
- The **App Router** in `app/` is built on Server Components, layouts that stay, streaming and Server Actions.

New features come only to the App Router, so new projects use it. The Pages Router still works, and both can live in one app, which is how big apps move over step by step.

## Layouts and components

### Layouts

A layout wraps the pages below it:

```tsx
// app/dashboard/layout.tsx
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="dashboard">
      <Sidebar />
      <main>{children}</main>
    </div>
  );
}
```

When the user goes from `/dashboard/orders` to `/dashboard/settings`, the layout stays mounted. Only `children` changes. An open menu, a scroll position or text in a search box in the sidebar stays as it was.

The root layout in `app/layout.tsx` is required, and it must render `<html>` and `<body>`.

If you want a frame that **is** created again on each navigation, for example to restart an animation, use `template.tsx` instead.

### Server Components

In the `app` folder, every component is a **Server Component** unless you say otherwise. It runs only on the server:

- It can be `async` and read the database directly.
- Secrets like an API key stay on the server.
- Its code is never sent to the browser. Only the result is.

But it can’t use state, effects, event handlers or browser APIs like `window`. A component that needs one of these is a **Client Component**:

```tsx
'use client';

import { useState } from 'react';

export function LikeButton() {
  const [likes, setLikes] = useState(0);
  return <button onClick={() => setLikes(likes + 1)}>♥ {likes}</button>;
}
```

`'use client'` marks a border. This file and everything it imports go to the browser. So put it as low as you can: on the button, not on the whole page. A Client Component still renders to HTML on the server first, and then it **hydrates** in the browser.

A Server Component can render a Client Component and pass it props. The props must be serializable: data yes, functions no (except Server Actions).

## Navigation

### Links

```tsx
import Link from 'next/link';

<Link href="/products/42">Shoes</Link>
```

A plain `<a>` asks the browser for a new document: all JavaScript starts from zero, and layouts lose their state. `<Link>` does a **client navigation**: it fetches only what’s new for the next page and keeps the rest.

In production, `<Link>` also **prefetches**: when the link appears on screen, Next.js loads the next page in the background, so the click feels instant. In development, nothing is prefetched, so don’t judge speed there.

Use a plain `<a>` for downloads, Route Handlers and other sites.

### Navigating in code

After an action, you often want to send the user somewhere else.

On the server, in a Server Action:

```tsx
'use server';

import { redirect } from 'next/navigation';

export async function createOrder(formData: FormData) {
  await saveOrder(formData);
  redirect('/orders');
}
```

In the browser, in a Client Component:

```tsx
'use client';

import { useRouter } from 'next/navigation';

const router = useRouter();
router.push('/orders');
```

`router.push` adds an entry to the history, `router.replace` replaces the current one. `window.location` also works, but it reloads the whole app.

## Loading and errors

### Loading and error files

`loading.tsx` shows while a page waits for its data. Next.js wraps the page in a `<Suspense>` boundary with your loading component as the fallback:

```tsx
// app/orders/loading.tsx
export default function Loading() {
  return <p>Loading orders…</p>;
}
```

The layout appears at once, and the skeleton stands where the page will be.

`error.tsx` catches errors that happen while the page renders. It must be a Client Component, because it can react to a click:

```tsx
'use client';

export default function Error({ error, retry }: { error: Error; retry: () => void }) {
  return (
    <div>
      <p>Something went wrong.</p>
      <button onClick={() => retry()}>Try again</button>
    </div>
  );
}
```

The rest of the app keeps working. Only this part of the page shows the error.

### Not found

When a product doesn’t exist, call `notFound()`:

```tsx
import { notFound } from 'next/navigation';

const product = await getProduct(id);
if (!product) notFound();
```

Rendering stops, and the nearest `not-found.tsx` is shown with status 404. If you just returned `null`, the user would get an empty page with status 200, and search engines would keep it in their index.

## Data

### Loading data on the server

A Server Component can simply wait for its data:

```tsx
export default async function OrdersPage() {
  const orders = await db.query('select id, total from orders where user_id = $1', [userId]);
  return (
    <ul>
      {orders.rows.map((order) => (
        <li key={order.id}>{order.total}</li>
      ))}
    </ul>
  );
}
```

There’s no `useEffect`, no loading flag and no API route. The data is there when the HTML is created, so the user sees the list in the first response. The database password never leaves the server.

### Route Handlers

A `route.ts` answers HTTP requests instead of showing a page:

```ts
// app/api/webhooks/stripe/route.ts
export async function POST(request: Request) {
  const event = await request.json();
  await handlePayment(event);
  return Response.json({ received: true });
}
```

Your own pages rarely need one: they load data in Server Components and change it with Server Actions. You need a Route Handler when something outside your React code calls you:

- webhooks from other services
- a mobile app or another client
- file downloads, RSS feeds, images that you generate

## Assets and settings

### Images

```tsx
import Image from 'next/image';

<Image src="/shoes.jpg" alt="Red running shoes" width={800} height={600} />
```

`next/image` gives you:

- smaller versions for small screens, chosen by the browser from a `srcset`
- modern formats such as WebP
- lazy loading by default, so images below the fold load only when needed

Width and height don’t fix the displayed size. They give the browser the **aspect ratio**, so it reserves the space before the image arrives, and the text below doesn’t jump. If you don’t know the size, use `fill` inside a container that has a size.

### Fonts

```tsx
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.className}>
      <body>{children}</body>
    </html>
  );
}
```

`next/font` downloads the font at build time and serves it from your own domain. The browser doesn’t need a connection to another server, and the font provider doesn’t learn who visits your site. It also changes the fallback font so that it takes up the same space, and the page doesn’t jump when the real font arrives.

### Metadata

The title and description come from a `metadata` export:

```tsx
export const metadata = {
  title: 'Orders',
  description: 'All your orders in one place',
};
```

When they depend on data, use `generateMetadata`:

```tsx
export async function generateMetadata({ params }) {
  const { id } = await params;
  const product = await getProduct(id);
  return { title: product.name };
}
```

A layout can set a template like `title: { template: '%s | Shop' }`, and each page fills in its part. Files named `opengraph-image.png` or `icon.png` in a folder become the preview image and the icon.

### Static files

Files in the `public` folder are served from the root:

```text
public/logo.png    →  /logo.png
public/robots.txt  →  /robots.txt
```

Don’t write `/public/` in the path. Files in `public` aren’t renamed, so a browser may cache an old version. An image that you **import** in a component gets a hashed name and can be cached forever.

For `robots.txt`, `sitemap.xml` and icons, you can also put files with these names into `app`, or write code that generates them.

### Environment variables

```text
DATABASE_URL=postgres://...      →  only on the server
NEXT_PUBLIC_MAP_KEY=pk_123       →  also in the browser
```

Only names with the `NEXT_PUBLIC_` prefix reach the browser. Their values are written into the JavaScript **at build time**. So:

- Never put a secret into a `NEXT_PUBLIC_` variable. Everybody can read it.
- A public value doesn’t change after the build. To change it, build again.

All other variables are only readable on the server.

### Proxy

`proxy.ts` in the root of the project runs before a request reaches a page. Until Next.js 16, it was called `middleware.ts`.

```ts
// proxy.ts
import { NextResponse, type NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  if (!request.cookies.has('session')) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
}

export const config = { matcher: ['/dashboard/:path*'] };
```

It can redirect, rewrite to another path, add headers or answer itself. Good uses: send users without a session to the login, pick a language, choose a variant of an experiment.

It’s not the place to load data, and it’s not enough as the only security check. Without a `matcher`, it runs on **every** request, including images.

## Building and running

### dev, build and start

| Command      | What it does                                                                                    |
| ------------ | ----------------------------------------------------------------------------------------------- |
| `next dev`   | Starts a server for working. Compiles pages when you open them, and updates them when you save. |
| `next build` | Creates the optimized production version, and prerenders what it can.                           |
| `next start` | Serves the result of `next build`.                                                              |

Since Next.js 16, both `next dev` and `next build` use **Turbopack** by default.

Dev mode is slow on purpose and checks more things. Never measure speed there, and always try `next build` before you deploy: some errors only appear in the build.

### Static and dynamic routes

After `next build`, each route is shown as static or dynamic.

**Static** means the HTML was rendered during the build and can be served from a CDN.

A route becomes **dynamic** when rendering it needs something that only exists at request time:

- `cookies()` or `headers()`
- `searchParams`
- data that isn’t cached

With **Cache Components**, which new projects in Next.js 16 have switched on, most routes are both: a static shell from the build, and dynamic parts that stream in. You’ll see this in the guide for seniors.

## Check yourself

Say the answer out loud, then open it.

- You create `app/admin/users.tsx`. Can a user open `/admin/users`?

  No. Only a `page.tsx` makes a URL. It would have to be `app/admin/users/page.tsx`.

- You need state in one button of a big page. What gets `'use client'`?

  Only the button. The page stays a Server Component.

- A teammate puts the Stripe secret key into `NEXT_PUBLIC_STRIPE_KEY`. What’s wrong?

  Everything with this prefix is written into the browser code. Anybody can read the secret.

- The product page returns `null` when the product doesn’t exist. What do users and search engines get?

  An empty page with status 200. Call `notFound()` to get a real 404.

- Why does a link to `/api/report.csv` use `<a>` and not `<Link>`?

  It’s a file from a Route Handler, not a page. `<Link>` would try to prefetch it as a page.
