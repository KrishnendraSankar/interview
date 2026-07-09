# Chapter 2 – Advanced React Hooks

## Question 1: Explain the complete lifecycle of `useEffect`.

### Ideal Interview Answer (2–3 minutes)

`useEffect` is used to perform side effects after React has committed changes to the DOM. It doesn't run during rendering; it executes after the browser has painted the updated UI.

The lifecycle is:

1. Component renders.
2. React commits changes to the DOM.
3. Browser paints the UI.
4. `useEffect` executes.
5. Before the effect runs again (or before unmounting), React executes the cleanup function.
6. The new effect then executes.

The cleanup function is important because it prevents memory leaks by removing subscriptions, timers, or event listeners created by the previous effect.

---

### Code Example

```
useEffect(() => {
  console.log("Effect Started");

  return () => {
    console.log("Cleanup");
  };
}, [userId]);
```

Execution:

```
Mount
↓
Effect Started

userId changes
↓
Cleanup
↓
Effect Started

Unmount
↓
Cleanup
```

---

### Follow-up Questions

**Q1. When does the cleanup function execute?**

**Answer:** Before the effect runs again and before the component unmounts.

---

**Q2. Does `useEffect` execute before rendering?**

**Answer:** No. It executes after the DOM has been updated and the browser has painted.

---

**Q3. Can multiple `useEffect`s exist in one component?**

**Answer:** Yes. React executes them in the order they are declared.

---

---

# Question 2: Why should you avoid putting too much logic inside one `useEffect`?

### Ideal Interview Answer (2–3 minutes)

A single `useEffect` should have **one responsibility**. Mixing unrelated logic—such as API calls, event listeners, timers, and analytics—makes the effect harder to understand, test, and maintain.

Separating concerns into multiple effects improves readability and ensures each effect re-runs only when its specific dependencies change.

This also reduces the risk of introducing bugs due to unrelated dependency changes.

---

### Code Example

❌ **Bad**

```
useEffect(() => {
  fetchUsers();

  window.addEventListener("resize", handleResize);

  document.title = "Dashboard";

  return () => {
    window.removeEventListener("resize", handleResize);
  };
}, [userId]);
```

---

✅ **Better**

```
useEffect(() => {
  fetchUsers();
}, [userId]);

useEffect(() => {
  window.addEventListener("resize", handleResize);

  return () => {
    window.removeEventListener("resize", handleResize);
  };
}, []);

useEffect(() => {
  document.title = "Dashboard";
}, []);
```

---

### Follow-up Questions

**Q1. Is having multiple `useEffect`s a bad practice?**

**Answer:** No. Splitting effects by responsibility is considered a best practice.

---

**Q2. Why does React allow multiple effects?**

**Answer:** To separate unrelated side effects and simplify dependency management.

---

**Q3. How do multiple effects execute?**

**Answer:** In the order they are declared within the component.

---

---

# Question 3: What are stale closures in React?

### Ideal Interview Answer (2–3 minutes)

A stale closure occurs when a function captures an old value from a previous render instead of the latest state or props.

Since React re-executes the component on every render, each render creates new variables. If a callback or effect holds onto variables from an earlier render, it may use outdated values.

This commonly happens with `setInterval`, `setTimeout`, event listeners, and asynchronous callbacks.

To avoid stale closures, include the required dependencies in `useEffect`, use functional state updates when appropriate, or store mutable values in `useRef`.

---

### Code Example

❌ **Stale Closure**

```
useEffect(() => {
  const timer = setInterval(() => {
    console.log(count);
  }, 1000);

  return () => clearInterval(timer);
}, []);
```

The interval always logs the initial value of `count`.

---

✅ **Solution**

```
useEffect(() => {
  const timer = setInterval(() => {
    console.log(count);
  }, 1000);

  return () => clearInterval(timer);
}, [count]);
```

---

### Follow-up Questions

**Q1. Where are stale closures commonly seen?**

**Answer:** `setInterval`, event listeners, async callbacks, and delayed functions.

---

**Q2. Can `useRef` help solve stale closures?**

**Answer:** Yes. It can store the latest value without causing re-renders.

---

**Q3. Is every closure in React stale?**

**Answer:** No. Closures are normal in JavaScript; they become stale only when they capture outdated values unintentionally.

