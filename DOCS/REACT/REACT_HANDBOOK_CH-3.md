# Chapter 3 – React State Management

## Question 1: How do you decide whether a state should be local, shared via Context, or managed using Redux Toolkit?

### Ideal Interview Answer (2–3 minutes)

I decide based on **who needs the data and how frequently it changes**, rather than choosing a library first.

- **Local State (`useState`)**: When the data is used only within a single component or a small component hierarchy. For example, form inputs, modal visibility, or selected tabs.
- **Context API**: When multiple components need shared application state that changes infrequently, such as theme, authenticated user, or language.
- **Redux Toolkit**: When the application has complex shared client state, multiple update sources, cross-feature communication, or advanced debugging requirements.

One important distinction is that **server data should not be stored in Redux unless there's a specific business requirement**. For server state, I prefer React Query or RTK Query because they provide caching, deduplication, retries, and background refetching out of the box.

The goal is to keep state as close as possible to where it's used and avoid introducing global state unnecessarily.

---

### Follow-up Questions

**Q1. Would you store modal open/close state in Redux?**

**Answer:** Usually no. It's local UI state and should remain inside the component unless multiple unrelated components need to control it.

---

**Q2. Would you store the logged-in user in Context?**

**Answer:** Yes. Authentication data is a common use case for Context, provided it doesn't change frequently.

---

**Q3. Would you store API responses in Redux?**

**Answer:** Generally no. React Query or RTK Query is a better choice for managing server state.

---

---

# Question 2: What is State Colocation? Why is it considered a React best practice?

### Ideal Interview Answer (2–3 minutes)

State Colocation means **placing state as close as possible to the components that actually use it**.

A common mistake is lifting state too high in the component tree, which causes unnecessary parent and sibling re-renders.

For example, if only a `SearchBar` component needs the search input while the user is typing, the search text should remain inside `SearchBar`. Only the final search result or selected value should be shared if other components need it.

This approach improves performance, simplifies components, and reduces unnecessary rendering.

---

### Code Example

❌ **State too high**

```
<App>
   ├── SearchBar
   ├── Sidebar
   ├── Footer
```

Every keystroke re-renders the entire tree.

---

✅ **Colocated State**

```
<SearchBar>
   searchText
</SearchBar>
```

Only `SearchBar` re-renders while typing.

---

### Follow-up Questions

**Q1. Does State Colocation improve performance?**

**Answer:** Yes. It limits re-renders to only the components that depend on the state.

---

**Q2. Should every state be lifted to the parent?**

**Answer:** No. Lift state only when multiple components need to share it.

---

**Q3. What's the downside of lifting state unnecessarily?**

**Answer:** Increased re-renders, tighter coupling, and more complex component hierarchies.

---

---

# Question 3: What is Prop Drilling? Is it always a bad practice?

### Ideal Interview Answer (2–3 minutes)

Prop Drilling occurs when data is passed through multiple intermediate components that don't actually use it, simply to reach a deeply nested child.

While it's often viewed negatively, Prop Drilling is **not always a problem**. If data passes through only one or two levels, using props keeps the data flow explicit and easier to understand.

It becomes problematic when many intermediate components are forced to accept and forward props they don't need, making the component tree harder to maintain.

Before introducing Context or Redux, I evaluate whether the drilling is actually causing maintenance issues.

---

### Code Example

```
<App>
   ↓
Dashboard
   ↓
Sidebar
   ↓
Profile
```

If only `Profile` needs `user`, passing it through `Dashboard` and `Sidebar` is Prop Drilling.

---

### Follow-up Questions

**Q1. Is Prop Drilling a React limitation?**

**Answer:** No. It's simply a consequence of explicit parent-to-child data flow.

---

**Q2. How much Prop Drilling is acceptable?**

**Answer:** One or two levels are generally acceptable. Beyond that, consider Context or another state management solution.

---

**Q3. Does Context completely replace Prop Drilling?**

**Answer:** It helps avoid deep drilling but should be used judiciously, as Context updates can trigger broad re-renders.

---

---

# Question 4: Your application has extensive Prop Drilling. Would you immediately replace it with Context API?

### Ideal Interview Answer (2–3 minutes)

Not immediately.

My first step is to evaluate whether the Prop Drilling is actually causing a maintenance problem.

If only a few components are involved, props are often simpler and more explicit than Context.

If the same data is needed across many unrelated parts of the application, Context becomes a good choice.

However, I avoid putting frequently changing state into a single Context because every consuming component re-renders when the Context value changes.

For large applications, I often split Context into multiple smaller providers or use Redux Toolkit if the shared state becomes complex.

---

### Follow-up Questions

**Q1. What's the biggest drawback of Context?**

**Answer:** All consuming components re-render when the Context value changes.

---

**Q2. Can multiple Context Providers exist in one application?**

**Answer:** Yes. Splitting Context by responsibility is a common optimization strategy.

---

**Q3. Is Context a state management library?**

**Answer:** No. It's a dependency injection mechanism for sharing values. State still needs to be managed with hooks like `useState` or `useReducer`.

## Question 5: How does the Context API work internally? Why do all consumers re-render when the context value changes?

### Ideal Interview Answer (2–3 minutes)

Context works by allowing a **Provider** to expose a value to all components below it in the component tree.

When the `value` prop of the Provider changes, React notifies every component that consumes that context. React does **not** know which specific property inside the context each consumer is using—it only knows that the context value reference has changed.

As a result, **all consuming components re-render**, even if they use only a small part of the context.

For example, if a context contains `{ user, theme, language }` and only `theme` changes, components using only `user` will still re-render if the context object is recreated.

This is why Context is best suited for infrequently changing data, and why splitting contexts or using selector-based libraries can improve performance.

---

### Code Example

```
const AppContext = createContext(null);

<AppContext.Provider value={{ user, theme }}>
    {children}
</AppContext.Provider>
```

Whenever either `user` or `theme` changes, all consumers re-render.

---

### Follow-up Questions

**Q1. Does React track which property a consumer uses?**

**Answer:** No. React tracks the context value reference, not individual properties.

---

**Q2. Is Context slow?**

**Answer:** No. The issue isn't Context itself; it's placing frequently changing values into a single context.

---

**Q3. Can memoizing a consumer with `React.memo` prevent Context re-renders?**

**Answer:** No. A context update causes the consumer to re-render regardless of `React.memo`.

---

---

# Question 6: How do you optimize Context API performance?

### Ideal Interview Answer (2–3 minutes)

There are several strategies I commonly use:

1. **Split Contexts** by responsibility instead of storing everything in one global context.
2. **Memoize the Provider value** using `useMemo` to avoid creating a new object on every render.
3. Keep frequently changing state out of Context whenever possible.
4. For highly dynamic shared state, prefer Redux Toolkit, Zustand, or selector-based state management.

