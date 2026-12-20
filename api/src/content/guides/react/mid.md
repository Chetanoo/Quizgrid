## Hooks in depth

### Rules of Hooks

Call hooks at the top level of a component or a custom hook. React matches each hook to its stored value by call order, so a hook inside an `if` would shift all the hooks after it.

The exception is `use`, which reads a promise or a context. You can call it inside conditions and loops.

### Don’t store what you can compute

```jsx
// Wrong: extra state, extra render, can get out of sync
const [fullName, setFullName] = useState('');
useEffect(() => setFullName(first + ' ' + last), [first, last]);

// Right: compute it during render
const fullName = first + ' ' + last;
```

### Race conditions in effects

The user types “re”, then “react”. If the response for “re” arrives last, it overwrites the right one. Ignore or abort the old request in the cleanup.

```jsx
useEffect(() => {
  const controller = new AbortController();
  fetchResults(query, { signal: controller.signal })
    .then(setResults)
    .catch(error => {
      if (error.name !== 'AbortError') setError(error);
    });
  return () => controller.abort();
}, [query]);
```

**Say this too:** in a real app you would use a query library or your framework’s data loading. They also handle caching, deduplication and retries.

### Stale closures

A function remembers the values from the render that created it. An effect with `[]` is created once, so it sees the first `count` forever.

```jsx
useEffect(() => {
  const timer = setInterval(() => console.log(count), 1000);
  return () => clearInterval(timer);
}, []); // logs the first count every time
```

- **Fix 1:** add `count` to the dependencies. The timer restarts on each change.
- **Fix 2:** read the value in a `useEffectEvent` function. The timer keeps running and always sees the latest value.
- If you only need to update state, an updater function such as `setCount(c => c + 1)` needs no dependency.

### Refs

A ref is a box that survives renders. Changing `ref.current` does not re-render, so the screen stays the same.

- Use a ref for DOM nodes, timer ids and other values the JSX doesn’t show.
- If the JSX shows the value, use state.
- Don’t read or write `ref.current` during render, except to initialise it once.
- In React 19, function components receive `ref` as a normal prop, so new code doesn’t need `forwardRef`.

### memo, useMemo and useCallback

| Tool                    | What it keeps                                          | When it helps                                                                           |
| ----------------------- | ------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| `memo(Component)`       | The last render, if every prop is equal by `Object.is` | The component is slow and often gets the same props                                     |
| `useMemo(fn, deps)`     | The result of `fn`                                     | The calculation is slow, or the result goes to a `memo` component or a dependency array |
| `useCallback(fn, deps)` | The function itself                                    | The function goes to a `memo` component or a dependency array                           |

`style={{ margin: 8 }}` creates a new object on every render, so `memo` always sees a changed prop. Move the object outside the component or memoize it.

**Trap:** `memo` doesn’t stop re-renders caused by the component’s own state or by a context it reads.

### Context

When the provider’s `value` changes, every component that reads that context re-renders. An inline `{{ user, setUser }}` is a new object each time the component holding the provider renders, so all readers re-render even if `user` is the same.

- Memoize the value object.
- Split it in two: one context for data, one for the setters, which never change.
- For values that change often, use a store where components subscribe to one slice.

### useReducer

Choose it when several values change together, when the next state depends on the previous one, or when many handlers repeat the same update logic. The reducer is a pure function, so you can test it without React. `dispatch` never changes between renders.

### Custom hooks

Custom hooks share logic, not state. Two components that call `useCounter()` get two separate counters. To share the value, lift the state up, or use context or a store.

### Reset state with a key

```jsx
<ProfileForm key={userId} userId={userId} />
```

A new key means a new component to React. It throws away the old state, including the state of all children.

## Errors, loading, forms and tests

### Error boundaries

| Caught                                            | Missed                                                     |
| ------------------------------------------------- | ---------------------------------------------------------- |
| Errors thrown while rendering                     | Errors in event handlers                                   |
| Errors thrown in effects and lifecycle methods    | Errors in async code: timers, promise callbacks            |
| Any of these, in any component below the boundary | Errors in the boundary itself, and during server rendering |

One exception: an error thrown inside `startTransition` from `useTransition` does reach the boundary. A boundary is still a class component, so most teams use the `react-error-boundary` package.

### lazy and Suspense

```jsx
const Chart = lazy(() => import('./Chart'));

<Suspense fallback={<Spinner />}>
  <Chart />
</Suspense>
```

`lazy` downloads the component’s code the first time it renders. Until it arrives, the nearest `Suspense` shows its fallback. If the download fails, the nearest error boundary handles it.

- Call `lazy` outside components. Inside, it creates a new component type on every render.
- If content already on screen suspends again, the fallback replaces it. Wrap the update in a transition to keep the old content visible.
- `Suspense` does not notice a fetch that you start in an effect.

### Forms with Actions

```jsx
const [state, formAction, isPending] = useActionState(
  async (previousState, formData) => {
    const error = await saveUser(formData.get('name'));
    return { error };
  },
  { error: null }
);

<form action={formAction}>...</form>
```

This replaces the handwritten `isLoading`, `error` and `result` state, the `preventDefault` call and the try/finally around them.

- `useFormStatus` gives a component inside the form the pending status, for example for a submit button.
- `useOptimistic` shows the expected result at once and returns to the real state when the Action ends.

### Focus in a dialog

A keyboard user opens a dialog. Three things must happen:

1. Focus moves into the dialog, so the keys act on it.
2. Tab can’t reach the page behind it while it is open.
3. After closing, focus goes back to the button that opened it. Otherwise the user starts again at the top of the page.

The `<dialog>` element does all three when you open it with `showModal()`. It also closes on Escape, and it makes the rest of the page **inert**: nothing there can be clicked or focused.

```jsx
function Dialog({ open, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return (
    <dialog ref={ref} onClose={onClose}>
      {children}
    </dialog>
  );
}
```

- `aria-modal="true"` only tells screen readers that the rest is hidden. It moves no focus.
- A `<div>` with a dark background does none of this. Libraries such as Radix or React Aria add it for you.
- The dialog focuses its first focusable element. In “Delete this file?”, make that the safe button.

### Testing components

Test what the user sees and does.

```jsx
test('shows an error for a wrong password', async () => {
  const user = userEvent.setup();
  render(<LoginForm />);
  await user.type(screen.getByLabelText(/email/i), 'ann@example.com');
  await user.type(screen.getByLabelText(/password/i), 'wrong');
  await user.click(screen.getByRole('button', { name: /log in/i }));
  expect(await screen.findByRole('alert')).toBeInTheDocument();
});
```

- Find elements by role or label. This also checks basic accessibility.
- Fake the network, for example with MSW, and leave your own hooks real.
- Avoid testing state variables, class names, or how many times a hook ran. Those tests break on refactoring and miss real bugs.

## Check yourself

Say the answer out loud, then open it.

- An effect depends on an object created during render. What happens?

  The object is new on every render, so the effect runs after every render. Create the object inside the effect, or depend on its simple fields instead.

- A memo component still re-renders. Name three reasons.

  Its own state changed, a context it reads changed, or a prop is a new object, array, function or JSX element each time.

- A click handler throws. The page stays up and the error boundary shows nothing. Why?

  Error boundaries don’t catch errors in event handlers. Use try/catch there, and put the error into state.

- Why is a key better than an effect for resetting a form?

  With an effect, the form first renders with the old values and then renders again. You also have to remember every field. A key resets everything in one step, children included.

- Where would you keep a timer id, and why?

  In a ref. It must survive renders, but nothing on screen depends on it.