---

---

# Question 4: Why is the dependency array important in `useEffect`?

### Ideal Interview Answer (2–3 minutes)

The dependency array tells React **when an effect should re-run**. React compares each dependency using reference equality. If any dependency changes, React first executes the cleanup function (if present) and then runs the effect again.

An incorrect dependency array can cause:

- Infinite render loops
- Stale data
- Missing updates
- Unnecessary API calls

Rather than trying to "control" effect execution by omitting dependencies, it's better to write effects that correctly declare all external values they use.

---

### Code Example

```
useEffect(() => {
  fetchUser(userId);
}, [userId]);
```

Whenever `userId` changes, the effect runs again.

---

### Follow-up Questions

**Q1. What happens if you omit the dependency array?**

**Answer:** The effect runs after every render.

---

**Q2. What does an empty dependency array (`[]`) mean?**

**Answer:** The effect runs once after the initial mount (except for React Strict Mode behavior in development).

---

**Q3. Why shouldn't dependencies be removed to silence ESLint warnings?**

**Answer:** Because it can introduce stale closures and inconsistent application behavior. The effect should be rewritten instead of suppressing valid dependencies.

## Question 5: When should you use `useEffect` and when should you avoid it?

### Ideal Interview Answer (2–3 minutes)

`useEffect` should be used only for **synchronizing your component with external systems**. Examples include:

- API calls (if not using React Query/RTK Query)
- WebSocket connections
- Event listeners
- Timers
- Local Storage
- Third-party libraries
- DOM manipulation

A common mistake is using `useEffect` for data transformation or deriving state. If a value can be calculated from existing props or state during rendering, it shouldn't be stored in state or computed inside an effect.

The React team also recommends minimizing the use of `useEffect`. Many effects can be replaced with direct calculations, event handlers, or memoization, resulting in simpler and more predictable components.

---

### Code Example

❌ **Avoid derived state**

```
const [fullName, setFullName] = useState("");

useEffect(() => {
  setFullName(`${firstName} ${lastName}`);
}, [firstName, lastName]);
```

---

✅ **Preferred**

```
const fullName = `${firstName} ${lastName}`;
```

---

### Follow-up Questions

**Q1. Should derived state be stored in `useState`?**

**Answer:** No. If it can be calculated during rendering, compute it directly.

---

**Q2. Should every API call be inside `useEffect`?**

**Answer:** Not necessarily. In production applications, React Query or RTK Query is generally preferred.

---

**Q3. Is `useEffect` a replacement for lifecycle methods?**

**Answer:** No. Think of `useEffect` as a synchronization mechanism, not a lifecycle replacement.

---

---

# Question 6: What are common mistakes developers make with `useEffect`?

### Ideal Interview Answer (2–3 minutes)

Some common mistakes include:

- Missing dependencies, leading to stale closures.
- Adding unnecessary dependencies, causing excessive effect executions.
- Updating state inside an effect without proper conditions, creating infinite loops.
- Combining unrelated logic into a single effect.
- Forgetting cleanup for timers, subscriptions, or event listeners.
- Using effects for derived state instead of calculating values directly.

My approach is to keep each effect focused on a single responsibility and ensure every external value referenced inside the effect is properly declared as a dependency.

---

### Code Example

❌ **Infinite Loop**

```
useEffect(() => {
  setCount(count + 1);
}, [count]);
```

---

✅ **Correct**

```
useEffect(() => {
  fetchUsers();
}, []);
```

---

### Follow-up Questions

**Q1. What's the most common cause of infinite render loops?**

**Answer:** Updating a dependency inside an effect that depends on that same value.

---

**Q2. Why should event listeners always have cleanup?**

**Answer:** To prevent duplicate listeners and memory leaks.

---

**Q3. Is disabling the `exhaustive-deps` ESLint rule a good solution?**

**Answer:** No. It's usually better to restructure the effect than suppress the warning.

---

---

# Question 7: Explain `useLayoutEffect`. How is it different from `useEffect`?

### Ideal Interview Answer (2–3 minutes)

Both hooks perform side effects, but they execute at different times.

- `useEffect` runs **after** the browser paints.
- `useLayoutEffect` runs **after the DOM has been updated but before the browser paints**.

Because `useLayoutEffect` blocks painting, it should be reserved for cases where the UI must be measured or modified before the user sees it.