The biggest optimization is designing the Context properly rather than trying to optimize consumers afterward.

---

### Code Example

❌ **Bad**

```
<AppContext.Provider
    value={{
        user,
        theme,
        language
    }}
>
```

---

✅ **Better**

```
<UserProvider>
<ThemeProvider>
<LanguageProvider>
```

Each context updates independently.

---

### Follow-up Questions

**Q1. Why use multiple Contexts instead of one?**

**Answer:** It reduces unnecessary re-renders by isolating updates.

---

**Q2. Why wrap the Provider value with `useMemo`?**

**Answer:** To avoid creating a new object reference on every parent render.

---

**Q3. Is Context suitable for rapidly changing application state?**

**Answer:** Generally no. Frequent updates can trigger many unnecessary re-renders.

---

---

# Question 7: Why should the Provider value be memoized?

### Ideal Interview Answer (2–3 minutes)

Every render creates a new object.

Even if the actual data hasn't changed, React sees a different object reference and considers the context value updated, causing all consumers to re-render.

Using `useMemo` ensures the Provider value changes only when one of its dependencies changes.

This is one of the simplest and most effective Context optimizations.

---

### Code Example

❌ **Without memoization**

```
<AppContext.Provider
    value={{
        user,
        logout
    }}
>
```

A new object is created every render.

---

✅ **With memoization**

```
const contextValue = useMemo(() => ({
    user,
    logout
}), [user, logout]);

<AppContext.Provider value={contextValue}>
```

---

### Follow-up Questions

**Q1. Does `useMemo` stop context updates?**

**Answer:** No. It only prevents unnecessary updates caused by new object references.

---

**Q2. Should every Provider value use `useMemo`?**

**Answer:** In most production applications, yes, especially when the value is an object.

---

**Q3. If `user` changes, will consumers still re-render?**

**Answer:** Yes. `useMemo` only avoids unnecessary re-renders when dependencies haven't changed.

---

---

# Question 8: Context API vs Redux Toolkit vs React Query — how do you choose?

### Ideal Interview Answer (2–3 minutes)

I first identify **what kind of state** I'm dealing with.

- **Context API** is best for lightweight, infrequently changing application-wide state such as authentication, theme, or language.
- **Redux Toolkit** is best for complex client-side state shared across multiple features, especially when predictable updates, middleware, DevTools, and scalable architecture are required.
- **React Query** (or RTK Query) is designed for **server state**. It handles fetching, caching, background refetching, retries, deduplication, pagination, and cache invalidation.

One mistake I often see is storing API responses in Redux. Unless there's a specific business requirement, I prefer React Query or RTK Query because they're purpose-built for server state management.

---

### Follow-up Questions

**Q1. Where would you store the authenticated user?**

**Answer:** Context or Redux Toolkit, depending on the application's complexity.

---

**Q2. Where would you store product data fetched from an API?**

**Answer:** React Query or RTK Query.

---

**Q3. Would you replace Redux with Context in a large enterprise application?**

**Answer:** Generally no. Redux Toolkit provides better scalability, debugging, middleware support, and predictable state management for complex applications.

---

## Interview Scenario

### Scenario

Your application has:

- Theme
- Logged-in User
- Shopping Cart
- Notifications
- Product List (API)
- Search Results (API)
- Modal Visibility

**How would you manage each?**

### Ideal Answer

| State            | Recommended Solution                        |
| ---------------- | ------------------------------------------- |
| Theme            | Context API                                 |
| Logged-in User   | Context API or Redux Toolkit                |
| Shopping Cart    | Redux Toolkit                               |
| Notifications    | Redux Toolkit (or Context if simple)        |
| Product List     | React Query / RTK Query                     |
| Search Results   | React Query / RTK Query                     |
| Modal Visibility | Local`useState`(unless globally controlled) |

This kind of scenario-based question is very common because it evaluates your ability to choose the right tool for the right type of state, rather than defaulting to a single state management library for everything.

# Question 9: Why was Redux Toolkit introduced? What problems does it solve compared to traditional Redux?

### Ideal Interview Answer (2–3 minutes)

Redux Toolkit (RTK) was introduced to simplify Redux development and reduce boilerplate. Traditional Redux required multiple files for actions, action types, reducers, and store configuration, making applications difficult to maintain.

RTK provides utilities like `createSlice`, `configureStore`, and `createAsyncThunk`, allowing us to write much less code while following Redux best practices.

Another major advantage is that RTK uses **Immer** internally, so reducers can be written using mutable syntax while still producing immutable state updates.

Overall, RTK improves developer productivity, reduces boilerplate, and encourages a standardized project structure.

---

### Follow-up Questions

**Q1. Is Redux Toolkit a replacement for Redux?**

**Answer:** No. It's the official, recommended way to write Redux applications.

---

**Q2. Which library does RTK use internally for immutable updates?**

**Answer:** Immer.

---

**Q3. Can we write mutable code inside reducers in RTK?**

**Answer:** Yes. Immer converts those mutations into immutable updates behind the scenes.

---

---

# Question 10: Explain the Redux Toolkit data flow.

### Ideal Interview Answer (2–3 minutes)

Redux Toolkit follows the same unidirectional data flow as Redux.

1. A component dispatches an action.
2. The action is handled by a reducer inside a slice.
3. The reducer updates the store.
4. Components subscribed using `useSelector` receive the updated state and re-render if the selected value has changed.

The important point is that components never modify the store directly. All updates happen through dispatched actions, making state changes predictable and easy to debug.

---

### Flow Diagram

```
User Action
      │
      ▼
dispatch(action)
      │
      ▼
Slice Reducer
      │
      ▼
Redux Store Updated
      │
      ▼
useSelector()
      │
      ▼
Component Re-render
```

---

### Follow-up Questions

**Q1. Can a component update the Redux store directly?**

**Answer:** No. Updates must go through dispatched actions.

---

**Q2. What triggers a component to re-render?**

**Answer:** A change in the value returned by `useSelector`.

---

**Q3. Does every Redux state update re-render every component?**

**Answer:** No. Only components whose selected state changes will re-render.

---

---

# Question 11: What is a Slice in Redux Toolkit?

### Ideal Interview Answer (2–3 minutes)

A Slice is a self-contained module that groups related state, reducers, and generated action creators.

Instead of maintaining separate files for actions and reducers, RTK keeps everything related to a feature together.

For example, an authentication slice might contain:

- Initial state
- Login reducer
- Logout reducer
- Update profile reducer

This feature-based organization improves maintainability and scalability.

---

### Code Example

```
const authSlice = createSlice({
  name: "auth",

  initialState: {
    user: null
  },

  reducers: {
    login(state, action) {
      state.user = action.payload;
    },

    logout(state) {
      state.user = null;
    }
  }
});
```

---

### Follow-up Questions

