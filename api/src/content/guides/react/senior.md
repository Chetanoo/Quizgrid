## Rendering internals

### From setState to pixels

1. `setState` puts the update in a queue and gives it a priority.
2. React schedules a render. Clicks and typing come before transitions.
3. **Render phase:** React calls your components and compares the new tree with the old one. A transition render can be paused, restarted or thrown away.
4. **Commit phase:** React applies all DOM changes in one go, sets refs and runs `useLayoutEffect`. This cannot be interrupted.
5. The browser paints.
6. `useEffect` runs, usually after the paint. After a click or a key press, React may run it before.

### When state is kept or lost

State belongs to a position in the tree, not to the component’s name.

- Same type in the same position: React keeps the state and updates the props.
- Different type, or different `key`: React removes the old subtree and its state, then mounts a new one.

**Trap:** a component defined inside another component is a new type on every render. Its state and focus are lost each time. Define components at the top level of the file.

### Fiber

A fiber is React’s internal record for one component instance. It holds the type, props, state, hooks, and links to its parent, child and sibling.

Before React 16, rendering was one deep recursive call that could not stop. With linked fibers, React can work in small units, pause, and continue later. Transitions and concurrent rendering are built on this.

### Purity and concurrent rendering

A pure component returns the same JSX for the same props, state and context, and changes nothing outside itself. React may call a component several times or discard the result. An impure render then does its side effect twice, or for a screen nobody saw.

### useTransition, useDeferredValue and debounce

| Tool               | What it does                                         | Use it when                                       |
| ------------------ | ---------------------------------------------------- | ------------------------------------------------- |
| `useTransition`    | Marks an update as not urgent, gives you `isPending` | You own the code that sets the state              |
| `useDeferredValue` | Gives you a copy of a value that lags behind         | You only receive the value, for example as a prop |
| Debounce           | Waits a fixed time before doing anything             | You want fewer network requests                   |

The first two keep typing smooth while a heavy render happens in the background. They don’t make the render itself faster, and they don’t reduce requests.

**Trap:** don’t put the update of a controlled input’s own value inside a transition. The input must update at once.

### useLayoutEffect

It runs after the DOM changes but before the paint. Use it to measure an element and correct its position, such as a tooltip. With `useEffect`, the user may see the wrong position first. It blocks painting, so keep it short.

### External stores and tearing

Tearing means two components show different values of the same store on one screen. It can happen when the store changes while a render is paused.

`useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)` checks the snapshot again before commit. If it changed, React renders again synchronously, so every component shows the same value.

**Trap:** `getSnapshot` must return the same reference while the data is unchanged. Returning a new object each time causes an endless loop.

## Server rendering and recent React

In December 2026, the current version is 19.3 ([all versions](https://react.dev/versions)).

### Hydration mismatches

The server sends HTML. In the browser, React renders the same components and attaches event handlers to that HTML. The first browser render must match what the server produced.

| Cause                                          | Fix                                                                                      |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Dates, random numbers, locale formatting       | Pass the value from the server, or render it after hydration. For ids, use `useId`       |
| `window` or `localStorage` read during render  | Skip the server for that component with `use(browser())`, or read the value in an effect |
| Invalid HTML, such as a `<div>` inside a `<p>` | Fix the markup. The browser rewrites it before React sees it                             |

`use(browser())` is new in [React 19.3](https://react.dev/blog/2026/09/09/react-19-3). On the server it suspends, so the HTML contains the nearest `Suspense` fallback.

### Server Components and SSR

|                                | Server Component                    | Client Component                                     |
| ------------------------------ | ----------------------------------- | ---------------------------------------------------- |
| Where it runs                  | Only on the server or at build time | In the browser, and on the server for the first HTML |
| Its code in the JS bundle      | No                                  | Yes                                                  |
| State, effects, event handlers | No                                  | Yes                                                  |
| Direct database access         | Yes                                 | No                                                   |

SSR turns components into HTML for a faster first view, and their code still goes to the browser. Server Components never send their code.

`'use client'` marks a border between modules. That file and everything it imports go into the browser bundle. It does **not** mean “browser only”.

### Passing props across the border

- **Works:** strings, numbers, plain objects, arrays, dates, promises, JSX, Server Functions.
- **Fails:** ordinary functions, such as an `onClick` handler, and instances of your own classes.
- A Client Component can’t import a Server Component, but it can receive one as `children`.

### Server Functions are public endpoints

Anyone can send a request to a `'use server'` function. Hiding the button protects nothing. Inside the function, check who the user is, check their permission, and validate every argument.

Keep React itself updated too. In December 2025 a flaw in Server Components allowed remote code execution without login. It was [fixed in 19.0.1, 19.1.2 and 19.2.1](https://react.dev/blog/2025/12/03/critical-security-vulnerability-in-react-server-components), and more fixes followed.

### React Compiler

The compiler runs at build time and adds memoization for you. [Version 1.0](https://react.dev/blog/2025/10/07/react-compiler-1) came out in October 2025 and supports React 17 and later.

- **New code:** let the compiler do it. Keep `useMemo` and `useCallback` for precise control, such as a value used in effect dependencies.
- **Existing code:** leave the memoization in place, or remove it only with careful testing. Removing it can change what the compiler produces.
- The compiler relies on the Rules of React, so impure components are a problem. The React hooks lint plugin reports them.

### useEffectEvent

It lets an effect read the latest props and state without re-running when they change. It arrived in [React 19.2](https://react.dev/blog/2025/10/01/react-19-2).

```jsx
const onConnected = useEffectEvent(() => {
  showNotification('Connected!', theme);
});

useEffect(() => {
  const connection = connect(roomId);
  connection.on('connected', () => onConnected());
  return () => connection.disconnect();
}, [roomId]); // a theme change does not reconnect
```

It is a mistake to use it only to silence the dependency lint rule. If the effect should react to a value, that value is a dependency.

### Activity

| Way to hide                | State | DOM               | Effects      |
| -------------------------- | ----- | ----------------- | ------------ |
| `<Activity mode="hidden">` | Kept  | Kept, not visible | Cleaned up   |
| `{isOpen && <Panel />}`    | Lost  | Removed           | Cleaned up   |
| `display: none`            | Kept  | Kept, not visible | Keep running |

Activity fits tabs and “back” navigation. It can also prepare a screen the user will probably open next, because React renders hidden content at low priority.

### View Transitions

`<ViewTransition>` is stable since 19.3. It animates elements that enter, leave, change or move. It reacts only to updates inside `startTransition`, to a `Suspense` reveal, or to `useDeferredValue`. A plain `setState` does not animate.

## Check yourself

Say the answer out loud, then open it.

- Which phase can React interrupt, and which can't it?

  It can interrupt the render phase of a transition. It never interrupts the commit phase, so the user never sees a half-updated DOM.

- Does useTransition reduce the number of API requests while typing?

  No. It only changes the priority of rendering. Use a debounce, or cancel old requests.

- An input inside a component loses focus after every key press. What do you look for?

  A component defined inside another component, or a key that changes on every render. Both make React mount a new input each time.

- Can a Client Component appear in the HTML the server sends?

  Yes. With SSR, Client Components also render on the server to produce the first HTML. Then they hydrate in the browser.

- A video keeps playing after the user switches tabs inside an Activity. Why?

  Activity hides the DOM but keeps it, and a video element keeps playing on its own. Pause it in an effect cleanup, because Activity does run cleanups when it hides.