Typical use cases include:

- Measuring element dimensions
- Managing scroll position
- Positioning tooltips or popovers
- Setting focus before paint

For most side effects, `useEffect` is the preferred choice because it doesn't block rendering.

---

### Code Example

```
const ref = useRef<HTMLDivElement>(null);

useLayoutEffect(() => {
  console.log(ref.current?.getBoundingClientRect());
}, []);
```

---

### Follow-up Questions

**Q1. Why is `useLayoutEffect` considered more expensive?**

**Answer:** Because it blocks the browser from painting until the effect completes.

---

**Q2. Should API calls be made in `useLayoutEffect`?**

**Answer:** No. API calls should generally be placed in `useEffect` or handled by a data-fetching library.

---

**Q3. What's a common use case for `useLayoutEffect`?**

**Answer:** Measuring DOM elements before rendering them on screen.

---

---

# Question 8: Explain `useRef`. When would you choose it over `useState`?

### Ideal Interview Answer (2–3 minutes)

`useRef` provides a mutable object whose value persists across renders without triggering a re-render.

Unlike `useState`, updating `ref.current` does not cause React to render the component again.

I use `useRef` when I need to:

- Access DOM elements
- Store timer IDs
- Keep previous values
- Store mutable data that doesn't affect the UI
- Avoid stale closures in callbacks

If changing the value should update the UI, I use `useState`. If it's only internal mutable data, I use `useRef`.

---

### Code Example

```
const inputRef = useRef<HTMLInputElement>(null);

function handleFocus() {
  inputRef.current?.focus();
}
```

---

### Follow-up Questions

**Q1. Does updating `ref.current` trigger a re-render?**

**Answer:** No.

---

**Q2. Can `useRef` store any value?**

**Answer:** Yes. It can store DOM references or any mutable JavaScript value.

---

**Q3. Should UI state be stored in `useRef`?**

**Answer:** No. If the UI depends on the value, it should be managed with `useState` or another state management solution.

## Question 9: When would you choose `useRef` over `useState`? Give some real-world examples.

### Ideal Interview Answer (2–3 minutes)

The decision depends on **whether the value affects the UI**.

If changing a value should trigger a UI update, I use `useState`. If I need to persist a mutable value across renders without causing a re-render, I use `useRef`.

Some real-world examples where I use `useRef` are:

- Storing interval or timeout IDs.
- Managing focus on input elements.
- Keeping track of the previous value of a prop or state.
- Preventing duplicate API calls.
- Accessing third-party library instances like charts or maps.
- Storing WebSocket connections.

Using `useState` for these cases would trigger unnecessary renders, whereas `useRef` keeps the component more efficient.

---

### Code Example

**Store Previous Value**

```
const previousPrice = useRef(price);

useEffect(() => {
  previousPrice.current = price;
}, [price]);
```

---

**Store Timer ID**

```
const timerRef = useRef<number>();

useEffect(() => {
  timerRef.current = window.setInterval(fetchData, 5000);

  return () => clearInterval(timerRef.current);
}, []);
```

---

### Follow-up Questions

**Q1. Can `useRef` replace `useState`?**

**Answer:** No. If the UI depends on the value, `useState` should be used.

---

**Q2. Why doesn't updating `ref.current` trigger a re-render?**

**Answer:** Because React doesn't track changes to refs during reconciliation.

---

**Q3. Can `useRef` be used to store API responses?**

**Answer:** Yes, but only if the response isn't used for rendering. Otherwise, use `useState` or a server-state library.

---

---

# Question 10: Explain `useImperativeHandle`. When have you used it?

### Ideal Interview Answer (2–3 minutes)

`useImperativeHandle` allows a child component to expose a controlled public API to its parent through a `ref`.

Instead of exposing the entire DOM element or component instance, I can expose only the methods that the parent should access.

I've used it for reusable UI components like:

- Custom Modal
- Date Picker
- Rich Text Editor
- File Upload
- Form Components

This keeps the component encapsulated while still allowing the parent to trigger specific actions such as `open()`, `close()`, or `reset()`.

---

### Code Example

```
const Modal = forwardRef((props, ref) => {
  useImperativeHandle(ref, () => ({
    open() {
      console.log("Open Modal");
    },

    close() {
      console.log("Close Modal");
    }
  }));

  return <div>Modal</div>;
});
```