**Q1. Does `createSlice` generate action creators?**

**Answer:** Yes. Action creators are generated automatically.

---

**Q2. Can a slice have multiple reducers?**

**Answer:** Yes. Each reducer represents a different action for that feature.

---

**Q3. Why is `createSlice` preferred?**

**Answer:** It reduces boilerplate and keeps related logic together.

---

---

# Question 12: How does Immer work in Redux Toolkit?

### Ideal Interview Answer (2–3 minutes)

Redux requires immutable state updates. Traditionally, this meant creating new objects manually using the spread operator, which became verbose for deeply nested state.

Redux Toolkit uses **Immer** internally. Immer lets us write reducers using mutable syntax, but under the hood it produces a new immutable state without modifying the original object.

This makes reducers easier to write while preserving Redux's immutability guarantees.

---

### Code Example

Without Immer

```
return {
  ...state,
  user: action.payload
};
```

With Immer (RTK)

```
state.user = action.payload;
```

Although it looks like a mutation, Immer creates a new immutable state internally.

---

### Follow-up Questions

**Q1. Does RTK actually mutate the Redux state?**

**Answer:** No. Immer creates a new immutable state behind the scenes.

---

**Q2. Can you still return a new object from a reducer?**

**Answer:** Yes. RTK supports both approaches.

---

**Q3. Is Immer specific to Redux Toolkit?**

**Answer:** No. Immer is a standalone library that RTK uses internally.

---

# Interview Scenario

## Scenario

You're reviewing a PR where a developer has created:

- `userActions.ts`
- `userActionTypes.ts`
- `userReducer.ts`
- `userConstants.ts`

for a simple authentication feature.

### What would you recommend?

### Ideal Answer

I would recommend using **Redux Toolkit's `createSlice`** to consolidate related logic into a single feature module.

Instead of maintaining separate files for actions, action types, and reducers, `createSlice` automatically generates action creators and action types while keeping the reducers alongside the state they manage.

This reduces boilerplate, improves readability, and aligns with the official Redux recommendation for modern applications.

---

## Notes for Interview

A senior interviewer may ask:

> **"If Redux Toolkit is so simple, why do companies still use Redux instead of only Context?"**

Your answer should focus on:

- Predictable state updates
- DevTools support
- Middleware ecosystem
- Scalable architecture
- Better handling of complex shared client state
- Easier debugging and testing

These architectural reasons matter more than the amount of code written.

## Question 13: What is `configureStore`? Why should you use it instead of `createStore`?

### Ideal Interview Answer (2–3 minutes)

`configureStore` is the recommended way to create a Redux store in Redux Toolkit. It simplifies store setup by providing sensible defaults.

Compared to the old `createStore`, `configureStore`:

- Automatically enables Redux DevTools.
- Adds useful middleware like `redux-thunk`.
- Performs development checks for accidental state mutations and non-serializable values.
- Makes middleware and reducer configuration much simpler.

In modern Redux applications, `createStore` is considered legacy, and `configureStore` should be used.

---

### Code Example

```
import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
  },
});
```

---

### Follow-up Questions

**Q1. Does `configureStore` automatically enable Redux DevTools?**

**Answer:** Yes, in development mode.

---

**Q2. Does it include middleware by default?**

**Answer:** Yes. It includes `redux-thunk` and several development middleware.

---

**Q3. Is `createStore` deprecated?**

**Answer:** It's considered legacy. Redux Toolkit recommends using `configureStore`.

---

---

# Question 14: Explain `useSelector`. How can improper usage affect performance?

### Ideal Interview Answer (2–3 minutes)

`useSelector` is used to read data from the Redux store. Whenever the selected value changes, the component re-renders.

A common mistake is selecting the entire state or returning a new object on every render. This causes unnecessary re-renders because React-Redux compares the selected value by reference.

The best practice is to select only the data the component needs and keep selectors as granular as possible.

For derived data or expensive calculations, I prefer memoized selectors using **Reselect**.

---

### Code Example

❌ **Bad**

```
const state = useSelector((state) => state);
```

The component re-renders whenever any part of the store changes.

---

✅ **Good**

```
const user = useSelector((state) => state.auth.user);
```

---

### Follow-up Questions

**Q1. Does `useSelector` perform a deep comparison?**

**Answer:** No. It uses strict reference equality (`===`) by default.

---

**Q2. Why shouldn't we select the entire store?**

**Answer:** Because any state change causes the component to re-render.

---

**Q3. What is the benefit of memoized selectors?**

**Answer:** They prevent unnecessary recalculations and re-renders for derived data.

---

---

# Question 15: What is the purpose of `useDispatch`?

### Ideal Interview Answer (2–3 minutes)

`useDispatch` provides access to the Redux store's `dispatch` function, allowing components to send actions to the store.

The component doesn't modify the store directly. Instead, it dispatches an action, and the appropriate reducer updates the state.

In larger applications, I usually dispatch action creators instead of manually creating action objects because it improves readability and type safety.

---

### Code Example

```
const dispatch = useDispatch();

dispatch(login(user));
```

---

### Follow-up Questions

**Q1. Does `dispatch` update the store directly?**

**Answer:** No. It sends an action to the reducer, which updates the store.

---

**Q2. Can `dispatch` trigger asynchronous operations?**

**Answer:** Yes, using middleware like `redux-thunk` or RTK Query.

---

**Q3. Should components contain complex business logic before dispatching?**

**Answer:** No. Keep components focused on UI and move business logic to thunks, services, or middleware where appropriate.

---

---

# Question 16: What are memoized selectors? Why would you use Reselect?

### Ideal Interview Answer (2–3 minutes)

A selector extracts data from the Redux store. A memoized selector caches the previous result and recalculates only when its input changes.

This is especially useful for expensive operations like filtering, sorting, or aggregating data.

Without memoization, these computations execute on every store update, even if the relevant data hasn't changed.

I use **Reselect** to create memoized selectors because it improves performance and keeps components simpler.

---

### Code Example

```
import { createSelector } from "@reduxjs/toolkit";

const selectUsers = (state) => state.users;

export const selectActiveUsers = createSelector(
  [selectUsers],
  (users) => users.filter((user) => user.active)
);
```

The filtering runs only when `users` changes.

---

### Follow-up Questions

**Q1. Does `createSelector` cache every result?**

**Answer:** It caches the most recent result by default.

---

**Q2. When should you use memoized selectors?**

**Answer:** For expensive derived data that is reused across renders.

---

**Q3. Should every selector be memoized?**

**Answer:** No. Simple property access doesn't require memoization.

---

---

# Interview Scenario

## Scenario

Your Redux store contains:

```
auth
products
orders
notifications
cart
settings
dashboard
```

A developer writes:

```
const state = useSelector((state) => state);
```

and passes the required data to child components.

### Is this a good approach?

