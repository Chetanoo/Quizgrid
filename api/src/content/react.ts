import { readGuide } from './guides.ts';
import type { TopicContent } from './types.ts';

// Texts use inline Markdown: `code`, **bold** and [links](https://example.com).
export const react: TopicContent = {
  slug: 'react',
  name: 'React',
  sections: [
    {
      name: 'Junior',
      description: 'Components, state, lists, first effects',
      color: 'blue',
      guide: readGuide('react/junior'),
      questions: [
        {
          key: 'react-j1',
          guideHeading: 'JSX',
          text: 'What is JSX, and what does it become at build time?',
          explanation:
            'The build tool turns JSX into `jsx()` calls. They return React elements, which are plain objects that describe the UI. No DOM node exists until React commits, so it is neither an HTML string nor a `document.createElement` call.',
          options: [
            {
              text: 'An HTML template that the browser parses and turns into DOM nodes when the component loads',
            },
            {
              text: 'Syntax for describing UI that becomes function calls returning plain objects',
              isCorrect: true,
            },
            {
              text: 'A string of HTML that React inserts into the page with `innerHTML` after each render',
            },
            { text: 'Syntax that becomes direct calls to `document.createElement`' },
          ],
        },
        {
          key: 'react-j2',
          guideHeading: 'Props and state',
          text: 'Props and state: who owns each, and which one can a component change?',
          explanation:
            'Props come from the parent and are read-only. State belongs to the component, which changes it through the setter. To change a prop’s value, a child calls a function the parent passed down, and the parent updates its own state.',
          options: [
            {
              text: 'The component owns both, and it can change props and state through their setters',
            },
            {
              text: 'The parent owns both, and the component can change only the props it receives from it',
            },
            {
              text: 'The component owns props, the parent owns state, and neither can be changed after mount',
            },
            {
              text: 'The parent owns props, the component owns state, and it can change only its state',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'react-j3',
          guideHeading: 'State is a snapshot',
          text: '`count` is 0. One click handler calls `setCount(count + 1)` three times. What does the next render show, and why?',
          explanation:
            'Inside this render `count` is always 0, so each call says “set it to 1”. React does not ignore the repeated calls. It processes all three, and each one gives 1.',
          options: [
            { text: '1, because `count` is 0 in all three calls', isCorrect: true },
            { text: '3, because React applies the calls one after another' },
            { text: '1, because React ignores repeated setter calls in one handler' },
            { text: '0, because the calls cancel each other out' },
          ],
        },
        {
          key: 'react-j4',
          guideHeading: 'State is a snapshot',
          text: 'With `const [count, setCount] = useState(0)`, one click handler calls `setCount(count + 1)` three times. How do you change it so the count goes up by 3?',
          explanation:
            'An updater function receives the latest queued value, so three calls give 1, 2, 3. A timeout doesn’t help, because each callback still closes over the old `count` of 0. `setCount` returns nothing to await. Calling `setCount(count + 3)` once also works.',
          options: [
            { text: 'Put `await` before each `setCount` call' },
            { text: 'Write `count = count + 3` and then call `setCount(count)`' },
            { text: 'Call `setCount(c => c + 1)` three times', isCorrect: true },
            { text: 'Wrap each call in its own `setTimeout`' },
          ],
        },
        {
          key: 'react-j5',
          guideHeading: 'State is a snapshot',
          text: "You call `setName('Ann')` and log `name` on the next line. Why does it print the old value?",
          explanation:
            'State is a snapshot. The setter asks for a new render and never changes the variable you already have. Waiting doesn’t help either: this function keeps the old value forever. If you need the new value now, store it in a local variable first.',
          options: [
            {
              text: '`name` is a constant of the current render, and the new value exists only in the next one',
              isCorrect: true,
            },
            {
              text: 'The setter returns a promise, and the new value is available only after that promise resolves',
            },
            {
              text: 'React updates the `name` variable only after the browser has painted the next frame on screen',
            },
            { text: '`console.log` shows a cached copy of the variable' },
          ],
        },
        {
          key: 'react-j6',
          guideHeading: 'Never mutate state',
          text: '`user.age = 31; setUser(user);` changes nothing on screen. What is wrong, and how do you fix it?',
          explanation:
            'React compares the old and new state with `Object.is`. The reference is the same, so React can skip the render. A new object fixes it. React doesn’t freeze your state: the mutation worked, but React never learned about it.',
          options: [
            {
              text: 'The setter runs too early in the click handler; call it inside `useEffect` after the change is made',
            },
            {
              text: 'React can’t see changes in nested fields of an object; keep `age` in its own ref and read it from there',
            },
            {
              text: 'The state object is frozen in development; call `structuredClone` before every read and write',
            },
            {
              text: 'React gets the same object, so it sees no change; pass a new object with `{ ...user, age: 31 }`',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'react-j7',
          guideHeading: 'Keys in lists',
          text: 'Why do list items need a `key`, and what makes a good one?',
          explanation:
            'With stable keys React can match old rows to new ones and keep their state and DOM. `Math.random()` is unique, but it changes on every render, so every row is recreated. A key must be unique only among its siblings.',
          options: [
            {
              text: 'It sets the order in which the rows appear; use an increasing number',
            },
            {
              text: 'It tells React which item is which between renders; use a stable id from the data',
              isCorrect: true,
            },
            {
              text: 'It only hides a console warning; any unique value works, even `Math.random()`',
            },
            {
              text: 'It becomes the `id` attribute of each DOM node; it must be unique in the whole app',
            },
          ],
        },
        {
          key: 'react-j8',
          guideHeading: 'Keys in lists',
          text: 'A list uses the array index as `key`. You delete the first row, and the text typed in the inputs lands on the wrong rows. Why?',
          explanation:
            'Every remaining row moves up one index. React sees keys 0 to n-1 again, keeps those rows with their state, and removes the last one. The keys are still unique, so there is no duplicate. They just point to different data. Use an id from the data.',
          options: [
            {
              text: 'The array got shorter, so React cleared every input and filled them again in a random order',
            },
            { text: 'Two rows now have the same key, so React mixes them up' },
            {
              text: 'The second row now has key 0, so React gives it the state of the deleted row',
              isCorrect: true,
            },
            {
              text: 'The inputs lost their `onChange` handlers after the delete, so typing goes to the old rows',
            },
          ],
        },
        {
          key: 'react-j9',
          guideHeading: 'Conditional rendering',
          text: '`{items.length && <List />}` prints a 0 when the list is empty. Why, and what is the fix?',
          explanation:
            'When the left side is falsy, `&&` returns it as it is. React prints nothing for `false`, `null` and `undefined`, but it prints `0`. A comparison gives a real boolean. A ternary with `null` works too.',
          options: [
            {
              text: 'React prints every falsy value, including false and null; return an empty string instead',
            },
            {
              text: '`List` renders the length of its `items` prop when it is empty; add a check inside `List`',
            },
            { text: '`&&` turns 0 into the text “0”; use `||` instead' },
            {
              text: '`&&` returns the 0, and React prints numbers; write `items.length > 0 && <List />`',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'react-j10',
          guideHeading: 'Event handlers',
          text: 'What is the difference between `onClick={save}` and `onClick={save()}`?',
          explanation:
            '`save()` runs while React renders, not on click. If it sets state, you get “Too many re-renders”. To pass an argument, wrap it: `onClick={() => save(id)}`. With `onClick={save}`, React does pass the event to `save`.',
          options: [
            {
              text: 'The first passes the function; the second calls it during render and passes its result',
              isCorrect: true,
            },
            {
              text: 'They do the same thing on click, but the second form is the one that lets you pass arguments',
            },
            { text: 'The first runs once; the second runs on every click' },
            {
              text: 'The first calls `save` without the event object; the second calls it with the event as its argument',
            },
          ],
        },
        {
          key: 'react-j11',
          guideHeading: 'Controlled and uncontrolled inputs',
          text: 'What makes a text input controlled, and when would you leave it uncontrolled?',
          explanation:
            'A controlled input takes its `value` from state, and `onChange` updates that state. An uncontrolled input keeps the value in the DOM, and you read it with a ref or `FormData`. Live validation and formatting are reasons to control it.',
          options: [
            {
              text: 'It has an `onChange` handler; leave it uncontrolled when the form needs validation on every key press',
            },
            {
              text: 'It has a ref; leave it uncontrolled when the value must be formatted while typing',
            },
            {
              text: 'React state sets its `value`; leave it uncontrolled in a simple form that reads values only on submit',
              isCorrect: true,
            },
            {
              text: 'It sits inside a `<form>` element; leave it uncontrolled when the form has no submit button at all',
            },
          ],
        },
        {
          key: 'react-j12',
          guideHeading: 'Sharing state',
          text: 'Two sibling components need the same value. Where should the state live?',
          explanation:
            'Lift the state up. The parent holds the value and passes it down with a callback for changes. Two synced copies can get out of step and cost an extra render. A global store works, but it is too much for two neighbours.',
          options: [
            { text: 'In both, with an effect that copies changes from one to the other' },
            { text: 'In their closest common parent, passed down as props', isCorrect: true },
            { text: 'In the first sibling, which passes it to the second through a ref' },
            { text: 'In a global store, so that neither sibling has to own it' },
          ],
        },
        {
          key: 'react-j13',
          guideHeading: 'What an effect is for',
          text: 'When does an effect run with no dependency array, with `[]`, and with `[id]`?',
          explanation:
            'No array means “run after every render”: more exactly, after every render that reaches the screen. An empty array means “after mount only”. `[id]` runs after mount too, which people often forget. Effects never run before the first render, because the DOM isn’t there yet.',
          options: [
            { text: 'Never runs on its own; runs once on mount; runs on every render' },
            { text: 'Once on mount; on every render; when `id` changes, not on mount' },
            { text: 'After every render; before the first render; when `id` changes' },
            {
              text: 'After every render; after mount; after mount and when `id` changes',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'react-j14',
          guideHeading: 'Cleanup',
          text: 'An effect starts `setInterval` and never clears it. What goes wrong, and what should the effect return?',
          explanation:
            'React knows nothing about your timer, so it can’t stop it for you. The cleanup function runs before the effect runs again and on unmount. Returning the timer id does nothing: React expects a function.',
          options: [
            {
              text: 'The timer survives unmount, and each re-run adds another; return a function that calls `clearInterval`',
              isCorrect: true,
            },
            {
              text: 'The timer stops after the first render, and every later render needs a new one; return the timer id',
            },
            {
              text: 'React throws an error when the component unmounts while a timer is still running; return `null` from the effect',
            },
            {
              text: 'Nothing goes wrong: React tracks the timers a component starts and clears them on unmount; return nothing',
            },
          ],
        },
        {
          key: 'react-j15',
          guideHeading: 'Strict Mode runs effects twice',
          text: 'In development, with `<StrictMode>` around the app, your effect runs twice on mount. Is it a bug?',
          explanation:
            'This happens only in development. If the second run breaks something, the cleanup is missing or incomplete. Fix the cleanup. Don’t block the second run with a ref, because that hides the real problem.',
          options: [
            {
              text: 'Yes, the component is rendered twice in the tree by mistake, often by a duplicated route',
            },
            {
              text: 'No, Strict Mode mounts, cleans up and mounts again to reveal missing cleanup',
              isCorrect: true,
            },
            {
              text: 'Yes, the dependency array is wrong, so React runs the effect again right after mount',
            },
            { text: 'No, effects run twice on mount in production as well' },
          ],
        },
      ],
    },
    {
      name: 'Mid',
      description: 'Hooks, context, forms, testing',
      color: 'teal',
      guide: readGuide('react/mid'),
      questions: [
        {
          key: 'react-m1',
          guideHeading: 'Rules of Hooks',
          text: 'Why can’t you call a hook inside a condition or a loop? Which React API is the exception?',
          explanation:
            'React doesn’t know your variable names. It knows “first hook, second hook, third hook”. If one is skipped, all later hooks read the wrong value. `use`, which reads a promise or a context, may be called in conditions and loops.',
          options: [
            { text: 'Conditions run outside render; `useRef` is the exception' },
            { text: 'It makes every render slower to schedule; `useMemo` is the exception' },
            {
              text: 'React matches hooks to stored values by call order; `use` is the exception',
              isCorrect: true,
            },
            {
              text: 'React matches hooks to stored values by their variable names; `useContext` is the exception',
            },
          ],
        },
        {
          key: 'react-m2',
          guideHeading: 'Don’t store what you can compute',
          text: '`fullName` is kept in state, and an effect updates it when the first or last name changes. What is the better version?',
          explanation:
            'If you can compute a value from props or state, it isn’t state. The effect version renders once with the old name and then again with the new one. A ref would avoid the extra render, but it still leaves two copies to keep in sync.',
          options: [
            {
              text: "Compute it during render: `const fullName = first + ' ' + last`",
              isCorrect: true,
            },
            {
              text: 'Keep the state, but update it in `useLayoutEffect` so the screen never shows the old name',
            },
            { text: 'Keep it in a ref, so changing it doesn’t cause an extra render' },
            { text: 'Wrap the setter in `useCallback`' },
          ],
        },
        {
          key: 'react-m3',
          guideHeading: 'Race conditions in effects',
          text: 'An effect fetches results for `query`. The user types fast, and old results replace newer ones. How do you fix it?',
          explanation:
            'The cleanup runs before the effect runs for the next `query`, so it is the right place to cancel the old request. A debounce sends fewer requests, but two slow responses can still arrive in the wrong order. A query library solves this for you.',
          options: [
            { text: 'Remove `query` from the dependency array so the effect runs only once' },
            { text: 'Put the results in a ref instead of state' },
            {
              text: 'Add a debounce to the input, so the responses always arrive in the order they were sent',
            },
            {
              text: 'Abort or ignore the previous request in the effect’s cleanup',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'react-m4',
          guideHeading: 'Stale closures',
          text: 'An interval started in an effect with `[]` always logs the first value of `count`. Why? Name two fixes.',
          code: 'useEffect(() => {\n  const timer = setInterval(() => {\n    console.log(count);\n  }, 1000);\n  return () => clearInterval(timer);\n}, []);',
          explanation:
            'This is a stale closure. The effect ran once, so its callback sees only the first render’s values. With `count` as a dependency the timer restarts on each change. With `useEffectEvent` one timer keeps running and reads the latest value.',
          options: [
            {
              text: '`setInterval` copies its arguments at start; pass `count` as the third argument, or switch to `setTimeout`',
            },
            {
              text: 'The callback closes over the first render’s `count`; add `count` to the dependencies, or read it in `useEffectEvent`',
              isCorrect: true,
            },
            {
              text: 'React pauses state updates while a timer is running; wrap the log in `flushSync`, or start the timer inside a transition',
            },
            {
              text: 'Strict Mode keeps the first timer alive; turn Strict Mode off, or keep a ref so that the effect body runs only once',
            },
          ],
        },
        {
          key: 'react-m5',
          guideHeading: 'Refs',
          text: 'When do you use a ref instead of state? What happens on screen when a ref changes?',
          explanation:
            'A ref survives renders but never causes one. Use it for DOM nodes, timer ids and similar values. If the user should see the value, it must be state, no matter how often it changes.',
          options: [
            {
              text: 'For values that change very often; the screen updates after a short delay, in a batch',
            },
            {
              text: 'For values the JSX doesn’t show, such as timer ids; nothing happens on screen',
              isCorrect: true,
            },
            {
              text: 'For values shared between several components; all of them re-render on a change',
            },
            { text: 'For large objects; only the component with the ref re-renders' },
          ],
        },
        {
          key: 'react-m6',
          guideHeading: 'memo, useMemo and useCallback',
          text: 'Without React Compiler: what does `memo` compare, and why does passing `style={{ margin: 8 }}` defeat it?',
          explanation:
            'The comparison is shallow: one `Object.is` check per prop. Two objects with the same content are still two different objects. Move the style outside the component or memoize it.',
          options: [
            { text: 'The rendered HTML of the component; inline styles always change that HTML' },
            { text: 'Props, deeply; it can’t compare CSS values' },
            {
              text: 'Each prop, by `Object.is`; the object is new on every render',
              isCorrect: true,
            },
            { text: 'Only primitive props; it ignores objects, so it always re-renders' },
          ],
        },

        {
          key: 'react-m8',
          guideHeading: 'Context',
          text: 'Without React Compiler, a context provider gets `value={{ user, setUser }}` inline. What re-renders, when, and how do you reduce it?',
          explanation:
            'The inline object is new on each render, so React sees a changed value and re-renders all readers. Context has no selectors: a component that needs only `setUser` re-renders too. That is why splitting data and setters helps.',
          options: [
            {
              text: 'The whole app, on every state change anywhere below the provider; move the provider to the root so that it renders only once',
            },
            { text: 'Only components that read `user`, when `user` changes; nothing to reduce' },
            {
              text: 'Every child of the provider, when it mounts; wrap the children in `Suspense`',
            },
            {
              text: 'Every component that reads the context, each time the provider’s component renders; memoize the value or split the context',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'react-m9',
          guideHeading: 'useReducer',
          text: 'When would you pick `useReducer` over several `useState` calls?',
          explanation:
            'A reducer puts all the update rules in one pure function that you can test without React. It is still local state, so it doesn’t share anything by itself. You need context or a store for that.',
          options: [
            {
              text: 'When the state must be shared by many components in different parts of the app',
            },
            {
              text: 'When updates must not cause a render, such as counters that run in the background',
            },
            {
              text: 'When several values change together and many handlers repeat the same update logic',
              isCorrect: true,
            },
            {
              text: 'When the state is loaded from an API and has to be refetched from time to time',
            },
          ],
        },
        {
          key: 'react-m10',
          guideHeading: 'Custom hooks',
          text: 'Two components call the same custom hook, `useCounter()`, which keeps the count in `useState`. Do they share the count?',
          explanation:
            'Calling a custom hook is like pasting its code into the component. Each component gets its own `useState`. To share the count, lift it up, or put it in context or a store.',
          options: [
            { text: 'Yes, the hook’s module is loaded once, so its state lives in one place' },
            { text: 'No, each call has its own state; only the logic is shared', isCorrect: true },
            { text: 'Yes, but only if both components have the same parent' },
            { text: 'No, unless both components are wrapped in `memo` with the same props' },
          ],
        },
        {
          key: 'react-m11',
          guideHeading: 'Reset state with a key',
          text: 'How do you reset all state inside `<ProfileForm>` when `userId` changes, without an effect?',
          explanation:
            'A different key means a different component to React, so it mounts a new one with fresh state, including all children. The initial value of `useState` is used only on the first render, so a changed `userId` would be ignored.',
          options: [
            { text: 'Wrap `ProfileForm` in `memo` so it renders again with new props' },
            { text: 'Pass `userId` as the initial value of each `useState`' },
            { text: 'Call `forceUpdate` in the parent when `userId` changes' },
            { text: 'Render it as `<ProfileForm key={userId} />`', isCorrect: true },
          ],
        },
        {
          key: 'react-m12',
          guideHeading: 'Error boundaries',
          text: 'Which errors does an error boundary catch, and which does it miss?',
          explanation:
            'It also misses its own errors and errors during server rendering. For event handlers, use try/catch and put the error into state. One exception: an error thrown inside `startTransition` from `useTransition` reaches the boundary.',
          options: [
            {
              text: 'It catches errors in rendering and effects below it; it misses event handlers and `setTimeout` callbacks',
              isCorrect: true,
            },
            {
              text: 'It catches all errors below it, including click handlers; it misses only failed network requests',
            },
            { text: 'It catches errors in event handlers; it misses errors in rendering' },
            { text: 'It catches its own errors and its children’s; it misses errors in effects' },
          ],
        },
        {
          key: 'react-m13',
          guideHeading: 'lazy and Suspense',
          text: 'What do `lazy` and `Suspense` do together? What does the user see while the code loads for the first time?',
          explanation:
            'The nearest `Suspense` above shows its `fallback` until the code arrives. `lazy` knows nothing about scrolling: it starts when React first renders the component. If the download fails, an error boundary handles it, not `Suspense`.',
          options: [
            {
              text: '`lazy` delays data fetching, `Suspense` caches it; the user sees the old data',
            },
            {
              text: '`lazy` renders when the component scrolls into view, `Suspense` reserves space; the user sees an empty box',
            },
            {
              text: '`lazy` loads a component’s code on first render, `Suspense` waits for it; the user sees the fallback',
              isCorrect: true,
            },
            {
              text: '`lazy` loads the code after the page is idle, `Suspense` hides errors while it loads; the user sees nothing',
            },
          ],
        },
        {
          key: 'react-m14',
          guideHeading: 'Forms with Actions',
          text: 'What does `useActionState` return, and which handwritten form code does it replace?',
          explanation:
            'It returns `[state, formAction, isPending]`. Your action gets the previous state and the `FormData`, and what it returns becomes the new state. So return expected errors, such as a taken name: they become state. A thrown error goes to the nearest error boundary. Showing an optimistic value is the job of `useOptimistic`.',
          options: [
            {
              text: 'The form’s current field values, their errors, and a setter for each field; it replaces one `useState` per input',
            },
            { text: 'A ref to the form and its errors; it replaces `FormData`' },
            {
              text: 'The optimistic value and a rollback function for failed requests; it replaces a cache of server data',
            },
            {
              text: 'The last result, an action for the form, and a pending flag; it replaces manual loading, error and result state',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'react-m15',
          guideHeading: 'Testing components',
          text: 'How would you test a login form with React Testing Library? What would you avoid testing?',
          explanation:
            'Test what the user sees and does, and fake only the network. Tests tied to state or hook calls break when you refactor, even if the form still works. Big snapshots get updated without anyone reading them.',
          options: [
            {
              text: 'Set the component’s state directly and check the new state; avoid clicking any buttons',
            },
            {
              text: 'Find fields by label, type, click, and check the visible result; avoid internal state and hook calls',
              isCorrect: true,
            },
            { text: 'Take a snapshot of the whole form; avoid checking any text' },
            {
              text: 'Mock every hook and check how often each one was called; avoid rendering children in the test',
            },
          ],
        },
        {
          key: 'react-m16',
          guideHeading: 'Focus in a dialog',
          text: 'A modal dialog opens after a button click. Where should keyboard focus be while it is open and after it closes, and what gives you this without extra code?',
          explanation:
            'A keyboard user must be able to act on the dialog at once, must not Tab into the page behind it, and must land where they were after closing, or they start again at the top. `showModal()` moves focus inside, makes the rest of the page inert, closes the dialog on Escape and returns focus to the element that had it before. `aria-modal` only tells screen readers about the dialog; it moves no focus.',
          options: [
            {
              text: 'On the page behind it, so keyboard users can still reach everything; the dialog is announced by itself',
            },
            {
              text: 'Inside the dialog while it is open, then at the top of the page; `autoFocus` on the dialog does both',
            },
            {
              text: 'Inside the dialog while it is open, then back on the button; `<dialog>` with `showModal()` does both',
              isCorrect: true,
            },
            {
              text: 'Inside the dialog while it is open, then back on the button; `aria-modal="true"` on a `<div>` does both',
            },
          ],
        },
      ],
    },
    {
      name: 'Senior',
      description: 'Rendering, server, concurrency',
      color: 'sand',
      guide: readGuide('react/senior'),
      questions: [
        {
          key: 'react-s1',
          guideHeading: 'From setState to pixels',
          text: 'Walk through what usually happens between a `setState` call and the pixels changing.',
          explanation:
            'Render calculates the new tree, commit changes the DOM, and `useLayoutEffect` runs before the browser paints. `useEffect` usually runs after the paint, but React may run it earlier after a click or a key press. A strong answer adds that only the render phase can be interrupted.',
          options: [
            { text: 'Queue the update, commit, render, paint, layout effects, effects' },
            { text: 'Queue the update, render, paint, commit, effects, layout effects' },
            { text: 'Queue the update, render, commit, effects, paint, layout effects' },
            {
              text: 'Queue the update, render, commit, layout effects, paint, effects',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'react-s2',
          guideHeading: 'When state is kept or lost',
          text: 'How does React decide whether to keep or destroy a component’s state between two renders?',
          explanation:
            'State belongs to a place in the tree. A different type or key at that place removes the whole subtree and its state. Changed props never reset state. This is also why a component defined inside another component loses its state: it has a new type on every render.',
          options: [
            {
              text: 'It compares the component’s props with the last ones; if equal, the state stays',
            },
            {
              text: 'It checks the position in the tree, the type and the key; if all match, the state stays',
              isCorrect: true,
            },
            { text: 'It keeps state as long as the component’s file is loaded' },
            {
              text: 'It compares the old and new DOM; if the tag at that place is the same, the state stays',
            },
          ],
        },
        {
          key: 'react-s3',
          guideHeading: 'useLayoutEffect',
          text: 'A tooltip is measured in `useEffect` and visibly jumps into place. Why, and what do you use instead?',
          explanation:
            '`useLayoutEffect` runs after the DOM changes and before the paint. You can measure and correct the position, and the user sees only the final result. It blocks painting, so use it only for this kind of work.',
          options: [
            {
              text: 'The browser paints the first position before the effect runs; use `useLayoutEffect`',
              isCorrect: true,
            },
            {
              text: 'The effect runs before the DOM node exists, so the size is 0; use `useRef` instead',
            },
            {
              text: 'State updates inside effects are applied one frame late; wrap them in `flushSync`',
            },
            { text: 'The effect runs twice in production; use `useMemo`' },
          ],
        },
        {
          key: 'react-s4',
          guideHeading: 'Fiber',
          text: 'What is Fiber, and what did it make possible?',
          explanation:
            'Before React 16, rendering was one recursive call that could not stop. Fibers are linked records, so React can work in small units and pause between them. It all still happens on the main thread. Diffing existed before Fiber.',
          options: [
            {
              text: 'A separate thread in the browser for React; it made rendering run in parallel with your code',
            },
            {
              text: 'A copy of the DOM kept in memory; it made diffing the old and new tree possible for the first time',
            },
            {
              text: 'React’s internal record per component; it made rendering work that can pause and continue',
              isCorrect: true,
            },
            { text: 'A build step; it made components compile to faster code' },
          ],
        },
        {
          key: 'react-s5',
          guideHeading: 'Purity and concurrent rendering',
          text: 'Why must components be pure during render? What can break in concurrent rendering if they aren’t?',
          explanation:
            'A paused or restarted render calls your component again. If it sends an analytics event or changes a global array during render, that happens too many times. Side effects belong in event handlers and effects. React doesn’t use parallel threads for rendering.',
          options: [
            { text: 'Impure components can’t use hooks; the app fails to compile' },
            {
              text: 'React caches the output of every render; an impure component fills the memory with copies that never match the screen',
            },
            {
              text: 'Renders run in parallel threads, so two components can write to the same variable at once and one of the values gets lost',
            },
            {
              text: 'React may call a component several times or discard the result; side effects repeat or belong to a screen nobody saw',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'react-s6',
          guideHeading: 'useTransition, useDeferredValue and debounce',
          text: 'Compare `useTransition`, `useDeferredValue` and a debounce. When do you use each?',
          explanation:
            'The first two lower the priority of a render, so typing stays smooth. They have no fixed delay, and they don’t reduce the number of requests. A debounce waits a fixed time and then does the work once.',
          options: [
            {
              text: 'A transition when you own the state update, a deferred value when you only receive the value, a debounce to send fewer requests',
              isCorrect: true,
            },
            {
              text: 'A transition for animations, a deferred value for forms, a debounce for rendering',
            },
            { text: 'All three delay work by a fixed time; pick the one with the shortest code' },
            {
              text: 'A transition to send fewer requests, a deferred value to cache their responses, a debounce to make slow components render less often',
            },
          ],
        },
        {
          key: 'react-s7',
          guideHeading: 'View Transitions',
          text: 'In React 19.3, you wrap a panel in `<ViewTransition>`, but toggling it with a plain `setState` animates nothing. Why?',
          explanation:
            'React animates updates that are marked as not urgent. A plain `setState` is urgent, so it applies at once. `<ViewTransition>` became stable in [React 19.3](https://react.dev/blog/2026/09/09/react-19-3) and uses the browser’s View Transition API, so no library is needed.',
          options: [
            { text: 'It needs an animation library to be installed' },
            {
              text: 'It animates only when the page URL changes; move the panel to its own route and navigate to it instead of setting state',
            },
            {
              text: 'It reacts only to transitions, `Suspense` reveals and deferred values; wrap the update in `startTransition`',
              isCorrect: true,
            },
            { text: 'It works only inside Server Components' },
          ],
        },
        {
          key: 'react-s8',
          guideHeading: 'External stores and tearing',
          text: 'What is tearing, and how does `useSyncExternalStore` prevent it?',
          explanation:
            'React can pause a render, and an external store can change during that pause. Some components then read the old value and some the new one. React’s own state doesn’t have this problem. One trap: `getSnapshot` must return the same reference while the data is unchanged.',
          options: [
            {
              text: 'The DOM and the server HTML show different values after hydration; it throws the server HTML away and renders the page again in the browser',
            },
            {
              text: 'Components on one screen show different values of the same store; it checks the store again and renders synchronously if it changed',
              isCorrect: true,
            },
            {
              text: 'The screen flickers between two frames while the store updates; it delays every update until the next paint',
            },
            { text: 'A component unmounts while a request is running; it cancels the request' },
          ],
        },
        {
          key: 'react-s9',
          guideHeading: 'Hydration mismatches',
          text: 'Name three common causes of a hydration mismatch and a fix for each.',
          explanation:
            'A mismatch means the first browser render differs from the server’s HTML. So the cause is always something that gives a different result in the two places. Since React 19.3, `use(browser())` skips the server for one component. For ids, use `useId`.',
          options: [
            {
              text: 'Dates or random values, browser APIs in render, invalid HTML nesting; pass the value from the server, skip the server there, fix the markup',
              isCorrect: true,
            },
            {
              text: 'Slow network, large images, missing keys; add a CDN, compress images, add keys',
            },
            {
              text: 'Missing `memo`, inline objects, a large context value; memoize the components, the values and the providers',
            },
            {
              text: 'Effects without cleanup, stale closures, race conditions; add cleanup functions, complete the dependency arrays, and cancel old requests',
            },
          ],
        },
        {
          key: 'react-s10',
          guideHeading: 'Server Components and SSR',
          text: "Does `'use client'` mean the component never renders on the server? Explain how Server Components differ from SSR.",
          explanation:
            "`'use client'` marks the border where code starts going into the browser bundle. With SSR, those components still render once on the server for the first HTML, and then hydrate. Server Components run on the server or at build time, and they never hydrate.",
          options: [
            { text: 'Yes; Server Components are the new name for SSR' },
            { text: 'Yes; SSR runs on every request, Server Components only at build time' },
            {
              text: 'No; Client Components run only on the server and the browser receives finished HTML, while Server Components run in both places',
            },
            {
              text: 'No; Client Components can still render to HTML on the server, while Server Components never send their code to the browser',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'react-s11',
          guideHeading: 'Passing props across the border',
          text: 'What can you pass from a Server Component to a Client Component, and what fails?',
          explanation:
            'Props cross the network, so React must be able to serialize them. An ordinary function such as `onClick` can’t be sent. JSX can, which is why you can pass a Server Component as `children` to a Client Component.',
          options: [
            {
              text: 'Only strings, numbers and booleans work; objects, arrays and dates fail, so you must turn them into JSON strings first',
            },
            {
              text: 'Plain data, dates, promises, JSX and Server Functions work; ordinary functions and your own class instances fail',
              isCorrect: true,
            },
            {
              text: 'Everything works, as long as the Client Component is imported directly by the Server Component that renders it on the page',
            },
            { text: 'Functions work; JSX and promises fail' },
          ],
        },
        {
          key: 'react-s12',
          guideHeading: 'Server Functions are public endpoints',
          text: 'A Server Function deletes an invoice by id. The button that calls it is hidden from non-admins. Is that safe?',
          explanation:
            "A `'use server'` function is a public endpoint. Hiding a button changes only the UI. The function must check who is calling, whether they may delete this invoice, and whether the argument is valid. Treat it like any API route.",
          options: [
            {
              text: 'Yes, users can’t see the server code, so they can’t know the function exists',
            },
            {
              text: 'Yes, if the button is also disabled and not only hidden: then the browser has no way to send the request',
            },
            {
              text: 'No, anyone can send the request; check the user and permission and validate the id inside the function',
              isCorrect: true,
            },
            {
              text: "No, so move the function into a separate file marked with `'use client'` and import it only from there instead",
            },
          ],
        },
        {
          key: 'react-s13',
          guideHeading: 'React Compiler',
          text: 'What does React Compiler do? Would you delete every `useMemo` and `useCallback` after turning it on?',
          explanation:
            'In new code you can rely on the compiler. In existing code, removing memoization can change what the compiler produces, so the [React team advises](https://react.dev/blog/2025/10/07/react-compiler-1) leaving it or testing carefully. `useMemo` stays useful for precise control, such as a value used in effect dependencies.',
          options: [
            {
              text: 'It adds memoization at build time; no, leave the existing code or remove it with careful testing',
              isCorrect: true,
            },
            {
              text: 'It converts components to WebAssembly; yes, hooks no longer run after compilation',
            },
            {
              text: 'It removes unused components from the bundle; no, the two things are not related at all',
            },
            {
              text: 'It memoizes at runtime in the browser; yes, using both makes React compare everything twice',
            },
          ],
        },
        {
          key: 'react-s14',
          guideHeading: 'useEffectEvent',
          text: 'What problem does `useEffectEvent` solve, and when is using it a mistake?',
          explanation:
            'Example: a chat effect reconnects when `roomId` changes, but only reads `theme` to show a message. Put the message into an effect event, and a theme change no longer reconnects. Using it only to silence the dependency lint rule hides bugs.',
          options: [
            {
              text: 'It runs effects on the server during streaming; it is a mistake in Client Components',
            },
            {
              text: 'It makes event handlers faster by skipping the render; it is a mistake on small components',
            },
            {
              text: 'It reads the latest values without re-running the effect; a mistake when the effect should react to that value',
              isCorrect: true,
            },
            {
              text: 'It replaces the cleanup function of an effect; it is a mistake with timers and subscriptions, which still need one',
            },
          ],
        },
        {
          key: 'react-s15',
          guideHeading: 'Activity',
          text: 'Compare `<Activity mode="hidden">`, conditional rendering and `display: none`. What happens to state, DOM and effects in each?',
          explanation:
            'Activity sits between the other two. The user comes back to the same typed text and selected options, but timers and subscriptions don’t run while it is hidden. React also renders hidden content at low priority, so you can prepare a screen in advance.',
          options: [
            { text: 'All three keep state and DOM; only Activity stops effects' },
            {
              text: 'Activity loses state but keeps effects running; conditional rendering keeps state and cleans up effects; `display: none` removes the DOM',
            },
            {
              text: 'Activity and `display: none` are the same; conditional rendering keeps effects running',
            },
            {
              text: 'Activity keeps state and DOM but cleans up effects; conditional rendering loses everything; `display: none` keeps everything running',
              isCorrect: true,
            },
          ],
        },
      ],
    },
    {
      name: 'Architecture',
      description: 'State, structure, security',
      color: 'orange',
      guide: readGuide('react/architecture'),
      questions: [
        {
          key: 'react-a1',
          guideHeading: 'Where state lives',
          text: 'Pick a home for each: search filters that users share as links, a modal’s open flag, the current user that many components read, a list of orders from the API.',
          explanation:
            'Filters in the URL survive a refresh and can be shared. The modal flag matters only to its component. The user rarely changes and many components read it. Orders belong to the server, so they go in a query cache. One store for everything works, but you must then write caching and syncing yourself.',
          options: [
            { text: 'URL; local state; context; query cache', isCorrect: true },
            { text: 'Global store; global store; global store; global store' },
            { text: 'Local state; URL with a hash; query cache; context' },
            { text: 'Context; local state; URL; local state with an effect' },
          ],
        },
        {
          key: 'react-a2',
          guideHeading: 'Server data is a cache',
          text: 'Why is server data different from client state? What does a library like TanStack Query handle for you?',
          explanation:
            'You hold a copy that other users can make outdated at any moment. So the real problem is caching: when to refetch, how to share one request, what to refresh after a change. Being asynchronous is only a part of it.',
          options: [
            {
              text: 'Server data is larger than client state; the library compresses it and stores it in IndexedDB',
            },
            {
              text: 'Server data is read-only in the browser; the library stops components from changing it and throws an error each time they try',
            },
            {
              text: 'The server owns the data, and your copy can go stale; the library handles caching, deduping, refetching and invalidation',
              isCorrect: true,
            },
            {
              text: 'Server data is asynchronous; the library turns every request into a synchronous call that components can read directly during render',
            },
          ],
        },
        {
          key: 'react-a3',
          guideHeading: 'Context or a store',
          text: 'When is Context enough, and when do you need a store such as Zustand or Redux Toolkit?',
          explanation:
            'Every reader of a context re-renders on any change. A store lets a component subscribe to one slice, so only that component updates. The size of the value doesn’t matter. How often it changes, and how many components read it, does.',
          options: [
            {
              text: 'Context for small values such as a theme, a store for large objects such as lists',
            },
            {
              text: 'Context for values that rarely change, a store for frequent updates with many readers',
              isCorrect: true,
            },
            {
              text: 'Context for data that one component uses, a store for data that two or more use',
            },
            { text: 'Context for class components, a store for function components with hooks' },
          ],
        },
        {
          key: 'react-a4',
          guideHeading: 'Rendering strategies',
          text: 'Choose a rendering strategy for a marketing page that is the same for everyone, a logged-in dashboard, and a public catalogue of 100,000 product pages whose prices may be a few minutes old.',
          explanation:
            'The marketing page is the same for everyone, so build it once. The dashboard is personal and needs no SEO. For 100,000 products a full build is too slow, so build the popular ones and create the rest on first visit. SSG for a dashboard fails, because the content is different for each user.',
          options: [
            { text: 'CSR for all three, to keep one approach' },
            { text: 'SSR; SSG; CSR' },
            { text: 'ISR; SSG with a nightly build; SSR with no cache' },
            { text: 'SSG; CSR or streaming SSR; ISR', isCorrect: true },
          ],
        },
        {
          key: 'react-a5',
          guideHeading: 'Folder structure',
          text: 'How would you organise folders for an app with 10 developers? Compare grouping by file type and by feature.',
          explanation:
            'With grouping by type, one change touches `components`, `hooks`, `api` and `types`. That is fine for a small app. With 10 developers, feature folders give clear ownership and fewer conflicts. Keep the shared folder small, or it collects everything.',
          options: [
            {
              text: 'By type, with all components in one folder and all hooks in another, so everyone knows where to look',
            },
            {
              text: 'By feature, so one change stays in one folder, with a small shared folder for common code',
              isCorrect: true,
            },
            { text: 'By developer, so nobody edits the same files' },
            {
              text: 'By route only, with each route folder holding its own copy of any shared code',
            },
          ],
        },
        {
          key: 'react-a6',
          guideHeading: 'Boundaries between features',
          text: 'How do you stop one feature from importing the internals of another?',
          explanation:
            'A rule needs a tool that enforces it. Code review misses things, above all before a deadline. Also agree on one direction for imports: `app` → `features` → `shared`.',
          options: [
            {
              text: 'Each feature has a public `index.ts`, and a lint rule or package border blocks deeper imports',
              isCorrect: true,
            },
            {
              text: 'Write the rule in the README, explain it to each new developer, and check every import in code review',
            },
            { text: 'Put all features in one folder, so nothing is internal' },
            { text: 'Use default exports for private code and named exports for public code' },
          ],
        },
        {
          key: 'react-a7',
          guideHeading: 'Component APIs',
          text: 'A `<Card>` has grown to 14 boolean props. How do you redesign its API?',
          explanation:
            'Pass the content as `children` or parts such as `<Card.Header>`. Replace conflicting booleans like `isPrimary` and `isDanger` with one `variant`, so an impossible mix can’t be written. An `options` object only moves the same problem.',
          options: [
            {
              text: 'Group the 14 booleans in one `options` object that is passed as a single prop',
            },
            { text: 'Copy it 14 times, one separate component for each boolean flag' },
            { text: 'Move the booleans to a context that every card reads its flags from' },
            {
              text: 'Use composition for content, and one `variant` prop for the look',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'react-a8',
          guideHeading: 'The data layer',
          text: 'Where do API calls live, and how do you protect the UI when the backend changes a response shape?',
          explanation:
            'Components use a hook and receive your model, never the raw response. When a field is renamed, you change one mapping. Validation, for example with Zod, fails at the border with a clear message. Optional chaining hides the problem and shows empty fields.',
          options: [
            {
              text: 'In each component that needs the data, with optional chaining on every field',
            },
            { text: 'In a global store, with the raw response saved as it is, so nothing is lost' },
            {
              text: 'In an API layer that validates each response and maps it to the app’s own model',
              isCorrect: true,
            },
            { text: 'In effects inside the components, with try/catch around the render' },
          ],
        },
        {
          key: 'react-a9',
          guideHeading: 'Tokens in the browser',
          text: 'Where do you keep a session or auth token in the browser, and what are the trade-offs?',
          explanation:
            'Any script on the page can read `localStorage`, including an injected one. An `HttpOnly` cookie can’t be read, but the browser sends it automatically, so you need CSRF protection. XSS is still dangerous: the script can send requests as the user.',
          options: [
            {
              text: '`localStorage`, because only your own code can read it, and the user stays logged in after a refresh',
            },
            { text: 'The URL, so the session works in every tab' },
            {
              text: 'An `HttpOnly`, `Secure`, `SameSite` cookie, because scripts can’t read it; you must also handle CSRF',
              isCorrect: true,
            },
            {
              text: 'A global variable in the bundle, because the minified code hides it from attackers who read the page',
            },
          ],
        },
        {
          key: 'react-a10',
          guideHeading: 'XSS',
          text: 'How does React protect you from XSS, and where does that protection stop?',
          explanation:
            'A string in JSX is shown as text, never run as HTML. Escaping is not sanitizing: with `dangerouslySetInnerHTML` you must clean the HTML yourself, for example with DOMPurify. Add a Content Security Policy as a second layer.',
          options: [
            { text: 'It blocks all third-party scripts; it stops at iframes' },
            {
              text: 'It sanitizes all HTML, including what you pass as raw HTML; it stops at scripts that are loaded from another domain',
            },
            { text: 'It encrypts props; it stops at the network' },
            {
              text: 'It escapes strings in JSX; it stops at `dangerouslySetInnerHTML`, unsafe URLs and direct DOM changes',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'react-a11',
          guideHeading: 'Micro-frontends',
          text: 'When do micro-frontends pay off, and what do they cost?',
          explanation:
            'They solve a problem of people and releases, not of speed. They often make the page heavier, because each part can bring its own dependencies. For one or two teams, a single app with strong module borders is the better choice.',
          options: [
            {
              text: 'When several teams must release independently; you pay with duplicated code, version conflicts and harder debugging',
              isCorrect: true,
            },
            {
              text: 'When the app is slow: each part loads on its own and is smaller; you pay with a longer build, more servers and more config',
            },
            {
              text: 'When the app has more than 50 components and several pages; you pay with more tests and slower CI',
            },
            {
              text: 'Always for new projects, to keep every part small from day one; the cost is only in the first setup',
            },
          ],
        },
        {
          key: 'react-a12',
          guideHeading: 'Error boundaries in a large app',
          text: 'Where do you place error boundaries in a large app, and what does the user see when one triggers?',
          explanation:
            'The boundary’s position decides how much of the screen is lost. One at the root means a broken chart takes down everything. One around each component is noise. Send the error to your monitoring tool, and never show a stack to the user.',
          options: [
            { text: 'Only at the root; the user sees a blank page and must refresh' },
            {
              text: 'At the app, route and risky-widget levels; the user sees a short message with Retry, and the rest keeps working',
              isCorrect: true,
            },
            {
              text: 'Around every component, so nothing can ever break; the user sees the error text and the stack, which helps them report the bug',
            },
            { text: 'Only around forms; the user sees a browser alert' },
          ],
        },
        {
          key: 'react-a13',
          guideHeading: 'Test strategy',
          text: 'How do you split tests between unit, integration and end-to-end?',
          explanation:
            'Integration tests give the most confidence for their cost in a frontend app. End-to-end tests are slow and break more easily, so keep them for login, payment and similar flows. With everything mocked, tests can pass while the app is broken.',
          options: [
            {
              text: 'Almost all end-to-end tests: they run the real app like a user does, so they catch the most real bugs',
            },
            {
              text: 'Almost all unit tests with every dependency mocked: they are the fastest and show exactly which function broke',
            },
            {
              text: 'The same number of each kind, so no layer of the app is tested more than another',
            },
            {
              text: 'Unit for pure logic, most tests as integration with a fake network, end-to-end for a few critical flows',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'react-a14',
          guideHeading: 'Migrating a legacy app',
          text: 'You inherit a 200,000-line app on Create React App with class components. How do you migrate it without stopping feature work?',
          explanation:
            'Small steps that you can release and undo. The tests protect you, and the new build helps everyone at once. Class components still work in React 19, so converting them has low value by itself. A full rewrite is the riskiest choice.',
          options: [
            {
              text: 'Freeze features for a few months, rewrite everything with hooks and Vite, then release it all at once',
            },
            {
              text: 'Add end-to-end tests, move the build to Vite or a framework, upgrade React in steps, and convert old files when you touch them',
              isCorrect: true,
            },
            {
              text: 'Convert all class components to hooks first, then change the build; React 19 and Vite no longer support class components at all',
            },
            {
              text: 'Start a new app next to the old one, rebuild every screen there, and switch all users over on one day',
            },
          ],
        },
        {
          key: 'react-a15',
          guideHeading: 'A frontend design question',
          text: 'Design the frontend of a live order dashboard: 50 updates a second, 5,000 rows, shareable filters.',
          explanation:
            'Batching turns 50 updates a second into a few renders. A store by id updates only the changed rows, and virtualization keeps the DOM small. A strong answer also covers failure: number the messages, reload the snapshot after a gap, and show when data is old.',
          options: [
            {
              text: 'Poll the API every 20 ms, keep the rows in local state, and render the full table with `memo` on each row',
            },
            {
              text: 'WebSocket, `setState` on each message, filters in context, and CSS that hides the rows below the fold',
            },
            {
              text: 'WebSocket with batched updates, a store keyed by order id, filters in the URL, a virtualized table',
              isCorrect: true,
            },
            {
              text: 'Server-render the page on each update, filters in `localStorage`, pagination',
            },
          ],
        },
      ],
    },
    {
      name: 'Performance',
      description: 'Vitals, bundle, re-renders',
      color: 'silver',
      guide: readGuide('react/performance'),
      questions: [
        {
          key: 'react-p1',
          guideHeading: 'Core Web Vitals',
          text: 'Name the three Core Web Vitals, what each one measures, and its “good” threshold.',
          explanation:
            'A page passes when it meets all three at the 75th percentile of visits ([web.dev](https://web.dev/articles/vitals)). INP replaced FID in 2024, so naming FID shows old knowledge. TTFB, FCP and TBT are useful for finding causes, but they are not Core Web Vitals.',
          options: [
            { text: 'FCP, first content, 1 s; TTI, interactivity, 3 s; CLS, stability, 0.5' },
            {
              text: 'LCP, loading, 2.5 s; INP, response to actions, 200 ms; CLS, stability, 0.1',
              isCorrect: true,
            },
            { text: 'LCP, loading, 4 s; FID, first input, 300 ms; TBT, blocking, 200 ms' },
            { text: 'TTFB, server, 200 ms; INP, response to actions, 500 ms; LCP, loading, 3 s' },
          ],
        },
        {
          key: 'react-p2',
          guideHeading: 'Lab and field data',
          text: 'Lighthouse scores 95, but users complain the app is slow. How can both be true?',
          explanation:
            'Lighthouse is a lab test, and a normal run only loads the page. Nobody clicks, scrolls or works for an hour. Field data from real users shows those problems. Use the field to find the problem and the lab to reproduce it.',
          options: [
            {
              text: 'Lighthouse measures only how fast the server answers; it knows nothing about images, scripts or anything else in the browser',
            },
            { text: 'Lighthouse results are always 24 hours old' },
            { text: 'The score measures SEO, not speed' },
            {
              text: 'Lighthouse loads one page on one simulated device; real users have slower phones, more data and long sessions',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'react-p3',
          guideHeading: 'Before you change code',
          text: 'Someone says “the page is slow”. What do you do before you change any code?',
          explanation:
            '“Slow” can mean loading, typing or scrolling, and each has a different fix. Without a starting number you can’t prove that you improved anything. Development builds are slower, and your laptop is faster than your users’ phones, so both mislead you.',
          options: [
            {
              text: 'Add `memo` to the biggest components first; re-renders are nearly always the reason, so ask the person to try again after',
            },
            { text: 'Profile the development build on your own laptop' },
            {
              text: 'Find out who, where and which action; check field data; reproduce it on a production build and record a number',
              isCorrect: true,
            },
            { text: 'Move the app to a faster server and compare' },
          ],
        },
        {
          key: 'react-p4',
          guideHeading: 'What triggers a re-render',
          text: 'What makes a component re-render? Is a prop change on its own one of the triggers?',
          explanation:
            'By default a child renders whenever its parent renders, even with identical props. That surprises many people. Props matter only with `memo` or React Compiler, which let a child skip the render when nothing changed. A store that the component reads with `useSyncExternalStore` counts like its own state.',
          options: [
            {
              text: 'Its own state, its parent’s render, or a context it reads; no, props change only because the parent rendered',
              isCorrect: true,
            },
            { text: 'Only a prop change; yes, it is the main trigger' },
            { text: 'Any change to the DOM; no, props are not connected to it' },
            {
              text: 'Its own state or any state in the app; yes, but only for objects and arrays, because strings and numbers are compared by value',
            },
          ],
        },
        {
          key: 'react-p5',
          guideHeading: 'Fix re-renders without memo',
          text: 'Typing in a search box re-renders a heavy table next to it, although the table doesn’t use the typed text. Fix it without `memo`, in two different ways.',
          explanation:
            'In the first way, the state is below the shared parent, so the parent doesn’t render. In the second, the wrapper renders but receives the same table element, so React skips it. Debouncing a controlled input makes typing itself lag.',
          options: [
            {
              text: 'Wrap the table in a Suspense boundary with a fallback, or debounce the `onChange` of the controlled input so that it sets state less often',
            },
            { text: 'Put the table in a portal, or in an iframe' },
            { text: 'Give the table a `key`, or put the query in context' },
            {
              text: 'Move the input and its state into their own component, or pass the table as `children` to the component that holds the state',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'react-p6',
          guideHeading: 'Long lists',
          text: 'A list of 10,000 rows scrolls badly. What does virtualization do, and what does it break?',
          explanation:
            'About 30 rows are in the DOM instead of 10,000. The browser can’t find text in rows that don’t exist, and a screen reader needs extra attributes to know the full size. Pagination is a different solution, and often a simpler one.',
          options: [
            { text: 'It loads rows from the server in pages; it breaks sorting' },
            {
              text: 'It moves rendering to a worker, so the main thread stays free; it breaks event handlers and makes refs to rows impossible',
            },
            {
              text: 'It renders only the rows near the viewport; it breaks Ctrl+F and makes accessibility and changing row heights harder',
              isCorrect: true,
            },
            { text: 'It draws the rows on a canvas; it breaks CSS' },
          ],
        },
        {
          key: 'react-p7',
          guideHeading: 'Bundle size',
          text: 'The JavaScript bundle is 1.8 MB. How do you find out what is in it, and what do you cut first?',
          explanation:
            'The analyzer shows real sizes. Usually libraries take the most space, not your own code. Remove duplicates, then load editors, charts and maps only when needed. Dev dependencies normally aren’t in the bundle, and the build already removes comments.',
          options: [
            {
              text: 'Run a bundle analyzer; start with the largest items, such as duplicate libraries and heavy parts that few users open',
              isCorrect: true,
            },
            { text: 'Count the lines in `src`; start with the longest components' },
            {
              text: 'Check the Lighthouse score; start by removing comments, spaces and long variable names, which take most of the space',
            },
            { text: 'Read `package.json`; start by removing dev dependencies' },
          ],
        },
        {
          key: 'react-p8',
          guideHeading: 'Bundle size',
          text: 'Where do you put code-splitting points, and where do they hurt?',
          explanation:
            'Each split point adds a request and perhaps a spinner. That is worth it for a screen or an editor the user may never open. It is not worth it for a button or the hero section. Load the chunk early, for example on hover, to hide the wait.',
          options: [
            {
              text: 'On every component, so the user downloads only what is visible; they hurt only in development',
            },
            {
              text: 'On routes and heavy widgets; they hurt on content the user sees first and when chunks are tiny',
              isCorrect: true,
            },
            { text: 'On shared UI parts such as buttons and inputs; they hurt only on routes' },
            { text: 'On the first screen, so it shows sooner; they hurt in dialogs and editors' },
          ],
        },
        {
          key: 'react-p9',
          guideHeading: 'LCP: the hero image is slow',
          text: 'LCP is 4.5 seconds, and the LCP element is the hero image. What do you check, in order?',
          explanation:
            'Follow the image’s path from the server to the screen. Common finds: JavaScript adds the image late, or it has `loading="lazy"`, which makes LCP worse. Add `fetchPriority="high"`, and use AVIF or WebP with `srcset`.',
          options: [
            {
              text: 'Server response; whether the image is in the HTML; its priority; its size; what blocks its paint',
              isCorrect: true,
            },
            {
              text: 'The number of re-renders; missing `memo`; context updates; the size of the state',
            },
            {
              text: 'The image’s colors; its alt text; its border; its shadow; its position in the CSS file',
            },
            {
              text: '`loading="lazy"` on the image; a spinner while it loads; a longer cache time; a smaller logo',
            },
          ],
        },
        {
          key: 'react-p10',
          guideHeading: 'INP: a click responds late',
          text: 'A click on a filter takes 480 ms until the next frame, and it sets the INP of the page. How do you find the cause, and what are the fixes?',
          explanation:
            'INP has three parts: the wait before your handler starts, the handler and render, and the time to show the next frame. The recording shows which one is large. Often it is one huge render, so show the selected filter at once and update the list in a transition.',
          options: [
            { text: 'Check the Network panel; compress the images' },
            {
              text: 'Run Lighthouse and look at the total score; improve the server response time, then add a cache in front of the filter request and the API',
            },
            {
              text: 'Record the click in the Performance panel; find the slow part, then split or reduce work, or move the heavy update to a transition',
              isCorrect: true,
            },
            {
              text: 'Read the bundle report; move the filter into a separate chunk that loads on demand',
            },
          ],
        },
        {
          key: 'react-p11',
          guideHeading: 'CLS: the page jumps',
          text: 'What causes layout shift? How do you prevent it for images, fonts and late banners?',
          explanation:
            'The browser must know the size before the content arrives. Set `width` and `height` or `aspect-ratio` on images. A fallback font with similar size reduces the jump when the real one loads. Animations with `transform` don’t cause layout shift.',
          options: [
            { text: 'Slow JavaScript; load scripts with `defer`' },
            {
              text: 'Too many re-renders while the page loads; memoize the components that show images and banners, and load the fonts later in an effect',
            },
            {
              text: 'CSS animations that use `transform`; remove them or replace them with changes to `top` and `left`',
            },
            {
              text: 'Content that appears or changes size without reserved space; set image sizes, use a similar fallback font, reserve space for banners',
              isCorrect: true,
            },
          ],
        },
        {
          key: 'react-p12',
          guideHeading: 'Request waterfalls',
          text: 'What is a request waterfall in a React app, and how do you remove it?',
          explanation:
            'Three nested components with 300 ms requests take 900 ms, although the requests may not depend on each other. Start them together with a route loader or `Promise.all`. If one really needs the other’s result, do both on the server, where the delay between them is small.',
          options: [
            {
              text: 'Too many requests at the same time, so the browser puts them in a queue and each one gets slower; send them one by one, starting with the smallest one',
            },
            {
              text: 'Requests that wait for each other, often because a child fetches only after its parent has loaded; start them together in the route loader or on the server',
              isCorrect: true,
            },
            { text: 'The same request sent twice by Strict Mode; turn Strict Mode off' },
            { text: 'A large response that arrives in parts; disable streaming' },
          ],
        },
        {
          key: 'react-p13',
          guideHeading: 'When memoization doesn’t help',
          text: 'When does memoization bring no gain, or make things worse?',
          explanation:
            'You pay for the comparison and then render anyway. The code is also harder to read, and a missing dependency gives you an old value. Measure first. With React Compiler you rarely write memoization by hand.',
          options: [
            {
              text: 'When the component has more than three props, and comparing them all costs more than rendering it again',
            },
            { text: 'When the component uses hooks, whose values `memo` can’t compare' },
            {
              text: 'When a prop is new on every render, the component is cheap, or the props change almost every time',
              isCorrect: true,
            },
            {
              text: 'When the app runs in production mode, where React already skips renders of unchanged components by itself',
            },
          ],
        },
        {
          key: 'react-p14',
          guideHeading: 'Memory leaks',
          text: 'The app gets slower after an hour of use without a reload. A fresh tab is fast again, with the same data. What do you suspect, and how do you confirm it?',
          explanation:
            '“Slower over time” points to something that only grows. Take a heap snapshot, repeat one action ten times, take another, and compare. Objects that grew by ten are the leak. The usual fix is a missing effect cleanup or a limit on a cache.',
          options: [
            {
              text: 'A memory leak from timers, listeners or growing caches; compare heap snapshots before and after repeating one action',
              isCorrect: true,
            },
            {
              text: 'A large bundle that keeps growing while the app runs; run the bundle analyzer again after an hour of use and compare the two reports',
            },
            {
              text: 'A slow server that gets more load as the day goes on; check the time to first byte every few minutes and compare the numbers',
            },
            {
              text: 'Too many components mounted at once; count them in React DevTools and unmount the ones that are not visible to the user',
            },
          ],
        },
        {
          key: 'react-p15',
          guideHeading: 'Keep it fast',
          text: 'You fixed a slow page. How do you stop it from getting slow again?',
          explanation:
            'Speed is usually lost in many small steps that nobody notices. Automatic checks stop a bad change before release. Real-user data catches what the lab can’t see. Anything that depends on people remembering will be forgotten.',
          options: [
            {
              text: 'Write a comment in the code that explains the fix and warns the next developer',
            },
            {
              text: 'Ask every developer to test on a slow phone before each release and to write down the result',
            },
            { text: 'Run Lighthouse by hand once a quarter' },
            {
              text: 'Set a bundle limit and Lighthouse checks in CI, and watch real-user Web Vitals with alerts',
              isCorrect: true,
            },
          ],
        },
      ],
    },
  ],
};