Parent

```
modalRef.current.open();
```

---

### Follow-up Questions

**Q1. Why not expose the entire child component?**

**Answer:** It breaks encapsulation. `useImperativeHandle` exposes only the required methods.

---

**Q2. Which hook is used together with `useImperativeHandle`?**

**Answer:** `forwardRef` (React 18 and earlier). In newer React versions, `ref` can be passed as a prop in supported patterns.

---

**Q3. Is `useImperativeHandle` commonly used?**

**Answer:** It's used selectively in reusable component libraries, not in everyday components.

---

---

# Question 11: What are Custom Hooks? What are some best practices while designing them?

### Ideal Interview Answer (2–3 minutes)

A Custom Hook is a JavaScript function that encapsulates reusable stateful logic using React Hooks.

The goal isn't just code reuse—it's to encapsulate business logic, improve maintainability, and simplify components.

Some best practices I follow are:

- Keep each hook focused on a single responsibility.
- Don't mix UI logic with business logic.
- Return only the values and functions the consumer needs.
- Keep hooks composable.
- Avoid unnecessary re-renders by stabilizing returned functions when appropriate.
- Name hooks with the `use` prefix.

Examples include:

- `useDebounce`
- `useAuth`
- `useFetch`
- `usePagination`
- `useLocalStorage`
- `useInfiniteScroll`

---

### Code Example

```
function useWindowWidth() {
  const [width, setWidth] = useState(window.innerWidth);

  useEffect(() => {
    const resize = () => setWidth(window.innerWidth);

    window.addEventListener("resize", resize);

    return () => window.removeEventListener("resize", resize);
  }, []);

  return width;
}
```

---

### Follow-up Questions

**Q1. Can one Custom Hook call another Custom Hook?**

**Answer:** Yes. Hooks are composable and can build upon each other.

---

**Q2. Can a Custom Hook render JSX?**

**Answer:** No. It returns logic, state, and functions—not UI.

---

**Q3. Can Custom Hooks have their own state?**

**Answer:** Yes. Each hook invocation has its own independent state.

---

---

# Question 12: What are the Rules of Hooks? Why are they important?

### Ideal Interview Answer (2–3 minutes)

The two primary Rules of Hooks are:

1. Only call Hooks at the top level.
2. Only call Hooks from React components or Custom Hooks.

React relies on the order in which Hooks are called to associate state with the correct hook. If Hooks are called conditionally or inside loops, that order changes, leading to incorrect state mapping and unpredictable behavior.

These rules ensure React can correctly preserve state across renders.

---

### Code Example

❌ **Incorrect**

```
if (isLoggedIn) {
  useEffect(() => {
    ...
  }, []);
}
```

---

✅ **Correct**

```
useEffect(() => {
  if (isLoggedIn) {
    ...
  }
}, [isLoggedIn]);
```

---

### Follow-up Questions

**Q1. Why can't Hooks be called conditionally?**

**Answer:** Because React depends on a consistent Hook call order across renders.

---

**Q2. Can Hooks be called inside loops?**

**Answer:** No. They should always be called at the top level of the component or Custom Hook.

---

**Q3. How does React enforce these rules?**

**Answer:** Through the `eslint-plugin-react-hooks` package and React's internal Hook ordering mechanism.

## Question 13: How do you optimize expensive calculations in React?

### Ideal Interview Answer (2–3 minutes)

I first verify whether the calculation is actually a performance bottleneck using the React DevTools Profiler. If the computation is expensive and runs on every render unnecessarily, I use `useMemo`.

However, I avoid using `useMemo` for simple calculations because it also has a maintenance and memory cost. Memoization should only be applied when the cost of recomputing is higher than the cost of memoization.

Examples include:

- Filtering large datasets
- Sorting thousands of records
- Aggregating dashboard statistics
- Complex data transformations

---

### Code Example

❌ **Recalculates on every render**

```
const filteredUsers = users.filter(user =>
  user.name.includes(search)
);
```

---

✅ **Optimized**

```
const filteredUsers = useMemo(() => {
  return users.filter(user =>
    user.name.includes(search)
  );
}, [users, search]);
```

---

### Follow-up Questions