### Ideal Answer

No.

Selecting the entire Redux state causes the component to re-render whenever **any slice** changes, even if the component uses only one small piece of data.

Instead, select only the required slice:

```
const cart = useSelector((state) => state.cart);
```

or even more granular:

```
const cartItems = useSelector((state) => state.cart.items);
```

This minimizes unnecessary re-renders and improves performance, especially in large applications.

---

## Interview Tip (Important)

This is a very common follow-up:

> **Interviewer:** "If `useSelector` already prevents unnecessary re-renders, why do we need `React.memo`?"

**Expected Answer:**

They solve different problems.

- **`useSelector`** controls re-rendering based on **Redux state changes**.
- **`React.memo`** prevents re-renders caused by **unchanged props**.

They complement each other and are often used together in performance-critical components.

## Question 17: What is Redux Middleware? Why do we need it?

### Ideal Interview Answer (2–3 minutes)

Middleware sits **between `dispatch()` and the reducer**. It intercepts dispatched actions and allows us to perform additional work before the action reaches the reducer.

Middleware is commonly used for:

- API calls
- Logging
- Authentication
- Analytics
- Error reporting
- Async operations

Reducers should always remain **pure functions**. They shouldn't perform API calls or other side effects. Middleware keeps business logic separate from state updates.

---

### Flow Diagram

```text
dispatch(action)
        │
        ▼
   Middleware
        │
        ▼
     Reducer
        │
        ▼
   Updated Store
```

---

### Follow-up Questions

**Q1. Can middleware modify an action?**

**Answer:** Yes. Middleware can inspect, modify, delay, or even stop an action before it reaches the reducer.

---

**Q2. Do reducers execute before middleware?**

**Answer:** No. Middleware executes first.

---

**Q3. Name some common Redux middleware.**

**Answer:** Redux Thunk, Redux Saga, Redux Logger, RTK Query middleware.

---

---

# Question 18: What is `createAsyncThunk`? When would you use it?

### Ideal Interview Answer (2–3 minutes)

`createAsyncThunk` simplifies handling asynchronous operations like API calls in Redux Toolkit.

It automatically generates three action types:

- `pending`
- `fulfilled`
- `rejected`

This eliminates the need to manually create multiple action creators and reducers for different request states.

However, for **data fetching and caching**, I generally prefer **RTK Query** because it provides caching, deduplication, automatic refetching, and cache invalidation with much less code.

I use `createAsyncThunk` mainly for workflows or business operations that don't fit RTK Query, such as authentication, multi-step processes, or complex side effects.

---

### Code Example

```tsx
export const fetchUsers = createAsyncThunk("users/fetch", async () => {
  const response = await api.getUsers();
  return response.data;
});
```

---

### Follow-up Questions

**Q1. Which action is dispatched first?**

**Answer:** `pending`.

---

**Q2. Does `createAsyncThunk` cache API responses?**

**Answer:** No. That's one of the reasons RTK Query is preferred for server state.

---

**Q3. When would you choose RTK Query over `createAsyncThunk`?**

**Answer:** For CRUD APIs and server-state management where caching and automatic synchronization are required.

---

---

# Question 19: Explain Normalized State. Why is it important?

### Ideal Interview Answer (2–3 minutes)

Normalized state means storing data in a flat structure instead of deeply nested objects.

Instead of storing duplicate copies of the same entity, each entity is stored once and referenced by its ID.

This approach provides several benefits:

- Faster updates
- Easier lookups
- No duplicated data
- Simpler reducers
- Better performance

Normalization becomes especially important in large applications where multiple features reference the same entities.

---

### Code Example

❌ **Nested State**

```tsx
orders = [
  {
    id: 1,
    customer: {
      id: 10,
      name: "John",
    },
  },
];
```

---

✅ **Normalized State**

```tsx
customers = {
  10: {
    id: 10,
    name: "John",
  },
};

orders = [
  {
    id: 1,
    customerId: 10,
  },
];
```

---

### Follow-up Questions

**Q1. Why is normalized state faster?**

**Answer:** Because updates affect only one entity instead of multiple duplicated copies.

---

**Q2. Is normalization useful for small applications?**

**Answer:** Usually not. It's most beneficial in medium to large applications.

---

**Q3. Which RTK utility helps manage normalized state?**

**Answer:** `createEntityAdapter`.

---

---

# Question 20: What is `createEntityAdapter`? Why would you use it?

### Ideal Interview Answer (2–3 minutes)

`createEntityAdapter` is a Redux Toolkit utility for managing normalized collections.

It automatically stores entities in the following format:

```text
ids: []
entities: {}
```

It also provides built-in reducers and selectors for common CRUD operations such as:

- `addOne`
- `addMany`
- `updateOne`
- `removeOne`
- `setAll`

This significantly reduces boilerplate and improves performance when working with large collections.

---

### Code Example

```tsx
const usersAdapter = createEntityAdapter();

const initialState = usersAdapter.getInitialState();
```

Generated state:

```tsx
{
  ids: [1, 2],

  entities: {
    1: {...},
    2: {...}
  }
}
```

---

### Follow-up Questions

**Q1. Why store both `ids` and `entities`?**

**Answer:** `ids` preserves ordering, while `entities` enables O(1) lookup by ID.

---

**Q2. Is `createEntityAdapter` mandatory?**

**Answer:** No. It's a utility that simplifies normalized state management.

---

**Q3. What's the biggest benefit of `createEntityAdapter`?**

**Answer:** Less boilerplate and efficient CRUD operations on large collections.

---

---

# Question 21: How would you structure Redux Toolkit in a large enterprise application?

### Ideal Interview Answer (2–3 minutes)

I prefer a **feature-based architecture** rather than separating files by type.

Each feature owns its Redux logic, making the application easier to scale and maintain.

Example:

```text
src/
│
├── features/
│   ├── auth/
│   │   ├── authSlice.ts
│   │   ├── authApi.ts
│   │   ├── authSelectors.ts
│   │   └── components/
│   │
│   ├── products/
│   ├── cart/
│   └── orders/
│
├── app/
│   ├── store.ts
│   └── hooks.ts
```

This keeps state management close to the business feature and avoids large, centralized Redux folders.

---

### Follow-up Questions

**Q1. Why avoid folders like `actions/`, `reducers/`, and `types/`?**

**Answer:** They scatter related logic across the project, making features harder to maintain.

---

**Q2. Where should selectors live?**

**Answer:** Inside the corresponding feature folder.

---

**Q3. Where should the Redux store be configured?**

**Answer:** In a central `app/store.ts` or equivalent bootstrap location.

---

# Interview Scenario

## Scenario

You're building an **E-commerce application** with:

- Products
- Categories
- Cart
- Wishlist
- Orders
- User Profile

The team stores **all API responses** in Redux using `createAsyncThunk`.

