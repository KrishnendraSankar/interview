# Chapter 1 – React Core Architecture

### Topics Covered

- ✅ React Rendering Lifecycle
- ✅ React Fiber
- ✅ Reconciliation
- ✅ Keys
- ✅ Virtual DOM
- ✅ Render vs Re-render vs Repaint vs Reflow
- ✅ Component Re-rendering
- ✅ `React.memo`
- ✅ `useMemo`
- ✅ `useCallback`
- ✅ Shallow Comparison
- ✅ Strict Mode
- ✅ Duplicate API Calls
- ✅ Automatic Batching
- ✅ `flushSync`
- ✅ Concurrent Rendering
- ✅ `startTransition`
- ✅ `useTransition`
- ✅ `useDeferredValue`
- ✅ Suspense
- ✅ `React.lazy`
- ✅ Code Splitting
- ✅ React Performance Optimizatio

## Question 1: Explain the complete React rendering lifecycle. What happens internally from the moment a state changes until the UI is updated?

---

## Ideal Interview Answer (2–3 minutes)

When a state changes using `setState` or a state setter from `useState`, React doesn't immediately update the DOM. Instead, it schedules the update, determines its priority, re-renders the affected components, compares the new Virtual DOM with the previous one, and finally updates only the changed parts of the real DOM.

The lifecycle consists of five major steps:

1. **State Update:** React creates an update object and places it in the update queue.
2. **Scheduling:** React's Scheduler assigns a priority to the update. High-priority updates like user interactions are processed before background updates.
3. **Render Phase:** React executes the component again to create a new Virtual DOM. During this phase, no DOM changes occur.
4. **Reconciliation (Diffing):** React compares the new Virtual DOM with the previous one and identifies the minimum set of changes required.
5. **Commit Phase:** React applies those changes to the real DOM. Once the DOM is updated, the browser paints the UI, and then `useEffect` callbacks are executed.

One important distinction is that **component re-rendering does not necessarily mean the DOM is updated**. If React determines that the rendered output hasn't changed, it may skip DOM mutations entirely.

In React 18, the Render Phase can be interrupted and resumed because of Concurrent Rendering, but the Commit Phase is always synchronous to ensure the UI remains consistent.

---

## Keywords to Mention

- Scheduler
- Render Phase
- Commit Phase
- Reconciliation
- Virtual DOM
- Diffing
- Concurrent Rendering
- Batched Updates

---

## Code Example

```
function Counter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    console.log("DOM Updated");
  }, [count]);

  return (
    <>
      <h2>{count}</h2>

      <button onClick={() => setCount(count + 1)}>
        Increment
      </button>
    </>
  );
}
```

**Execution Flow**

```
Click Button
      ↓
setCount()
      ↓
Update Queued
      ↓
Scheduler
      ↓
Render Phase
      ↓
Reconciliation
      ↓
Commit Phase (DOM Updated)
      ↓
Browser Paint
      ↓
useEffect()
```

---

## Follow-up Questions

### Q1. Does every component re-render cause a DOM update?

**Answer:**
No. React may re-render a component, but if the Virtual DOM comparison finds no changes, the Commit Phase performs no DOM updates.

---

### Q2. What is the difference between the Render Phase and the Commit Phase?

**Answer:**
The Render Phase calculates the new UI in memory by creating a new Virtual DOM. The Commit Phase applies the actual changes to the real DOM.

---

### Q3. Can React interrupt rendering?

**Answer:**
Yes. In React 18, the Render Phase is interruptible, allowing higher-priority updates to be processed first. The Commit Phase cannot be interrupted.

---

### Q4. When does `useEffect` execute?

**Answer:**
After the Commit Phase and after the browser has painted the updated UI.

---

### Q5. Why doesn't React update the DOM immediately after `setState`?

**Answer:**
To batch multiple updates, prioritize work efficiently, and minimize expensive DOM operations through reconciliation.

---

## Interview Tips

### What the interviewer is checking

- Do you understand React's internal rendering process?
- Can you distinguish rendering from DOM updates?
- Do you know how React 18 improves rendering with scheduling and concurrency?

### Common mistakes

- Saying "`setState` immediately updates the DOM."
- Confusing component re-rendering with DOM mutation.
- Ignoring the Scheduler or Reconciliation phases.
- Saying `useEffect` runs before rendering.

### Senior-level tip

A strong candidate clearly separates **Render Phase**, **Reconciliation**, and **Commit Phase**, and mentions that **React optimizes DOM updates by comparing Virtual DOM trees rather than updating the DOM on every render**. This demonstrates an understanding of React internals beyond everyday component development.

## Question 2: What is React Fiber? Why was it introduced?

### Ideal Interview Answer (2–3 minutes)

React Fiber is the reconciliation engine introduced in React 16 to improve how React renders applications. Before Fiber, React used the Stack Reconciler, which rendered the entire component tree synchronously. For large applications, this could block the main thread and make the UI unresponsive.