**Q1. Should every calculation use `useMemo`?**

**Answer:** No. Use it only for expensive computations that are repeatedly executed.

---

**Q2. Does `useMemo` guarantee memoization?**

**Answer:** No. It's a performance optimization hint. React may discard cached values if needed.

---

**Q3. What's the biggest mistake with `useMemo`?**

**Answer:** Using it everywhere without profiling, which can actually reduce performance.

---

---

# Question 14: When should you use `useCallback`? Can it actually make performance worse?

### Ideal Interview Answer (2–3 minutes)

`useCallback` memoizes a function reference. Its primary purpose is to prevent unnecessary child re-renders when passing callbacks to memoized components or to stabilize functions used in dependency arrays.

I don't use `useCallback` for every function because React still has to maintain the memoized reference. If the function is inexpensive and isn't passed to memoized children, `useCallback` often provides no benefit and may add unnecessary complexity.

I typically use it when:

- Passing callbacks to `React.memo` components.
- Preventing unnecessary effect executions.
- Maintaining stable references for custom hooks.

---

### Code Example

❌ **New function every render**

```
<Child onDelete={(id) => deleteUser(id)} />
```

---

✅ **Stable reference**

```
const handleDelete = useCallback((id: number) => {
  deleteUser(id);
}, []);

<Child onDelete={handleDelete} />
```

---

### Follow-up Questions

**Q1. Is `useCallback` a performance optimization?**

**Answer:** Yes, but only when stable function references matter.

---

**Q2. Does `useCallback` stop a component from re-rendering?**

**Answer:** No. It only memoizes the function reference.

---

**Q3. When is `useCallback` unnecessary?**

**Answer:** When the function isn't passed to memoized components or used as a dependency where reference stability matters.

---

---

# Question 15: Explain the dependency array in `useMemo` and `useCallback`. What are common mistakes?

### Ideal Interview Answer (2–3 minutes)

The dependency array determines **when React should recompute the memoized value or recreate the memoized function**.

If any dependency changes, React discards the previous cached result and computes a new one.

Common mistakes include:

- Missing dependencies, leading to stale values or stale closures.
- Adding unnecessary dependencies, causing frequent recomputation.
- Using unstable objects or arrays as dependencies, which change by reference on every render.

The dependency array should include every external value used inside the callback or computation.

---

### Code Example

❌ **Incorrect**

```
const total = useMemo(() => {
  return calculateTotal(items, tax);
}, [items]);
```

`tax` is missing.

---

✅ **Correct**

```
const total = useMemo(() => {
  return calculateTotal(items, tax);
}, [items, tax]);
```

---

### Follow-up Questions

**Q1. What happens if a dependency is omitted?**

**Answer:** The memoized value may become stale and no longer reflect the latest data.

---

**Q2. What happens if too many dependencies are added?**

**Answer:** React recomputes more frequently, reducing the benefit of memoization.

---

**Q3. How does React compare dependencies?**

**Answer:** Using shallow reference comparison (`Object.is`).

---

---

# Question 16: You've optimized your component with `React.memo`, `useMemo`, and `useCallback`, but it's still slow. What would you investigate next?

### Ideal Interview Answer (2–3 minutes)

Memoization is only one aspect of performance optimization. If the component is still slow, I'd profile the application to identify the actual bottleneck.

My investigation would include:

1. Checking the React DevTools Profiler for unnecessary renders.
2. Looking for large lists that require virtualization (`react-window` or `react-virtualized`).
3. Analyzing expensive API calls or repeated network requests.
4. Reviewing Context usage to identify broad re-rendering.
5. Checking bundle size and lazy loading opportunities.
6. Using Chrome Performance tools to detect layout thrashing, excessive paints, or scripting bottlenecks.
7. Reviewing expensive computations that may belong on the server.

The key is to optimize based on measured bottlenecks rather than assuming rendering is always the issue.

---

### Follow-up Questions

**Q1. Which tool would you use first?**

**Answer:** React DevTools Profiler.

---

**Q2. How do you optimize rendering of 10,000 rows?**

**Answer:** Use list virtualization with libraries like `react-window` or `react-virtualized`.

---

**Q3. Can poor Context design affect performance?**

**Answer:** Yes. A frequently changing Context value can trigger re-renders in all consuming components.