### Would you recommend this architecture?

### Ideal Answer

Not for a modern React application.

I would separate **client state** from **server state**:

- **Redux Toolkit**
  - Shopping Cart
  - Wishlist
  - UI Preferences
  - Authentication (if needed)
- **RTK Query (or React Query)**
  - Products
  - Categories
  - Orders
  - User Profile
  - Search Results

RTK Query provides caching, automatic refetching, cache invalidation, request deduplication, and loading/error states with far less code than `createAsyncThunk`.

I would reserve `createAsyncThunk` for business workflows or asynchronous logic that isn't simply fetching and caching server data.

---

## End of Redux Toolkit Section

The next section will cover **RTK Query**, including:

- Why RTK Query was introduced
- Internal architecture
- Query vs Mutation
- Cache lifecycle
- Cache invalidation
- Tags
- Polling
- Optimistic updates
- Prefetching
- Pagination
- Infinite scrolling
- Real interview scenarios

This is one of the most frequently discussed topics in senior React interviews because it directly relates to modern server-state management.

# Question 22: What is RTK Query? Why was it introduced?

### Ideal Interview Answer (2–3 minutes)

RTK Query is a data fetching and caching solution built into Redux Toolkit. It simplifies server-state management by handling API requests, caching, loading states, error handling, request deduplication, background refetching, and cache invalidation.

Before RTK Query, developers often used `createAsyncThunk` or custom middleware for API calls, which required a lot of boilerplate. RTK Query eliminates most of that code.

I use RTK Query for managing **server state** like products, users, orders, or search results, while Redux Toolkit continues to manage **client state** such as authentication, UI preferences, or shopping cart.

---

### Follow-up Questions

**Q1. Is RTK Query a replacement for Redux Toolkit?**

**Answer:** No. It's part of Redux Toolkit and specifically handles server-state management.

---

**Q2. Does RTK Query require Redux?**

**Answer:** Yes. It integrates with the Redux store.

---

**Q3. Why is RTK Query preferred over `createAsyncThunk` for CRUD APIs?**

**Answer:** Because it provides caching, automatic refetching, cache invalidation, and request deduplication with much less code.

---

---

# Question 23: What's the difference between Client State and Server State?

### Ideal Interview Answer (2–3 minutes)

This is one of the most important distinctions in modern React applications.

**Client State** is owned by the frontend application and exists only in the browser. Examples include:

- Theme
- Sidebar open/close
- Selected tab
- Shopping cart (in some applications)
- Modal visibility

**Server State** originates from a backend service and needs to stay synchronized with it. Examples include:

- Users
- Products
- Orders
- Categories
- Search results

Server state introduces challenges like caching, background updates, synchronization, retries, and stale data. That's why tools like RTK Query or React Query are designed specifically for it.

---

### Follow-up Questions

**Q1. Should API responses be stored in Redux?**

**Answer:** Generally no. RTK Query or React Query is a better choice for server state.

---

**Q2. Is authentication client state or server state?**

**Answer:** Usually client state, although it may involve server communication during login or token refresh.

---

**Q3. Why is server state harder to manage?**

**Answer:** Because it must stay synchronized with the backend and handle caching, refetching, and stale data.

---

---

# Question 24: Explain Query and Mutation in RTK Query.

### Ideal Interview Answer (2–3 minutes)

RTK Query separates API operations into two categories:

- **Query** → Used to fetch data (GET requests).
- **Mutation** → Used to create, update, or delete data (POST, PUT, PATCH, DELETE).

Queries are automatically cached, while mutations can invalidate cached queries to ensure the UI displays fresh data.

This separation keeps data fetching and data modification predictable and simplifies cache management.

---

### Code Example

```
// Query
getProducts: builder.query<Product[], void>({
  query: () => "/products",
})
```

```
// Mutation
addProduct: builder.mutation<Product, Product>({
  query: (body) => ({
    url: "/products",
    method: "POST",
    body,
  }),
})
```

---

### Follow-up Questions

**Q1. Which HTTP methods are typically Queries?**

**Answer:** GET.

---

**Q2. Which HTTP methods are typically Mutations?**

**Answer:** POST, PUT, PATCH, and DELETE.

---

**Q3. Are query results cached automatically?**

**Answer:** Yes.

---

---

# Question 25: How does RTK Query caching work?

### Ideal Interview Answer (2–3 minutes)

RTK Query automatically caches query results based on the endpoint and query arguments.

If another component requests the same data, RTK Query serves it from the cache instead of making another network request.

This improves performance, reduces API traffic, and keeps multiple components synchronized.

The cache remains available until it expires or is invalidated.

---

### Follow-up Questions

**Q1. If two components call the same query, how many API requests are made?**

**Answer:** Usually one. Both components share the same cached result.

---

**Q2. How does RTK Query identify cached data?**

**Answer:** By the endpoint name and query arguments.

---

**Q3. Does RTK Query cache mutations?**

**Answer:** No. Mutations update data and typically invalidate related queries.

---

---

# Question 26: What is Cache Invalidation? Why is it important?

### Ideal Interview Answer (2–3 minutes)

Cache invalidation ensures that cached data stays consistent after a mutation.

For example, after adding a new product, the cached product list becomes outdated. Instead of manually refetching the list, RTK Query can automatically invalidate the relevant cache, causing the affected queries to refetch.

This keeps the UI synchronized with the backend while reducing manual state management.

---

### Code Example

```
getProducts: builder.query({
  query: () => "/products",
  providesTags: ["Products"],
})

addProduct: builder.mutation({
  query: (body) => ({
    url: "/products",
    method: "POST",
    body,
  }),
  invalidatesTags: ["Products"],
})
```

---

### Follow-up Questions

**Q1. What is `providesTags`?**

**Answer:** It tells RTK Query which cache entries a query provides.

---

**Q2. What is `invalidatesTags`?**

**Answer:** It marks specific cached data as stale so related queries are automatically refetched.

---

**Q3. Why is automatic cache invalidation valuable?**

**Answer:** It removes the need to manually refetch data after every mutation.

---

# Interview Scenario

## Scenario

You have three components on the page:

- Product List
- Dashboard Statistics
- Product Search

All three call:

```
useGetProductsQuery()
```

### How many API requests will RTK Query make?

### Ideal Answer

Only **one** request, assuming the endpoint and query arguments are identical.

RTK Query shares the cached result among all subscribed components. This request deduplication improves performance and avoids unnecessary network traffic.

If the cache is later invalidated, RTK Query automatically refetches the data for all active subscribers.

---

## Interview Tip (Very Common Follow-up)

> **Interviewer:** "If RTK Query already caches data, why would anyone still use React Query?"

**Expected Answer:**

RTK Query is an excellent choice when the project already uses **Redux Toolkit**, as it integrates seamlessly with the Redux store.