Fiber breaks rendering into small units of work called **Fiber Nodes**. This allows React to pause, resume, or even discard rendering work based on update priority. For example, if a user is typing into a search box while a large list is rendering, React can prioritize the typing event and defer the list rendering.

Fiber is the foundation for features such as **Concurrent Rendering**, **Suspense**, **Transitions**, and better scheduling.

One important point is that **only the Render Phase is interruptible**. Once React starts the Commit Phase, it updates the DOM synchronously to keep the UI consistent.

---

### Follow-up Questions

**Q1. Does Fiber make DOM updates asynchronous?**

**Answer:** No. Fiber makes the Render Phase interruptible. The Commit Phase remains synchronous.

---

**Q2. What problem did Fiber solve?**

**Answer:** It prevented long synchronous rendering from blocking the main thread by introducing scheduling and update prioritization.

---

**Q3. Is Fiber a replacement for the Virtual DOM?**

**Answer:** No. Fiber is the new reconciliation engine that works with the Virtual DOM.

---

## Question 3: What is Reconciliation? How does React decide what to update?

### Ideal Interview Answer (2–3 minutes)

Reconciliation is React's process of comparing the previous Virtual DOM with the new Virtual DOM to determine the minimum number of DOM changes required.

Instead of recreating the entire DOM, React uses a diffing algorithm based on a few assumptions:

- Elements of different types produce different trees.
- Components with the same type are reused.
- Keys help React identify list items correctly.

For example, if only a button's text changes, React updates just the text node instead of recreating the entire button.

This approach significantly reduces expensive DOM operations and improves rendering performance.

---

### Code Example

```
// Before
<li key="1">Apple</li>

// After
<li key="1">Mango</li>
```

Since the key remains the same, React updates only the text instead of removing and recreating the `<li>` element.

---

### Follow-up Questions

**Q1. Does React compare every DOM node?**

**Answer:** No. React compares Virtual DOM trees first and updates only the affected real DOM nodes.

---

**Q2. Why are keys important during reconciliation?**

**Answer:** Keys help React identify which list items are added, removed, or reordered, preventing unnecessary re-renders and preserving component state.

---

**Q3. Is reconciliation the same as rendering?**

**Answer:** No. Rendering creates a new Virtual DOM, while reconciliation compares it with the previous one to determine the required updates.

---

## Question 4: Explain the purpose of `key` in React. Why shouldn't we use the array index as a key?

### Ideal Interview Answer (2–3 minutes)

The `key` prop gives each element in a list a stable identity. During reconciliation, React uses keys to determine which components have been added, removed, or moved.

Using a unique and stable key allows React to reuse existing components and preserve their local state.

Using the array index as a key is generally discouraged because when items are inserted, deleted, or reordered, the indexes change. React may then associate the wrong component instance with the wrong data, leading to issues such as incorrect UI updates, lost input values, or unnecessary re-renders.

The array index is acceptable only for static lists where the order never changes.

---

### Code Example

**❌ Bad**

```
{
  users.map((user, index) => (
    <UserCard key={index} user={user} />
  ));
}
```

**✅ Good**

```
{
  users.map((user) => (
    <UserCard key={user.id} user={user} />
  ));
}
```

---

### Follow-up Questions

**Q1. When is using the array index as a key acceptable?**

**Answer:** When the list is static, never reordered, and items are neither added nor removed.

---

**Q2. Does `key` become available as a prop inside the component?**

**Answer:** No. React uses `key` internally. If the component needs the value, pass it as a separate prop.

---

**Q3. Can two sibling components have the same key?**

**Answer:** No. Keys must be unique among siblings to allow React to correctly identify each element.

## Question 5: What is the Virtual DOM? How is it different from the Real DOM?

### Ideal Interview Answer (2–3 minutes)

The **Virtual DOM** is a lightweight JavaScript representation of the Real DOM. React uses it to determine what has changed in the UI before updating the browser DOM.

Whenever a component re-renders, React creates a new Virtual DOM tree and compares it with the previous one using the reconciliation algorithm. Only the changed nodes are updated in the Real DOM.

A common misconception is that the Virtual DOM itself makes React fast. The actual performance gain comes from **efficient reconciliation, batching updates, scheduling, and minimizing DOM manipulations**, since DOM operations are much more expensive than JavaScript object comparisons.

---

### Code Example

```
function App() {
  const [count, setCount] = useState(0);

  return (
    <>
      <h1>{count}</h1>
      <button onClick={() => setCount(count + 1)}>
        Increment
      </button>
    </>
  );
}
```

When `count` changes:

- React creates a new Virtual DOM.
- Compares it with the previous Virtual DOM.
- Finds that only the text inside `<h1>` changed.
- Updates only that text node in the Real DOM.

---

### Follow-up Questions

**Q1. Does React recreate the entire DOM after every state update?**

**Answer:** No. React updates only the nodes that changed after reconciliation.

