Start every performance answer with measuring. Interviewers listen for that before any fix.

## Measure first

### Core Web Vitals

| Metric                         | Measures                                             | Good           |
| ------------------------------ | ---------------------------------------------------- | -------------- |
| LCP, Largest Contentful Paint  | Loading: when the biggest element appears            | 2.5 s or less  |
| INP, Interaction to Next Paint | Response: delay between an action and the next frame | 200 ms or less |
| CLS, Cumulative Layout Shift   | Stability: how much the page jumps                   | 0.1 or less    |

A page passes when it meets all three at the 75th percentile of visits, with mobile and desktop measured separately ([web.dev](https://web.dev/articles/vitals)).

### Lab and field data

Lighthouse is a lab test: one load, one device, no real clicks. Field data comes from real users with slow phones, full carts and long sessions. A normal Lighthouse run can’t measure INP, because nobody interacts with the page. It reports Total Blocking Time as a substitute.

### Before you change code

1. Ask who is affected: which page, device, country, and action.
2. Check field data to confirm it and to see how many users it hits.
3. Reproduce it on a production build with CPU and network throttling. Development builds are always slower.
4. Record a profile and write down the number you want to improve.

### Which tool answers what

| Question                           | Tool                                                                                                                  |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Which component rendered, and why? | React DevTools Profiler                                                                                               |
| What blocks the main thread?       | Chrome Performance panel. Since React 19.2 it also shows [React tracks](https://react.dev/blog/2025/10/01/react-19-2) |
| What is in the bundle?             | A bundle analyzer                                                                                                     |
| What loads late or in sequence?    | Network panel                                                                                                         |
| What keeps memory?                 | Memory panel, heap snapshots                                                                                          |

## Find the cause, then fix it

| Symptom                    | Look at first                               | Usual fix                                               |
| -------------------------- | ------------------------------------------- | ------------------------------------------------------- |
| Typing lags                | Profiler: what re-renders on each key press | Move state down, split components, defer the heavy part |
| Scrolling a long list lags | Number of DOM nodes                         | Virtualize or paginate                                  |
| Slow first load            | Bundle size, LCP element                    | Split code, fix the LCP image                           |
| Click responds late        | Performance panel: long tasks               | Do less work, split it, move it to a worker             |
| Page jumps                 | Layout shift entries                        | Reserve space                                           |
| Slower over time           | Heap snapshots                              | Clean up timers, listeners and caches                   |

### What triggers a re-render

Three things: the component’s own state changed, its parent rendered, or a context it reads changed. State inside its custom hooks and a store it subscribes to count as its own state.

A prop change is not a trigger on its own. Props change only because the parent rendered, and by default a child renders with its parent even if its props are the same. `memo` lets it skip that.

### Fix re-renders without memo

```jsx
// Slow: each key press renders HeavyTable
function Page() {
  const [query, setQuery] = useState('');
  return (
    <>
      <input value={query} onChange={e => setQuery(e.target.value)} />
      <HeavyTable />
    </>
  );
}
```

- **Move state down:** put the input and its state into a `SearchBox` component. `Page` no longer renders on typing.
- **Pass children:** keep the state in a wrapper and pass `<HeavyTable />` as `children`. The wrapper renders, but it receives the same element, so React skips the table.

### When memoization doesn’t help

- A prop is new on every render, so the comparison always fails.
- The component is cheap. The comparison costs about as much as the render.
- The props really do change almost every time.

It also adds code to read, and a missing dependency gives you an old value. With React Compiler you rarely write it by hand.

### Long lists

Virtualization renders only the visible rows plus a few extra. 10,000 rows become about 30 DOM nodes. It breaks browser search with Ctrl+F, complicates rows of different heights, and needs extra care for screen readers. Pagination is often the simpler answer.

### Bundle size

Run a bundle analyzer, then go from the largest item down:

1. Two libraries that do the same job, or two versions of one library.
2. Whole libraries imported for one function, and unused language files.
3. Heavy parts that few people open: editors, charts, maps. Load them with `lazy`.

Split by route first, then by heavy widgets. Splitting hurts when the chunks are tiny, when you split what the user sees first, or when one spinner leads to the next. Load the chunk early, for example on hover, to hide the delay.

### LCP: the hero image is slow

Check in this order:

1. **Server response:** a slow first byte delays everything.
2. **Discovery:** is the image in the HTML, or does JavaScript or CSS add it later?
3. **Priority:** remove `loading="lazy"` and add `fetchPriority="high"`.
4. **Size:** AVIF or WebP, and `srcset` for small screens.
5. **Render delay:** CSS or JavaScript that blocks the image from showing after it has loaded.

### INP: a click responds late

The delay has three parts. Record the click in the Performance panel to see which one is large.

| Part         | Typical cause                          | Fix                                                       |
| ------------ | -------------------------------------- | --------------------------------------------------------- |
| Input delay  | Another long task is running           | Split long tasks, delay third-party scripts               |
| Processing   | Too much work in the handler or render | Show feedback first, put the heavy update in a transition |
| Presentation | Large DOM, heavy layout                | Virtualize, simplify the DOM                              |

### CLS: the page jumps

- **Images and video:** set `width` and `height`, or `aspect-ratio`.
- **Fonts:** preload them and choose a fallback font with similar size.
- **Banners and ads:** reserve the space, or show them over the page.

### Request waterfalls

A parent fetches, shows a spinner, then renders a child that starts its own fetch. Each level waits for the one above it.

- Start all requests together in the route loader, or with `Promise.all`.
- Fetch in Server Components, close to the database.
- Prefetch when the user hovers a link.

### Memory leaks

Suspect timers, event listeners, subscriptions without cleanup, and caches or arrays that only grow. To confirm, take a heap snapshot, repeat one action ten times, take another, and compare. Objects that grow by ten are your leak.

### Keep it fast

- A bundle size limit in CI that fails the build.
- Lighthouse in CI for the main pages.
- Web Vitals from real users, with an alert on the 75th percentile.

## Check yourself

Say the answer out loud, then open it.

- A child gets exactly the same props, and its parent renders. Does the child render?

  Yes, by default. It skips only if it is wrapped in memo, if React Compiler optimised it, or if the parent passes the very same JSX element again.

- Why can't Lighthouse report INP?

  INP needs real interactions, and a normal Lighthouse run only loads the page. Total Blocking Time is the lab substitute.

- You split every component into its own chunk, and the app feels slower. Why?

  Many small requests, each with its own delay and spinner, and some wait for others. Split by route and by heavy widgets instead.

- The hero image has loading="lazy". What is the problem?

  The browser waits for layout before it requests the image, so LCP gets worse. Lazy loading is for images below the first screen.

- You wrap a slow update in a transition. Is the work faster now?

  No. The same work happens, but React can interrupt it, so clicks and typing stay responsive.