React Query, on the other hand, is **framework-agnostic** and doesn't require Redux. It's often preferred in applications that don't use Redux or when teams want a standalone server-state management library.

Both provide similar capabilities—caching, retries, background refetching, cache invalidation, and optimistic updates. The choice is usually based on the application's architecture and existing state management strategy.

## Question 27: Explain `providesTags` and `invalidatesTags` with a real-world example.

### Ideal Interview Answer (2–3 minutes)

`providesTags` and `invalidatesTags` are RTK Query's cache invalidation mechanism.

- **`providesTags`** tells RTK Query what data a query is caching.
- **`invalidatesTags`** tells RTK Query which cached data becomes stale after a mutation.

For example, in an e-commerce application:

- `getProducts` provides the `"Products"` tag.
- `addProduct`, `updateProduct`, and `deleteProduct` invalidate the `"Products"` tag.

When a mutation completes successfully, RTK Query automatically refetches any active queries that provide the invalidated tag.

This eliminates manual refetch logic and keeps the UI synchronized with the backend.

---

### Code Example

```
export const productApi = createApi({
  reducerPath: "productApi",

  baseQuery: fetchBaseQuery({
    baseUrl: "/api",
  }),

  tagTypes: ["Products"],

  endpoints: (builder) => ({
    getProducts: builder.query<Product[], void>({
      query: () => "/products",

      providesTags: ["Products"],
    }),

    addProduct: builder.mutation<Product, Product>({
      query: (product) => ({
        url: "/products",
        method: "POST",
        body: product,
      }),

      invalidatesTags: ["Products"],
    }),
  }),
});
```

---

### Follow-up Questions

**Q1. Does invalidating a tag immediately clear the cache?**

**Answer:** No. It marks the cache as stale. Active queries are automatically refetched.

---

**Q2. Can one mutation invalidate multiple tags?**

**Answer:** Yes.

---

**Q3. Can one query provide multiple tags?**

**Answer:** Yes.

---

---

# Question 28: What is Optimistic Update? How is it implemented in RTK Query?

### Ideal Interview Answer (2–3 minutes)

An optimistic update updates the UI **before the server confirms the request**.

The idea is to provide a faster user experience. Instead of waiting for the API response, the UI immediately reflects the expected result.

If the request succeeds, nothing further is required. If it fails, the optimistic update is rolled back.

Typical use cases include:

- Like button
- Wishlist
- Shopping cart
- Todo applications
- Social media interactions

RTK Query supports optimistic updates using `onQueryStarted`.

---

### Code Example

```
updateProduct: builder.mutation({
  query: ({ id, ...body }) => ({
    url: `/products/${id}`,
    method: "PUT",
    body,
  }),

  async onQueryStarted(arg, { dispatch, queryFulfilled }) {

    const patchResult = dispatch(
      productApi.util.updateQueryData(
        "getProducts",
        undefined,
        (draft) => {
          const product = draft.find(p => p.id === arg.id);

          if (product) {
            product.name = arg.name;
          }
        }
      )
    );

    try {
      await queryFulfilled;
    } catch {
      patchResult.undo();
    }
  },
});
```

---

### Follow-up Questions

**Q1. Why use optimistic updates?**

**Answer:** To improve perceived performance and user experience.

---

**Q2. What happens if the API request fails?**

**Answer:** Roll back the optimistic update using `patchResult.undo()`.

---

**Q3. Should every mutation use optimistic updates?**

**Answer:** No. They're suitable only when temporary inconsistency is acceptable.

---

---

# Question 29: What is Polling? When would you use it?

### Ideal Interview Answer (2–3 minutes)

Polling repeatedly fetches data at a fixed interval to keep the UI updated.

RTK Query supports polling by specifying a `pollingInterval`.

It's useful for applications where near real-time updates are sufficient, such as:

- Monitoring dashboards
- Order status
- Stock prices
- Queue status
- IoT dashboards

For true real-time communication, technologies like WebSockets or Server-Sent Events are generally more efficient.

---

### Code Example

```
const { data } = useGetOrdersQuery(undefined, {
  pollingInterval: 5000,
});
```

The API is automatically called every 5 seconds.

---

### Follow-up Questions

**Q1. Is polling real-time communication?**

**Answer:** No. It periodically requests data from the server.

---

**Q2. What's the downside of polling?**

**Answer:** It generates unnecessary network requests when data hasn't changed.

---

**Q3. When should WebSockets be preferred?**

**Answer:** For high-frequency, real-time updates like chat or live trading.

---

---

# Question 30: What is Prefetching? Why is it useful?

### Ideal Interview Answer (2–3 minutes)

Prefetching loads data **before the user actually needs it**.

The goal is to reduce perceived latency by having the data ready when the user navigates to another page or opens a modal.

Typical use cases include:

- Hovering over a product
- Preparing the next page
- Opening a product details screen
- Dashboard navigation

Since the data is already cached, the next screen often loads instantly.

---

### Code Example

```
dispatch(
  productApi.util.prefetch(
    "getProducts",
    undefined,
    {
      force: false,
    }
  )
);
```

---

### Follow-up Questions

**Q1. Does prefetching immediately render the data?**

**Answer:** No. It only loads the data into the cache.

---

**Q2. Should every page be prefetched?**

**Answer:** No. Prefetch only pages with a high probability of being visited.

---

**Q3. Does prefetching improve user experience?**

**Answer:** Yes. It reduces the waiting time during navigation.

---

---

# Question 31: Explain the lifecycle of an RTK Query request.

### Ideal Interview Answer (2–3 minutes)

When a component calls an RTK Query hook, the following happens:

1. RTK Query checks whether the requested data already exists in the cache.
2. If cached and still valid, it returns the cached data immediately.
3. Otherwise, it sends the network request.
4. The response is stored in the cache.
5. All subscribed components receive the updated data automatically.
6. If a related mutation invalidates the cache, RTK Query refetches the affected queries.

This lifecycle removes much of the manual logic traditionally required for loading states, caching, and synchronization.

---

### Flow Diagram

```
Component Mount
       │
       ▼
Check Cache
       │
 ┌─────┴─────┐
 │           │
Cache Hit   Cache Miss
 │           │
 │       API Request
 │           │
 └─────┬─────┘
       ▼
Update Cache
       │
       ▼
Notify Subscribers
```

---

### Follow-up Questions

**Q1. Does every query hit the network?**

**Answer:** No. Cached data is returned when available and valid.

---

**Q2. Can multiple components share the same cache?**

**Answer:** Yes.

---

**Q3. What triggers an automatic refetch?**

**Answer:** Cache invalidation, window refocus (if enabled), reconnect, or manual refetch.

---

# Interview Scenario

## Scenario

Your Product page has:

- Product List
- Product Details
- Product Search
- Recently Viewed Products