---

**Q2. Is Virtual DOM the same as Shadow DOM?**

**Answer:** No. Virtual DOM is a React concept implemented in JavaScript, whereas Shadow DOM is a browser feature for DOM encapsulation.

---

**Q3. Does every Virtual DOM change result in a DOM update?**

**Answer:** No. If React finds no difference after reconciliation, no DOM update is performed.

---

---

# Question 6: What is the difference between Render, Re-render, Repaint, and Reflow?

### Ideal Interview Answer (2–3 minutes)

These terms belong to different layers of the application.

- **Render (React):** React executes a component function and creates a new Virtual DOM.
- **Re-render (React):** A component renders again because its state, props, or context changed.
- **Reflow (Browser):** The browser recalculates the layout when an element's size or position changes.
- **Repaint (Browser):** The browser redraws pixels when visual properties such as color or background change without affecting layout.

A React re-render does **not** always cause a browser repaint or reflow. If React determines that the DOM doesn't need updating, the browser rendering pipeline isn't triggered.

---

### Follow-up Questions

**Q1. Which operation is generally more expensive: Repaint or Reflow?**

**Answer:** Reflow, because it recalculates layout and may trigger additional repaints.

---

**Q2. Does every React re-render cause a reflow?**

**Answer:** No. A reflow occurs only if the DOM update affects layout.

---

**Q3. Can React re-render without updating the DOM?**

**Answer:** Yes. If reconciliation finds no changes, React skips DOM mutations.

---

---

# Question 7: What causes a React component to re-render?

### Ideal Interview Answer (2–3 minutes)

A component re-renders whenever React needs to calculate its UI again. The most common causes are:

- State changes (`useState`, `useReducer`)
- Parent component re-render
- Props change
- Context value change
- Force update (rare)
- External store updates (Redux, Zustand, React Query, etc.) if the subscribed data changes

One important point is that **React doesn't compare function execution—it simply executes the component again.** Optimization techniques like `React.memo`, `useMemo`, and `useCallback` help reduce unnecessary work but do not prevent all re-renders.

---

### Code Example

```
function Parent() {
  const [count, setCount] = useState(0);

  return (
    <>
      <button onClick={() => setCount(count + 1)}>
        Increment
      </button>

      <Child />
    </>
  );
}
```

Every time `Parent` re-renders, `Child` also re-renders unless it's optimized with `React.memo`.

---

### Follow-up Questions

**Q1. Does changing a `useRef` value trigger a re-render?**

**Answer:** No. Updating `useRef.current` does not trigger a re-render.

---

**Q2. Does changing a normal variable trigger a re-render?**

**Answer:** No. Only React-managed state, props, context, or subscribed external store changes trigger re-renders.

---

**Q3. Can a component re-render even if its props haven't changed?**

**Answer:** Yes. If its parent re-renders, the child also re-renders by default unless memoized.

---

---

# Question 8: Why do child components re-render when the parent re-renders?

### Ideal Interview Answer (2–3 minutes)

By default, when a parent component re-renders, React executes all of its child components again. This happens because React treats the parent render as the starting point for building a new Virtual DOM tree.

However, executing a child component doesn't always mean its DOM is updated. After reconciliation, React updates the DOM only if the child's rendered output has changed.

To avoid unnecessary child re-renders, we can use `React.memo` for component memoization and ensure stable props using `useMemo` and `useCallback`.

The goal isn't to prevent every re-render—it's to prevent **expensive and unnecessary** ones.

---

### Code Example

```
const Child = React.memo(() => {
  console.log("Child Render");

  return <h2>Child Component</h2>;
});

function Parent() {
  const [count, setCount] = useState(0);

  return (
    <>
      <button onClick={() => setCount(count + 1)}>
        Increment
      </button>

      <Child />
    </>
  );
}
```

Here, `Child` won't re-render when `Parent` updates because it has no changing props and is wrapped with `React.memo`.

---

### Follow-up Questions

**Q1. Does `React.memo` prevent all re-renders?**

**Answer:** No. It skips re-rendering only when the component's props are shallowly equal.

---

**Q2. Why does a memoized component still re-render sometimes?**

**Answer:** Because its props changed, its context changed, or its own state changed.

---

**Q3. Is preventing every re-render a good optimization strategy?**

**Answer:** No. Re-rendering is a normal part of React. Optimize only when profiling shows unnecessary or expensive renders.

## Question 9: Explain `React.memo`. When should you use it, and when should you avoid it?

### Ideal Interview Answer (2–3 minutes)

`React.memo` is a Higher-Order Component (HOC) that memoizes a functional component. It prevents the component from re-rendering if its props haven't changed based on a **shallow comparison**.

It's useful for **expensive components** that receive stable props and are rendered frequently, such as data tables, charts, dashboards, or complex UI sections.

However, `React.memo` is **not a performance optimization by default**. It also has a cost because React must compare previous and current props on every render. Wrapping every component with `React.memo` can actually reduce performance.

