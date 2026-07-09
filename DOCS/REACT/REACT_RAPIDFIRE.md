# Rapid Fire React Round

> **Note:** These are short questions commonly asked during client interviews to quickly assess React knowledge. The expected answers are concise—typically 15–30 seconds.

---

## Q1. Does changing a `useRef` value cause a re-render?

**Answer:** No. Updating `ref.current` does not trigger a re-render because React doesn't track changes to refs.

---

## Q2. Which hook should be used to store mutable values without re-rendering?

**Answer:** `useRef`.

---

## Q3. What is the difference between `useRef` and `useState`?

**Answer:**

- `useState` triggers a re-render when updated.
- `useRef` stores mutable values without causing a re-render.

---

## Q4. Which phase can React interrupt?

**Answer:** The Render Phase.

---

## Q5. Which phase cannot be interrupted?

**Answer:** The Commit Phase.

---

## Q6. Does every state update cause a DOM update?

**Answer:** No. React updates the DOM only if reconciliation detects a change.

---

## Q7. Does every re-render create a new Virtual DOM?

**Answer:** Yes.

---

## Q8. Does every Virtual DOM change update the Real DOM?

**Answer:** No.

---

## Q9. Which comparison does `React.memo` perform?

**Answer:** Shallow comparison.

---

## Q10. What comparison is used for objects in JavaScript?

**Answer:** Reference comparison.

---

## Q11. Why does an inline object prop cause child re-renders?

```
<Child config={{ theme: "dark" }} />
```

**Answer:** A new object is created on every render, so the reference changes.

---

## Q12. Which hook is used to memoize a value?

**Answer:** `useMemo`.

---

## Q13. Which hook is used to memoize a function?

**Answer:** `useCallback`.

---

## Q14. Can `useMemo` improve every application's performance?

**Answer:** No. It should be used only for expensive computations where profiling shows a benefit.

---

## Q15. Why shouldn't `useCallback` be used everywhere?

**Answer:** It also has overhead. Memoize functions only when stable references provide a measurable benefit.

---

## Q16. Does `React.memo` prevent state updates?

**Answer:** No. It only skips re-renders caused by unchanged props.

---

## Q17. What is the purpose of the `key` prop?

**Answer:** It provides a stable identity for list elements during reconciliation.

---

## Q18. Why should array indexes generally not be used as keys?

**Answer:** Reordering or deleting items changes indexes, which can lead to incorrect state preservation and unnecessary re-renders.

---

## Q19. Does React pass the `key` prop to the component?

**Answer:** No.

---

## Q20. Which React feature enables lazy loading?

**Answer:** `React.lazy()`.

---

## Q21. Which component is required with `React.lazy()`?

**Answer:** `Suspense`.

---

## Q22. Does `Suspense` fetch data?

**Answer:** No. It only displays fallback UI while asynchronous work is pending.

---

## Q23. What is Automatic Batching?

**Answer:** React groups multiple state updates into a single render, reducing unnecessary re-renders.

---

## Q24. What is `flushSync` used for?

**Answer:** To force React to process pending state updates synchronously.

---

## Q25. What is Concurrent Rendering?

**Answer:** A rendering model that allows React to interrupt and prioritize rendering work to keep the UI responsive.

---

## Q26. What is `startTransition` used for?

**Answer:** To mark non-urgent state updates as low priority.

---

## Q27. What does `useTransition` provide in addition to `startTransition`?

**Answer:** An `isPending` flag to indicate that a transition is in progress.

---

## Q28. What is `useDeferredValue` used for?

**Answer:** To defer rendering based on a changing value while keeping the UI responsive.

---

## Q29. Does React use multi-threading for Concurrent Rendering?

**Answer:** No. JavaScript still runs on a single thread. React schedules rendering work intelligently.

---

## Q30. What is the biggest performance bottleneck in web applications?

**Answer:** Frequent and unnecessary DOM manipulations are generally more expensive than JavaScript execution.

---

## Q31. Does a parent re-render always cause child components to execute again?

**Answer:** Yes, unless the child is memoized (e.g., with `React.memo`) and its props remain unchanged.

---

## Q32. Which tool would you use to identify unnecessary re-renders?

**Answer:** React DevTools Profiler.

---

## Q33. Which hook runs after the browser paints?

**Answer:** `useEffect`.

---

## Q34. Which hook runs after the DOM update but before the browser paints?

**Answer:** `useLayoutEffect`.

---

## Q35. Can `useLayoutEffect` block painting?

**Answer:** Yes. Since it runs before the browser paints, expensive work inside it can delay rendering.

---

## Q36. Which is preferable for data fetching: `useEffect` or React Query/RTK Query?

**Answer:** For production applications, React Query or RTK Query is generally preferred because they provide caching, deduplication, retries, background refetching, and better server-state management.

---

## Q37. What is the difference between Client State and Server State?

**Answer:**

- **Client State:** UI-specific state managed by the application (e.g., modal open/close, theme, selected tab).
- **Server State:** Data fetched from an external server that requires synchronization, caching, and refetching.

---

## Q38. What is one common reason for stale data in React applications?

**Answer:** Not invalidating or refetching cached server data after a mutation.

---

## Q39. Should Context API be used for frequently changing application state?

**Answer:** Generally no. Frequently changing context values can trigger unnecessary re-renders across all consuming components.

---

## Q40. What's the first step before applying any performance optimization?

**Answer:** Measure and profile the application. Never optimize based on assumptions.

---

# Interviewer's Favorite Scenario Questions

These are often asked immediately after the rapid-fire round.

### Q41. My API is being called twice. What's the first thing you'll check?

**Answer:** Whether the application is running in React Strict Mode (development), then inspect `useEffect` dependencies.

---

### Q42. A page is slow. What is your debugging approach?

**Answer:**

1. Profile using React DevTools.
2. Check unnecessary re-renders.
3. Analyze bundle size.
4. Inspect network requests.
5. Check expensive computations.
6. Review browser performance traces.

---

### Q43. A memoized component still re-renders. Why?

**Answer:** Its props changed by reference, its context changed, or its own state changed.

---

### Q44. How do you identify unnecessary renders?

**Answer:** React DevTools Profiler, "Highlight updates" feature, and browser performance profiling.

---

### Q45. When would you use `useLayoutEffect` instead of `useEffect`?

**Answer:** When you need to read or modify the DOM before the browser paints, such as measuring element dimensions or managing focus.