All these components request product data.

### Would you create four separate API calls?

### Ideal Answer

No.

I would design reusable RTK Query endpoints and let RTK Query manage the shared cache.

For example:

- `getProducts`
- `getProductById`
- `searchProducts`

Multiple components requesting the same endpoint with the same arguments automatically share cached data, avoiding duplicate network requests.

This reduces API traffic, improves performance, and keeps all components synchronized without additional state management code.

---

## End of RTK Query Section

At this point, we've covered nearly everything expected in senior interviews about RTK Query.

The next logical section is **React Query (TanStack Query)**, where interviewers often ask:

- **"RTK Query vs React Query – which would you choose and why?"**

This comparison is extremely common in client interviews because many organizations use one or the other, and they want to understand your decision-making rather than your familiarity with APIs.

# React Query (TanStack Query)

> **Note:** In senior frontend interviews, React Query questions are rarely about APIs. Instead, interviewers focus on **why** you would choose it, how it works internally, and how it compares with RTK Query.

---

# Question 32: What is React Query? Why would you use it?

### Ideal Interview Answer (2–3 minutes)

React Query (TanStack Query) is a **server-state management library**. It handles data fetching, caching, synchronization, background refetching, retries, pagination, and cache invalidation.

The biggest advantage is that it removes the need to manually manage loading, error, and caching logic using `useEffect` and `useState`.

I prefer React Query in applications that don't use Redux because it's lightweight, framework-agnostic, and requires minimal setup.

If the project already uses Redux Toolkit extensively, I usually prefer RTK Query because it integrates naturally with the Redux ecosystem.

---

### Follow-up Questions

**Q1. Is React Query a state management library?**

**Answer:** It's specifically a **server-state management** library.

---

**Q2. Can React Query replace Redux?**

**Answer:** No. It manages server state, not client state like UI preferences or authentication.

---

**Q3. Does React Query require Redux?**

**Answer:** No.

---

---

# Question 33: React Query vs RTK Query — Which one would you choose?

### Ideal Interview Answer (2–3 minutes)

It depends on the application's architecture.

If the application already uses **Redux Toolkit**, I generally choose **RTK Query** because it integrates seamlessly with the Redux store and reduces dependencies.

If the application doesn't use Redux, I prefer **React Query** because it's lightweight, easier to set up, and focuses entirely on server-state management.

From a feature perspective, both provide:

- Caching
- Background refetching
- Request deduplication
- Cache invalidation
- Pagination
- Infinite queries
- Optimistic updates
- Retry mechanisms

The decision is usually based on the existing architecture rather than features.

---

### Follow-up Questions

**Q1. Which library has better caching?**

**Answer:** Both provide excellent caching capabilities.

---

**Q2. Which library is easier to adopt in a new project?**

**Answer:** React Query, especially if Redux isn't already part of the application.

---

**Q3. Which would you recommend for a Redux application?**

**Answer:** RTK Query.

---

---

# Question 34: Why shouldn't we fetch data using only `useEffect`?

### Ideal Interview Answer (2–3 minutes)

While `useEffect` works for simple cases, it doesn't solve the broader challenges of server-state management.

With `useEffect`, developers must manually handle:

- Loading state
- Error state
- Caching
- Retries
- Duplicate requests
- Background refetching
- Stale data
- Cache invalidation

React Query and RTK Query provide these capabilities out of the box, resulting in cleaner, more maintainable code and a better user experience.

---

### Code Example

❌ **Traditional `useEffect`**

```
const [users, setUsers] = useState([]);
const [loading, setLoading] = useState(true);

useEffect(() => {
  fetchUsers()
    .then(setUsers)
    .finally(() => setLoading(false));
}, []);
```

---

✅ **React Query**

```
const { data, isLoading, error } = useQuery({
  queryKey: ["users"],
  queryFn: fetchUsers,
});
```

---

### Follow-up Questions

**Q1. Is using `useEffect` for API calls wrong?**

**Answer:** No, but it doesn't scale well for production applications with complex server-state requirements.

---

**Q2. What's the biggest limitation of `useEffect` for data fetching?**

**Answer:** It lacks built-in caching, synchronization, retries, and request deduplication.

---

**Q3. Does React Query internally use `useEffect`?**

**Answer:** Yes, but it abstracts away the complexity and provides a much richer API.

---

---

# Question 35: How does React Query caching work?

### Ideal Interview Answer (2–3 minutes)

React Query caches data using a **Query Key**.

When a component requests data with a specific query key, React Query first checks the cache.

- If valid cached data exists, it returns it immediately.
- If not, it sends a network request.
- The response is cached and shared across all components using the same query key.

This prevents duplicate requests and improves application performance.

---

### Code Example

```
const { data } = useQuery({
  queryKey: ["products"],
  queryFn: fetchProducts,
});
```

The cache is associated with the `"products"` query key.

---

### Follow-up Questions

**Q1. What uniquely identifies cached data?**

**Answer:** The Query Key.

---

**Q2. If two components use the same Query Key, how many API requests are made?**

**Answer:** Typically one, because both components share the cached result.

---

**Q3. Can Query Keys include parameters?**

**Answer:** Yes.

Example:

```
["products", categoryId]
```

---

---

# Question 36: What is `staleTime` and `cacheTime` (`gcTime` in v5)? Explain the difference.

### Ideal Interview Answer (2–3 minutes)

This is one of the most common React Query interview questions.

- **`staleTime`** defines how long fetched data is considered **fresh**. While the data is fresh, React Query won't automatically refetch it.
- **`cacheTime`** (renamed **`gcTime`** in TanStack Query v5) defines how long unused cached data stays in memory before being garbage collected.

For example:

- `staleTime = 5 minutes` → Data remains fresh for 5 minutes.
- `gcTime = 30 minutes` → If no component uses the query, the cached data is removed after 30 minutes.

---

### Code Example

```
useQuery({
  queryKey: ["products"],
  queryFn: fetchProducts,

  staleTime: 1000 * 60 * 5,

  gcTime: 1000 * 60 * 30,
});
```

---

### Follow-up Questions

**Q1. Does stale data mean deleted data?**

**Answer:** No. It simply means React Query may refetch it when appropriate.

---

**Q2. Does stale data disappear from the cache?**

**Answer:** No. It remains cached until `gcTime` expires.

---

**Q3. Why was `cacheTime` renamed to `gcTime`?**

**Answer:** To better reflect its purpose—it controls garbage collection of unused cache entries.

---

# Interview Scenario

## Scenario

You have:

- Home Page
- Product Page
- Wishlist Page

All three display the same product information.

### Would you create three API calls?

### Ideal Answer

No.

I would use the same Query Key across all components.

```
["products"]
```

React Query automatically shares the cached data between components, avoiding duplicate requests and ensuring consistent UI updates.

---