The right approach is to use it only after identifying unnecessary renders through tools like the React DevTools Profiler.

---

### Code Example

```
const UserCard = React.memo(({ user }) => {
  console.log("Rendering UserCard");

  return <h3>{user.name}</h3>;
});
```

If `user` remains the same reference, `UserCard` won't re-render.

---

### Follow-up Questions

**Q1. How does `React.memo` compare props?**

**Answer:** It performs a shallow comparison using `Object.is()` for each prop.

---

**Q2. Will `React.memo` work if I pass a new object every render?**

**Answer:** No. A new object has a different reference, so React considers the prop changed.

---

**Q3. Does `React.memo` stop state updates inside the component?**

**Answer:** No. If the component's own state changes, it will still re-render.

---

---

# Question 10: What is the difference between `React.memo`, `useMemo`, and `useCallback`?

### Ideal Interview Answer (2–3 minutes)

Although all three are optimization techniques, they solve different problems.

- **React.memo** memoizes an entire component and prevents unnecessary re-renders when props don't change.
- **useMemo** memoizes the result of an expensive computation, avoiding recalculating the value on every render.
- **useCallback** memoizes a function reference, preventing unnecessary function recreation and helping memoized child components avoid re-rendering.

A common mistake is treating them as interchangeable. They optimize different aspects of React rendering.

---

### Code Example

```
const filteredUsers = useMemo(() => {
  return users.filter(user => user.active);
}, [users]);

const handleDelete = useCallback((id: number) => {
  deleteUser(id);
}, []);

const UserList = React.memo(({ users }) => {
  ...
});
```

---

### Follow-up Questions

**Q1. Can `useCallback` replace `React.memo`?**

**Answer:** No. `useCallback` memoizes functions, while `React.memo` memoizes components.

---

**Q2. Should every function be wrapped with `useCallback`?**

**Answer:** No. It should be used only when function reference stability provides a measurable benefit.

---

**Q3. Should every expensive calculation use `useMemo`?**

**Answer:** No. Only computations that are expensive and repeatedly executed should be memoized.

---

---

# Question 11: Why doesn't `React.memo` work when passing objects, arrays, or functions as props?

### Ideal Interview Answer (2–3 minutes)

`React.memo` performs a shallow comparison of props. For primitive values like numbers or strings, this works well. However, objects, arrays, and functions are compared by **reference**, not by value.

If a new object or function is created during every render, its reference changes, causing `React.memo` to treat it as a new prop even if its contents are identical.

To solve this, stabilize references using `useMemo` for objects and arrays, and `useCallback` for functions.

---

### Code Example

**❌ Causes re-render**

```
<Child user={{ name: "John" }} />
```

A new object is created on every render.

---

**✅ Stable reference**

```
const user = useMemo(() => ({ name: "John" }), []);

<Child user={user} />
```

---

### Follow-up Questions

**Q1. Why are functions recreated on every render?**

**Answer:** Because the component function executes again, creating a new function instance each time.

---

**Q2. Does `useMemo` perform a deep comparison?**

**Answer:** No. It relies on the dependency array to determine when to recompute the value.

---

**Q3. Is `useCallback(fn, deps)` equivalent to `useMemo(() => fn, deps)`?**

**Answer:** Yes. Internally, `useCallback` is essentially a specialized version of `useMemo` for functions.

---

---

# Question 12: Explain shallow comparison in React.

### Ideal Interview Answer (2–3 minutes)

Shallow comparison checks whether two values reference the same object rather than comparing all nested properties.

For primitive values, React compares the actual value.

```
1 === 1   // true
```

For objects and arrays, React compares memory references.

```
{} === {}     // false
[] === []     // false
```

This behavior is important because APIs like `React.memo`, `PureComponent`, and dependency arrays rely on reference equality.

As a result, creating new objects or arrays inside JSX can unintentionally trigger re-renders.

---

### Code Example

```
const settings = {
  theme: "dark"
};

<Dashboard settings={settings} />
```

Better:

```
const settings = useMemo(() => ({
  theme: "dark"
}), []);

<Dashboard settings={settings} />
```

---

### Follow-up Questions

**Q1. Does React perform deep comparison by default?**

**Answer:** No. Deep comparison is expensive, so React uses shallow comparison.

---

**Q2. Which React APIs rely on shallow comparison?**

**Answer:** `React.memo`, `PureComponent`, dependency arrays, and Redux selectors (in many cases).

---

**Q3. Why is immutability important in React?**

**Answer:** Because creating new references allows React to efficiently detect changes using shallow comparison.

## Question 13: What is React Strict Mode? Why do components render twice in development?

### Ideal Interview Answer (2–3 minutes)

`React.StrictMode` is a development-only feature that helps identify potential issues such as impure rendering, missing effect cleanup, and usage of deprecated APIs.

