# Senior Frontend Interview Prep

This document contains 50 high-signal questions focusing on React 18/19, architecture

## 1. React Fundamentals & Internals

1. **Fiber Architecture:** Explain the two phases of a React render (Render vs. Commit). Why can the Render phase be paused, but the Commit phase cannot?
2. **Reconciliation:** If two elements of different types are swapped (e.g., `<div>` to `<span>`), how does the diffing algorithm handle the sub-tree?
3. **JSX Deep Dive:** Since JSX transpiles to function calls, how does React distinguish between a component (Capitalized) and a standard HTML tag (lowercase) at runtime?
4. **Declarative vs Imperative [Situation]:** You are migrating a legacy jQuery plugin that manipulates the DOM directly into a React component. How do you maintain a declarative interface while handling the imperative nature of the plugin?
5. **Batching:** How does Automatic Batching in React 18 differ from the batching in React 17, specifically regarding Promises and timeouts?

---

## 2. Deep Dive into Hooks

6. **Stale Closures:** You have a `useEffect` with a `setInterval` that accesses a state variable. The interval always logs the initial value. Why? How do you fix it without adding the state to the dependency array?
7. **useLayoutEffect vs. useEffect:** When exactly would you choose `useLayoutEffect`? Provide a scenario involving browser painting.
8. **useRef for Logic:** Can you use `useRef` to store data that affects the UI? Why or why not?
9. **Custom Hook Design [Situation]:** Your team needs to track "click-away" (outside clicks) for 10 different types of modals. Design a `useClickOutside` hook that is performant and doesn't create 10 separate global event listeners.
10. **Referential Equality:** Why is `useCallback` often a "premature optimization"? In what specific case is it _mandatory_ for app stability?
11. **useMemo Costs:** Is there a memory cost to `useMemo`? If you wrap every single constant in `useMemo`, how does that affect the garbage collector?
12. **The Rules of Hooks:** Why can't hooks be called inside loops? Explain the internal "linked list" mechanism React uses to track hook state.

---

## 3. Performance & Optimization

13. **Profiling:** You notice a frame drop during a complex list transition. Which metrics in the React Profiler do you look at first? (e.g., "Ranked" vs "Flamegraph").
14. **Virtualization Strategy:** When building a list of 100,000 items, why is `overflow: scroll` not enough? How do windowing libraries calculate which items to mount?
15. **React.memo Pitfall [Situation]:** You wrapped a component in `React.memo`, but it still re-renders every time the parent updates. The only prop is an object. What is the most likely cause?
16. **Concurrent Rendering:** Explain `useTransition`. How does it help in preventing the UI from freezing during a heavy state update?
17. **useDeferredValue:** How does `useDeferredValue` differ from standard debouncing or throttling?
18. **Code Splitting:** Beyond `React.lazy`, how do you handle "pre-fetching" a chunk when a user hovers over a navigation link?
19. **Tree Shaking:** How do you ensure your React component library is tree-shakable? (e.g., `sideEffects: false`).

---

## 4. State Management & Data Flow

20. **Context vs. Redux:** When does Context API become a performance bottleneck compared to an external store like Redux or Zustand?
21. **The Selector Pattern:** How do selectors prevent unnecessary re-renders in deep child components?
22. **Server State:** Why is `useEffect` considered an "anti-pattern" for data fetching in modern React? What does `TanStack Query` solve that a custom hook doesn't?
23. **Optimistic Updates [Situation]:** A user "likes" a post. How do you implement a UI that updates instantly but rolls back gracefully if the API fails?
24. **Caching:** Explain the difference between `staleTime` and `cacheTime` in modern data-fetching libraries.
25. **Client-Side vs. Route State:** How do you decide if a piece of data belongs in a global store or should be kept strictly in the URL?

---

## 5. Architecture & System Design

26. **Micro-Frontends:** If two different teams are building parts of a dashboard in React, how do you share the "User Authentication" state without tight coupling?
27. **Compound Components:** Build a `Tabs` component where the user can define the order of `Tab.List` and `Tab.Panels` freely. How do they share state?
28. **Feature-Based Folder Structure:** Why is `src/components`, `src/containers`, `src/hooks` considered a "legacy" structure? What are the benefits of a feature-grouped structure?
29. **Design System Tokens:** How do you bridge the gap between a Designer's Figma tokens and a React `ThemeProvider`?
30. **Composition vs Inheritance [Situation]:** You have a `Button` and a `IconButton`. Should `IconButton` extend `Button`? How do you use "Inversion of Control" here?
31. **Monorepos:** What are the pros/cons of using Turborepo or Nx for a React project with 50+ internal packages?

---

## 6. React 19 & Modern Features

32. **React Server Components (RSC):** Explain the fundamental difference between an RSC and a Client Component. Does an RSC ever re-render on the client?
33. **The "use" Hook:** How does the new `use()` hook allow you to handle promises and context conditionally?
34. **Form Actions:** How does React 19's `action` prop in `<form>` simplify the pending/error state management?
35. **The React Compiler:** If the new React Compiler automatically memoizes everything, what happens to our existing `useMemo` and `useCallback` calls?

---

## 7. Testing & Quality

36. **Testing Philosophy:** Why is testing "implementation details" (like internal state) a bad idea for long-term maintenance?
37. **Mocking:** How do you test a component that depends on a complex `useContext` hook without wrapping it in 5 different providers?
38. **Integration vs E2E [Situation]:** You have a 3-step checkout flow. Do you test this with React Testing Library or Playwright? Justify your choice based on "Confidence vs. Cost."
39. **Regression Testing:** How do you automate the detection of "CSS visual regressions" in a React component library?

---

## 8. Security & Web Standards

40. **XSS in React:** React escapes strings by default. How can a developer still accidentally introduce an XSS vulnerability?
41. **Authentication:** Where is the safest place to store a JWT in a React application? (LocalStorage vs. HttpOnly Cookies).
42. **SEO & Hydration [Situation]:** Your SSR-rendered HTML doesn't match the initial client-side render (Hydration Error). What are the top 3 common causes?

---

## 9. Accessibility (a11y)

43. **Focus Management [Situation]:** A user closes a Modal. Where should the focus go? How do you implement a "Focus Trap" for the modal?
44. **ARIA Roles:** When should you use `aria-live`? Explain the difference between `polite` and `assertive`.
45. **Semantic HTML:** Why is a `<button>` with an `onClick` better than a `<div>` with an `onClick` for a screen reader user?

---

## 10. Leadership & Decision Making

46. **Technical Debt [Situation]:** You inherit a massive React codebase using Class Components and Mixins. The business wants features fast. Do you refactor to Hooks first or build on top of legacy code?
47. **Code Reviews:** What are your top 3 non-negotiables when reviewing a PR for a Junior developer?
48. **Choosing a Stack [Situation]:** A stakeholder asks if you should use Next.js or a Vite-based SPA for a new internal admin tool. What questions do you ask them?
49. **Mentorship:** How do you handle a Senior dev who refuses to write unit tests because "it slows them down"?
50. **Future-Proofing:** How do you balance "bleeding edge" features (like React Experimental) with the need for production stability?