## Interview Insight

This is one of the **most frequently asked questions**:

> **Interviewer:** "If React Query caches data, why do users sometimes still see network requests in DevTools?"

**Expected Answer:**

Because cached data can become **stale**. Depending on the configuration (`staleTime`, window focus refetch, reconnect behavior, or manual invalidation), React Query may return cached data immediately while simultaneously making a background request to synchronize it with the server.

This is known as **background refetching** and ensures users see data quickly while keeping it up to date.

## Question 37: What is a Query Key? What are the best practices for designing Query Keys?

### Ideal Interview Answer (2–3 minutes)

A Query Key is a unique identifier that React Query uses to cache, retrieve, and invalidate server data.

The same Query Key always refers to the same cached data. If the Query Key changes, React Query treats it as a different query and fetches new data.

A good Query Key should:

- Be unique.
- Include all parameters that affect the response.
- Be serializable.
- Follow a consistent structure across the application.

For example, instead of:

```
["products"]
```

use:

```
["products", categoryId, page, sortBy]
```

This ensures that each combination of parameters has its own cache entry.

---

### Follow-up Questions

**Q1. Can Query Keys contain objects?**

**Answer:** Yes, provided they're serializable and stable.

---

**Q2. What happens if the Query Key changes?**

**Answer:** React Query treats it as a new query and fetches fresh data.

---

**Q3. Why shouldn't all APIs use the same Query Key?**

**Answer:** Because they'd overwrite each other's cache.

---

---

# Question 38: What is Background Refetching? Why is it useful?

### Ideal Interview Answer (2–3 minutes)

Background refetching allows React Query to immediately display cached data while simultaneously requesting fresh data from the server.

This provides two major benefits:

- The UI appears instantly because cached data is displayed.
- Users eventually receive the latest data once the background request completes.

This approach improves both performance and user experience.

---

### Flow Diagram

```
User Opens Page
       │
       ▼
Cached Data Available
       │
       ▼
Render UI Immediately
       │
       ▼
Background API Request
       │
       ▼
Cache Updated
       │
       ▼
UI Refreshes Automatically
```

---

### Follow-up Questions

**Q1. Does background refetch block rendering?**

**Answer:** No.

---

**Q2. Will users notice the background request?**

**Answer:** Usually not. They continue interacting with cached data.

---

**Q3. Can background refetch be disabled?**

**Answer:** Yes, through query configuration.

---

---

# Question 39: What is Query Invalidation? When would you invalidate a query?

### Ideal Interview Answer (2–3 minutes)

Query invalidation marks cached data as stale so that React Query knows it should fetch fresh data.

A common example is after a successful mutation.

For instance:

- Update Product
- Delete Product
- Add Product

After these operations, the cached product list is outdated. Instead of manually refetching, I invalidate the `"products"` query.

---

### Code Example

```
const queryClient = useQueryClient();

const mutation = useMutation({
  mutationFn: updateProduct,

  onSuccess: () => {
    queryClient.invalidateQueries({
      queryKey: ["products"],
    });
  },
});
```

---

### Follow-up Questions

**Q1. Does invalidation immediately clear the cache?**

**Answer:** No. It marks the data as stale.

---

**Q2. Does invalidation always trigger an API request?**

**Answer:** It triggers a refetch only for active queries.

---

**Q3. Why is invalidation preferred over manually updating UI state?**

**Answer:** It keeps the cache synchronized with the server automatically.

---

---

# Question 40: Explain `useMutation`. How is it different from `useQuery`?

### Ideal Interview Answer (2–3 minutes)

`useQuery` is used to fetch data and cache it.

`useMutation` is used for operations that modify data, such as:

- Create
- Update
- Delete

Unlike queries, mutations are **not cached** because they represent actions rather than reusable data.

A mutation is usually followed by one of these:

- Query invalidation
- Cache update
- Optimistic update

to keep the UI synchronized.

---

### Code Example

```
const mutation = useMutation({
  mutationFn: createProduct,

  onSuccess: () => {
    queryClient.invalidateQueries({
      queryKey: ["products"],
    });
  },
});
```

---

### Follow-up Questions

**Q1. Are mutations cached?**

**Answer:** No.

---

**Q2. What usually happens after a successful mutation?**

**Answer:** Query invalidation or cache update.

---

**Q3. Can multiple mutations execute simultaneously?**

**Answer:** Yes.

---

---

# Question 41: How would you implement Optimistic Updates in React Query?

### Ideal Interview Answer (2–3 minutes)

Optimistic updates improve user experience by updating the UI immediately instead of waiting for the server response.

The general flow is:

1. Cancel any ongoing queries.
2. Store the previous cache.
3. Update the cache immediately.
4. Execute the mutation.
5. If the mutation fails, restore the previous cache.
6. Finally, invalidate the query to synchronize with the server.

This approach provides instant feedback while still maintaining consistency.

---

### Code Example

```
const mutation = useMutation({
  mutationFn: updateProduct,

  onMutate: async (newProduct) => {
    await queryClient.cancelQueries({
      queryKey: ["products"],
    });

    const previous =
      queryClient.getQueryData(["products"]);

    queryClient.setQueryData(
      ["products"],
      (old) => {
        // update cache
      }
    );

    return { previous };
  },

  onError: (err, variables, context) => {
    queryClient.setQueryData(
      ["products"],
      context.previous
    );
  },

  onSettled: () => {
    queryClient.invalidateQueries({
      queryKey: ["products"],
    });
  },
});
```

---

### Follow-up Questions

**Q1. Why cancel ongoing queries before an optimistic update?**

**Answer:** To prevent incoming responses from overwriting the optimistic state.

---

**Q2. What happens if the mutation fails?**

**Answer:** Restore the previous cached data.

---

**Q3. Should every mutation use optimistic updates?**

**Answer:** No. Use them only when temporary inconsistencies are acceptable.

---

# Interview Scenario

## Scenario

You're building an **Amazon-like product page**.

Components:

- Product List
- Product Details
- Related Products
- Wishlist
- Cart
- Reviews

Each component needs product data.

### How would you design the cache?

### Ideal Answer

I would design cache entries based on **business entities**, not components.

Example Query Keys:

```
["products"]

["product", productId]

["reviews", productId]

["relatedProducts", productId]

["wishlist"]

["cart"]
```

This allows:

- Independent cache invalidation
- Better cache reuse
- Reduced duplicate requests
- Easier maintenance

I avoid designing cache around pages or components because multiple components often need the same underlying business data.

---

## Interview Insight

One question I've seen repeatedly in senior interviews is:

> **"Would you choose RTK Query or React Query for a new project?"**

A concise senior-level answer is:

- **Already using Redux Toolkit?** → RTK Query.
- **No Redux?** → React Query.
- Both are excellent; the choice should align with the application's architecture rather than personal preference.