One common behavior in React 18 is that components, effects, and some lifecycle methods are intentionally invoked twice in development. This is done to detect side effects that could cause bugs in production.

This double rendering **does not happen in production builds**. React mounts, unmounts, and mounts the component again to verify that your component behaves correctly and cleans up resources properly.

If an API call is executed twice in development, it's often because the effect isn't written to be idempotent or doesn't handle cleanup correctly.

---

### Code Example

```
useEffect(() => {
  console.log("API Call");

  return () => {
    console.log("Cleanup");
  };
}, []);
```

**Development (Strict Mode)**

```
API Call
Cleanup
API Call
```

**Production**

```
API Call
```

---

### Follow-up Questions

**Q1. Does Strict Mode affect production?**

**Answer:** No. It is enabled only in development.

---

**Q2. Why are effects executed twice?**

**Answer:** To detect side effects and verify that cleanup logic works correctly.

---

**Q3. Should I remove Strict Mode because my API is called twice?**

**Answer:** No. Instead, fix the effect logic so it behaves correctly in Strict Mode.

---

---

# Question 14: Why is an API getting called twice in React?

### Ideal Interview Answer (2–3 minutes)

There are several possible reasons:

1. **React Strict Mode** (most common in development).
2. Incorrect `useEffect` dependency array.
3. State updates inside `useEffect` causing another render.
4. Parent component re-rendering and triggering child effects.
5. Multiple component instances mounted simultaneously.

The first step is to check whether the issue occurs only in development. If yes, it's likely due to Strict Mode. If it also occurs in production, inspect the effect dependencies and rendering flow using React DevTools.

---

### Code Example

**❌ Incorrect**

```
useEffect(() => {
  fetchUsers();
});
```

Runs after **every render**.

---

**✅ Correct**

```
useEffect(() => {
  fetchUsers();
}, []);
```

Runs only on mount (except Strict Mode development behavior).

---

### Follow-up Questions

**Q1. Can a parent re-render trigger another API call?**

**Answer:** Yes, if the child effect depends on changing props or lacks a proper dependency array.

---

**Q2. How do you debug duplicate API calls?**

**Answer:** Check Strict Mode, inspect `useEffect` dependencies, and use React DevTools Profiler to identify unnecessary renders.

---

**Q3. Should API calls always be inside `useEffect`?**

**Answer:** Generally yes for component lifecycle-based fetching, though libraries like React Query or RTK Query are preferred for server state.

---

---

# Question 15: What are React Batching and Automatic Batching?

### Ideal Interview Answer (2–3 minutes)

Batching means React groups multiple state updates into a single render instead of rendering after every update.

Before React 18, batching occurred mainly inside React event handlers. Updates inside `setTimeout`, promises, or async callbacks triggered separate renders.

React 18 introduced **Automatic Batching**, where updates from asynchronous operations are also batched automatically, reducing unnecessary renders and improving performance.

---

### Code Example

```
setCount(c => c + 1);
setLoading(false);
```

Both updates result in **one render** instead of two.

---

### Follow-up Questions

**Q1. What is the benefit of batching?**

**Answer:** Fewer renders, better performance, and reduced DOM updates.

---

**Q2. Was batching available before React 18?**

**Answer:** Yes, but primarily within React event handlers.

---

**Q3. Can batching be disabled?**

**Answer:** Yes. `flushSync()` from `react-dom` forces React to process updates immediately.

---

### Code Example

```
import { flushSync } from "react-dom";

flushSync(() => {
  setCount(10);
});
```

---

---

# Question 16: What is `flushSync`? When would you use it?

### Ideal Interview Answer (2–3 minutes)

`flushSync` forces React to process pending state updates immediately instead of waiting for the normal batching process.

It's useful when you need the updated DOM synchronously, such as measuring an element's dimensions immediately after updating state or integrating with third-party libraries that require the DOM to be updated instantly.

It should be used sparingly because it bypasses React's optimizations and may negatively impact performance.

---

### Code Example

```
import { flushSync } from "react-dom";

function handleClick() {
  flushSync(() => {
    setOpen(true);
  });

  modalRef.current?.focus();
}
```

Without `flushSync`, the modal may not exist in the DOM when `focus()` is called.

---

### Follow-up Questions

**Q1. Does `flushSync` improve performance?**

**Answer:** No. It bypasses batching and should only be used when synchronous DOM updates are required.

---

**Q2. Is `flushSync` commonly used in applications?**

**Answer:** No. It's mainly needed for advanced scenarios involving DOM measurements or third-party integrations.

---

**Q3. What's the alternative to `flushSync`?**

**Answer:** Prefer React's normal rendering flow. Use `useLayoutEffect` or refs where appropriate before considering `flushSync`.

## Question 17: What is Concurrent Rendering in React 18?

### Ideal Interview Answer (2–3 minutes)

Concurrent Rendering is React 18's rendering model that allows React to **interrupt, pause, resume, or discard** rendering work before it is committed to the DOM. Its primary goal is to keep the UI responsive, especially during expensive rendering tasks.

