Architecture questions have no single right answer. Name the trade-off, pick one side, and say when you would change your mind.

## Where state lives

Ask these questions in order, and stop at the first yes:

| Question                                | Where it lives                                            |
| --------------------------------------- | --------------------------------------------------------- |
| Can you compute it from other data?     | Nowhere. Compute it during render                         |
| Does it come from the server?           | Query cache, for example TanStack Query                   |
| Should a link or a refresh keep it?     | URL: filters, sorting, page, selected tab                 |
| Does one component use it?              | Local state: `useState` or `useReducer`                   |
| Do only a few nearby components use it? | Their closest common parent                               |
| None of these                           | Context if it rarely changes, a store if it changes often |

Most “global state” turns out to be server data or URL state. Once those two move out, what is left is usually small.

## The decisions you will be asked about

### Server data is a cache

The server owns the data, and your copy can be out of date. That makes it different from a modal flag, which only your app knows about. A query library gives you:

- one cache entry per key, shared by all components
- one request when several components ask at once
- background refresh, retries, loading and error status
- invalidation after a change, so lists update themselves

### Context or a store

|                   | Context                       | Store                                        |
| ----------------- | ----------------------------- | -------------------------------------------- |
| Good for          | Theme, language, current user | Data that changes often or has many readers  |
| Who re-renders    | Every reader, on any change   | Only components whose selected slice changed |
| Use outside React | No                            | Yes                                          |

Zustand is small and needs little code. Redux Toolkit fits a large team that wants strict patterns and a full history of actions.

### Rendering strategies

| Strategy      | HTML is made                                             | Good for                                          | Cost                                  |
| ------------- | -------------------------------------------------------- | ------------------------------------------------- | ------------------------------------- |
| CSR           | In the browser                                           | Apps behind a login                               | Slow first view, weak SEO             |
| SSG           | At build time                                            | Marketing pages, docs                             | A rebuild for each change             |
| ISR           | At build time, then refreshed on a schedule or on demand | Large catalogues                                  | Some users see slightly old data      |
| SSR           | On every request                                         | Personal pages that need SEO or a fast first view | Server load, slower first byte        |
| Streaming SSR | On every request, sent in parts                          | Pages with one slow section                       | More complex loading and error states |

One company can need several of them: SSG for the marketing pages, CSR or streaming SSR for a dashboard behind a login, and ISR for a shop with 100,000 products. Build the popular products in advance and the rest on first visit.

### Folder structure

Group by feature once the app has more than a few screens. A change then stays in one folder instead of five.

```text
src/
  app/            routes, providers
  features/
    orders/       api, components, hooks, index.ts
    billing/
  shared/         ui kit, utils, api client
```

### Boundaries between features

- Imports go one way: `app` → `features` → `shared`.
- A feature exposes only its `index.ts`. Nobody imports from deeper inside.
- Enforce it with a lint rule or with separate packages in a monorepo. A rule that lives only in a document gets broken.

### Component APIs

A component with fourteen boolean props allows 16,384 combinations, and most make no sense. Use composition for content and one `variant` prop for looks.

```jsx
// Before
<Card hasHeader hasFooter isPrimary isCompact showIcon ... />

// After
<Card variant="primary">
  <Card.Header icon={<Star />}>Plan</Card.Header>
  <Card.Body>...</Card.Body>
</Card>
```

### The data layer

Component → query hook → API client → validation and mapping. The component receives your app’s own model, never the raw response.

Validate the response at the edge, for example with Zod, and map it to your model. When the backend renames a field, you change one file. Generating types from OpenAPI catches many changes at build time.

### Tokens in the browser

| Place             | Strength                 | Weakness                                        |
| ----------------- | ------------------------ | ----------------------------------------------- |
| `localStorage`    | Simple                   | Any injected script can read and steal it       |
| Memory            | Gone when the tab closes | Lost on refresh, so you need a refresh flow     |
| `HttpOnly` cookie | JavaScript can’t read it | Needs CSRF protection, starting with `SameSite` |

The usual default is an `HttpOnly`, `Secure`, `SameSite` cookie. An injected script can still act as the user while the page is open, so you must prevent XSS as well.

### XSS

React escapes strings in JSX. It does not protect you when you:

- pass user content to `dangerouslySetInnerHTML` without a sanitizer such as DOMPurify
- put user input into `href` or `src` without checking it (React 19 blocks `javascript:` URLs, but not links to bad sites)
- write to the DOM through a ref
- load third-party scripts

Add a Content Security Policy as a second layer. React 19.3 also supports Trusted Types.

### Micro-frontends

They solve a people problem: several teams that must release independently. You pay with duplicated dependencies, version conflicts, an uneven look, and harder local setup and debugging. For one or two teams, choose a single app with strong module boundaries.

### Error boundaries in a large app

Use three levels: the whole app, each route, and each risky widget. A broken chart then hides only the chart. Show a short message and a Retry button, and send the error to your monitoring tool.

### Test strategy

- **Unit:** pure logic such as reducers, formatting and calculations.
- **Integration:** the largest group. Real components with a fake network.
- **End-to-end:** a few critical flows, such as login and payment. They are slow and break more easily.

### Migrating a legacy app

1. Add a safety net: end-to-end tests for the main flows, and error monitoring.
2. Move the build from Create React App to Vite or a framework. [CRA was deprecated in February 2025](https://react.dev/blog/2025/02/14/sunsetting-create-react-app).
3. Upgrade React step by step. Version 18.3 warns about what 19 removes.
4. Write new code in the new style, and convert old files when you change them anyway. Class components still work, so don’t rewrite them for fashion.
5. Add lint rules that block new legacy code, and track how much is left.

### A frontend design question

Follow the same order each time: requirements, data flow, state, rendering, failure cases, measuring. For example, a live dashboard with 5,000 orders and 50 updates a second:

- **Data flow:** load a snapshot, then receive updates over a WebSocket. Collect them and apply them in batches a few times a second, not one by one.
- **State:** orders in a store by id, so one changed order updates one row. Filters in the URL, so people can share them.
- **Rendering:** virtualize the 5,000 rows. Run heavy sorting in a worker or on the server.
- **Failure:** number the messages. If one is missing after a reconnect, load the snapshot again. Show clearly when data is old.
- **Measuring:** track INP and the delay between a server event and the screen.

## Check yourself

Say the answer out loud, then open it.

- A team keeps all API responses in Redux. What would you ask them?

  How they handle stale data, duplicate requests and refetching after a change. If they wrote that by hand, a query library replaces most of it.

- A dashboard behind a login has no SEO needs. Is SSR still worth it?

  Maybe. It can give a faster first view on slow devices. If users keep the app open all day, the first load matters less, and CSR is simpler to run.

- Feature A needs one helper from feature B. What are the options?

  Move the helper to shared if it is generic. If it belongs to B, export it from B’s index file. If A and B keep needing each other, the border between them is probably in the wrong place.

- An HttpOnly cookie stops token theft. Does it stop XSS damage?

  No. The injected script can’t read the cookie, but it can send requests from the page, and the browser attaches the cookie to them.

- When would you say no to micro-frontends?

  When one or two teams own the app, or when the real problem is messy module boundaries. Splitting the deployment doesn’t fix those.
