## How React updates the screen

1. **Trigger:** the first mount, or a call to a state setter.
2. **Render:** React calls your component and gets new JSX.
3. **Commit:** React updates only the DOM nodes that are different.
4. **Effects:** the browser paints, then `useEffect` runs.

When an event or an effect sets state, the cycle starts again. Your code runs in Render, and the DOM changes only in Commit.

Most junior and mid questions come back to this cycle. When you are stuck, ask which step the question is about.

## Components, props and state

### JSX

JSX is syntax for describing UI. The build tool turns it into function calls that return plain objects, called React elements. Creating an element does not touch the DOM.

```jsx
<Button color="red">Save</Button>

// becomes, roughly:
jsx(Button, { color: 'red', children: 'Save' })
```

### Props and state

|                             | Props                   | State                              |
| --------------------------- | ----------------------- | ---------------------------------- |
| Who owns it                 | The parent              | The component itself               |
| Can the component change it | No, props are read-only | Yes, through the setter            |
| Typical use                 | Configure a child       | Remember something between renders |

### State is a snapshot

Each render sees its own fixed values. A setter asks for the next render; it does not change the variable you already have.

```jsx
// count is 0
setCount(count + 1); // "set it to 1"
setCount(count + 1); // "set it to 1" again
setCount(count + 1); // next render shows 1

// With an updater function, three calls give 3:
setCount(c => c + 1);
```

- React batches all updates from one handler into a single render.
- Logging state right after setting it prints the old value, because the variable belongs to the current render.

### Never mutate state

React compares the old and new state with `Object.is`. If you change a field and pass the same object back, React sees no change and can skip the render.

```jsx
// Wrong: same object
user.age = 31;
setUser(user);

// Right: new object, new array
setUser({ ...user, age: 31 });
setItems(items.filter(item => item.id !== id));
```

**Trap:** spread copies one level only. For nested data, copy every level that you change.

### Keys in lists

A `key` tells React which item is which between renders. Use a stable id from your data, unique among siblings.

- **Index as key** breaks when rows are added, removed or reordered. Delete row 0, and the old row 1 gets key 0, along with the state and typed text of the deleted row.
- **`Math.random()` as key** recreates every row on every render.
- Index is acceptable only for a list that never changes order and whose rows hold no state.

### Conditional rendering

`a && b` returns `a` when `a` is falsy. React prints nothing for `false`, `null` and `undefined`, but it does print `0`.

```jsx
{items.length && <List />}      // prints 0 when empty
{items.length > 0 && <List />}  // prints nothing when empty
```

### Event handlers

`onClick={save}` passes the function. `onClick={save()}` calls it during render and passes its result. If `save` sets state, you get an endless render loop. To pass an argument, write `onClick={() => save(id)}`.

### Sharing state

Move the state up to the closest common parent. Pass the value down as a prop, and pass a callback for changes. Data goes down, events go up.

## Forms and first effects

### Controlled and uncontrolled inputs

|                     | Controlled                                                    | Uncontrolled                                  |
| ------------------- | ------------------------------------------------------------- | --------------------------------------------- |
| Who holds the value | React state                                                   | The DOM                                       |
| Code                | `value` + `onChange`                                          | `defaultValue`, read with a ref or `FormData` |
| Good for            | Live validation, formatting, fields that depend on each other | Simple forms that only need values on submit  |

File inputs are always uncontrolled.

**Trap:** a `value` that starts as `undefined` and later becomes a string triggers a warning about switching from uncontrolled to controlled. Start with `''`.

### What an effect is for

An effect keeps your component in sync with something outside React: a timer, a connection, a browser API. It is not the place to handle a click or to compute a value.

| Dependencies | When the effect runs                               |
| ------------ | -------------------------------------------------- |
| None given   | After every render that commits                    |
| `[]`         | After the first mount                              |
| `[id]`       | After the first mount, then each time `id` changes |

### Cleanup

Return a function that undoes the setup. React calls it before the effect runs again and when the component unmounts.

```jsx
useEffect(() => {
  const timer = setInterval(tick, 1000);
  return () => clearInterval(timer);
}, []);
```

Without cleanup, the timer keeps running after the component is gone, and every re-run adds one more.

### Strict Mode runs effects twice

In development, Strict Mode mounts the component, cleans it up, and mounts it again. It does this to expose missing cleanup. Production runs the effect once. The fix is correct cleanup, not a ref that blocks the second run.

## Check yourself

Say the answer out loud, then open it.

- Does calling a setter change the variable in the current function?

  No. The variable is a snapshot for this render. The new value appears in the next render.

- You render a component function. Has the DOM changed yet?

  No. Render only produces new JSX. React changes the DOM in the commit step, and only where something is different.

- Why is Math.random() worse than an index as a key?

  Every render gives every row a new key, so React destroys and recreates all of them. Inputs lose focus and text each time.

- When does the cleanup function run?

  Before the effect runs again because a dependency changed, and once more when the component unmounts.

- You need to send a request when the user clicks Buy. Effect or event handler?

  Event handler. The request happens because of the click, not because the component appeared on screen.