A common misconception is that Concurrent Rendering makes rendering parallel or multi-threaded. It doesn't. JavaScript still runs on a single thread. Instead, React intelligently schedules rendering work and prioritizes urgent updates.

For example, while rendering a large table, if the user starts typing in a search box, React can pause the table rendering, process the typing event first, and then continue rendering the table.

It's important to note that **only the Render Phase is concurrent**. The Commit Phase remains synchronous to ensure the DOM stays consistent.

---

### Follow-up Questions

**Q1. Is Concurrent Rendering enabled automatically?**

**Answer:** React 18 supports it, but concurrent features are used only when APIs like `startTransition`, `Suspense`, or `useDeferredValue` are used.

---

**Q2. Can React interrupt DOM updates?**

**Answer:** No. Only rendering can be interrupted. DOM updates during the Commit Phase are always synchronous.

---

**Q3. Does Concurrent Rendering improve every application?**

**Answer:** No. It mainly benefits applications with expensive rendering or complex UI interactions.

---

---

# Question 18: What is `startTransition`? When should you use it?

### Ideal Interview Answer (2–3 minutes)

`startTransition` is a React 18 API that marks a state update as **non-urgent**. It tells React that the update can be delayed if a higher-priority update, such as typing or clicking, needs immediate attention.

It's commonly used for expensive UI updates like filtering large datasets, rendering dashboards, or updating search results.

Urgent updates should remain outside `startTransition`, while computationally expensive UI updates should be wrapped inside it.

---

### Code Example

```
import { startTransition } from "react";

function handleSearch(value: string) {
  setSearchText(value); // High priority

  startTransition(() => {
    setFilteredUsers(filterUsers(value)); // Low priority
  });
}
```

In this example:

- Typing remains responsive.
- Filtering can be deferred if needed.

---

### Follow-up Questions

**Q1. Does `startTransition` delay the update?**

**Answer:** Not necessarily. It marks the update as low priority, allowing React to schedule it appropriately.

---

**Q2. Should form input state be wrapped in `startTransition`?**

**Answer:** No. User input should remain high priority for immediate responsiveness.

---

**Q3. Is `startTransition` a replacement for debouncing?**

**Answer:** No. Debouncing reduces the number of updates, whereas `startTransition` changes the priority of updates.

---

---

# Question 19: What is `useTransition`? How is it different from `startTransition`?

### Ideal Interview Answer (2–3 minutes)

`useTransition` provides the same functionality as `startTransition` but also exposes a loading state through the `isPending` flag.

It's useful when you want to show a loading indicator while a low-priority update is being processed.

Use `startTransition` when you only need to mark an update as non-urgent. Use `useTransition` when the UI should indicate that a transition is in progress.

---

### Code Example

```
const [isPending, startTransition] = useTransition();

function handleFilter(value: string) {
  startTransition(() => {
    setFilteredProducts(filterProducts(value));
  });
}

return (
  <>
    {isPending && <p>Filtering...</p>}
  </>
);
```

---

### Follow-up Questions

**Q1. What does `isPending` indicate?**

**Answer:** It indicates that a transition is currently being processed.

---

**Q2. Can multiple transitions run simultaneously?**

**Answer:** Yes. React schedules them according to priority.

---

**Q3. Should every API call use `useTransition`?**

**Answer:** No. It's intended for improving UI responsiveness during non-urgent updates, not for all asynchronous operations.

---

---

# Question 20: What is `useDeferredValue`? When would you use it?

### Ideal Interview Answer (2–3 minutes)

`useDeferredValue` allows React to defer updating a value until higher-priority work has completed.

Unlike `startTransition`, which defers a **state update**, `useDeferredValue` defers the **consumption of a value**.

A common use case is a search page where the input should update immediately, but rendering a large filtered list can wait.

This improves the perceived responsiveness of the application without implementing custom throttling or debouncing.

---

### Code Example

```
const deferredSearch = useDeferredValue(search);

const filteredUsers = useMemo(() => {
  return users.filter(user =>
    user.name.includes(deferredSearch)
  );
}, [deferredSearch]);
```

The input updates immediately, while the expensive filtering uses the deferred value.

---

### Follow-up Questions

**Q1. Is `useDeferredValue` the same as debouncing?**

**Answer:** No. Debouncing delays updates by time, whereas `useDeferredValue` lets React schedule updates based on rendering priority.

---

**Q2. Does `useDeferredValue` delay the original state update?**

**Answer:** No. The original state updates immediately; only the deferred value may lag behind.

---

**Q3. When would you choose `useDeferredValue` over `startTransition`?**

**Answer:** Use `useDeferredValue` when you want to defer rendering based on a changing value. Use `startTransition` when you want to mark specific state updates as low priority.

## Question 17: What is Concurrent Rendering in React 18?

### Ideal Interview Answer (2–3 minutes)

