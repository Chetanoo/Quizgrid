import { readGuide } from './guides.ts';
import type { TopicContent } from './types.ts';

// Texts use inline Markdown: `code`, **bold** and [links](https://example.com).
export const nextjs: TopicContent = {
  slug: 'nextjs',
  name: 'Next.js',
  sections: [
    {
      name: 'Junior',
      description: 'Routing, layouts, server and client',
      color: 'blue',
      guide: readGuide('nextjs/junior'),
      questions: [
        {
          key: 'nextjs-j1',
          guideHeading: 'Folders and pages',
          text: 'How does the App Router turn folders into URLs, and which file makes a folder a page?',
          explanation:
            '`app/blog/page.tsx` becomes `/blog`. A folder alone gives no URL. That’s why you can keep components, tests and styles in the same folders without creating pages by accident. Other special files sit next to `page.tsx`: `layout.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx` and `route.ts`.',
          options: [
            {
              text: 'Each folder is a part of the path, and only a folder with a `page.tsx` file can be opened as a URL',
              isCorrect: true,
            },
            {
              text: 'Each folder is a URL as soon as it contains any `.tsx` file, and the first file becomes the page',
            },
            {
              text: 'Each file is a URL of its own, and `index.tsx` stands for the folder that contains it in the path',
            },
            {
              text: 'Each folder needs an entry in a routes file, and the folder name is only a hint for its path',
            },
          ],
        },
        {
          key: 'nextjs-j2',
          guideHeading: 'Layouts',
          text: 'What does `layout.tsx` do, and what happens to it when the user moves between two pages below it?',
          explanation:
            'A layout wraps all pages below it with `{children}`, for example a navigation bar and a sidebar. When the user goes from `/dashboard/a` to `/dashboard/b`, Next.js keeps the shared layout and renders only the new page. So an open menu or text in a search box stays as it was.',
          options: [
            {
              text: 'It sets the CSS of the pages below it; on a move between them, the browser loads the CSS again',
            },
            {
              text: 'It sets the title of the pages below it; on a move between them, it is replaced by the new title',
            },
            {
              text: 'It wraps the pages below it; on a move between them, it is rendered again from the beginning',
            },
            {
              text: 'It wraps the pages below it; on a move between them, it stays mounted and keeps its state',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'nextjs-j3',
          guideHeading: 'Server Components',
          text: "Components in the `app` folder are Server Components by default. What does that mean, and when do you add `'use client'`?",
          explanation:
            "A Server Component runs on the server, can read the database directly, and sends no JavaScript of its own to the browser. As soon as a component needs state, effects, event handlers or browser APIs, it must be a Client Component. Put `'use client'` as low in the tree as you can, for example on a button and not on the whole page.",
          options: [
            {
              text: 'They run in a Web Worker in the browser; you add it to move a component back to the main thread',
            },
            {
              text: 'They run only on the server and can’t be cached; you add it whenever a component loads any data',
            },
            {
              text: 'They run first on the server and then again in the browser; you add it to skip the second run',
            },
            {
              text: 'They run only on the server and ship no code; add it for state, effects, events and browser APIs',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'nextjs-j4',
          guideHeading: 'Links',
          text: 'Why should you use `<Link>` and not a plain `<a>` for the pages of your own app?',
          explanation:
            'A plain `<a>` loads the whole document again: all JavaScript starts from zero, and layouts lose their state. `<Link>` changes the page in the browser, loads only what’s new, and prefetches linked pages in production. For downloads and Route Handlers, a plain `<a>` is right, because `<Link>` may call them early.',
          options: [
            {
              text: 'It changes the page without a full reload, keeps the layouts, and loads the next page early',
              isCorrect: true,
            },
            {
              text: 'It adds the page to the history; a plain `<a>` can’t be used with the back button of the browser',
            },
            {
              text: 'It checks that the page exists during the build; a plain `<a>` to a missing page breaks the build',
            },
            {
              text: 'It opens the page in the same tab; a plain `<a>` always opens pages of the same app in a new tab',
            },
          ],
        },
        {
          key: 'nextjs-j5',
          guideHeading: 'Dynamic routes',
          text: 'How do you read the id in `/products/[id]`, and why must you `await` it in Next.js 16?',
          explanation:
            'The folder `[id]` catches any value, and the page gets it in `params`. Since Next.js 15, `params` is a promise, and in 16, the old way without `await` is gone. The reason: Next.js can render everything that doesn’t need the id before it knows it, and only the part that awaits it has to wait.',
          options: [
            {
              text: 'From `process.env.ID`, which Next.js sets for each request and fills in asynchronously',
            },
            {
              text: 'From the `params` prop, which is a promise, so the parts that don’t need the id can render first',
              isCorrect: true,
            },
            {
              text: 'From the `params` prop, which is a promise, because the id is checked against the database first',
            },
            {
              text: 'From `useRouter().query` on the server, which loads the id from the browser and takes some time',
            },
          ],
        },
        {
          key: 'nextjs-j6',
          guideHeading: 'Loading and error files',
          text: 'What are `loading.tsx` and `error.tsx` for, and what does the user see with each?',
          explanation:
            '`loading.tsx` wraps the page in a `<Suspense>` boundary: the layout appears at once, and the skeleton stands where the page will be. `error.tsx` is an error boundary for the segment: the rest of the app keeps working, and a button with `retry()` can try again. `error.tsx` must be a Client Component.',
          options: [
            {
              text: 'A screen before the first visit of a user, and a screen that is shown after the user logs out',
            },
            {
              text: 'A page for slow networks without images, and a page for old browsers without JavaScript support',
            },
            {
              text: 'A progress bar for the JavaScript download, and a message for the console when a request fails',
            },
            {
              text: 'A loading state while the page waits for data, and a fallback with a retry if rendering fails',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'nextjs-j7',
          guideHeading: 'Not found',
          text: 'How do you show a 404 page for a product that doesn’t exist?',
          explanation:
            'Call `notFound()` from `next/navigation` when the database returns nothing. It stops rendering and shows the nearest `not-found.tsx`. Do it before anything is streamed, otherwise the status code can no longer change. Returning `null` would show an empty page with status 200.',
          options: [
            {
              text: 'Call `notFound()` when the product is missing, and design the page in `not-found.tsx`',
              isCorrect: true,
            },
            {
              text: 'Return `null` from the page, and Next.js turns every empty page into a 404 by itself',
            },
            {
              text: 'Redirect to `/404` with `redirect()`, because a 404 page must have a URL of its own',
            },
            {
              text: 'Throw an `Error` with the message “404”, and `error.tsx` shows the not found page for it',
            },
          ],
        },
        {
          key: 'nextjs-j8',
          guideHeading: 'Images',
          text: 'What does `next/image` do for you, and why does it want a width and a height?',
          explanation:
            'It creates smaller versions and modern formats such as WebP, gives the browser a `srcset` to choose from, and loads images lazily by default. Width and height let the browser reserve the space before the image arrives, so nothing jumps. If you don’t know the size, use `fill` in a sized container.',
          options: [
            {
              text: 'It uploads images to a CDN; the size tells the CDN how much storage it must reserve for them',
            },
            {
              text: 'It turns images into inline Base64; the size limits how long the string in the HTML can get',
            },
            {
              text: 'It compresses images at build time only; the size is needed to choose the quality of the file',
            },
            {
              text: 'It resizes, converts and lazy-loads images; the size reserves space, so the page doesn’t jump',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'nextjs-j9',
          guideHeading: 'Metadata',
          text: 'Where do you put the title and description of a page for search engines and link previews?',
          explanation:
            'Export a `metadata` object from a `page.tsx` or `layout.tsx`, or a `generateMetadata` function if it depends on data, such as the product name. Next.js writes the tags into `<head>`. A layout can set a template like `%s | Shop`, and pages fill it in. Images for previews can come from `opengraph-image` files.',
          options: [
            {
              text: 'In a `<head>` tag that you write into each page by hand, as in a plain HTML file',
            },
            {
              text: 'In a `metadata` export, or in `generateMetadata` when the values come from data',
              isCorrect: true,
            },
            {
              text: 'In a `seo.json` file in the `public` folder, which the server reads at every request',
            },
            {
              text: 'In `next.config.ts`, where one title and description are set for the whole site',
            },
          ],
        },
        {
          key: 'nextjs-j10',
          guideHeading: 'Environment variables',
          text: 'Which environment variables reach the browser, and which don’t?',
          explanation:
            'Only names that start with `NEXT_PUBLIC_` reach the browser, and their values are written into the JavaScript at build time. All others stay on the server, such as `DATABASE_URL`. So a public variable can’t change without a new build, and it must never hold a secret.',
          options: [
            {
              text: 'None of them, because a browser can’t read files, so public values must come from an API',
            },
            {
              text: 'Only those in `.env.local`, because this file is meant for values that the client may read',
            },
            {
              text: 'Only those with the `NEXT_PUBLIC_` prefix, and their value is fixed into the code at build time',
              isCorrect: true,
            },
            {
              text: 'All of them, because the browser needs the same settings as the server to render the same page',
            },
          ],
        },
        {
          key: 'nextjs-j11',
          guideHeading: 'Route groups',
          text: 'What is a route group such as `(marketing)`, and what does it change in the URL?',
          explanation:
            'A folder name in brackets is left out of the URL. `app/(marketing)/about/page.tsx` is still `/about`. You use it to give parts of the site different layouts, for example a marketing layout and a dashboard layout, or just to sort files. Two groups must not contain the same URL.',
          options: [
            {
              text: 'A folder whose pages are hidden; the brackets make all of its URLs return a 404 in production',
            },
            {
              text: 'A folder for pages in several languages; the brackets add the language code to the URL',
            },
            {
              text: 'A folder for sorting and for separate layouts; the brackets keep its name out of the URL',
              isCorrect: true,
            },
            {
              text: 'A folder for private pages; the brackets add a login check to every URL inside of it',
            },
          ],
        },
        {
          key: 'nextjs-j12',
          guideHeading: 'Route Handlers',
          text: 'What does a Route Handler (`route.ts`) do, and when do you need one at all?',
          explanation:
            'It answers HTTP requests with functions such as `GET` and `POST`, and it returns a `Response` instead of a page. Your own pages often don’t need it: they load data in Server Components and change data with Server Actions. You need one for webhooks, mobile apps, other services, file downloads or feeds.',
          options: [
            {
              text: 'It decides which page is shown for a URL; every app needs one in the root of the `app` folder',
            },
            {
              text: 'It answers HTTP requests without a page; for webhooks, other clients, downloads and feeds',
              isCorrect: true,
            },
            {
              text: 'It runs before each request; it is the place for redirects and for checks of the login',
            },
            {
              text: 'It loads data for a page; each page with data needs one next to it, which the page then calls',
            },
          ],
        },
        {
          key: 'nextjs-j13',
          guideHeading: 'dev, build and start',
          text: 'What is the difference between `next dev`, `next build` and `next start`?',
          explanation:
            '`next dev` is for working: it compiles on demand and updates the page when you save. `next build` creates the optimized production version and prerenders what it can. `next start` serves this build. Never judge speed in dev mode, and test the build before you deploy, because some errors only appear there.',
          options: [
            {
              text: 'The same server three times; the names only set different colors for the output in the terminal',
            },
            {
              text: 'A build for tests, a build for production, and a command that opens the production site in a browser',
            },
            {
              text: 'A server for working with live updates, the production build, and the server that serves this build',
              isCorrect: true,
            },
            {
              text: 'A server for the frontend, a server for the API, and a command that starts both of them together',
            },
          ],
        },
        {
          key: 'nextjs-j14',
          guideHeading: 'Static files',
          text: 'Where do static files such as `robots.txt` or a logo go, and how do you link to them?',
          explanation:
            'Files in `public` are served from the root: `public/logo.png` is `/logo.png`. Don’t write `/public/` in the path. For `robots.txt`, `sitemap.xml` and icons, you can also create files with these names in `app`, even as code that generates them. An image that you import gets a hashed name and can be cached forever.',
          options: [
            {
              text: 'In `assets`, and every file must be imported in a component before the server can serve it',
            },
            {
              text: 'In `public`, and the path in the link must start with `/public/`, as in `/public/logo.png`',
            },
            {
              text: 'In `app`, and each file needs a `page.tsx` of its own next to it, which returns the file',
            },
            {
              text: 'In `public`, and they are served from the root, so `public/logo.png` is found at `/logo.png`',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'nextjs-j15',
          guideHeading: 'Navigating in code',
          text: 'After a form is saved, the user should land on `/orders`. How do you send them there?',
          explanation:
            "In a Server Action, call `redirect('/orders')` after saving: the server answers with the new page in the same response. In a Client Component, call `router.push('/orders')` from `useRouter` of `next/navigation`. `window.location` works too, but it reloads everything.",
          options: [
            {
              text: 'With `window.location.href` only, because a router can’t change the page after a form',
            },
            {
              text: 'With a `302` status in the form, which the browser follows to the page that it names',
            },
            {
              text: 'With `redirect()` in a Server Action, or with `router.push()` in a Client Component',
              isCorrect: true,
            },
            {
              text: 'With a `<Link>` that the code clicks, because only links can trigger a navigation',
            },
          ],
        },
        {
          key: 'nextjs-j16',
          guideHeading: 'Loading data on the server',
          text: 'You load data in a Server Component. Why don’t you need `useEffect` or an API route for it?',
          explanation:
            'A Server Component can be `async` and simply `await` the database or `fetch`. The data is there when the HTML is created, so there’s no loading spinner after the first paint and no extra request from the browser. The database key never leaves the server.',
          options: [
            {
              text: 'Next.js creates an API route for each component in the background, and the browser calls it',
            },
            {
              text: 'The component can be `async` and read the data directly on the server, before the HTML is sent',
              isCorrect: true,
            },
            {
              text: 'The browser runs `useEffect` by itself for every Server Component, so you don’t have to write it',
            },
            {
              text: 'The data is loaded at build time only, so it never needs to be loaded again after deployment',
            },
          ],
        },
        {
          key: 'nextjs-j17',
          guideHeading: 'Fonts',
          text: 'What does `next/font` do, and why is it better than a link to a font on another server?',
          explanation:
            'It downloads the font at build time and serves it from your own domain. So the browser makes no extra connection, and the font provider doesn’t learn about your visitors. It also adjusts the fallback font to the same size, so the text doesn’t jump when the real font arrives.',
          options: [
            {
              text: 'It loads only the letters on the page, using a request to the font server for each page',
            },
            {
              text: 'It replaces the font with a system font, so the page doesn’t download any font file at all',
            },
            {
              text: 'It serves the font from your domain and fits the fallback to its size, so nothing jumps',
              isCorrect: true,
            },
            {
              text: 'It turns the font into an image, so the text looks the same in every browser and system',
            },
          ],
        },
        {
          key: 'nextjs-j18',
          guideHeading: 'App Router or Pages Router',
          text: 'App Router or Pages Router: what is the difference, and which one do you choose for a new project?',
          explanation:
            'The Pages Router (`pages/`) is the old model with `getServerSideProps` and `getStaticProps`. The App Router (`app/`) is built on Server Components, layouts that stay, streaming and Server Actions. New features only come to the App Router. The Pages Router still works, and both can live in one app during a migration.',
          options: [
            {
              text: 'The Pages Router is the newer model with Server Components; new projects use it',
            },
            {
              text: 'The App Router is the newer model with Server Components; new projects use it',
              isCorrect: true,
            },
            {
              text: 'They are the same router with two folder names; the choice only changes the URL',
            },
            {
              text: 'The App Router is for mobile apps, and the Pages Router is the one for websites',
            },
          ],
        },
        {
          key: 'nextjs-j19',
          guideHeading: 'Proxy',
          text: 'What is `proxy.ts`, formerly `middleware.ts`, and what is it for?',
          explanation:
            'It runs before a request reaches a page, and can redirect, rewrite, change headers or answer itself. Typical uses: send users without a session cookie to the login, choose a language, or show one of two versions. It was renamed in Next.js 16 to make clear that it sits in front of the app. It’s meant for quick decisions, not for loading data.',
          options: [
            {
              text: 'Code that runs before the request reaches a page, for redirects, rewrites and headers',
              isCorrect: true,
            },
            {
              text: 'A file with settings for a reverse proxy such as nginx, which Next.js writes for you',
            },
            {
              text: 'Code that runs after each page, for logging and for cleaning up the connections used',
            },
            {
              text: 'A server that forwards requests to other APIs, so the browser doesn’t meet CORS errors',
            },
          ],
        },
        {
          key: 'nextjs-j20',
          guideHeading: 'Static and dynamic routes',
          text: 'The output of `next build` marks some routes as static and others as dynamic. What decides it?',
          explanation:
            'A route can be prerendered if everything it renders is known at build time. Reading the request, such as `cookies()`, `headers()` or `searchParams`, or loading data that isn’t cached, needs a real request. With Cache Components, most routes get both: a static shell from the build, and dynamic parts that stream in.',
          options: [
            {
              text: 'Whether the route needs the request or uncached data, or can be rendered completely at build time',
              isCorrect: true,
            },
            {
              text: 'Whether the route has a `layout.tsx`, because each layout makes all pages below it dynamic',
            },
            {
              text: 'Whether the file is called `page.tsx` or `page.jsx`, because only TypeScript pages can be static',
            },
            {
              text: 'Whether the page has more than 1,000 lines, because Next.js only prerenders small components',
            },
          ],
        },
      ],
    },
    {
      name: 'Mid',
      description: 'Server Actions, data, caching, navigation',
      color: 'teal',
      guide: readGuide('nextjs/mid'),
      questions: [
        {
          key: 'nextjs-m1',
          guideHeading: 'Server Actions',
          text: 'What is a Server Action, and how does a form call it without an API route of your own?',
          explanation:
            "A function with `'use server'` runs on the server. Pass it to `<form action={save}>`, and Next.js turns it into a POST request with an encrypted id. The form even works before JavaScript has loaded. The response brings the return value and, if needed, the updated page, in one round trip.",
          options: [
            {
              text: 'A function that runs at build time and prepares the form, so the browser can send it without a server',
            },
            {
              text: 'A server function that runs on a timer, which collects the forms of all users once every minute',
            },
            {
              text: 'A browser function that sends the form to `/api/actions`, which you must create in `route.ts`',
            },
            {
              text: 'A server function that a form can call directly; Next.js creates the POST request and its id for you',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'nextjs-m2',
          guideHeading: 'Refreshing after a change',
          text: 'A Server Action saves a comment, and the page still shows the old list. What is the difference between `updateTag`, `revalidateTag` and `refresh`?',
          explanation:
            "`updateTag('comments')` expires the cache at once, and the same response brings the fresh page: right for the user who just wrote something. It works only in Server Actions. `revalidateTag('comments', 'max')` serves the old data while new data loads in the background, also from Route Handlers. `refresh()` touches no cache and only reloads uncached data of the current page.",
          options: [
            {
              text: 'All three do the same thing; `updateTag` is the new name, the other two are older names kept for compatibility',
            },
            {
              text: '`updateTag` changes the database, `revalidateTag` changes the browser cache, `refresh` reloads the whole browser tab',
            },
            {
              text: '`updateTag` shows the change at once, `revalidateTag` refreshes in the background, `refresh` reloads uncached data',
              isCorrect: true,
            },
            {
              text: '`updateTag` refreshes in the background, `revalidateTag` shows the change at once, `refresh` empties every cache',
            },
          ],
        },
        {
          key: 'nextjs-m3',
          guideHeading: 'Forms with feedback',
          text: 'How do you show “Saving…” and validation errors with `useActionState` and `useFormStatus`?',
          explanation:
            '`useActionState(action, initialState)` gives you the last result of the action, a new action for the form, and `pending`. The action returns errors as data, and the form shows them. `useFormStatus` works in a component inside the form, such as a reusable submit button that disables itself while the form is sent.',
          options: [
            {
              text: '`useActionState` shows the errors; `useFormStatus` sends the form a second time when the first one fails',
            },
            {
              text: '`useActionState` saves the form in the browser; `useFormStatus` checks each field before it is sent',
            },
            {
              text: '`useActionState` gives the result and `pending`; `useFormStatus` lets a child of the form see it’s sent',
              isCorrect: true,
            },
            {
              text: '`useActionState` runs on the server; `useFormStatus` runs in the browser and repeats the same check',
            },
          ],
        },
        {
          key: 'nextjs-m4',
          guideHeading: 'Errors in Server Actions',
          text: 'Should a Server Action throw an error or return it? What does the user see in each case?',
          explanation:
            'Expected problems, such as an invalid email or a full warehouse, are part of normal use: return them as values, and the form shows them next to the field. Unexpected ones, such as a crashed database, are thrown and reach the nearest error boundary. In production, the message of a server error is hidden from the browser.',
          options: [
            {
              text: 'Return every error, because a thrown error in a Server Action stops the whole server process',
            },
            {
              text: 'Throw expected errors and return unexpected ones, so the user never sees a broken page at all',
            },
            {
              text: 'Throw every error, because Next.js shows the message of each one next to the field that caused it',
            },
            {
              text: 'Return expected errors for the form to show; throw unexpected ones, which reach an error boundary',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'nextjs-m5',
          guideHeading: 'Loading the same data twice',
          text: 'Two components on one page need the same user. Is the user loaded twice?',
          explanation:
            "`fetch` with the same URL and options is called once per render. A database query isn’t, unless you wrap the function in `cache` from React: then it runs once per request, and every component can call it without passing props around. This only lasts for one request. Between requests, you need `'use cache'` or another cache.",
          options: [
            {
              text: 'Only once per user and day, because the session caches all queries that belong to the same user',
            },
            {
              text: 'A database call runs twice unless it is wrapped in React’s `cache`, which shares it per request',
              isCorrect: true,
            },
            {
              text: 'Never twice, because Next.js keeps every database result for one hour unless you turn this off',
            },
            {
              text: 'Always twice, because two components can never share data unless the parent passes it as a prop',
            },
          ],
        },
        {
          key: 'nextjs-m6',
          guideHeading: 'Waterfalls',
          text: 'Three `await`s in a page run one after the other. How do you avoid this waterfall?',
          explanation:
            'If the calls don’t depend on each other, start them together with `Promise.all`. Even better for the user: put each part into its own component with its own `<Suspense>` boundary. Then each part appears as soon as its data is ready, and a slow one doesn’t hold back the others.',
          options: [
            {
              text: 'Add `export const parallel = true` to the page, so Next.js runs every `await` at the same time',
            },
            {
              text: 'Move the calls to `next.config.ts`, which loads all the data of the app before the first request',
            },
            {
              text: 'Start independent calls together, or give each part its own component and `<Suspense>` boundary',
              isCorrect: true,
            },
            {
              text: 'Put all three calls into one `useEffect`, so the browser runs them while the page is shown',
            },
          ],
        },
        {
          key: 'nextjs-m7',
          guideHeading: 'use cache',
          text: "What does `'use cache'` do, and what becomes part of the cache key?",
          explanation:
            'It stores the return value of an async function, component or file. The key is built for you: the function itself, its arguments, variables it captures from outside, a hash of its code and imports, and the environment variables it reads. Different arguments give different entries, and a code change invalidates old ones. Arguments and results must be serializable.',
          options: [
            {
              text: 'It stores the whole page in the browser; the key holds the URL and the user who opened that page first',
            },
            {
              text: 'It stores the result of an async function; the key holds only its name, so any arguments share one entry',
            },
            {
              text: 'It stores the function in memory so that it starts faster; the key holds the time when it was last compiled',
            },
            {
              text: 'It stores the result of an async function; the key holds the function, its args, captured values and code',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'nextjs-m8',
          guideHeading: 'cacheLife',
          text: 'What does `cacheLife` set, and what do `stale`, `revalidate` and `expire` mean?',
          explanation:
            "`stale`: how long the browser may use an entry without asking the server, at least 30 seconds. `revalidate`: after this time, the server still serves the old value but refreshes it in the background. `expire`: after this time without a visit, the next request waits for fresh data. Built-in profiles such as `'hours'` or `'max'` set all three.",
          options: [
            {
              text: 'How long the browser uses it, when the server refreshes it in the background, and when requests wait',
              isCorrect: true,
            },
            {
              text: 'How long a user stays logged in, when the session renews itself, and when the cookie is deleted',
            },
            {
              text: 'How many requests are cached, how many of them are refreshed, and how many are deleted at the same time',
            },
            {
              text: 'How long the build may take, when it is started again by itself, and when the deployment is shut down',
            },
          ],
        },
        {
          key: 'nextjs-m9',
          guideHeading: 'Runtime data and Suspense',
          text: 'With Cache Components, a page reads `cookies()` outside of `<Suspense>`, and Next.js complains. Why, and what are the ways out?',
          explanation:
            "Cookies only exist when a real request arrives, so the part that reads them can’t be in the prerendered shell. Without a boundary, Next.js would have to wait for the request before it sends anything, which blocks the whole route. Ways out: wrap that component in `<Suspense>`, read the cookie lower in the tree, or cache the result per user with `'use cache: private'`.",
          options: [
            {
              text: 'Cookies are only sent with POST requests; read them in a Server Action instead of in the page',
            },
            {
              text: 'Cookies exist only per request, so without a boundary the route waits; wrap or move that part',
              isCorrect: true,
            },
            {
              text: 'Cookies are read before the layout; move the call into `layout.tsx`, where it is always allowed',
            },
            {
              text: 'Cookies are forbidden in the App Router; read them in `proxy.ts` and pass them on in a header',
            },
          ],
        },
        {
          key: 'nextjs-m10',
          guideHeading: 'Static params',
          text: 'What does `generateStaticParams` do for `/blog/[slug]`, and what happens to a slug that wasn’t in the list?',
          explanation:
            'It returns the slugs to prerender at build time, for example the 100 most read posts. Other slugs are rendered on the first visit and then kept, so the second visitor gets a ready page. If unknown slugs must not exist, you can turn this off, and they get a 404.',
          options: [
            {
              text: 'It lists the only pages that can exist; every other slug gets a 404, and this can’t be changed',
            },
            {
              text: 'It creates the slug from the title of a post; a post without a title can’t be opened by anybody',
            },
            {
              text: 'It lists the pages to build in advance; other slugs render on the first visit unless you forbid it',
              isCorrect: true,
            },
            {
              text: 'It checks the slugs of the URL against a pattern; a slug that doesn’t fit is changed to fit it',
            },
          ],
        },
        {
          key: 'nextjs-m11',
          guideHeading: 'Where to check the login',
          text: 'Where do you check that a user is logged in: in the proxy, the layout, the page, or where the data is read?',
          explanation:
            'The proxy is good for a quick redirect when no session cookie exists, but it must not be the only check. A layout isn’t rendered again on each navigation below it, and Server Actions can be called without it. The check that counts belongs where the data is read and changed: in a data access layer that every page and action uses.',
          options: [
            {
              text: 'In the root layout only; it runs before every page and every Server Action of the whole app',
            },
            {
              text: 'In the proxy only; it runs before every request, so checks in other places are only duplicates',
            },
            {
              text: 'Where the data is read and changed; the proxy only adds a quick redirect for missing sessions',
              isCorrect: true,
            },
            {
              text: 'In each Client Component; it can hide the buttons and links that a user is not allowed to use',
            },
          ],
        },
        {
          key: 'nextjs-m12',
          guideHeading: 'server-only',
          text: "What does `import 'server-only'` protect against?",
          explanation:
            'If a Client Component imports such a module, even through three other files, the build fails. So database code, secrets or internal rules can’t end up in the browser bundle by accident. There’s also `client-only` for the other direction, for code that needs `window`.',
          options: [
            {
              text: 'The module is loaded only after login, so visitors without a session can’t download its code',
            },
            {
              text: 'The module runs on a separate server, so a crash in it can’t stop the rest of the application',
            },
            {
              text: 'The module is encrypted in the bundle, so the browser can run it but nobody can read its code',
            },
            {
              text: 'The build fails if browser code imports it, so secrets and server code can’t leak into the bundle',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'nextjs-m13',
          guideHeading: 'redirect and try',
          text: '`redirect()` inside a `try` block doesn’t redirect. Why?',
          explanation:
            '`redirect()` and `notFound()` work by throwing a special error that Next.js catches higher up. A `catch` block catches it first and swallows it. Call them after the `try` block, or rethrow these errors in the `catch`, for example with `unstable_rethrow`.',
          options: [
            {
              text: 'It waits until the block is finished, and the `finally` block cancels the redirect at its end',
            },
            {
              text: 'It throws a special error to stop rendering, and the `catch` swallows it before Next.js sees it',
              isCorrect: true,
            },
            {
              text: 'It needs a `return` before it, and inside a `try` block, a `return` is not allowed by TypeScript',
            },
            {
              text: 'It only works in Client Components, and code inside `try` always runs on the server by default',
            },
          ],
        },
        {
          key: 'nextjs-m14',
          guideHeading: 'Parallel routes',
          text: 'What do parallel routes such as `@modal` do, and why does Next.js 16 need a `default.tsx` for each slot?',
          explanation:
            'A folder with `@` is a slot: the layout gets it as a prop and shows several pages side by side, such as a dashboard with independent panels, or a modal over a page. Each slot can load and fail on its own. After a reload, Next.js doesn’t know what a slot showed before, so `default.tsx` tells it what to render then. In 16, the build fails without one.',
          options: [
            {
              text: 'They render several pages in one layout; `default.tsx` says what a slot shows when that is unknown',
              isCorrect: true,
            },
            {
              text: 'They render the same page twice for tests; `default.tsx` marks the copy that users really see',
            },
            {
              text: 'They run two builds at the same time; `default.tsx` chooses the build that is deployed at the end',
            },
            {
              text: 'They load pages in a second browser tab; `default.tsx` sets the tab that opens when the app starts',
            },
          ],
        },
        {
          key: 'nextjs-m15',
          guideHeading: 'Intercepting routes',
          text: 'A photo opens as a modal in the gallery, but has its own URL that works on reload. How do intercepting routes do this?',
          explanation:
            'A folder such as `@modal/(.)photo/[id]` intercepts the navigation to `/photo/123` from inside the app and shows it in the modal slot, while the gallery stays. The URL changes, so it can be shared. Opened directly or after a reload, the normal `photo/[id]/page.tsx` shows the full page.',
          options: [
            {
              text: 'The browser opens the photo in a pop-up window, and the server renders the gallery behind it again',
            },
            {
              text: 'A click in the app shows the route in a modal; a direct visit or reload shows the normal full page',
              isCorrect: true,
            },
            {
              text: 'The route is copied at build time into the gallery, and the copy is shown whenever the URL matches',
            },
            {
              text: 'The modal is a separate app that reads the URL; on a reload, it starts again from the gallery',
            },
          ],
        },
        {
          key: 'nextjs-m16',
          guideHeading: 'Prefetching',
          text: 'What does `<Link>` prefetch, and when do you change this?',
          explanation:
            'In production, a link that appears on screen loads its route in the background. By default, a static route is loaded completely, and a dynamic one up to its loading state, or its shell with Partial Prefetching. `prefetch={true}` loads more for a link that is likely to be clicked. `prefetch={false}` saves requests for long lists of links that people rarely use.',
          options: [
            {
              text: 'The route of each visible link, in production; turn it off for long, rarely used lists',
              isCorrect: true,
            },
            {
              text: 'Nothing until the user clicks; turn it on for the links in the main navigation of the site',
            },
            {
              text: 'Every route of the app at the first visit; turn it off when the app has more than 100 pages',
            },
            {
              text: 'Only the images of the linked page; turn it on when the next page is mostly made of text',
            },
          ],
        },
        {
          key: 'nextjs-m17',
          guideHeading: 'Search params',
          text: 'The `searchParams` prop or the `useSearchParams` hook: what is the difference, and what does each one do to rendering?',
          explanation:
            'The prop is read in a page on the server, for example to load filtered products. It depends on the request, so that part renders at request time. The hook reads the URL in a Client Component and updates on client navigation without the server. Both need a `<Suspense>` boundary around the part that reads them, so the rest can still be prerendered.',
          options: [
            {
              text: 'They are the same value; the hook is only the newer name of the prop, kept for older code',
            },
            {
              text: 'The prop is read on the server at request time; the hook reads the URL in the browser',
              isCorrect: true,
            },
            {
              text: 'The prop is read at build time; the hook reads the URL on the server at each request',
            },
            {
              text: 'The prop is only for the page title; the hook is the one way to read filters at all',
            },
          ],
        },
        {
          key: 'nextjs-m18',
          guideHeading: 'push, refresh and reload',
          text: '`router.push`, `router.refresh` or a full reload: what does each one keep, and what does it load again?',
          explanation:
            '`router.push` changes the page in the browser: shared layouts and their client state stay. `router.refresh` stays on the same page and loads the Server Components again, while client state such as an open dialog or typed text stays. A full reload starts everything from zero.',
          options: [
            {
              text: '`push` opens a new page and keeps shared layouts; `refresh` reloads server data, keeps client state',
              isCorrect: true,
            },
            {
              text: '`push` changes only the URL; `refresh` sends the current form; a reload clears the server cache',
            },
            {
              text: 'All three keep the client state; they differ only in how many requests they send to the server',
            },
            {
              text: '`push` reloads the whole document; `refresh` keeps the server data and resets every Client Component',
            },
          ],
        },
        {
          key: 'nextjs-m19',
          guideHeading: 'Route Handler or Server Action',
          text: 'Route Handler or Server Action for a change of data: when do you choose which?',
          explanation:
            'A Server Action is made for your own React UI: forms, buttons, and an updated page in the same response. A Route Handler is a normal HTTP endpoint with a fixed URL: for webhooks, mobile apps, other services and anything outside your React code. Both need the same checks for login and input.',
          options: [
            {
              text: 'An action for small payloads; a Route Handler for every request that is larger than one kilobyte',
            },
            {
              text: 'An action in development; a Route Handler in production, because actions are removed in the build',
            },
            {
              text: 'An action for reading data; a Route Handler for changes, because actions may only use GET requests',
            },
            {
              text: 'An action for your own forms and buttons; a Route Handler for webhooks, other apps and services',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'nextjs-m20',
          guideHeading: 'Work after the response',
          text: 'What does `after()` do, and what would you put into it?',
          explanation:
            'The callback runs after the response has been sent, so the user doesn’t wait for it. Good for logging, analytics or warming a cache. It isn’t a job queue: on a stop of the server or at a time limit, unfinished work is lost. For work that must happen, such as sending an invoice, use a queue.',
          options: [
            {
              text: 'It runs code after the response is sent; for logs and analytics, not for work that must happen',
              isCorrect: true,
            },
            {
              text: 'It runs code after the user leaves the page; for saving drafts of forms that weren’t sent yet',
            },
            {
              text: 'It runs code after a fixed delay; for reminders that are sent to a user a day after signing up',
            },
            {
              text: 'It runs code after the next deploy; for migrations of the database that need the new code first',
            },
          ],
        },
      ],
    },
    {
      name: 'Senior',
      description: 'Security, caching, rendering, running it',
      color: 'sand',
      guide: readGuide('nextjs/senior'),
      questions: [
        {
          key: 'nextjs-s1',
          guideHeading: 'Server Actions are endpoints',
          text: 'A Server Action is a public endpoint. Which protections does Next.js give you, and which checks are still your job?',
          explanation:
            'Next.js compares the `Origin` with the host against cross-site requests, encrypts action ids, removes unused actions from the bundle, encrypts captured variables, and limits the body to 1 MB. It can’t know who may do what. So each action checks the session, checks that this user may touch this object, validates the input and returns only what the UI needs.',
          options: [
            {
              text: 'Origin checks, hidden ids and a size limit; login, rights, input checks and the answer’s size are yours',
              isCorrect: true,
            },
            {
              text: 'Everything; an action can only be called by your own page, so no other checks are needed at all',
            },
            {
              text: 'Login and rights for each action; only the validation of the input and the rate limiting are yours',
            },
            {
              text: 'Nothing at all; an action is a normal POST route, and Next.js leaves every single protection to your code',
            },
          ],
        },
        {
          key: 'nextjs-s2',
          guideHeading: 'Authorization in the proxy',
          text: 'In 2025, one HTTP header let attackers skip the middleware completely. What does this teach you about where authorization belongs?',
          explanation:
            'The bug (CVE-2025-29927) let a forged `x-middleware-subrequest` header skip the middleware, and every check that lived only there. It’s fixed, but the lesson stays: a layer in front can be skipped, misconfigured by a matcher, or bypassed by a moved Server Action. Check rights again where the data is read and changed.',
          options: [
            {
              text: 'The header was the only problem; once it is blocked, the proxy is a safe place for every single check',
            },
            {
              text: 'A check only in front of the app can be skipped; check rights again where the data is read and changed',
              isCorrect: true,
            },
            {
              text: 'The middleware was too slow for checks; move every check into the browser, where it runs much faster',
            },
            {
              text: 'Authorization belongs in the database only; the app should never check who may read or change data',
            },
          ],
        },
        {
          key: 'nextjs-s3',
          guideHeading: 'Closures and encryption',
          text: 'An inline Server Action uses a variable of its component. What happens to it, and why do several servers need the same encryption key?',
          explanation:
            'The captured value travels to the browser encrypted and comes back with the call, so the action knows it. Each build creates its own key. With several instances, set the same `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` everywhere, otherwise another instance can’t decrypt it. Still, don’t capture secrets: encryption isn’t a reason to send them out.',
          options: [
            {
              text: 'It is written to the database; the key is the password of the table where the values are stored',
            },
            {
              text: 'It stays on the server in memory; with different keys, the instances would share all their memory',
            },
            {
              text: 'It is sent as plain text in the HTML; the key only signs the page, so the browser trusts the server',
            },
            {
              text: 'It goes to the browser encrypted and comes back; with different keys, other instances can’t read it',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'nextjs-s4',
          guideHeading: 'What reaches the browser',
          text: 'A Server Component passes a whole user row from the database to a Client Component. What leaks, and how do you prevent it?',
          explanation:
            'Everything passed as props is serialized into the RSC payload, and anybody can read it in the page source, also fields that are never shown, such as a password hash or an internal note. Return small objects with only the needed fields from your data layer. React’s experimental taint API can mark values that must never go to the client.',
          options: [
            {
              text: 'Only the id of the user; the Client Component loads the rest of the row again in the browser',
            },
            {
              text: 'All its fields end up in the page data, even those not shown; pass only the fields needed',
              isCorrect: true,
            },
            {
              text: 'Nothing, because props of Client Components are encrypted before they leave the server',
            },
            {
              text: 'Only the fields that the component shows; the others are removed by React before the page is sent',
            },
          ],
        },
        {
          key: 'nextjs-s5',
          guideHeading: 'Runtime data in a cache',
          text: "`'use cache'` on a function that reads `cookies()` fails. Why, and what do `'use cache: private'` or passing the value as an argument change?",
          explanation:
            "A cached result is shared by everybody with the same key, and a cookie isn’t part of it, so one user would get another user’s result. That’s why it’s forbidden, also in helpers that the function calls. Read the cookie outside and pass the value as an argument: then it is part of the key. `'use cache: private'` may read it, but keeps the result only in that user’s browser.",
          options: [
            {
              text: 'Cookies are only available in Client Components; move the function into one and cache it there',
            },
            {
              text: 'Cookies are too big to be cached; compress them, or cache only the first 4 KB of the cookie header',
            },
            {
              text: 'Cookies change on every request; set a shorter `cacheLife`, and then the function may read them again',
            },
            {
              text: 'A cookie isn’t in the key, so users could mix; pass its value in, or cache privately in the browser',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'nextjs-s6',
          guideHeading: 'Three kinds of use cache',
          text: "`'use cache'`, `'use cache: remote'` and `'use cache: private'`: where does each one keep its result, and when is remote worth a network call?",
          explanation:
            "Plain `'use cache'` fills the prerendered shell and otherwise keeps results in the memory of one instance, which is lost quickly on serverless. `remote` uses a shared store such as Redis: every instance can reuse it, but each read is a network call that may cost money, so it pays off with a high hit rate. `private` lives only in the browser of one user.",
          options: [
            {
              text: 'On the disk of the developer, in the CDN, and in the database; remote is needed for every function',
            },
            {
              text: 'In one shared store for all three; the names only change how long the entries are kept in it',
            },
            {
              text: 'In the browser, in memory, and in the database; remote pays off when a function is very fast already',
            },
            {
              text: 'In memory or the build, in a shared store, and in the user’s browser; remote pays off with many hits',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'nextjs-s7',
          guideHeading: 'Leaking cached data',
          text: 'You cache a component that shows the user’s orders. How can one user see the orders of another, and how do you prevent it?',
          explanation:
            'Arguments and captured values are part of the key, so `Orders({ userId })` is safe. It goes wrong when the user comes from somewhere that isn’t in the key, such as a module variable that was set for the current request. Then all users share one entry. Pass the user id as a prop, check rights before the cached part, and never cache a page with private data in a shared CDN.',
          options: [
            {
              text: 'If the user isn’t an argument but a module variable, all users share one entry; pass the id in',
              isCorrect: true,
            },
            {
              text: 'If the cache lives longer than one hour; set a shorter `cacheLife`, and then entries can’t mix',
            },
            {
              text: 'If the browser caches the page; send a `no-store` header, and then the server cache is safe too',
            },
            {
              text: 'If two users open the page at the same second; add a lock, so that only one renders at a time',
            },
          ],
        },
        {
          key: 'nextjs-s8',
          guideHeading: 'The static shell',
          text: 'What is the static shell, and how do `<Suspense>` boundaries decide what goes into it?',
          explanation:
            'It’s everything that can be rendered before any request-time work: layouts, static and cached content, and the fallbacks of `<Suspense>` boundaries. It’s prerendered and served from a CDN, so the first bytes arrive at once. Content inside a boundary that needs the request streams in later. Each boundary is a border: above it is shell, inside it can wait.',
          options: [
            {
              text: 'Only the root layout; every boundary below it makes the whole page wait for its data to load',
            },
            {
              text: 'All that renders without request data, including fallbacks; a boundary marks where waiting may start',
              isCorrect: true,
            },
            {
              text: 'The JavaScript that runs before hydration; boundaries mark which components are loaded later',
            },
            {
              text: 'The HTML of the first visit only; boundaries decide which parts are sent as images instead of HTML',
            },
          ],
        },
        {
          key: 'nextjs-s9',
          guideHeading: 'Awaiting params lower',
          text: 'A layout awaits `params` at the top, and nothing of the route can be prerendered any more. How do you keep most of it static?',
          explanation:
            'Everything after `await params` depends on the URL. Don’t await in the layout. Pass the promise down to the one component that needs the value, and wrap that component in `<Suspense>`. Then the sidebar, `children` and the fallback stay in the shell. With `generateStaticParams`, known values can even be prerendered completely.',
          options: [
            {
              text: 'Await the params twice, once for the shell and once for the dynamic part, which caches both',
            },
            {
              text: 'Read the value from `window.location` in the layout, which is known before the server renders',
            },
            {
              text: 'Pass the promise down and await it in a small component inside `<Suspense>`, not in the layout',
              isCorrect: true,
            },
            {
              text: "Put the whole layout inside `'use cache'`, which makes the params static for all URLs at once",
            },
          ],
        },
        {
          key: 'nextjs-s10',
          guideHeading: 'Random values and time',
          text: '`Math.random()` or `Date.now()` in a Server Component causes an error with Cache Components. Why, and what are the fixes?',
          explanation:
            "At build time, the value would be frozen into the shell, and everybody would see the same “random” number or old time forever. Next.js makes you decide. For a new value per request: `await connection()` or `await io()` before it, inside `<Suspense>`. For one shared value: put it inside `'use cache'`, so it is cached on purpose.",
          options: [
            {
              text: 'The value would be frozen at build time; per request, wait for the request first, or cache it on purpose',
              isCorrect: true,
            },
            {
              text: 'Both are blocked on the server for security; generate the value in the browser with `useEffect` instead',
            },
            {
              text: 'They are slow on the server; replace them with `crypto.randomUUID()`, which needs no handling at all',
            },
            {
              text: 'They make the build different on each run; seed them with a fixed number in `next.config.ts`',
            },
          ],
        },
        {
          key: 'nextjs-s11',
          guideHeading: 'Streaming and status codes',
          text: 'How does streaming with `<Suspense>` work? What happens to the status code if an error comes after the first bytes are sent?',
          explanation:
            'The server sends the shell with its fallbacks first, then each boundary’s HTML when its data is ready, plus a small script that swaps it in. The status line went out with the first bytes, so it stays 200. A later error shows `error.tsx` in its place. A late `notFound()` adds a `noindex` tag, and a late `redirect()` happens in the browser. Check existence before the first boundary if you need a real 404.',
          options: [
            {
              text: 'It sends nothing until every part is ready; the status is set at the end, so errors still give a 500',
            },
            {
              text: 'It sends the parts in random order; the status is updated with each part, so the very last one counts',
            },
            {
              text: 'It sends the shell first and fills in the parts later; the status stays 200, sent with the first bytes',
              isCorrect: true,
            },
            {
              text: 'It sends each part as a new request; the status of the failed part is 500, while the others stay 200',
            },
          ],
        },
        {
          key: 'nextjs-s12',
          guideHeading: 'The router cache in the browser',
          text: 'After a change, the back button shows old data. What does the router cache in the browser keep, and how do you update it?',
          explanation:
            'The browser keeps the server results of visited and prefetched pages for their `stale` time, at least 30 seconds. That makes back and forward instant, but it can be old. `updateTag`, `revalidatePath` and `refresh` in a Server Action update it too. After a change outside an action, call `router.refresh()`.',
          options: [
            {
              text: 'Only images and fonts; the data always comes again from the server, so the database must be old',
            },
            {
              text: 'The full HTML of every page forever; only clearing the cookies of the site makes it load again',
            },
            {
              text: 'Server results of visited pages for a while; revalidating actions update it, or `router.refresh()`',
              isCorrect: true,
            },
            {
              text: 'Nothing, the old data comes from the CDN; purge the CDN after each change to fix the back button',
            },
          ],
        },
        {
          key: 'nextjs-s13',
          guideHeading: 'Actions run one at a time',
          text: 'Next.js runs Server Actions one at a time per browser. What does this mean for a page with ten buttons, and for loading data?',
          explanation:
            'If a user clicks three buttons quickly, the second action waits for the first, and the third for the second. `Promise.all` over actions won’t run them in parallel. So keep actions quick, and do parallel work inside one action. Don’t use actions to load data: Server Components load it in parallel, and Route Handlers suit requests from the client.',
          options: [
            {
              text: 'The clicks wait for each other; keep actions short, and load data in Server Components instead',
              isCorrect: true,
            },
            {
              text: 'The first click blocks the whole app; other pages can’t be opened until the action has finished',
            },
            {
              text: 'The clicks run in parallel on different servers, so data loaded in actions is always the fastest way',
            },
            {
              text: 'Only the last click is sent; earlier clicks are cancelled, so each button needs its own form',
            },
          ],
        },
        {
          key: 'nextjs-s14',
          guideHeading: 'What error.tsx doesn’t catch',
          text: 'What does `error.tsx` not catch, and why does production show only a `digest` instead of the message?',
          explanation:
            'It wraps the page and nested segments, but not the `layout.tsx` of its own segment: that needs the boundary one level up, or `global-error.tsx` for the root layout. It also doesn’t catch errors in event handlers or async code after rendering. In production, a server error message could contain secrets, so the browser gets a generic message and a `digest` that matches the server log.',
          options: [
            {
              text: 'Errors in Client Components only; the digest is the error message translated for users in other countries',
            },
            {
              text: 'Errors in the page below it, and in Server Actions; the digest compresses long messages to save space',
            },
            {
              text: 'Nothing, it catches everything; the digest is shown because production builds remove all error messages',
            },
            {
              text: 'Errors in the layout of its own segment, and in event handlers; the digest hides messages that may leak',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'nextjs-s15',
          guideHeading: 'Version skew',
          text: 'After a deploy, users with an old tab open get errors when they click a button. Why, and how do you handle it?',
          explanation:
            'The old tab uses ids of Server Actions and names of JavaScript files from the previous build, and the new server doesn’t know them. This is **version skew**. Set a `deploymentId`: when the versions differ, Next.js does a full reload instead of a client navigation. Prefer rolling deploys, keep the encryption key stable, and show a “please reload” message instead of a broken page.',
          options: [
            {
              text: 'The old tab uses ids and files of the last build; a deployment id makes it reload instead',
              isCorrect: true,
            },
            {
              text: 'The old tab has an expired session; log every user out after a deploy, and the errors disappear',
            },
            {
              text: 'The new build is slower; keep the old servers for a day, so that old tabs find a fast server',
            },
            {
              text: 'The browser cached the old API; send `no-cache` on every response, so old tabs never exist',
            },
          ],
        },
        {
          key: 'nextjs-s16',
          guideHeading: 'Images from users',
          text: 'Users upload images that you show with `next/image`. Which settings protect you?',
          explanation:
            'The optimizer fetches and decodes images on your server, so it’s an attack surface. Keep `remotePatterns` narrow, only your storage bucket. Since Next.js 16, local IP addresses are blocked by default, which helps against server-side request forgery, and at most 3 redirects are followed. SVG can contain scripts: serve it `unoptimized`, or keep the default download header and CSP if you enable it.',
          options: [
            {
              text: '`unoptimized` for all images, because the optimizer can’t read the formats that phones upload',
            },
            {
              text: 'Narrow `remotePatterns`, local IPs blocked, few redirects, and SVG only with no optimizer or a CSP',
              isCorrect: true,
            },
            {
              text: 'A size limit in the browser, because an image that is small enough can’t ever contain any harmful code',
            },
            {
              text: 'A long `minimumCacheTTL`, so that each image is checked only once in its whole life on the server',
            },
          ],
        },
        {
          key: 'nextjs-s17',
          guideHeading: 'revalidatePath or tags',
          text: "`revalidatePath('/')` after every change works. Why is it a blunt tool, and what is better?",
          explanation:
            "It throws away everything cached for that path, also data that didn’t change, and you must know every path that shows the changed data. A product appears on its page, in lists, in search and on the home page. With `cacheTag('product-42')` on the data, one `updateTag` or `revalidateTag` hits every place that uses it, and nothing else.",
          options: [
            {
              text: 'It works only in development; in production, each change needs a new build to become visible',
            },
            {
              text: 'It deletes the data from the database; tags only hide the data, so they are the safer way',
            },
            {
              text: 'It drops everything on a path and misses other paths; tags follow the data wherever it is shown',
              isCorrect: true,
            },
            {
              text: 'It is too slow for a single page; call it once per minute in a timer instead of after each change',
            },
          ],
        },
        {
          key: 'nextjs-s18',
          guideHeading: 'The RSC payload',
          text: 'What is the RSC payload, and what does the browser get on a first visit compared with a client navigation?',
          explanation:
            'It’s a compact description of the rendered Server Component tree: the output, references to Client Components and their props. On a first visit, the browser gets HTML to paint at once, with the payload inside it for hydration. On a client navigation, it gets only the payload, and React updates the page in place without new HTML.',
          options: [
            {
              text: 'A JSON copy of the database rows; first visit: all rows, navigation: only the rows that have changed',
            },
            {
              text: 'A screenshot of the page; first visit: the screenshot, navigation: the HTML of the next page only',
            },
            {
              text: 'A serialized result of the Server Components; first visit: HTML plus payload, navigation: only payload',
              isCorrect: true,
            },
            {
              text: 'The JavaScript of all Server Components; first visit: the full bundle, navigation: only changed files',
            },
          ],
        },
        {
          key: 'nextjs-s19',
          guideHeading: 'Proxy on Node.js',
          text: 'Why does `proxy.ts` run on Node.js in Next.js 16, and what was the trouble with the Edge runtime?',
          explanation:
            'Middleware used to run on the Edge runtime: fast to start, but without many Node.js APIs, so many npm packages, database drivers and parts of auth libraries failed there. It also behaved differently from the rest of the app. The proxy now uses the same Node.js runtime by default, and the `runtime` option isn’t allowed in it. The old `middleware.ts` still works for Edge, but it’s deprecated.',
          options: [
            {
              text: 'Node.js can cache pages, while the Edge runtime couldn’t, so the proxy now caches every response',
            },
            {
              text: 'The Edge runtime was removed from all hosting platforms, so no other runtime is available anymore',
            },
            {
              text: 'Node.js starts much faster than the Edge runtime, so the proxy adds less time to every request',
            },
            {
              text: 'Edge lacked Node.js APIs, so packages broke; now the proxy runs like the rest of the app',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'nextjs-s20',
          guideHeading: 'Testing',
          text: 'How do you test a Server Component, a Server Action and a whole flow?',
          explanation:
            'Async Server Components are hard to render in unit tests, so keep logic out of them. Test the data layer and the code inside actions as plain functions, with a real test database where it matters. Test the whole flow end to end with Playwright against `next build` and `next start`, because caching and streaming behave differently in dev.',
          options: [
            {
              text: 'Only by hand in the browser, because Server Components can’t be called by any testing tool',
            },
            {
              text: 'Logic as plain functions, flows end to end on a production build, because dev behaves differently',
              isCorrect: true,
            },
            {
              text: 'Every component with snapshots in dev mode, because the production build can’t be started in tests',
            },
            {
              text: 'Only the Client Components, because Server Components and actions are tested by Next.js itself',
            },
          ],
        },
      ],
    },
    {
      name: 'Architecture',
      description: 'Choosing, structure, features, change',
      color: 'orange',
      guide: readGuide('nextjs/architecture'),
      questions: [
        {
          key: 'nextjs-a1',
          guideHeading: 'Next.js or Vite',
          text: 'Next.js, or React with Vite and a separate API like Quizgrid: what decides it?',
          explanation:
            'Next.js shines with pages that must be found and load fast: shops, content, marketing, where server rendering, caching and SEO matter. An app behind a login, with an API that other clients use too, is often simpler as a Vite app plus a normal backend: two clear parts, any host, and nothing to learn about server caching. Quizgrid is such an app.',
          options: [
            {
              text: 'Vite is always better, because Next.js can’t talk to a separate API and needs its own database inside of it',
            },
            {
              text: 'Public pages, SEO and fast first loads favor Next.js; an app behind a login with its own API often suits Vite',
              isCorrect: true,
            },
            {
              text: 'Next.js is always better, because Vite can’t build apps for production and only serves pages during development',
            },
            {
              text: 'The size of the team decides: one developer should use Vite, and from two developers on, Next.js is always needed',
            },
          ],
        },
        {
          key: 'nextjs-a2',
          guideHeading: 'A page with three speeds',
          text: 'A product page has a description that rarely changes, a price that changes every hour, and the user’s cart. How do you build it with Cache Components?',
          explanation:
            "Description: `'use cache'` with a long `cacheLife` and a tag, updated when somebody edits it. Price: `'use cache'` with `cacheLife('hours')`. Both are part of the prerendered shell. The cart reads cookies, so it sits in its own `<Suspense>` boundary and streams in per request. One page, three lifetimes, and none of them slows down the others.",
          options: [
            {
              text: 'Render the whole page per request, because one part with cookies makes all of the others dynamic as well',
            },
            {
              text: 'Build the description at build time, and load the price and the cart in the browser from an API route',
            },
            {
              text: 'Cache the whole page for one hour, and load the cart with `useEffect` after the page has been shown',
            },
            {
              text: 'Cache the description long and the price for an hour; the cart reads cookies and streams in `<Suspense>`',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'nextjs-a3',
          guideHeading: 'Where business logic lives',
          text: 'Where does business logic live in a Next.js app: in components, in Server Actions, or somewhere else?',
          explanation:
            'Put it in a server-only layer of plain functions, often called a data access layer: it checks rights, runs the rules and returns small objects. Components only render, and actions only read the form and call this layer. Then the rules are tested without React, and every page, action and Route Handler uses the same checks.',
          options: [
            {
              text: 'In Server Components, because they run on the server and can read the database next to the markup',
            },
            {
              text: 'In Client Components, because the rules must also work when the network is down for a while',
            },
            {
              text: 'In server-only functions that pages, actions and handlers call; components and actions stay thin',
              isCorrect: true,
            },
            {
              text: 'In Server Actions, because they are the only code in Next.js that is allowed to change any data',
            },
          ],
        },
        {
          key: 'nextjs-a4',
          guideHeading: 'One API for web and mobile',
          text: 'A web app and a mobile app need the same data. Server Actions, Route Handlers, or a separate API?',
          explanation:
            'Server Actions are tied to your React code: their ids change with each build, and they aren’t a public contract. The mobile app needs stable URLs, versions and documentation, so offer Route Handlers or a separate API. Both can call the same service layer. The web UI may still use actions for its own forms.',
          options: [
            {
              text: 'The web app’s HTML for both, because the mobile app can read the data from the rendered pages',
            },
            {
              text: 'Server Actions for both, because the mobile app can call them with the action id from the web build',
            },
            {
              text: 'A stable API for mobile as Route Handlers or a service; both call one layer, the web keeps actions',
              isCorrect: true,
            },
            {
              text: 'A separate database for each app, because one API can’t answer requests of two different clients',
            },
          ],
        },
        {
          key: 'nextjs-a5',
          guideHeading: 'Folders in a big app',
          text: 'How do you organize the folders of a big App Router project?',
          explanation:
            'Route groups like `(shop)` and `(admin)` sort routes and give them their own layouts without changing URLs. Folders starting with `_`, such as `_components`, are private and never become routes. Keep things used by one route next to it. Put shared features, the data layer and UI parts outside `app`, for example in `src/features`, so `app` stays a map of the URLs.',
          options: [
            {
              text: 'Route groups for areas, private `_folders` next to routes, and shared code outside of `app`',
              isCorrect: true,
            },
            {
              text: 'One folder per developer, so that people don’t change the same files at the same time',
            },
            {
              text: 'One folder per file type, such as all components in one place and all pages in another one',
            },
            {
              text: 'Everything inside `app`, because Next.js only compiles files that are placed inside this folder',
            },
          ],
        },
        {
          key: 'nextjs-a6',
          guideHeading: 'Hosting options',
          text: 'Vercel, your own Node server in Docker, or a static export: what does each one give, and what does it cost?',
          explanation:
            'Vercel supports everything at once, including the shell on its CDN, but you pay per use and depend on one platform. `next start` in Docker also supports all features, but you run the cache, the CDN, images and scaling yourself. A static export is just files on any cheap host, without anything that needs a server at request time.',
          options: [
            {
              text: 'Vercel: only static pages; Docker: only APIs; static: the full set of features without any server',
            },
            {
              text: 'All three support the same features at the same cost; they differ only in the region of the server',
            },
            {
              text: 'Vercel: all ready, at its price; Docker: all of it, but you run it; static: cheap, without a server',
              isCorrect: true,
            },
            {
              text: 'Vercel: for tests only; Docker: for small apps only; static: the one way to run Next.js in production',
            },
          ],
        },
        {
          key: 'nextjs-a7',
          guideHeading: 'Static export',
          text: "You set `output: 'export'`. What stops working?",
          explanation:
            'Everything that needs a server at request time: Server Actions, the proxy, cookies, rewrites, redirects and headers from the config, ISR, Draft Mode, dynamic routes without `generateStaticParams`, and image optimization with the default loader. Cache Components aren’t supported there yet either. What stays: pages rendered at build time and client-side code.',
          options: [
            {
              text: 'Nothing, because Next.js creates a small server inside the exported files that does the same work',
            },
            {
              text: 'Everything that needs a server at request time, such as actions, the proxy, cookies and ISR',
              isCorrect: true,
            },
            {
              text: 'Client Components, because a static site can’t run JavaScript in the browser of the visitor',
            },
            {
              text: 'Only images, because all other features work the same way when the files are served statically',
            },
          ],
        },
        {
          key: 'nextjs-a8',
          guideHeading: 'Several instances',
          text: 'You run three instances of your app behind a load balancer. What must they share?',
          explanation:
            'The same build, the same `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` and a `deploymentId` against version skew. A shared cache, for example Redis through a cache handler, so one instance doesn’t serve what another has already revalidated, and tag invalidations must reach all of them. Also check that the load balancer passes streaming through without buffering.',
          options: [
            {
              text: 'Only the database; everything else is stored in it, so the instances need nothing else in common',
            },
            {
              text: 'The same memory, through sticky sessions; each user always lands on the same one of the three',
            },
            {
              text: 'Nothing; Next.js finds the other instances by itself and syncs all its caches between them',
            },
            {
              text: 'The build, the encryption key, a deployment id, and a shared cache that learns about invalidations',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'nextjs-a9',
          guideHeading: 'Vercel and adapters',
          text: 'Which features tie you to Vercel, and what do build adapters change?',
          explanation:
            'All features run with `next start`, but some need infrastructure to shine: the shell served from a CDN while the rest streams, a durable cache shared across instances, and image optimization at scale. Vercel builds these in. Build adapters, still alpha in 16, let other platforms hook into the build output and offer the same. Count what you would have to rebuild yourself.',
          options: [
            {
              text: 'Server Components and Server Actions, which only run on Vercel; adapters translate them to plain JavaScript',
            },
            {
              text: 'The `next` package itself, which only installs on Vercel; adapters are a license for other platforms',
            },
            {
              text: 'None, because Vercel adds nothing that a static host can’t do; adapters are only used for tests',
            },
            {
              text: 'Features that need a CDN or a shared cache to work well; adapters let other platforms provide them',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'nextjs-a10',
          guideHeading: 'From Pages to App Router',
          text: 'How do you move a big app from the Pages Router to the App Router without stopping feature work?',
          explanation:
            'Both routers can live in one app, so move route by route. Start with simple pages, move shared UI and data functions to code both can use, and replace `getServerSideProps` with data loading in Server Components. One URL can’t exist in both routers. Moving between the two routers loads a full page, so move pages that link to each other together.',
          options: [
            {
              text: 'Route by route, with both routers side by side, starting with simple pages and shared code',
              isCorrect: true,
            },
            {
              text: 'By starting a new app, because code from the Pages Router can’t be reused in the App Router',
            },
            {
              text: 'All at once on a separate branch, because both routers can never run in the same app together',
            },
            {
              text: 'By renaming the `pages` folder to `app`, which converts all data functions automatically',
            },
          ],
        },
        {
          key: 'nextjs-a11',
          guideHeading: 'Upgrading Next.js',
          text: 'How do you upgrade to a new major version of Next.js safely?',
          explanation:
            'Read the upgrade guide and the list of breaking changes, then run the codemods, for example `npx @next/codemod upgrade`, or let an agent do it with `next upgrade`. Do it on a branch, one major at a time, with your tests and a check of the production build. Fix deprecation warnings before the upgrade, while they’re still warnings.',
          options: [
            {
              text: 'Wait until the next major comes out, then jump two versions at once, which saves one round of work',
            },
            {
              text: 'Follow the guide, run the codemods, one major at a time on a branch, with tests and a production build',
              isCorrect: true,
            },
            {
              text: 'Copy the code into a new project created with the new version, because codemods can’t change code',
            },
            {
              text: 'Change the version number and deploy, because new versions of Next.js never contain breaking changes',
            },
          ],
        },
        {
          key: 'nextjs-a12',
          guideHeading: 'Authentication',
          text: 'Auth.js, a hosted service, or your own sessions: what do you choose, and what must stay in your hands?',
          explanation:
            'A library or a hosted service saves you from writing password storage, OAuth and email links yourself, and a hosted one even runs it for you. Your own sessions are fine for simple cases. Whatever you choose, **authorization** stays yours: who may see which order, checked in your data layer. No provider knows your business rules.',
          options: [
            {
              text: 'Always a hosted service, which also checks all the rights inside of your database for each query',
            },
            {
              text: 'Always your own code, because libraries for login can’t be used together with Server Components',
            },
            {
              text: 'A library or service for login is fine; the rules on who may see and change what stay in your code',
              isCorrect: true,
            },
            {
              text: 'Always the cookies of the browser, which already know who the user is without any extra library',
            },
          ],
        },
        {
          key: 'nextjs-a13',
          guideHeading: 'Monorepos',
          text: 'A web app, an admin app and a shared UI library live in one repo. How do the Next.js apps share code?',
          explanation:
            'Use workspaces with npm, pnpm or yarn, often with Turborepo for builds and caching. The UI library is a package that both apps import by name. Next.js can compile such a package from source with `transpilePackages`, or you build it first. Shared code must not import from an app, only the other way round.',
          options: [
            {
              text: 'By publishing the shared code to npm after every change, because local packages aren’t supported',
            },
            {
              text: 'As workspace packages that both apps import, compiled with `transpilePackages` or built before',
              isCorrect: true,
            },
            {
              text: 'By copying the shared folder into both apps before each build, with a script that keeps them equal',
            },
            {
              text: 'By pointing both apps at the same `app` folder, which Next.js splits by the domain of the request',
            },
          ],
        },
        {
          key: 'nextjs-a14',
          guideHeading: 'Languages',
          text: 'How do you build `/en/...` and `/es/...` with the App Router?',
          explanation:
            'Put all pages under `app/[lang]/`. The proxy reads `Accept-Language` or a cookie and redirects `/` to `/es`. `generateStaticParams` returns the languages, so each version can be prerendered. Dictionaries are loaded on the server, and only the needed texts reach the browser. Don’t forget `lang` on `<html>` and alternate links for search engines.',
          options: [
            {
              text: 'A `[lang]` segment, a proxy that picks the language, and dictionaries that are loaded on the server',
              isCorrect: true,
            },
            {
              text: 'A setting in `next.config.ts` that turns on translation, which Next.js does with its own model',
            },
            {
              text: 'A copy of the whole `app` folder for each language, with a build for each copy of the site',
            },
            {
              text: 'One page that translates itself in the browser with an API, after the text in English has loaded',
            },
          ],
        },
        {
          key: 'nextjs-a15',
          guideHeading: 'A domain per customer',
          text: 'Every customer has their own domain. How does one Next.js app serve all of them?',
          explanation:
            'The proxy reads the `Host` header, finds the customer, and rewrites the request to an internal path such as `/[tenant]/...`, invisible to the user. Pages read the tenant from `params`, so caching works per customer. Keep the mapping fast, for example in a cache, and check in every query that data belongs to this tenant.',
          options: [
            {
              text: 'A different port per customer on one server, and the domain points to the port of that customer',
            },
            {
              text: 'A query parameter such as `?tenant=a` on each link, which the customer adds to their own domain',
            },
            {
              text: 'One deploy per customer, each with its own copy of the code and a domain set in its configuration',
            },
            {
              text: 'The proxy reads the host and rewrites to a path per customer; every query checks the tenant',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'nextjs-a16',
          guideHeading: 'Where state lives',
          text: 'Filters, the open tab, a draft: where does each kind of state belong in a Next.js app?',
          explanation:
            'Filters and the open tab belong in the URL: they survive a reload, can be shared, and the server can render them. A draft that isn’t sent yet is client state, perhaps saved in `localStorage`. Data from the database belongs on the server, loaded in Server Components. A global client store is needed less often than in a classic React app.',
          options: [
            {
              text: 'Filters and tabs in the URL, drafts in the browser, and data from the database on the server',
              isCorrect: true,
            },
            {
              text: 'All of them in cookies, so that the server knows the full state of the page on every request',
            },
            {
              text: 'All of them in a global store in the browser, so that every component can read and change them',
            },
            {
              text: 'All of them in the database, so that a user finds the same state on every device and browser',
            },
          ],
        },
        {
          key: 'nextjs-a17',
          guideHeading: 'Several apps in one site',
          text: 'When is it worth splitting one site into several Next.js apps (multi-zones)?',
          explanation:
            'Multi-zones put separate apps under one domain with rewrites, such as `/blog` and `/shop`. Each team builds and deploys on its own. The price: moving between zones loads a full page, shared layouts exist twice, and versions can drift. It pays off for big organizations with separate teams, not for one team with a big app.',
          options: [
            {
              text: 'When separate teams need separate deploys; moving between apps reloads, shared parts exist twice',
              isCorrect: true,
            },
            {
              text: 'When the site needs two languages, because each Next.js app can only render one language at a time',
            },
            {
              text: 'When the app has more than 100 pages, because one Next.js app can’t build more pages than this',
            },
            {
              text: 'Never, because two apps can’t share one domain, so the users would always see a different URL',
            },
          ],
        },
        {
          key: 'nextjs-a18',
          guideHeading: 'Many services behind one page',
          text: 'A page needs data from five services. Do Server Components call them directly, or do you put a layer in between?',
          explanation:
            'Next.js can be your backend-for-frontend: the services are called on the server, in parallel, and the browser makes one request. Put the calls into a server-only data layer, not directly into components, so timeouts, retries and auth live in one place. If mobile apps need the same combination, move it into its own BFF service.',
          options: [
            {
              text: 'Through a Route Handler per service, which the Server Components call back over HTTP each time',
            },
            {
              text: 'Through one Client Component per service, so that each service can fail on its own without the page',
            },
            {
              text: 'Directly from the browser to each service, so that the Next.js server has less work for each request',
            },
            {
              text: 'Through a server-only data layer, called in parallel; a separate BFF once other apps need it too',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'nextjs-a19',
          guideHeading: 'A/B tests',
          text: 'How do you run an A/B test without losing the static shell?',
          explanation:
            'If the page reads the experiment cookie, it becomes dynamic. Instead, let the proxy choose the variant, set the cookie, and rewrite to a prerendered version, for example `/home/a` or `/home/b`. Both variants stay static and come from the CDN. Keep the number of variants small, because each one is a separate page to build.',
          options: [
            {
              text: 'The page reads the cookie and renders the variant, which keeps it static as long as there are two',
            },
            {
              text: 'The browser loads both variants and hides one with CSS, which keeps the shell for both of them',
            },
            {
              text: 'The proxy picks the variant and rewrites to one of several prerendered versions of the page',
              isCorrect: true,
            },
            {
              text: 'The CDN picks a variant at random for each request, which needs no code in the application at all',
            },
          ],
        },
        {
          key: 'nextjs-a20',
          guideHeading: 'Long work',
          text: 'A form starts work that takes ten minutes, such as sending 1,000 emails. Server Action, `after()`, or a queue?',
          explanation:
            'A Server Action that runs ten minutes hits time limits and blocks the user’s other actions. `after()` is best-effort: a restart or a timeout loses the rest. Put a job into a queue and let a worker do it, with retries and progress. The action returns at once with a job id, and the page shows the status.',
          options: [
            {
              text: 'A Server Action, because the browser waits as long as needed and the user can watch the progress',
            },
            {
              text: 'A queue with a worker; the action only adds the job and returns, and the page shows the progress',
              isCorrect: true,
            },
            {
              text: '`after()`, because it keeps running until the work is done, even if the server is restarted',
            },
            {
              text: 'A `useEffect` in the browser, which sends one email per second while the user keeps the tab open',
            },
          ],
        },
      ],
    },
    {
      name: 'Performance',
      description: 'Bundles, images, server time, build',
      color: 'silver',
      guide: readGuide('nextjs/performance'),
      questions: [
        {
          key: 'nextjs-p1',
          guideHeading: 'Client boundaries',
          text: "You put `'use client'` at the top of a big layout. What does this do to the JavaScript in the browser?",
          explanation:
            "`'use client'` marks a border: this file and everything it imports become browser code. The layout and all its helpers ship to the browser, and they can’t read the database any more. Keep the layout a Server Component and put `'use client'` on small leaves like a menu button. Children passed as props can still be Server Components.",
          options: [
            {
              text: 'The layout and everything it imports become browser code; keep the border low, on small parts',
              isCorrect: true,
            },
            {
              text: 'The whole app becomes client-side, so Server Components below the layout stop working at all',
            },
            {
              text: 'The layout is sent twice, once as HTML and once as JSON, but none of its imports reach the browser',
            },
            {
              text: 'Nothing changes, because the directive only matters for components that use `useState` or effects',
            },
          ],
        },
        {
          key: 'nextjs-p2',
          guideHeading: 'Finding what is in the bundle',
          text: 'How do you find out which code ends up in the browser, and where it comes from?',
          explanation:
            "Run the bundle analyzer: `next build --analyze` since 16.5, or `next analyze`. It shows each route’s JavaScript and can trace why a module is included, through its chain of imports. Typical findings: a big library in a `'use client'` file, a whole icon set, or a date library with all its languages.",
          options: [
            {
              text: 'With the size of `node_modules`, because each package there is sent to the browser in full',
            },
            {
              text: 'With the Network tab only, because the names of the files show which packages they contain',
            },
            {
              text: 'With `npm ls`, which lists every package that is installed and sent to the browser by the app',
            },
            {
              text: 'With the build’s bundle analyzer, which shows each module and the imports that pulled it in',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'nextjs-p3',
          guideHeading: 'Loading code later',
          text: 'A small widget uses a big chart library. How do you load the library only when the widget is needed?',
          explanation:
            'Use `next/dynamic` (or `React.lazy`): the chart becomes its own chunk, loaded only when it renders. With `ssr: false`, it’s skipped on the server, which helps with libraries that need `window`. Show a placeholder of the same size, and load it when it comes into view or after a click.',
          options: [
            {
              text: 'Import the widget with `next/dynamic`, so the library is a separate chunk loaded only when needed',
              isCorrect: true,
            },
            {
              text: "Mark the widget with `'use server'`, so the library runs on the server and never reaches the browser",
            },
            {
              text: 'Put the library into `public` and load it with a `<script>` tag in the root layout of the app',
            },
            {
              text: 'Wrap the widget in `<Suspense>`, which removes every import inside it from the main bundle',
            },
          ],
        },
        {
          key: 'nextjs-p4',
          guideHeading: 'Preloading images',
          text: 'Which image gets `preload`, and what does the `sizes` prop do?',
          explanation:
            '`preload` (which replaced `priority` in Next.js 16) is for the LCP image above the fold, usually one per page: the browser starts loading it before it finds the `<img>`. Preloading many images makes them compete. `sizes` tells the browser how wide the image will be displayed, so it picks a smaller file from the `srcset`. Without it, an image with `fill` is assumed to be as wide as the screen.',
          options: [
            {
              text: 'The smallest image on the page; `sizes` lists the screens on which the image is shown at all',
            },
            {
              text: 'Images below the fold; `sizes` sets how many copies of the image the server creates at build time',
            },
            {
              text: 'The main image above the fold; `sizes` gives the shown width, so the browser picks a smaller file',
              isCorrect: true,
            },
            {
              text: 'Every image on the page; `sizes` sets the file size in kilobytes that the optimizer may produce',
            },
          ],
        },
        {
          key: 'nextjs-p5',
          guideHeading: 'Fonts without layout shift',
          text: 'Why does `next/font` prevent the page from jumping when the font arrives?',
          explanation:
            'Text first appears in a fallback font. If that font is wider or taller, the lines move when the real font arrives. `next/font` adjusts the fallback with `size-adjust` and similar settings so it takes up the same space. It also serves the font from your domain and preloads it, so it arrives earlier.',
          options: [
            {
              text: 'It turns the text into SVG at build time, so the page doesn’t need to load any font file',
            },
            {
              text: 'It loads the font before the HTML, so the browser always paints the text with the real font',
            },
            {
              text: 'It fits the fallback font to the same size, and serves the real font early from your domain',
              isCorrect: true,
            },
            {
              text: 'It hides the text until the font has loaded, so the user never sees a fallback font at all',
            },
          ],
        },
        {
          key: 'nextjs-p6',
          guideHeading: 'Third-party scripts',
          text: 'Analytics and a chat widget slow down every click. How do you load third-party scripts?',
          explanation:
            'Use `next/script` and choose when it loads: `afterInteractive` (the default) after hydration, `lazyOnload` when the browser is idle, which suits a chat widget. `beforeInteractive` is only for scripts that must run first. Each script still takes time on the main thread, so remove what nobody uses and measure INP before and after.',
          options: [
            {
              text: 'With `beforeInteractive` for all of them, so they are finished before the user can click anything',
            },
            {
              text: "With `'use server'` on each script, so that third-party code runs on the server instead of the browser",
            },
            {
              text: 'With a `<script>` tag in the `<head>` of the root layout, so it is cached by the browser for each page',
            },
            {
              text: 'With `next/script` and a late strategy such as `lazyOnload`; then remove what isn’t needed and measure',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'nextjs-p7',
          guideHeading: 'Finding a slow await',
          text: 'A page needs 3 seconds on the server. How do you find the slow `await`?',
          explanation:
            'In development, Request Insights (16.5) shows how long compiling, data fetching and rendering took for each request. In production, set up OpenTelemetry in `instrumentation.ts`: Next.js creates spans for rendering and `fetch`, and you add your own around database calls. Then you see the slow call, and whether calls wait for each other.',
          options: [
            {
              text: 'The bundle analyzer, which shows which `await` takes the longest at runtime on the server',
            },
            {
              text: 'A `console.time` around the whole page, which shows the slow call as soon as the total is too high',
            },
            {
              text: 'Request Insights in dev, and OpenTelemetry traces in production, with spans around each call',
              isCorrect: true,
            },
            {
              text: 'The Network tab of the browser, which shows each database call of the server as its own request',
            },
          ],
        },
        {
          key: 'nextjs-p8',
          guideHeading: 'The static shell and the first byte',
          text: 'What does a static shell give you for the first byte, compared with a page that is rendered completely on each request?',
          explanation:
            'The shell is ready before the request: a CDN sends it at once, so the first byte and first paint don’t depend on your data. A fully dynamic page must at least start rendering on the server, and without boundaries it waits for its slowest query. Streaming only helps if every layer in between passes the chunks on without buffering.',
          options: [
            {
              text: 'Nothing, because the first byte always waits until the slowest query of the page has finished',
            },
            {
              text: 'The shell comes from a CDN at once, so the first byte doesn’t wait for any data or server work',
              isCorrect: true,
            },
            {
              text: 'A smaller page, because the shell contains no CSS and loads all its styles after the content',
            },
            {
              text: 'A faster database, because the shell keeps its connection open between the requests of users',
            },
          ],
        },
        {
          key: 'nextjs-p9',
          guideHeading: 'Prefetching cost',
          text: 'A page has 50 links. What does prefetching cost, and what did Next.js 16 change about it?',
          explanation:
            'Each visible link may start a request, and for dynamic routes a render on the server. Next.js 16 downloads a shared layout only once for all links, fetches only parts that aren’t cached yet, and cancels prefetches when a link leaves the screen. You see more but smaller requests. For long lists of rarely clicked links, `prefetch={false}` is still right.',
          options: [
            {
              text: 'One request per page, because Next.js 16 bundles all prefetches of a page into a single download',
            },
            {
              text: 'Requests and server work per visible link; 16 shares layouts, loads only missing parts, cancels early',
              isCorrect: true,
            },
            {
              text: 'Nothing, because prefetching only reads from the cache of the browser and never calls the server',
            },
            {
              text: 'The full JavaScript of the app, because Next.js 16 prefetches every route as soon as the page loads',
            },
          ],
        },
        {
          key: 'nextjs-p10',
          guideHeading: 'Fetching the same URL twice',
          text: 'The layout and the page both call `fetch` for the same URL. Does the request run twice?',
          explanation:
            "No. During one render, Next.js memoizes `fetch` calls with the same URL and options, so the layout and the page share one request. This only lasts for that render: the next request fetches again, unless the data is cached with `'use cache'`. For database calls, the same effect needs React’s `cache`.",
          options: [
            {
              text: 'Yes, unless you pass `{ dedupe: true }` as the third argument to every single call of `fetch`',
            },
            {
              text: 'Yes, always twice, because the layout and the page are rendered on two different servers',
            },
            {
              text: 'No, and it is also never sent again for any later request, until the next deploy of the app',
            },
            {
              text: 'No, the same `fetch` is shared in one render; across requests it runs again unless cached',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'nextjs-p11',
          guideHeading: 'React Compiler',
          text: 'What does the React Compiler do in Next.js 16, and why isn’t it switched on by default?',
          explanation:
            'It memoizes components and values automatically at build time, so you need fewer `memo`, `useMemo` and `useCallback`. Support is stable since Next.js 16, but it’s off by default, because it runs through Babel and makes development and builds slower. Turn it on with `reactCompiler: true`, and measure both re-renders and build time.',
          options: [
            {
              text: 'It memoizes automatically; it is off by default because it uses Babel and makes builds slower',
              isCorrect: true,
            },
            {
              text: 'It turns Client Components into Server Components; it is off because it can change what users see',
            },
            {
              text: 'It removes unused components; it is off because it needs a license from the React team to run',
            },
            {
              text: 'It compiles React to WebAssembly; it is off because older browsers can’t run WebAssembly code',
            },
          ],
        },
        {
          key: 'nextjs-p12',
          guideHeading: 'Turbopack',
          text: 'Turbopack is the default since Next.js 16. What gets faster, and what can break?',
          explanation:
            'Builds and Fast Refresh get much faster, and 16.5 cut cold compile times again. What can break: a custom `webpack` function in the config, webpack loaders and plugins, because Turbopack doesn’t run them. Port them to Turbopack’s options, or keep webpack with `next build --webpack` until you can.',
          options: [
            {
              text: 'Pages load faster in the browser; CSS modules stop working because Turbopack can’t read them',
            },
            {
              text: 'Nothing changes in speed; only the name of the output folder changes from `.next` to `.turbo`',
            },
            {
              text: 'Builds and updates in development get faster; custom webpack config and plugins don’t apply any more',
              isCorrect: true,
            },
            {
              text: 'The server answers faster; TypeScript is no longer supported, so the code must be plain JavaScript',
            },
          ],
        },
        {
          key: 'nextjs-p13',
          guideHeading: 'Long builds',
          text: 'The build takes 20 minutes because of 50,000 product pages. What are your options?',
          explanation:
            'Don’t prerender everything. Return only the most visited products from `generateStaticParams`, for example the top 1,000. The rest are rendered on the first visit and kept for the next visitors. Also check that each page doesn’t query the database many times, and that the build machine has enough cores and memory.',
          options: [
            {
              text: 'Prerender only the most visited pages; render the rest on the first visit and keep them',
              isCorrect: true,
            },
            {
              text: "Remove the product pages from the build with `output: 'export'`, which skips every dynamic route",
            },
            {
              text: 'Render all pages in the browser instead, so the build doesn’t need to create any pages at all',
            },
            {
              text: 'Split the products into 50 separate apps, so that each build only has 1,000 pages to render',
            },
          ],
        },
        {
          key: 'nextjs-p14',
          guideHeading: 'Serverless cost',
          text: 'On a serverless platform, what makes a request expensive, and what makes it cheap?',
          explanation:
            'You pay for compute time, invocations and data transfer. Expensive: full server renders per request, slow data calls that keep the function waiting, cold starts, and large payloads. Cheap: a static shell from the CDN that never wakes a function, cache hits, and small streamed parts. More caching is usually the biggest lever.',
          options: [
            {
              text: 'Static pages cost the most, because the CDN charges more for files than functions do for renders',
            },
            {
              text: 'Server renders, waiting on slow calls and big payloads cost; CDN shells and cache hits are cheap',
              isCorrect: true,
            },
            {
              text: 'Every request costs the same, so only the number of pages in the app decides the size of the bill',
            },
            {
              text: 'Only the database decides the cost, because serverless functions are free for any amount of traffic',
            },
          ],
        },
        {
          key: 'nextjs-p15',
          guideHeading: 'Web Vitals on navigation',
          text: 'How do LCP and INP differ between a first visit and a client navigation?',
          explanation:
            'LCP is measured for the first load of a document. A client navigation doesn’t create a new document, so tools that follow the standard don’t record a new LCP for it. INP covers interactions across the whole visit, including the click that starts a navigation, so a slow transition hurts it. So a fast first page with slow navigations can still have poor INP.',
          options: [
            {
              text: 'Both are measured only for navigations, because the first load is counted as a separate metric',
            },
            {
              text: 'LCP is measured on every navigation; INP is only measured for the first click of a visit',
            },
            {
              text: 'LCP is measured for the first load; INP covers all interactions, including clicks that navigate',
              isCorrect: true,
            },
            {
              text: 'Both are measured only for the first load, so navigations never affect the Web Vitals of a page',
            },
          ],
        },
        {
          key: 'nextjs-p16',
          guideHeading: 'Image defaults',
          text: 'When do you switch off image optimization, and what did Next.js 16 change about image defaults?',
          explanation:
            'Use `unoptimized` for SVGs, tiny icons, and images that a CDN already optimizes, because a second round only costs time. Next.js 16 changed defaults: the allowed `qualities` are only `[75]`, optimized images are cached for 4 hours instead of 60 seconds, the 16 px size was removed, at most 3 redirects are followed, and local IP addresses are blocked.',
          options: [
            {
              text: 'For SVGs, icons and optimized images; 16 fixed quality at 75, caches 4 hours, limits redirects',
              isCorrect: true,
            },
            {
              text: 'For every image above the fold; 16 made all images lazy and removed the `width` and `height` props',
            },
            {
              text: 'For images from your own domain; 16 started optimizing only remote images and skips local ones',
            },
            {
              text: 'Never, because 16 made optimization free; it also added `qualities` up to 100 for every image',
            },
          ],
        },
        {
          key: 'nextjs-p17',
          guideHeading: 'Large data for the client',
          text: 'A Server Component passes 5,000 rows to a Client Component. What happens, and how do you fix it?',
          explanation:
            'All rows are serialized into the RSC payload, which is sent with the HTML, so the data travels at least once more than the markup. Then the browser parses and hydrates all of it. Paginate or filter on the server, send only the needed fields, and keep rendering in Server Components where no interaction is needed. Make only the interactive parts Client Components.',
          options: [
            {
              text: 'The build fails, because a Client Component may receive at most 1,000 items in one single prop',
            },
            {
              text: 'Nothing, because React sends only the rows that are visible and loads the others when you scroll',
            },
            {
              text: 'The rows are cached in the browser for a day, so the next visit doesn’t need to download them',
            },
            {
              text: 'All rows go into the page data and must be parsed; paginate, and send fewer fields and less markup',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'nextjs-p18',
          guideHeading: 'Cached Route Handlers',
          text: 'A `GET` Route Handler returns the same product list to everybody. How do you avoid running it on every request?',
          explanation:
            "With Cache Components, `GET` Route Handlers follow the same prerender model as pages. Put the data loading into a function with `'use cache'`, a `cacheLife` and a tag: the response can then be prerendered and revalidated like a page. A handler that reads the request, such as headers or cookies, runs at request time.",
          options: [
            {
              text: "Add `export const runtime = 'edge'`, which caches every Route Handler at the edge for one hour",
            },
            {
              text: "Load its data in a function with `'use cache'`, so it is prerendered and revalidated like a page",
              isCorrect: true,
            },
            {
              text: 'Rename it to `page.tsx`, because only pages can be cached, and Route Handlers always run fresh',
            },
            {
              text: 'Call it from a Client Component with `useEffect`, which stores the answer in the browser for all users',
            },
          ],
        },
        {
          key: 'nextjs-p19',
          guideHeading: 'Real user data',
          text: 'Which numbers do you collect from real users of a Next.js app, and how?',
          explanation:
            'Collect LCP, INP and CLS from real browsers, plus TTFB, split by page and device. In Next.js, `useReportWebVitals` sends them to your analytics, or a monitoring service does it for you. Lab tests on your fast laptop miss slow phones and networks. On the server, add traces and error rates, so you can link a slow page to its cause.',
          options: [
            {
              text: 'The number of page views only, because a page that is visited often must also be a fast one',
            },
            {
              text: 'LCP, INP, CLS and TTFB from real browsers by page and device, sent with `useReportWebVitals`',
              isCorrect: true,
            },
            {
              text: 'Only the Lighthouse score from the build, because real users produce numbers that vary too much',
            },
            {
              text: 'The size of the bundle per user, measured in the browser with the `Performance` tab of DevTools',
            },
          ],
        },
        {
          key: 'nextjs-p20',
          guideHeading: 'One component that changes the route',
          text: 'A route gets slower after you add one small component. How can a single component change how the whole route is rendered?',
          explanation:
            'If it reads `cookies()`, `headers()` or uncached data without its own `<Suspense>` boundary, it hands its waiting to the nearest boundary above it, perhaps a `loading.tsx` around the whole page. Then the page shows a skeleton until the component is done, and less is in the shell. Give it its own boundary, cache its data, or move the request read lower.',
          options: [
            {
              text: 'Each new component adds one request to the server, because components are loaded one by one',
            },
            {
              text: 'A new component clears the cache of the route, because the hash of the page changes with it',
            },
            {
              text: 'A component with more than 100 lines turns off prerendering, because the compiler stops at that size',
            },
            {
              text: 'Reading request data without its own boundary makes a higher boundary wait; give it its own boundary',
              isCorrect: true,
            },
          ],
        },
      ],
    },
  ],
};