Concurrent Rendering is React 18's rendering model that allows React to **interrupt, pause, resume, or discard** rendering work before it is committed to the DOM. Its primary goal is to keep the UI responsive, especially during expensive rendering tasks.

A common misconception is that Concurrent Rendering makes rendering parallel or multi-threaded. It doesn't. JavaScript still runs on a single thread. Instead, React intelligently schedules rendering work and prioritizes urgent updates.

For example, while rendering a large table, if the user starts typing in a search box, React can pause the table rendering, process the typing event first, and then continue rendering the table.

It's important to note that **only the Render Phase is concurrent**. The Commit Phase remains synchronous to ensure the DOM stays consistent.

---

### Follow-up Questions

**Q1. Is Concurrent Rendering enabled automatically?**

**Answer:** React 18 supports it, but concurrent features are used only when APIs like `startTransition`, `Suspense`, or `useDeferredValue` are used.

---

**Q2. Can React interrupt DOM updates?**

**Answer:** No. Only rendering can be interrupted. DOM updates during the Commit Phase are always synchronous.

---

**Q3. Does Concurrent Rendering improve every application?**

**Answer:** No. It mainly benefits applications with expensive rendering or complex UI interactions.

---

---

# Question 18: What is `startTransition`? When should you use it?

### Ideal Interview Answer (2–3 minutes)

`startTransition` is a React 18 API that marks a state update as **non-urgent**. It tells React that the update can be delayed if a higher-priority update, such as typing or clicking, needs immediate attention.

It's commonly used for expensive UI updates like filtering large datasets, rendering dashboards, or updating search results.

Urgent updates should remain outside `startTransition`, while computationally expensive UI updates should be wrapped inside it.

---

### Code Example

```
import { startTransition } from "react";

function handleSearch(value: string) {
  setSearchText(value); // High priority

  startTransition(() => {
    setFilteredUsers(filterUsers(value)); // Low priority
  });
}
```

In this example:

- Typing remains responsive.
- Filtering can be deferred if needed.

---

### Follow-up Questions

**Q1. Does `startTransition` delay the update?**

**Answer:** Not necessarily. It marks the update as low priority, allowing React to schedule it appropriately.

---

**Q2. Should form input state be wrapped in `startTransition`?**

**Answer:** No. User input should remain high priority for immediate responsiveness.

---

**Q3. Is `startTransition` a replacement for debouncing?**

**Answer:** No. Debouncing reduces the number of updates, whereas `startTransition` changes the priority of updates.

---

---

# Question 19: What is `useTransition`? How is it different from `startTransition`?

### Ideal Interview Answer (2–3 minutes)

`useTransition` provides the same functionality as `startTransition` but also exposes a loading state through the `isPending` flag.

It's useful when you want to show a loading indicator while a low-priority update is being processed.

Use `startTransition` when you only need to mark an update as non-urgent. Use `useTransition` when the UI should indicate that a transition is in progress.

---

### Code Example

```
const [isPending, startTransition] = useTransition();

function handleFilter(value: string) {
  startTransition(() => {
    setFilteredProducts(filterProducts(value));
  });
}

return (
  <>
    {isPending && <p>Filtering...</p>}
  </>
);
```

---

### Follow-up Questions

**Q1. What does `isPending` indicate?**

**Answer:** It indicates that a transition is currently being processed.

---

**Q2. Can multiple transitions run simultaneously?**

**Answer:** Yes. React schedules them according to priority.

---

**Q3. Should every API call use `useTransition`?**

**Answer:** No. It's intended for improving UI responsiveness during non-urgent updates, not for all asynchronous operations.

---

---

# Question 20: What is `useDeferredValue`? When would you use it?

### Ideal Interview Answer (2–3 minutes)

`useDeferredValue` allows React to defer updating a value until higher-priority work has completed.

Unlike `startTransition`, which defers a **state update**, `useDeferredValue` defers the **consumption of a value**.

A common use case is a search page where the input should update immediately, but rendering a large filtered list can wait.

This improves the perceived responsiveness of the application without implementing custom throttling or debouncing.

---

### Code Example

```
const deferredSearch = useDeferredValue(search);

const filteredUsers = useMemo(() => {
  return users.filter(user =>
    user.name.includes(deferredSearch)
  );
}, [deferredSearch]);
```

The input updates immediately, while the expensive filtering uses the deferred value.

---

### Follow-up Questions

**Q1. Is `useDeferredValue` the same as debouncing?**

**Answer:** No. Debouncing delays updates by time, whereas `useDeferredValue` lets React schedule updates based on rendering priority.

---

**Q2. Does `useDeferredValue` delay the original state update?**

**Answer:** No. The original state updates immediately; only the deferred value may lag behind.

---

**Q3. When would you choose `useDeferredValue` over `startTransition`?**

**Answer:** Use `useDeferredValue` when you want to defer rendering based on a changing value. Use `startTransition` when you want to mark specific state updates as low priority.

next

# Chapter 1 – React Core Architecture

## Question 21: What is React Suspense? How does it work?

### Ideal Interview Answer (2–3 minutes)

`Suspense` allows React to temporarily display a fallback UI while waiting for asynchronous work to complete. Initially, it was introduced for **code splitting with `React.lazy`**, and in modern React it's also used with data fetching frameworks that support Suspense.

Instead of manually managing loading states across components, Suspense lets React pause rendering of a component subtree and show a fallback until the required resource is ready.

A key point is that **Suspense itself does not fetch data**. It only controls what is rendered while something is pending.

---

### Code Example

```
import { Suspense, lazy } from "react";

const Dashboard = lazy(() => import("./Dashboard"));

function App() {
  return (
    <Suspense fallback={<h2>Loading Dashboard...</h2>}>
      <Dashboard />
    </Suspense>
  );
}
```

---

### Follow-up Questions

**Q1. Does Suspense fetch data?**

**Answer:** No. It only handles the loading UI while asynchronous work is pending.

---

**Q2. Can Suspense replace React Query or RTK Query?**

**Answer:** No. Those libraries manage server state. Suspense only manages rendering during loading.

---

**Q3. What is the most common use of Suspense today?**

**Answer:** Lazy loading components using `React.lazy()`.

---

---

# Question 22: What is `React.lazy()`? How is it different from normal imports?

### Ideal Interview Answer (2–3 minutes)

`React.lazy()` enables **lazy loading** of components. Instead of including a component in the initial JavaScript bundle, React loads it only when it's actually needed.

This reduces the initial bundle size and improves page load performance.

Since the component is loaded asynchronously, it must be wrapped inside a `Suspense` component to display a fallback while loading.

It's commonly used for routes, dashboards, admin panels, settings pages, and other features that aren't needed during the initial page load.

---

### Code Example

**Normal Import**

```
import Dashboard from "./Dashboard";
```

**Lazy Import**

```
const Dashboard = React.lazy(() => import("./Dashboard"));
```

---

### Follow-up Questions

**Q1. Can `React.lazy` be used without Suspense?**

**Answer:** No. React requires a Suspense boundary to handle the loading state.

---

**Q2. What's the main benefit of `React.lazy`?**

**Answer:** Smaller initial bundle size and faster initial page load.

---

**Q3. Should every component be lazy loaded?**

**Answer:** No. Frequently used or above-the-fold components should usually remain in the initial bundle.

---

---

# Question 23: What is Code Splitting? Why is it important?

### Ideal Interview Answer (2–3 minutes)

Code Splitting is the process of breaking a large JavaScript bundle into smaller chunks that can be loaded on demand.

Without Code Splitting, the browser downloads the entire application before rendering anything, increasing load time.

Using techniques like `React.lazy()`, dynamic imports, and route-level splitting, only the required JavaScript is downloaded initially. Additional chunks are fetched when users navigate to other parts of the application.

This improves performance, especially for large enterprise applications.

---

### Code Example

```
const AdminPage = React.lazy(() => import("./AdminPage"));
```

The `AdminPage` bundle is downloaded only when required.

---

### Follow-up Questions

**Q1. What is Route-level Code Splitting?**

**Answer:** Each route loads its own JavaScript bundle instead of downloading the entire application upfront.

---

**Q2. Which bundlers support Code Splitting?**

**Answer:** Webpack, Vite (via Rollup), Parcel, and most modern bundlers.

---

**Q3. Does Code Splitting reduce the total JavaScript size?**

**Answer:** No. It reduces the **initial download size** by loading code on demand.

---

---

# Question 24: How would you optimize the performance of a large React application?

### Ideal Interview Answer (2–3 minutes)

Performance optimization starts with **measurement**, not assumptions. I typically use React DevTools Profiler and browser performance tools to identify bottlenecks before applying optimizations.

Some common techniques include:

- Using `React.memo` for expensive components.
- Memoizing expensive calculations with `useMemo`.
- Stabilizing function references using `useCallback`.
- Implementing code splitting with `React.lazy`.
- Virtualizing large lists using libraries like `react-window`.
- Optimizing Context usage to avoid unnecessary re-renders.
- Using React Query or RTK Query for efficient server-state caching.
- Reducing unnecessary state and keeping it as close as possible to where it's used.
- Optimizing images and bundle size.

The key is to optimize based on profiling data rather than prematurely adding memoization everywhere.

---

### Follow-up Questions

**Q1. What's the first step before optimizing performance?**

**Answer:** Profile the application using React DevTools Profiler or browser performance tools.

---

**Q2. Is `React.memo` enough to optimize a large application?**

**Answer:** No. Performance optimization involves rendering, state management, network requests, bundle size, and browser rendering.

---

**Q3. What's one of the most common causes of poor React performance?**

**Answer:** Unnecessary re-renders caused by improper state management or unstable props.
