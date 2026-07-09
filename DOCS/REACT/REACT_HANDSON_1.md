# React Hands-on Interview Question 1

# Infinite Re-render Loop with `useEffect`

---

# Interview Question

Analyze the following React component and explain:

1. What is wrong with the code?
2. Why does the issue happen?
3. How can it be fixed?
4. What React concept is being tested here?

```jsx
import React, { useEffect, useState } from "react";

function UserList() {
  const [users, setUsers] = useState([]);

  const fetchUsers = () => {
    const data = ["John", "Alice", "Bob"];
    setUsers(data);
  };

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return (
    <div>
      {users.map((user) => (
        <p key={user}>{user}</p>
      ))}
    </div>
  );
}

export default UserList;
```

---

# Answer

## What is Wrong with the Code?

The component causes an **infinite re-render loop** because the `useEffect` dependency array contains the `fetchUsers` function.

```jsx
useEffect(() => {
  fetchUsers();
}, [fetchUsers]);
```

The problem is that `fetchUsers` is recreated on every render.

---

# Why Does This Happen?

In React functional components, functions declared inside the component body are recreated every time the component re-renders.

This means:

```jsx
const fetchUsers = () => {
  const data = ["John", "Alice", "Bob"];
  setUsers(data);
};
```

creates a brand-new function reference during every render cycle.

React compares dependencies using **reference equality** , not by checking whether the function body is identical.

---

# Step-by-Step Execution Flow

## 1. Initial Render

```jsx
const [users, setUsers] = useState([]);
```

- `users` is initialized as an empty array.
- Component renders for the first time.

---

## 2. `useEffect` Executes

```jsx
useEffect(() => {
  fetchUsers();
}, [fetchUsers]);
```

Since the component mounted for the first time, the effect runs.

---

## 3. `fetchUsers()` Updates State

```jsx
setUsers(data);
```

This updates the component state.

Whenever state changes:

- React triggers a re-render.

---

## 4. Component Re-renders

During the next render:

```jsx
const fetchUsers = () => {};
```

A new function instance is created again.

Previous render:

```js
fetchUsers_old;
```

Current render:

```js
fetchUsers_new;
```

These are different references.

React dependency comparison:

```js
fetchUsers_old !== fetchUsers_new;
```

React thinks the dependency changed, so it runs the effect again.

The effect updates state again → another render happens → another function is created.

This continues infinitely.

---

# React Concepts Being Tested

This question tests multiple important React concepts:

- `useEffect` dependency behavior
- Re-render cycle understanding
- Referential equality
- Function recreation in functional components
- Memoization concepts
- Infinite render loop debugging

This is a very common senior-level React interview topic.

---

# Correct Solution 1 (Recommended)

Move the function inside `useEffect`.

```jsx
import React, { useEffect, useState } from "react";

function UserList() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const fetchUsers = () => {
      const data = ["John", "Alice", "Bob"];
      setUsers(data);
    };

    fetchUsers();
  }, []);

  return (
    <div>
      {users.map((user) => (
        <p key={user}>{user}</p>
      ))}
    </div>
  );
}

export default UserList;
```

---

# Why This Fix Works

Now the `fetchUsers` function exists only inside the effect.

It is no longer recreated during every render.

The dependency array:

```jsx
[];
```

means:

- Run the effect only once after initial mount.

Since there are no changing dependencies, the infinite loop stops.

---

# Correct Solution 2 (Using `useCallback`)

If the function must remain outside `useEffect`, use `useCallback`.

```jsx
import React, { useEffect, useState, useCallback } from "react";

function UserList() {
  const [users, setUsers] = useState([]);

  const fetchUsers = useCallback(() => {
    const data = ["John", "Alice", "Bob"];
    setUsers(data);
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return (
    <div>
      {users.map((user) => (
        <p key={user}>{user}</p>
      ))}
    </div>
  );
}

export default UserList;
```

---

# Why `useCallback` Works

`useCallback` memoizes the function reference.

```jsx
const fetchUsers = useCallback(() => {}, []);
```

Now React keeps the same function instance between renders.

So dependency comparison becomes:

```js
previousFetchUsers === currentFetchUsers;
```

Since the reference does not change, the effect does not rerun unnecessarily.

---

# Important Interview Discussion Points

## Should Every Function Use `useCallback`?

No.

Overusing `useCallback` can:

- increase memory usage
- add unnecessary complexity
- sometimes reduce performance

Use it only when:

- function identity matters
- function is passed to memoized children
- function is used inside dependency arrays

---

## Why Does React Compare Function References?

React dependency arrays use **shallow comparison** .

Functions are JavaScript objects.

Objects are compared by reference, not by content.

Example:

```js
() => {} !== () => {}
```

Even though both functions look identical, they are different objects in memory.

---

# Real-world Scenarios Where This Happens

This issue commonly appears in:

- API fetching
- WebSocket subscriptions
- Event listeners
- Debounced functions
- Analytics tracking
- Polling implementations
- Custom hooks

---

# Key Takeaway

In React, functions declared inside components are recreated on every render.

If such functions are included in `useEffect` dependency arrays without memoization, they can cause:

- unnecessary effect executions
- performance issues
- infinite re-render loops

Understanding function identity and dependency behavior is essential for writing optimized React applications.

# React Hands-on Interview Question 2

# Why is the Child Component Re-rendering Unnecessarily?

---

# Interview Question

Analyze the following React code and explain:

1. Why does the `Child` component re-render every time?
2. How can the unnecessary re-render be prevented?
3. Is the optimization always necessary?
4. What React concepts are being tested here?

```jsx
import React, { useState } from "react";

const Child = React.memo(({ onClick }) => {
  console.log("Child Rendered");

  return <button onClick={onClick}>Click Me</button>;
});

function Parent() {
  const [count, setCount] = useState(0);

  const handleClick = () => {
    console.log("Button Clicked");
  };

  return (
    <div>
      <h1>{count}</h1>

      <button onClick={() => setCount(count + 1)}>Increment</button>

      <Child onClick={handleClick} />
    </div>
  );
}

export default Parent;
```

---

# Answer

# What is Happening in This Code?

At first glance, the `Child` component is wrapped with `React.memo`.

```jsx
const Child = React.memo(({ onClick }) => {
```

Many developers expect this to prevent unnecessary re-renders.

However, the `Child` component still re-renders every time the parent state changes.

---

# Why Does the Child Component Re-render?

The issue is caused by this function:

```jsx
const handleClick = () => {
  console.log("Button Clicked");
};
```

This function is recreated every time the `Parent` component re-renders.

---

# Step-by-Step Execution Flow

---

## 1. Initial Render

The `Parent` component renders:

```jsx
const [count, setCount] = useState(0);
```

`handleClick` gets created.

`Child` receives:

```jsx
<Child onClick={handleClick} />
```

The child renders successfully.

Console output:

```txt
Child Rendered
```

---

## 2. Clicking Increment

```jsx
setCount(count + 1);
```

updates state.

React re-renders the `Parent` component.

---

## 3. New Function Reference Gets Created

During re-render:

```jsx
const handleClick = () => {};
```

creates a brand-new function instance.

Previous render:

```js
handleClick_old;
```

Current render:

```js
handleClick_new;
```

These are different references.

---

# Why Does `React.memo` Fail Here?

`React.memo` performs a **shallow comparison** of props.

It compares:

```js
previousProps.onClick === nextProps.onClick;
```

Since the function reference changes on every render:

```js
false;
```

React thinks the prop changed.

Therefore, the child component re-renders.

---

# React Concepts Being Tested

This interview question tests:

- Parent-child rendering behavior
- `React.memo`
- Referential equality
- Function recreation in functional components
- `useCallback`
- Performance optimization
- Shallow prop comparison

This is a very common React performance interview question.

---

# Correct Solution

Use `useCallback` to memoize the function.

```jsx
import React, { useState, useCallback } from "react";

const Child = React.memo(({ onClick }) => {
  console.log("Child Rendered");

  return <button onClick={onClick}>Click Me</button>;
});

function Parent() {
  const [count, setCount] = useState(0);

  const handleClick = useCallback(() => {
    console.log("Button Clicked");
  }, []);

  return (
    <div>
      <h1>{count}</h1>

      <button onClick={() => setCount(count + 1)}>Increment</button>

      <Child onClick={handleClick} />
    </div>
  );
}

export default Parent;
```

---

# Why This Fix Works

`useCallback` memoizes the function reference.

```jsx
const handleClick = useCallback(() => {
  console.log("Button Clicked");
}, []);
```

Now React reuses the same function instance between renders.

So during prop comparison:

```js
previousProps.onClick === nextProps.onClick;
```

returns:

```js
true;
```

Since props are unchanged, `React.memo` skips the child re-render.

---

# Important Interview Discussion Points

---

# Does `React.memo` Prevent All Re-renders?

No.

`React.memo` only prevents re-renders if props remain shallowly equal.

If:

- object references change
- array references change
- function references change

then the child still re-renders.

---

# Should Every Function Use `useCallback`?

No.

Overusing `useCallback` can:

- increase memory usage
- increase complexity
- sometimes hurt performance

Use it only when:

- passing callbacks to memoized children
- function identity matters
- optimization is necessary

---

# What Happens Without `React.memo`?

Even if `useCallback` is used, the child still re-renders because parent re-render automatically triggers child re-render unless memoization exists.

Both are needed here:

- `React.memo`
- `useCallback`

---

# Real-world Scenarios

This optimization is common in:

- Large forms
- Data tables
- Dashboard applications
- Infinite scrolling lists
- Expensive chart components
- Drag-and-drop UIs
- Component libraries

---

# Common Mistake by Developers

Many developers think:

```jsx
React.memo();
```

alone is enough.

But memoized components can still re-render due to unstable props.

Function references are one of the most common causes.

---

# Key Takeaway

`React.memo` uses shallow comparison.

Functions inside React components are recreated on every render.

If memoized child components receive newly created function props, they still re-render.

`useCallback` helps stabilize function references and enables `React.memo` to work effectively.

# React Hands-on Interview Question 2

# Why is the Child Component Re-rendering Unnecessarily?

---

# Interview Question

Analyze the following React code and explain:

1. Why does the `Child` component re-render every time?
2. How can the unnecessary re-render be prevented?
3. Is the optimization always necessary?
4. What React concepts are being tested here?

```jsx
import React, { useState } from "react";

const Child = React.memo(({ onClick }) => {
  console.log("Child Rendered");

  return <button onClick={onClick}>Click Me</button>;
});

function Parent() {
  const [count, setCount] = useState(0);

  const handleClick = () => {
    console.log("Button Clicked");
  };

  return (
    <div>
      <h1>{count}</h1>

      <button onClick={() => setCount(count + 1)}>Increment</button>

      <Child onClick={handleClick} />
    </div>
  );
}

export default Parent;
```

---

# Answer

# What is Happening in This Code?

At first glance, the `Child` component is wrapped with `React.memo`.

```jsx
const Child = React.memo(({ onClick }) => {
```

Many developers expect this to prevent unnecessary re-renders.

However, the `Child` component still re-renders every time the parent state changes.

---

# Why Does the Child Component Re-render?

The issue is caused by this function:

```jsx
const handleClick = () => {
  console.log("Button Clicked");
};
```

This function is recreated every time the `Parent` component re-renders.

---

# Step-by-Step Execution Flow

---

## 1. Initial Render

The `Parent` component renders:

```jsx
const [count, setCount] = useState(0);
```

`handleClick` gets created.

`Child` receives:

```jsx
<Child onClick={handleClick} />
```

The child renders successfully.

Console output:

```txt
Child Rendered
```

---

## 2. Clicking Increment

```jsx
setCount(count + 1);
```

updates state.

React re-renders the `Parent` component.

---

## 3. New Function Reference Gets Created

During re-render:

```jsx
const handleClick = () => {};
```

creates a brand-new function instance.

Previous render:

```js
handleClick_old;
```

Current render:

```js
handleClick_new;
```

These are different references.

---

# Why Does `React.memo` Fail Here?

`React.memo` performs a **shallow comparison** of props.

It compares:

```js
previousProps.onClick === nextProps.onClick;
```

Since the function reference changes on every render:

```js
false;
```

React thinks the prop changed.

Therefore, the child component re-renders.

---

# React Concepts Being Tested

This interview question tests:

- Parent-child rendering behavior
- `React.memo`
- Referential equality
- Function recreation in functional components
- `useCallback`
- Performance optimization
- Shallow prop comparison

This is a very common React performance interview question.

---

# Correct Solution

Use `useCallback` to memoize the function.

```jsx
import React, { useState, useCallback } from "react";

const Child = React.memo(({ onClick }) => {
  console.log("Child Rendered");

  return <button onClick={onClick}>Click Me</button>;
});

function Parent() {
  const [count, setCount] = useState(0);

  const handleClick = useCallback(() => {
    console.log("Button Clicked");
  }, []);

  return (
    <div>
      <h1>{count}</h1>

      <button onClick={() => setCount(count + 1)}>Increment</button>

      <Child onClick={handleClick} />
    </div>
  );
}

export default Parent;
```

---

# Why This Fix Works

`useCallback` memoizes the function reference.

```jsx
const handleClick = useCallback(() => {
  console.log("Button Clicked");
}, []);
```

Now React reuses the same function instance between renders.

So during prop comparison:

```js
previousProps.onClick === nextProps.onClick;
```

returns:

```js
true;
```

Since props are unchanged, `React.memo` skips the child re-render.

---

# Important Interview Discussion Points

---

# Does `React.memo` Prevent All Re-renders?

No.

`React.memo` only prevents re-renders if props remain shallowly equal.

If:

- object references change
- array references change
- function references change

then the child still re-renders.

---

# Should Every Function Use `useCallback`?

No.

Overusing `useCallback` can:

- increase memory usage
- increase complexity
- sometimes hurt performance

Use it only when:

- passing callbacks to memoized children
- function identity matters
- optimization is necessary

---

# What Happens Without `React.memo`?

Even if `useCallback` is used, the child still re-renders because parent re-render automatically triggers child re-render unless memoization exists.

Both are needed here:

- `React.memo`
- `useCallback`

---

# Real-world Scenarios

This optimization is common in:

- Large forms
- Data tables
- Dashboard applications
- Infinite scrolling lists
- Expensive chart components
- Drag-and-drop UIs
- Component libraries

---

# Common Mistake by Developers

Many developers think:

```jsx
React.memo();
```

alone is enough.

But memoized components can still re-render due to unstable props.

Function references are one of the most common causes.

---

# Key Takeaway

`React.memo` uses shallow comparison.

Functions inside React components are recreated on every render.

If memoized child components receive newly created function props, they still re-render.

`useCallback` helps stabilize function references and enables `React.memo` to work effectively.

# React Hands-on Interview Question 3

# Why is the Input Losing Focus While Typing?

---

# Interview Question

Analyze the following React component and explain:

1. Why does the input lose focus while typing?
2. What is wrong with the implementation?
3. How can the issue be fixed?
4. What React concepts are being tested here?

```jsx
import React, { useState } from "react";

function App() {
  const [value, setValue] = useState("");

  const Input = () => {
    return <input value={value} onChange={(e) => setValue(e.target.value)} />;
  };

  return (
    <div>
      <Input />
    </div>
  );
}

export default App;
```

---

# Answer

# What is the Problem?

While typing inside the input field:

- the input loses focus after every key press
- typing experience becomes broken
- cursor position resets repeatedly

This happens because the `Input` component is recreated on every render.

---

# Root Cause

The issue is caused by defining the component inside another component.

```jsx
const Input = () => {
  return <input value={value} onChange={(e) => setValue(e.target.value)} />;
};
```

This component definition exists inside the `App` component.

Every time `App` re-renders:

- a brand-new `Input` component type is created

React treats it as a completely different component.

---

# Step-by-Step Execution Flow

---

## 1. Initial Render

`App` renders.

```jsx
const [value, setValue] = useState("");
```

The `Input` component is created.

React mounts:

```jsx
<Input />
```

The input receives focus when the user clicks it.

---

## 2. User Types a Character

```jsx
onChange={(e) => setValue(e.target.value)}
```

updates state.

State update triggers re-render.

---

## 3. `App` Re-renders

During the new render:

```jsx
const Input = () => {};
```

creates a completely new component function.

Previous component reference:

```js
Input_old;
```

Current component reference:

```js
Input_new;
```

They are different references.

---

# What Does React Think?

React compares component types.

Previous render:

```jsx
<Input_old />
```

Current render:

```jsx
<Input_new />
```

React thinks:

- old component was removed
- new component was added

So React:

1. unmounts old input
2. mounts new input

This destroys the DOM element and creates a new one.

As a result:

- focus is lost
- cursor resets

---

# React Concepts Being Tested

This question tests:

- React reconciliation
- Component identity
- Mount vs re-render behavior
- Functional component recreation
- React rendering lifecycle
- DOM preservation
- Controlled components

This is a very strong React architecture and rendering interview question.

---

# Correct Solution

Move the component definition outside the parent component.

```jsx
import React, { useState } from "react";

const Input = ({ value, setValue }) => {
  return <input value={value} onChange={(e) => setValue(e.target.value)} />;
};

function App() {
  const [value, setValue] = useState("");

  return (
    <div>
      <Input value={value} setValue={setValue} />
    </div>
  );
}

export default App;
```

---

# Why This Fix Works

Now the `Input` component reference remains stable.

```jsx
const Input = ({ value, setValue }) => {};
```

is created only once.

During re-renders:

- React sees the same component type
- React updates the existing DOM node
- input focus is preserved

No unmounting occurs.

---

# Important Interview Discussion Points

---

# Is Defining Components Inside Components Always Bad?

Usually yes.

It can cause:

- unnecessary remounting
- performance issues
- focus loss
- state reset bugs
- memoization problems

However, tiny inline render helper functions are sometimes acceptable if they are not treated as React components.

---

# Difference Between Re-render and Remount

This question heavily tests this concept.

---

## Re-render

React updates the existing component instance.

State and DOM are preserved.

Example:

- updating text
- updating props

---

## Remount

React destroys old component instance and creates a new one.

State and DOM are lost.

Example:

- changing component type
- changing component `key`

---

# Real-world Scenarios

This issue commonly appears in:

- Dynamic forms
- Modals
- Table cell editors
- Search inputs
- Rich text editors
- Inline editable components

---

# Another Common Cause of Focus Loss

Changing the `key` prop unnecessarily.

Example:

```jsx
<input key={Math.random()} />
```

This forces React to remount the element every render.

---

# Key Takeaway

Components defined inside other components are recreated during every render.

React treats them as new component types, which causes remounting instead of re-rendering.

This can lead to:

- focus loss
- state reset
- performance problems

Stable component identity is critical for predictable React rendering behavior.

# React Hands-on Interview Question 4

# Why is React State Not Updating Immediately?

---

# Interview Question

Analyze the following React component and explain:

1. What will be printed in the console?
2. Why does the value not update immediately?
3. How does React state batching work here?
4. How can you correctly access the updated state value?

```jsx
import React, { useState } from "react";

function Counter() {
  const [count, setCount] = useState(0);

  const handleClick = () => {
    setCount(count + 1);

    console.log(count);
  };

  return (
    <div>
      <h1>{count}</h1>

      <button onClick={handleClick}>Increment</button>
    </div>
  );
}

export default Counter;
```

---

# Answer

# What Will Be Printed?

When the button is clicked:

```txt
0
```

will be printed in the console during the first click.

Even though:

```jsx
setCount(count + 1);
```

was already called.

This surprises many developers.

---

# Why Does This Happen?

React state updates are **asynchronous** .

Calling:

```jsx
setCount(count + 1);
```

does not immediately update the `count` variable inside the current function execution.

Instead:

- React schedules the state update
- React completes the current event handler
- React performs a re-render afterward

---

# Step-by-Step Execution Flow

---

## Initial Render

```jsx
count = 0;
```

UI displays:

```txt
0
```

---

## User Clicks Button

`handleClick` executes:

```jsx
setCount(count + 1);
```

React schedules:

```js
setCount(1);
```

But `count` inside the current function is still:

```js
0;
```

because the component has not re-rendered yet.

---

## Console Executes

```jsx
console.log(count);
```

prints:

```txt
0
```

---

## React Re-renders Component

After the event handler finishes:

- React processes state updates
- Component re-renders
- `count` becomes:

```js
1;
```

UI updates afterward.

---

# React Concepts Being Tested

This interview question tests:

- Asynchronous state updates
- React rendering lifecycle
- State batching
- Closures in React
- Event handler execution flow
- Functional updates
- React reconciliation

This is one of the most frequently asked React interview questions.

---

# Common Misconception

Many developers think:

```jsx
setCount(newValue);
```

immediately changes the state variable.

That is incorrect.

React schedules updates for performance optimization.

---

# Understanding React State Batching

React batches multiple state updates together to avoid unnecessary renders.

Example:

```jsx
setCount(1);
setCount(2);
setCount(3);
```

React may combine them into a single render cycle.

This improves performance.

---

# Another Important Example

Consider:

```jsx
setCount(count + 1);
setCount(count + 1);
setCount(count + 1);
```

What will happen?

Many developers expect:

```txt
3
```

But the actual result is:

```txt
1
```

---

# Why?

Because all three updates use the same stale value:

```js
count = 0;
```

So React processes:

```js
setCount(1);
setCount(1);
setCount(1);
```

Final value becomes:

```txt
1
```

---

# Correct Way to Handle Multiple Updates

Use functional updates.

```jsx
setCount((prev) => prev + 1);
setCount((prev) => prev + 1);
setCount((prev) => prev + 1);
```

Now React processes:

```js
0 → 1
1 → 2
2 → 3
```

Final value becomes:

```txt
3
```

---

# Correct Way to Access Updated State

---

# Option 1 — Use `useEffect`

```jsx
import React, { useEffect, useState } from "react";

function Counter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    console.log("Updated Count:", count);
  }, [count]);

  return <button onClick={() => setCount(count + 1)}>Increment</button>;
}
```

---

# Why This Works

`useEffect` runs after the component re-renders.

At this point:

- state has already updated
- UI has already refreshed

So the latest value is available.

---

# Option 2 — Use Functional Updates

```jsx
setCount((prev) => {
  console.log(prev);

  return prev + 1;
});
```

This gives access to the latest previous state.

---

# Important Interview Discussion Points

---

# Is React State Always Asynchronous?

In React:

- state updates are scheduled
- rendering is asynchronous from the developer perspective

In React 18:

- automatic batching became more aggressive
- batching now works across async boundaries in many cases

---

# Why Does React Batch Updates?

To improve performance.

Without batching:

- every state update would trigger a render
- large applications would become slow

Batching minimizes rendering work.

---

# Real-world Scenarios

This concept is extremely important in:

- Form handling
- Counters
- Async API updates
- WebSocket events
- Debounced search
- Infinite scrolling
- Complex dashboard applications

---

# Common Senior-Level Follow-up Question

Interviewers may ask:

> "How does React know when to re-render?"

Expected answer:

- React re-renders when state or props change
- state updates are queued
- React schedules reconciliation
- virtual DOM diffing determines actual DOM updates

---

# Key Takeaway

React state updates are not applied immediately.

Calling `setState` schedules a re-render instead of instantly mutating the variable.

The current function execution still uses the old state value because of JavaScript closures and React's batching mechanism.

Understanding this behavior is critical for writing predictable React applications.

# React Hands-on Interview Question 5

# Why is the List Re-rendering Incorrectly When Using Index as Key?

---

# Interview Question

Analyze the following React component and explain:

1. What is wrong with using the array index as the `key`?
2. What issue can occur when deleting items?
3. How does React use keys internally?
4. What is the correct solution?

```jsx
import React, { useState } from "react";

function TodoList() {
  const [todos, setTodos] = useState([
    { id: 1, text: "Learn React" },
    { id: 2, text: "Learn TypeScript" },
    { id: 3, text: "Prepare Interview" },
  ]);

  const removeTodo = (index) => {
    const updatedTodos = todos.filter((_, i) => i !== index);

    setTodos(updatedTodos);
  };

  return (
    <div>
      {todos.map((todo, index) => (
        <div key={index}>
          <input defaultValue={todo.text} />

          <button onClick={() => removeTodo(index)}>Delete</button>
        </div>
      ))}
    </div>
  );
}

export default TodoList;
```

---

# Answer

# What is Wrong in This Code?

The issue is this line:

```jsx
key = { index };
```

Using the array index as a React `key` is dangerous when:

- items are added
- removed
- reordered
- filtered

This can cause:

- incorrect UI updates
- state mismatch
- input value bugs
- unexpected DOM reuse

---

# What Problem Happens Here?

Suppose the UI initially looks like this:

| Index | Todo              |
| ----- | ----------------- |
| 0     | Learn React       |
| 1     | Learn TypeScript  |
| 2     | Prepare Interview |

Now imagine:

1. User edits the second input
2. User deletes the first item

React may incorrectly preserve DOM nodes.

As a result:

- wrong input values may appear
- user-entered data may shift unexpectedly

---

# Why Does This Happen?

React uses `key` to identify list items during reconciliation.

Keys help React answer:

> "Which previous element matches which new element?"

---

# Initial Render

React sees:

```jsx
[
  { key: 0, text: "Learn React" },
  { key: 1, text: "Learn TypeScript" },
  { key: 2, text: "Prepare Interview" },
];
```

---

# After Deleting First Item

Updated array becomes:

```jsx
[
  { key: 0, text: "Learn TypeScript" },
  { key: 1, text: "Prepare Interview" },
];
```

Notice:

Previous:

```txt
key=0 → Learn React
```

Now:

```txt
key=0 → Learn TypeScript
```

React thinks:

- item with `key=0` still exists
- only its content changed

So React reuses the old DOM node.

This causes UI inconsistencies.

---

# React Concepts Being Tested

This question tests:

- React reconciliation
- List rendering
- Key prop behavior
- DOM reuse
- Component identity
- Controlled vs uncontrolled inputs
- Rendering optimization

This is one of the most important React rendering interview questions.

---

# Why Inputs Make This Bug More Visible

The code uses:

```jsx
<input defaultValue={todo.text} />
```

This creates an uncontrolled input.

Uncontrolled inputs maintain their own internal DOM state.

When React incorrectly reuses DOM elements:

- old input values remain
- values appear attached to wrong items

This exposes the key problem clearly.

---

# Correct Solution

Use a stable unique identifier.

```jsx
key={todo.id}
```

---

# Fixed Version

```jsx
import React, { useState } from "react";

function TodoList() {
  const [todos, setTodos] = useState([
    { id: 1, text: "Learn React" },
    { id: 2, text: "Learn TypeScript" },
    { id: 3, text: "Prepare Interview" },
  ]);

  const removeTodo = (id) => {
    const updatedTodos = todos.filter((todo) => todo.id !== id);

    setTodos(updatedTodos);
  };

  return (
    <div>
      {todos.map((todo) => (
        <div key={todo.id}>
          <input defaultValue={todo.text} />

          <button onClick={() => removeTodo(todo.id)}>Delete</button>
        </div>
      ))}
    </div>
  );
}

export default TodoList;
```

---

# Why This Fix Works

Now keys remain stable:

```txt
key=1
key=2
key=3
```

Even after deleting items:

- React correctly tracks identity
- correct DOM nodes are preserved
- inputs stay associated with correct items

---

# Important Interview Discussion Points

---

# What Makes a Good React Key?

A good key should be:

- unique
- stable
- predictable
- tied to actual item identity

Best examples:

- database IDs
- UUIDs
- stable backend identifiers

---

# When is Using Index as Key Acceptable?

Using index as key is acceptable only when:

- list is static
- items never reorder
- items never get deleted
- items never get inserted dynamically

Example:

- static navigation menu
- fixed footer links

---

# Why Does React Need Keys?

Without keys, React cannot efficiently determine:

- which items changed
- which items moved
- which items were deleted

Keys improve:

- correctness
- rendering performance
- DOM reuse efficiency

---

# Another Common Mistake

Generating random keys:

```jsx
key={Math.random()}
```

This is even worse.

React treats every item as new on every render.

This causes:

- complete remounting
- state loss
- performance issues

---

# Controlled vs Uncontrolled Input Discussion

This question often leads into another interview topic.

---

## Uncontrolled Input

```jsx
<input defaultValue="Hello" />
```

DOM maintains state internally.

---

## Controlled Input

```jsx
<input value={value} onChange={...} />
```

React state controls the input value.

Controlled inputs are generally preferred in complex applications.

---

# Real-world Scenarios

This issue commonly appears in:

- Todo applications
- Dynamic forms
- Editable tables
- Chat applications
- Drag-and-drop UIs
- Infinite scrolling lists

---

# Key Takeaway

React keys are used to preserve component identity during reconciliation.

Using unstable keys like array indexes can cause:

- incorrect DOM reuse
- UI inconsistencies
- state bugs
- focus issues

Always use stable unique identifiers whenever possible.

# React Hands-on Interview Question 6

# Why Does `useEffect` Run Twice in React Strict Mode?

---

# Interview Question

Analyze the following React component and explain:

1. Why is the API call happening twice?
2. Is this a bug in React?
3. What role does `React.StrictMode` play here?
4. How should developers handle this behavior?

```jsx
import React, { useEffect } from "react";

function App() {
  useEffect(() => {
    console.log("API Call");

    fetch("/api/users")
      .then((res) => res.json())
      .then((data) => console.log(data));
  }, []);

  return <h1>Users</h1>;
}

export default App;
```

Application entry point:

```jsx
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

---

# Answer

# What is Happening?

In development mode, the console shows:

```txt
API Call
API Call
```

The API request is executed twice.

Many developers initially think:

- React is broken
- `useEffect` is buggy
- dependency array is incorrect

But this behavior is intentional.

---

# Why Does This Happen?

The reason is:

```jsx
<React.StrictMode>
```

React Strict Mode intentionally runs certain lifecycle behaviors twice in development.

This includes:

- component mounting
- `useEffect`
- cleanup functions

---

# Is This a React Bug?

No.

This is a development-only debugging feature introduced to help developers detect:

- side effects
- unsafe logic
- improper cleanup
- memory leaks
- non-idempotent operations

In production builds, the effect runs only once.

---

# Step-by-Step Execution Flow

---

# 1. Component Mounts

React mounts the component.

`useEffect` executes:

```jsx
useEffect(() => {
  console.log("API Call");
}, []);
```

Console output:

```txt
API Call
```

---

# 2. Strict Mode Simulates Unmount

React intentionally unmounts the component immediately.

This helps detect:

- missing cleanup logic
- side effect problems

---

# 3. React Mounts Component Again

React mounts the component a second time.

`useEffect` executes again.

Console output:

```txt
API Call
```

---

# Why Does React Do This?

React wants developers to write resilient side effects.

Example problem:

```jsx
useEffect(() => {
  window.addEventListener("resize", handler);
}, []);
```

Without cleanup:

```jsx
return () => {
  window.removeEventListener("resize", handler);
};
```

multiple event listeners could accumulate.

Strict Mode exposes these issues early during development.

---

# React Concepts Being Tested

This question tests:

- `useEffect`
- Strict Mode behavior
- Component mount/unmount lifecycle
- Side effects
- Cleanup functions
- Development vs production behavior
- Idempotent effects

This is a very common senior-level React interview question.

---

# Important Clarification

This behavior happens only in:

```txt
Development Mode
```

It does NOT happen in production builds.

---

# How to Verify This?

Run a production build:

```bash
npm run build
```

or

```bash
yarn build
```

You will observe:

- single API call
- normal behavior

---

# Proper Way to Handle Effects

Effects should be:

- safe to run multiple times
- properly cleaned up
- idempotent when possible

---

# Correct Cleanup Example

```jsx
import React, { useEffect } from "react";

function App() {
  useEffect(() => {
    const handleResize = () => {
      console.log(window.innerWidth);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return <h1>Resize Listener</h1>;
}
```

---

# Why Cleanup is Important

Without cleanup:

- memory leaks can occur
- duplicate subscriptions may happen
- event listeners may accumulate
- stale async operations may continue

Strict Mode helps detect these issues.

---

# Common Wrong Solution

Some developers try:

```jsx
const hasRun = useRef(false);

useEffect(() => {
  if (hasRun.current) return;

  hasRun.current = true;

  fetchData();
}, []);
```

This hides the symptom instead of fixing the root problem.

Usually not recommended.

---

# Better Architectural Approach

Instead of fighting Strict Mode:

- write effects that tolerate remounting
- make API requests cancelable
- clean up subscriptions properly

---

# Real-world Scenarios

This issue commonly appears in:

- API fetching
- WebSocket connections
- Event listeners
- Analytics tracking
- Third-party SDK initialization
- Timers and intervals

---

# Advanced Interview Discussion

Interviewers may ask:

> "Why does React intentionally remount components in Strict Mode?"

Expected answer:

- to detect unsafe side effects
- to ensure cleanup correctness
- to prepare apps for concurrent rendering features

---

# React 18 and Concurrent Features

This behavior became more noticeable in React 18 because React is preparing applications for:

- concurrent rendering
- interruptible rendering
- reusable state
- future rendering optimizations

Strict Mode helps surface incompatible code early.

---

# Key Takeaway

`useEffect` running twice in development is intentional behavior caused by `React.StrictMode`.

React simulates mount → unmount → remount cycles to detect unsafe side effects and missing cleanup logic.

This happens only in development mode and helps developers build safer, more resilient React applications.

# React Hands-on Interview Question 7

# Why Does This `setInterval` Use a Stale State Value?

---

# Interview Question

Analyze the following React component and explain:

1. Why does the counter stop at `1`?
2. What is a stale closure?
3. Why does the interval callback always see the old value?
4. What is the correct way to fix this issue?

```jsx
import React, { useEffect, useState } from "react";

function Timer() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCount(count + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return <h1>{count}</h1>;
}

export default Timer;
```

---

# Answer

# What is the Problem?

The counter increases to:

```txt
1
```

and then stops updating correctly.

Expected behavior:

```txt
0 → 1 → 2 → 3 → 4 ...
```

Actual behavior:

```txt
0 → 1 → 1 → 1 → 1 ...
```

---

# Why Does This Happen?

The issue is caused by a **stale closure** .

The interval callback captures the initial value of `count`.

---

# Understanding Closures

JavaScript closures allow functions to access variables from their surrounding scope.

Example:

```js
function outer() {
  let count = 0;

  function inner() {
    console.log(count);
  }

  return inner;
}
```

`inner()` remembers the value from the outer scope.

React effects also rely on closures.

---

# Step-by-Step Execution Flow

---

# 1. Initial Render

```jsx
count = 0;
```

React renders the component.

---

# 2. `useEffect` Executes

```jsx
useEffect(() => {
```

runs once because dependency array is empty:

```jsx
[];
```

---

# 3. Interval Callback is Created

```jsx
setInterval(() => {
  setCount(count + 1);
}, 1000);
```

At this moment:

```js
count = 0;
```

The callback closes over this value permanently.

---

# 4. First Interval Tick

Callback executes:

```jsx
setCount(0 + 1);
```

React updates state to:

```txt
1
```

Component re-renders.

---

# 5. Second Interval Tick

The callback still remembers:

```js
count = 0;
```

So again:

```jsx
setCount(0 + 1);
```

React tries to set state to:

```txt
1
```

But state is already `1`.

No visible update occurs.

This repeats forever.

---

# React Concepts Being Tested

This interview question tests:

- Closures in JavaScript
- Stale closures in React
- `useEffect`
- State updates
- Functional state updates
- Async callbacks
- React rendering lifecycle

This is one of the most important React hooks interview questions.

---

# Root Cause

The interval callback captures the value from the render during which the effect was created.

Because:

```jsx
[];
```

prevents the effect from re-running, the callback never gets access to newer state values.

---

# Correct Solution (Recommended)

Use functional state updates.

```jsx
import React, { useEffect, useState } from "react";

function Timer() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCount((prevCount) => prevCount + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return <h1>{count}</h1>;
}

export default Timer;
```

---

# Why This Fix Works

Functional updates always receive the latest state value.

```jsx
setCount((prevCount) => prevCount + 1);
```

React internally provides the latest value.

Execution becomes:

```txt
0 → 1
1 → 2
2 → 3
3 → 4
```

No stale closure issue occurs.

---

# Alternative Solution

Add `count` to dependency array.

```jsx
useEffect(() => {
  const interval = setInterval(() => {
    setCount(count + 1);
  }, 1000);

  return () => clearInterval(interval);
}, [count]);
```

---

# Why This Works

Every time `count` changes:

- effect re-runs
- old interval is cleaned up
- new callback captures latest `count`

---

# Why This Approach is Less Ideal

This recreates the interval every second.

While functional updates keep:

- single interval
- cleaner implementation
- better performance

Functional updates are usually preferred.

---

# Important Interview Discussion Points

---

# What is a Stale Closure?

A stale closure occurs when a function captures old values from a previous render and continues using them later.

Common places where this happens:

- `setInterval`
- `setTimeout`
- async callbacks
- event listeners
- promises
- WebSocket handlers

---

# Why Does React Not Automatically Update Closures?

Because closures are a JavaScript language feature, not a React feature.

Each render creates:

- new variables
- new function scopes
- new closures

React does not mutate old closures.

---

# Real-world Scenarios

This issue commonly appears in:

- Polling systems
- Timers
- Debounced search
- WebSocket updates
- Infinite scrolling
- Analytics tracking
- Auto-save implementations

---

# Common Senior-Level Follow-up Question

Interviewers may ask:

> "Why does functional update solve the stale closure problem?"

Expected answer:

- functional updates receive latest state from React
- they do not rely on closure-captured values
- React provides current state during update execution

---

# Advanced Optimization Discussion

Sometimes developers use:

```jsx
useRef();
```

to avoid stale closures in complex async systems.

This is common in:

- animation loops
- socket handlers
- subscription systems

---

# Key Takeaway

Effects and async callbacks capture values from the render during which they were created.

If those callbacks continue running later, they may use outdated state values, causing stale closure bugs.

Functional state updates are the safest and most common solution for interval-related state updates in React.

# React Hands-on Interview Question 8

# Why Does This Component Cause a Memory Leak Warning?

---

# Interview Question

Analyze the following React component and explain:

1. What problem exists in this component?
2. Why can this create a memory leak?
3. What happens if the component unmounts before the API call completes?
4. How can this issue be fixed properly?

```jsx
import React, { useEffect, useState } from "react";

function UserProfile() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetch("https://jsonplaceholder.typicode.com/users/1")
      .then((res) => res.json())
      .then((data) => {
        setUser(data);
      });
  }, []);

  return <div>{user ? user.name : "Loading..."}</div>;
}

export default UserProfile;
```

---

# Answer

# What is the Problem?

This component can cause a warning like:

```txt
Can't perform a React state update on an unmounted component
```

This happens when:

- the component unmounts
- but the async API request finishes afterward
- and `setUser()` still executes

---

# Why is This Dangerous?

When a component unmounts:

- its lifecycle ends
- React removes it from the UI
- state updates should no longer occur

But the async callback still tries:

```jsx
setUser(data);
```

This creates:

- unnecessary memory usage
- potential bugs
- stale async behavior

This is commonly called a **memory leak warning** .

---

# Step-by-Step Execution Flow

---

# 1. Component Mounts

React renders:

```jsx
<UserProfile />
```

`useEffect` runs.

---

# 2. API Request Starts

```jsx
fetch("https://jsonplaceholder.typicode.com/users/1");
```

The request runs asynchronously.

---

# 3. User Navigates Away

Suppose:

- user changes route
- modal closes
- component condition becomes false

React unmounts the component.

---

# 4. API Request Completes Later

The promise resolves:

```jsx
.then((data) => {
  setUser(data);
});
```

But the component no longer exists.

React warns because:

- state update targets an unmounted component

---

# React Concepts Being Tested

This interview question tests:

- `useEffect`
- Async side effects
- Component unmount lifecycle
- Cleanup functions
- Memory leaks
- API handling
- AbortController
- Safe async patterns

This is a very common senior-level React interview topic.

---

# Why Does This Happen?

JavaScript promises continue executing even if the component disappears.

React cannot automatically cancel:

- fetch requests
- timers
- promises
- subscriptions

Developers must handle cleanup manually.

---

# Correct Solution (Recommended)

Use `AbortController`.

```jsx
import React, { useEffect, useState } from "react";

function UserProfile() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    fetch("https://jsonplaceholder.typicode.com/users/1", {
      signal: controller.signal,
    })
      .then((res) => res.json())
      .then((data) => {
        setUser(data);
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          console.error(error);
        }
      });

    return () => {
      controller.abort();
    };
  }, []);

  return <div>{user ? user.name : "Loading..."}</div>;
}

export default UserProfile;
```

---

# Why This Fix Works

---

# `AbortController`

```jsx
const controller = new AbortController();
```

creates a controller for canceling the request.

---

# `signal`

```jsx
signal: controller.signal;
```

connects the fetch request to the controller.

---

# Cleanup Function

```jsx
return () => {
  controller.abort();
};
```

When component unmounts:

- request gets canceled
- promise rejects with `AbortError`
- no state update occurs afterward

---

# Why Cleanup Functions Matter

Cleanup functions prevent:

- memory leaks
- stale updates
- duplicate subscriptions
- unnecessary background work

React effects should always clean up side effects when necessary.

---

# Alternative Solution (Less Ideal)

Using a mounted flag.

```jsx
useEffect(() => {
  let isMounted = true;

  fetch(url)
    .then((res) => res.json())
    .then((data) => {
      if (isMounted) {
        setUser(data);
      }
    });

  return () => {
    isMounted = false;
  };
}, []);
```

---

# Why This is Less Preferred

The request still continues in the background.

This only prevents the state update.

`AbortController` is better because:

- it actually cancels the request
- saves resources
- avoids unnecessary network work

---

# Important Interview Discussion Points

---

# What is a Memory Leak in React?

A memory leak happens when:

- resources continue existing unnecessarily
- async work continues after component destruction
- subscriptions are not cleaned properly

Examples:

- intervals
- WebSockets
- event listeners
- API calls
- observers

---

# Common Side Effects That Require Cleanup

---

## Timers

```jsx
setInterval();
setTimeout();
```

---

## Event Listeners

```jsx
window.addEventListener();
```

---

## Subscriptions

```jsx
WebSocket
RxJS
Firebase listeners
```

---

## API Requests

```jsx
fetch();
axios();
```

---

# Real-world Scenarios

This issue commonly appears in:

- Route navigation
- Search suggestions
- Auto-complete inputs
- Infinite scrolling
- Dashboard widgets
- Polling systems
- Chat applications

---

# Advanced Interview Follow-up

Interviewers may ask:

> "Why is cleanup more important in React 18?"

Expected answer:

- React Strict Mode mounts/unmounts components more aggressively in development
- concurrent rendering increases importance of resilient side effects
- cleanup ensures predictable rendering behavior

---

# Another Important Optimization

When multiple API requests happen rapidly:

Example:

- search typing
- route changes

Proper cancellation prevents:

- race conditions
- stale UI updates
- outdated responses overriding newer data

---

# Key Takeaway

Async operations can continue even after a component unmounts.

If those async callbacks update state afterward, React shows memory leak warnings.

Always clean up async side effects properly using:

- `AbortController`
- cleanup functions
- subscription removal
- timer cleanup

Proper effect cleanup is a critical skill for building scalable React applications.

# React Hands-on Interview Question 9

# Why Does `useMemo` Not Prevent Re-computation Here?

---

# Interview Question

Analyze the following React component and explain:

1. Why is the expensive calculation running on every render?
2. Isn't `useMemo` supposed to cache the result?
3. What is wrong with the dependency array?
4. How can the component be optimized correctly?

```jsx
import React, { useMemo, useState } from "react";

function ProductList({ products }) {
  const [count, setCount] = useState(0);

  const filters = {
    category: "electronics",
  };

  const filteredProducts = useMemo(() => {
    console.log("Filtering Products...");

    return products.filter((product) => product.category === filters.category);
  }, [filters]);

  return (
    <div>
      <h2>Count: {count}</h2>

      <button onClick={() => setCount(count + 1)}>Increment</button>

      {filteredProducts.map((product) => (
        <p key={product.id}>{product.name}</p>
      ))}
    </div>
  );
}

export default ProductList;
```

---

# Answer

# What is the Problem?

The developer expects:

```jsx
useMemo(...)
```

to cache the filtered products and avoid recomputation.

However, every time the button is clicked:

```txt
Filtering Products...
```

appears in the console again.

The expensive calculation keeps running.

---

# Why Does This Happen?

The issue is not with `useMemo`.

The issue is with this object:

```jsx
const filters = {
  category: "electronics",
};
```

A brand-new object is created on every render.

---

# Understanding Reference Equality

JavaScript objects are compared by reference.

Example:

```js
const obj1 = {
  category: "electronics",
};

const obj2 = {
  category: "electronics",
};

console.log(obj1 === obj2);
```

Output:

```txt
false
```

Even though the contents are identical, they are different objects in memory.

---

# Step-by-Step Execution Flow

---

## Initial Render

React creates:

```jsx
const filters = {
  category: "electronics",
};
```

Reference:

```js
filters_1;
```

`useMemo` executes:

```jsx
useMemo(() => {
  ...
}, [filters]);
```

and caches the result.

---

## User Clicks Increment

```jsx
setCount(count + 1);
```

State updates.

Component re-renders.

---

## New Object Gets Created

React executes:

```jsx
const filters = {
  category: "electronics",
};
```

again.

Now the reference is:

```js
filters_2;
```

---

## Dependency Comparison

React compares:

```js
filters_1 === filters_2;
```

Result:

```txt
false
```

React believes dependency changed.

Therefore:

```jsx
useMemo(...)
```

runs again.

---

# React Concepts Being Tested

This question tests:

- `useMemo`
- Reference equality
- Shallow comparison
- Object identity
- Rendering optimization
- Memoization pitfalls
- React performance optimization

This is one of the most common React performance interview questions.

---

# Why Doesn't React Compare Object Contents?

React dependency arrays use shallow comparison.

React intentionally avoids deep object comparison because:

- deep comparisons are expensive
- object nesting can be large
- performance would suffer

React only checks references.

---

# Correct Solution #1 (Simplest)

Move the object outside the component.

```jsx
const filters = {
  category: "electronics",
};

function ProductList({ products }) {
  ...
}
```

Now the reference never changes.

---

# Correct Solution #2 (Using `useMemo`)

Memoize the object itself.

```jsx
const filters = useMemo(
  () => ({
    category: "electronics",
  }),
  [],
);
```

Now React preserves the same object reference.

---

# Corrected Version

```jsx
import React, { useMemo, useState } from "react";

function ProductList({ products }) {
  const [count, setCount] = useState(0);

  const filters = useMemo(
    () => ({
      category: "electronics",
    }),
    [],
  );

  const filteredProducts = useMemo(() => {
    console.log("Filtering Products...");

    return products.filter((product) => product.category === filters.category);
  }, [products, filters]);

  return (
    <div>
      <h2>Count: {count}</h2>

      <button onClick={() => setCount(count + 1)}>Increment</button>

      {filteredProducts.map((product) => (
        <p key={product.id}>{product.name}</p>
      ))}
    </div>
  );
}
```

---

# Even Better Solution

Since only one primitive value is used:

```jsx
const category = "electronics";
```

You can avoid the object entirely.

```jsx
const filteredProducts = useMemo(() => {
  return products.filter((product) => product.category === category);
}, [products]);
```

Primitives compare by value.

No reference issue exists.

---

# Important Interview Discussion Points

---

# Does `useMemo` Guarantee Performance Improvements?

No.

`useMemo` itself has a cost.

React must:

- store cached value
- compare dependencies
- manage memoization lifecycle

Using it unnecessarily can make code slower.

---

# When Should `useMemo` Be Used?

Good candidates:

- expensive calculations
- large array filtering
- sorting
- aggregations
- derived data

Examples:

```jsx
products.filter(...)
products.sort(...)
large calculations
```

---

# When Should `useMemo` NOT Be Used?

Avoid it for trivial operations:

```jsx
const fullName = firstName + " " + lastName;
```

The memoization overhead is larger than the computation.

---

# Real-world Scenarios

This issue commonly appears in:

- Product filtering
- Search pages
- Dashboards
- Analytics applications
- Large tables
- Reporting systems

---

# Common Senior-Level Follow-up Question

Interviewers often ask:

> Why does React use shallow comparison instead of deep comparison for dependencies?

Expected answer:

- Deep comparison is expensive.
- Nested objects can become huge.
- React prioritizes predictable and performant rendering.
- Developers are responsible for providing stable references when needed.

---

# Another Common Mistake

Developers often write:

```jsx
useEffect(() => {
  ...
}, [
  {
    category: "electronics",
  },
]);
```

or

```jsx
useMemo(() => {
  ...
}, [
  [],
]);
```

These create new references every render and completely defeat memoization.

---

# Key Takeaway

`useMemo` only works when dependency references remain stable.

Creating objects, arrays, or functions inside a component creates new references during every render.

Even if the contents are identical, React sees them as changed dependencies and recomputes the memoized value.

Understanding reference equality is essential for effective React performance optimization.

# React Hands-on Interview Question 10

# Why Does This Context Provider Cause Every Consumer to Re-render?

---

# Interview Question

Analyze the following React code and explain:

1. Why do all consumers re-render when the counter changes?
2. What is wrong with the Context Provider implementation?
3. How can unnecessary re-renders be avoided?
4. What React performance concepts are being tested?

```jsx
import React, { createContext, useContext, useState } from "react";

const AppContext = createContext();

function UserProfile() {
  const { user } = useContext(AppContext);

  console.log("UserProfile Rendered");

  return <h2>{user.name}</h2>;
}

function Counter() {
  const { count, setCount } = useContext(AppContext);

  console.log("Counter Rendered");

  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}

export default function App() {
  const [count, setCount] = useState(0);

  const [user] = useState({
    name: "John",
  });

  return (
    <AppContext.Provider
      value={{
        count,
        setCount,
        user,
      }}
    >
      <UserProfile />
      <Counter />
    </AppContext.Provider>
  );
}
```

---

# Answer

# What is the Problem?

When clicking the counter button:

```txt
UserProfile Rendered
Counter Rendered
```

appears every time.

Even though:

```jsx
user;
```

never changes.

The `UserProfile` component keeps re-rendering unnecessarily.

---

# Why Does This Happen?

The issue is caused by the Provider value.

```jsx
<AppContext.Provider
  value={{
    count,
    setCount,
    user,
  }}
>
```

This object is recreated on every render.

---

# Understanding the Problem

Every render creates a new object:

```jsx
{
  (count, setCount, user);
}
```

Previous render:

```js
value_1;
```

Current render:

```js
value_2;
```

Comparison:

```js
value_1 === value_2;
```

Result:

```txt
false
```

---

# What Does React Context Do?

Whenever Provider value changes:

```jsx
<AppContext.Provider value={...}>
```

React notifies ALL consumers.

React does not know which specific property changed.

It only sees:

```txt
Context Value Changed
```

Therefore every consumer re-renders.

---

# Step-by-Step Execution Flow

---

## Initial Render

Provider value:

```jsx
{
  count: (0, setCount, user);
}
```

Both consumers render.

Console:

```txt
UserProfile Rendered
Counter Rendered
```

---

## User Clicks Counter

```jsx
setCount(count + 1);
```

updates state.

---

## App Re-renders

Provider value becomes:

```jsx
{
  count: (1, setCount, user);
}
```

New object reference.

---

## Context Detects Change

React sees:

```js
oldValue !== newValue;
```

and updates all consumers.

---

## Result

Even though:

```jsx
user.name;
```

did not change:

```txt
UserProfile Rendered
```

executes again.

---

# React Concepts Being Tested

This interview question tests:

- Context API
- Reference equality
- Provider value stability
- React rendering behavior
- Performance optimization
- Memoization
- Context architecture

This is one of the most common React architecture interview questions.

---

# Why Context Can Become a Performance Problem

Many developers think:

```txt
Context = Global State
```

and place everything inside a single provider.

Large applications then experience:

- excessive re-renders
- slow UI updates
- difficult debugging

because every context update propagates broadly.

---

# Solution 1 (Memoize Context Value)

Use `useMemo`.

```jsx
const contextValue = useMemo(
  () => ({
    count,
    setCount,
    user,
  }),
  [count, user],
);
```

Provider:

```jsx
<AppContext.Provider
  value={contextValue}
>
```

---

# Will This Completely Fix the Problem?

No.

When:

```jsx
count;
```

changes:

```jsx
contextValue;
```

still changes.

Therefore all consumers still re-render.

---

# Why Then Use `useMemo`?

It prevents unnecessary updates caused by:

```jsx
value={{
  ...
}}
```

being recreated even when dependencies haven't changed.

It helps, but does not solve consumer granularity.

---

# Better Solution: Split Contexts

Instead of:

```txt
One Large Context
```

Create:

```txt
UserContext
CounterContext
```

---

# Example

```jsx
<UserContext.Provider value={user}>
  <CounterContext.Provider value={{ count, setCount }}>
    ...
  </CounterContext.Provider>
</UserContext.Provider>
```

Now:

- user updates affect user consumers
- count updates affect count consumers

Rendering becomes much more efficient.

---

# Even Better Solution

For large applications:

Consider:

- Redux Toolkit
- Zustand
- Jotai
- Recoil
- Context selectors

These libraries provide finer-grained subscriptions.

---

# Important Interview Discussion Points

---

# Does `React.memo` Help Here?

Many developers try:

```jsx
React.memo(UserProfile);
```

This usually does NOT help.

Why?

Because:

```txt
Context Change
```

forces the component to re-render.

Context updates bypass prop memoization.

---

# What Actually Triggers Context Consumer Re-renders?

React compares:

```js
previousValue !== nextValue;
```

If true:

All consumers re-render.

React does not track:

```jsx
user.name;
count;
```

individually.

---

# Real-world Scenarios

This issue commonly appears in:

- Authentication contexts
- Theme providers
- Dashboard applications
- E-commerce sites
- Admin panels
- Large SaaS products

---

# Senior-Level Follow-up Question

Interviewers often ask:

> Why is Context not a replacement for Redux?

Expected answer:

- Context broadcasts updates to all consumers.
- Redux supports granular subscriptions.
- Large-scale state management often requires more optimized update mechanisms.
- Context is primarily a dependency injection mechanism, not a complete state management solution.

---

# Common Mistake

Developers often create:

```jsx
<AppContext.Provider
  value={{
    theme,
    user,
    permissions,
    count,
    notifications,
    settings,
    ...
  }}
>
```

This causes:

- massive re-render cascades
- poor scalability
- performance degradation

---

# Key Takeaway

React Context re-renders all consumers whenever the Provider value reference changes.

Creating Provider values inline generates a new object every render, causing unnecessary updates.

For scalable applications:

- memoize context values
- split contexts by concern
- use specialized state-management solutions when appropriate

Understanding Context rendering behavior is critical for Senior React and Frontend Architect interviews.

# React Hands-on Interview Question 11

# Why Does This Component Enter an Infinite `useEffect` Loop?

---

# Interview Question

Analyze the following React component and explain:

1. Why does the component continuously re-render?
2. What is wrong with the dependency array?
3. Why does React think the dependency changes every render?
4. What is the correct way to fix the issue?

```jsx
import React, { useEffect, useState } from "react";

function SearchPage() {
  const [query, setQuery] = useState("react");

  const [results, setResults] = useState([]);

  const searchParams = {
    query,
    limit: 10,
  };

  useEffect(() => {
    console.log("Fetching Data...");

    setResults(["Result 1", "Result 2"]);
  }, [searchParams]);

  return (
    <div>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />

      {results.map((item) => (
        <p key={item}>{item}</p>
      ))}
    </div>
  );
}

export default SearchPage;
```

---

# Answer

# What is the Problem?

The application enters an infinite render loop.

Console output:

```txt
Fetching Data...
Fetching Data...
Fetching Data...
Fetching Data...
...
```

The effect never stops executing.

---

# Why Does This Happen?

The problem is this dependency:

```jsx
[searchParams];
```

React compares dependencies using reference equality.

However:

```jsx
const searchParams = {
  query,
  limit: 10,
};
```

creates a new object every render.

---

# Understanding the Root Cause

Every render creates:

```jsx
{
  query,
  limit: 10
}
```

Even though the values are identical:

```js
{
  query: "react",
  limit: 10
}
```

the object reference is different.

---

# Example

```js
const obj1 = {
  query: "react",
};

const obj2 = {
  query: "react",
};

console.log(obj1 === obj2);
```

Output:

```txt
false
```

Objects are compared by reference.

---

# Step-by-Step Execution Flow

---

## Initial Render

React creates:

```jsx
searchParams;
```

Reference:

```js
searchParams_1;
```

Effect executes.

---

## Effect Updates State

```jsx
setResults(["Result 1", "Result 2"]);
```

State changes.

React schedules a re-render.

---

## Component Re-renders

New object created:

```jsx
const searchParams = {
  query,
  limit: 10,
};
```

Reference:

```js
searchParams_2;
```

---

## Dependency Comparison

React compares:

```js
searchParams_1 === searchParams_2;
```

Result:

```txt
false
```

React believes dependency changed.

Effect executes again.

---

## Effect Updates State Again

```jsx
setResults(...)
```

Another re-render occurs.

The cycle repeats forever.

---

# React Concepts Being Tested

This question tests:

- `useEffect`
- Dependency arrays
- Reference equality
- Infinite render loops
- Object identity
- React rendering lifecycle
- Memoization

This is one of the most frequently asked React hooks interview questions.

---

# Why Does State Update Matter?

This line:

```jsx
setResults(...)
```

causes a re-render.

If the effect only logged something:

```jsx
console.log(...)
```

there would be no infinite loop.

The loop exists because:

```txt
Effect → State Update → Re-render → Dependency Change → Effect
```

creates a circular chain.

---

# Correct Solution #1 (Recommended)

Use primitive dependencies.

```jsx
useEffect(() => {
  console.log("Fetching Data...");

  setResults(["Result 1", "Result 2"]);
}, [query]);
```

---

# Why This Works

Primitives are compared by value.

Example:

```js
"react" === "react";
```

Result:

```txt
true
```

The effect runs only when the query changes.

---

# Correct Solution #2 (Memoize the Object)

```jsx
const searchParams = useMemo(
  () => ({
    query,
    limit: 10,
  }),
  [query],
);
```

Effect:

```jsx
useEffect(() => {
  ...
}, [searchParams]);
```

---

# Why This Works

`useMemo` stabilizes the object reference.

React reuses the same object until:

```jsx
query;
```

changes.

Dependency comparison succeeds.

---

# Corrected Version

```jsx
import React, { useEffect, useMemo, useState } from "react";

function SearchPage() {
  const [query, setQuery] = useState("react");

  const [results, setResults] = useState([]);

  const searchParams = useMemo(
    () => ({
      query,
      limit: 10,
    }),
    [query],
  );

  useEffect(() => {
    console.log("Fetching Data...");

    setResults(["Result 1", "Result 2"]);
  }, [searchParams]);

  return (
    <div>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />

      {results.map((item) => (
        <p key={item}>{item}</p>
      ))}
    </div>
  );
}
```

---

# Important Interview Discussion Points

---

# Why Doesn't React Deep Compare Dependencies?

Deep comparison would require:

```js
{
  query,
  limit,
  filters,
  sort,
  pagination,
  ...
}
```

to be traversed recursively.

This would be expensive and unpredictable.

React chooses:

```txt
Fast Shallow Comparison
```

instead.

---

# Common Mistake #1

```jsx
useEffect(() => {
  ...
}, [{}]);
```

New object every render.

Effect always runs.

---

# Common Mistake #2

```jsx
useEffect(() => {
  ...
}, [[]]);
```

New array every render.

Effect always runs.

---

# Common Mistake #3

```jsx
useEffect(() => {
  ...
}, [() => {}]);
```

New function every render.

Effect always runs.

---

# Real-world Scenarios

This issue commonly appears in:

- Search pages
- Dashboard filters
- API request parameters
- Query builders
- Analytics screens
- Reporting applications

---

# Senior-Level Follow-up Question

Interviewers often ask:

> What is the relationship between `useMemo` and `useEffect` dependencies?

Expected answer:

- `useEffect` depends on stable references.
- `useMemo` can provide stable references.
- Memoization prevents unnecessary effect execution.
- Memoization does not improve correctness by itself, but helps maintain dependency stability.

---

# Another Optimization

Instead of:

```jsx
const params = {
  query,
  limit,
};
```

often use:

```jsx
[query, limit];
```

directly in dependencies.

Primitive dependencies are simpler and safer.

---

# Key Takeaway

React dependency arrays use shallow reference comparison.

Objects, arrays, and functions created inside components receive new references every render.

When such unstable references are included in dependency arrays, effects may execute repeatedly and can even create infinite render loops.

Always prefer stable references or primitive dependencies whenever possible.

# React Hands-on Interview Question 12

# Why Does the Child Component's State Reset Unexpectedly?

---

# Interview Question

Analyze the following React component and explain:

1. Why does the input value disappear when toggling?
2. Why is React resetting the component state?
3. What role does the `key` prop play here?
4. How can this behavior be controlled intentionally?

```jsx
import React, { useState } from "react";

function UserForm() {
  const [name, setName] = useState("");

  return (
    <div>
      <input value={name} onChange={(e) => setName(e.target.value)} />

      <p>Name: {name}</p>
    </div>
  );
}

function App() {
  const [isAdmin, setIsAdmin] = useState(false);

  return (
    <div>
      <button onClick={() => setIsAdmin(!isAdmin)}>Toggle Role</button>

      {isAdmin ? <UserForm key="admin" /> : <UserForm key="user" />}
    </div>
  );
}

export default App;
```

---

# Answer

# What is the Problem?

Suppose the user:

1. Types:

```txt
John
```

into the input.

2. Clicks:

```txt
Toggle Role
```

The input becomes empty again.

The component state resets unexpectedly.

---

# Why Does This Happen?

The issue is caused by different keys:

```jsx
<UserForm key="admin" />
```

and

```jsx
<UserForm key="user" />
```

React treats these as completely different component instances.

---

# Understanding Component Identity

React uses:

```txt
Component Type + Key
```

to determine identity.

React internally sees:

```jsx
<UserForm key="admin" />
```

and

```jsx
<UserForm key="user" />
```

as different components.

---

# Step-by-Step Execution Flow

---

## Initial Render

React mounts:

```jsx
<UserForm key="user" />
```

State:

```jsx
name = "";
```

---

## User Types

```txt
John
```

State becomes:

```jsx
name = "John";
```

---

## Toggle Button Clicked

React renders:

```jsx
<UserForm key="admin" />
```

instead.

---

## React Comparison

Previous:

```jsx
<UserForm key="user" />
```

Current:

```jsx
<UserForm key="admin" />
```

Keys differ.

React concludes:

```txt
Old Component Removed
New Component Added
```

---

## Result

React:

1. Unmounts old component
2. Destroys its state
3. Mounts a fresh component

New state:

```jsx
name = "";
```

Input becomes empty.

---

# React Concepts Being Tested

This question tests:

- React reconciliation
- Component identity
- Key prop behavior
- Mount vs re-render
- State preservation
- State reset mechanisms

This is a very common Senior React interview topic.

---

# Why Does React Reset the State?

State belongs to a component instance.

When React removes a component:

```txt
Component Destroyed
```

its state is destroyed too.

When React creates a new component:

```txt
New Component Created
```

state starts fresh.

---

# Understanding Re-render vs Remount

This interview question heavily tests this distinction.

---

# Re-render

Same component instance.

React updates:

```txt
Props
State
UI
```

State is preserved.

Example:

```jsx
<UserForm />
```

re-rendering with different props.

---

# Remount

Different component instance.

React:

```txt
Unmount Old
Mount New
```

State is lost.

Example:

```jsx
<UserForm key="1" />
<UserForm key="2" />
```

---

# How to Preserve State?

Remove the keys.

```jsx
{
  isAdmin ? <UserForm /> : <UserForm />;
}
```

Now React sees:

```txt
Same Component Type
Same Position
Same Identity
```

State remains intact.

---

# Example

User enters:

```txt
John
```

Toggle role.

Input still shows:

```txt
John
```

because React reused the same component instance.

---

# When Would You Intentionally Use Keys?

Sometimes resetting state is desired.

Example:

---

## Reset Form on User Change

```jsx
<UserForm key={userId} />
```

When user changes:

```txt
userId = 1 → userId = 2
```

React remounts the form.

All form state resets automatically.

---

# Real-world Example

Imagine:

```txt
User A Profile Form
```

Switching to:

```txt
User B Profile Form
```

You usually want:

- form cleared
- validation reset
- fresh component state

Using keys is a clean solution.

---

# Important Interview Discussion Points

---

# What Determines State Preservation?

React preserves state when:

1. Component type remains same
2. Position remains same
3. Key remains same

If any of these change:

```txt
State May Reset
```

---

# Does Changing Props Reset State?

No.

Example:

```jsx
<UserForm role="admin" />
```

to

```jsx
<UserForm role="user" />
```

causes:

```txt
Re-render
```

not remount.

State remains.

---

# Common Developer Mistake

Developers often use:

```jsx
key={Math.random()}
```

This generates a new key every render.

Result:

```txt
Remount
Remount
Remount
```

State is constantly destroyed.

Performance becomes terrible.

---

# Real-world Scenarios

This concept appears frequently in:

- Forms
- Multi-step wizards
- Route transitions
- Tab systems
- Modal dialogs
- Profile pages
- Dashboard widgets

---

# Senior-Level Follow-up Question

Interviewers often ask:

> How does React decide whether to preserve or reset state?

Expected answer:

React uses:

```txt
Component Type
Position in Tree
Key
```

to determine identity.

If identity remains the same:

- state is preserved

If identity changes:

- state is reset

---

# Key Takeaway

React state is tied to component identity.

Changing a component's `key` creates a new identity, causing React to unmount the old component and mount a new one.

This destroys existing state and creates fresh state.

Understanding how keys influence reconciliation is critical for building predictable React applications and is frequently tested in Senior Frontend interviews.

# React Hands-on Coding Interview Question #11

# Fix the Bug: Editable Data Grid Loses User Changes

## Interview Question

You are building an editable user management grid.

Requirements:

- Display users in a table.
- Allow inline editing.
- Users can edit multiple rows simultaneously.
- Unsaved changes should remain visible.
- New data should be fetched every 30 seconds from the server.
- Server refresh should not overwrite local unsaved changes.

A developer implemented the following solution.

## Implementation

```jsx
import { useEffect, useState } from "react";

export default function UserGrid() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetchUsers();

    const interval = setInterval(fetchUsers, 30000);

    return () => clearInterval(interval);
  }, []);

  const fetchUsers = async () => {
    const response = await fetch("/api/users");

    const data = await response.json();

    setUsers(data);
  };

  const updateName = (id, value) => {
    setUsers((previousUsers) =>
      previousUsers.map((user) =>
        user.id === id
          ? {
              ...user,
              name: value,
            }
          : user,
      ),
    );
  };

  return (
    <table>
      <tbody>
        {users.map((user) => (
          <tr key={user.id}>
            <td>
              <input
                value={user.name}
                onChange={(e) => updateName(user.id, e.target.value)}
              />
            </td>

            <td>{user.email}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

---

## Reported Production Issue

QA reports:

```text
1. User edits a row.
2. Does not save immediately.
3. Background refresh happens.
4. Edited values disappear.
```

Users complain:

```text
"My changes are getting lost."
```

Product team marks it as:

```text
Critical Severity
```

because users are losing work.

---

## Tasks

1. Identify the architectural bug.
2. Explain why user changes disappear.
3. Fix the implementation.
4. Design a scalable solution.
5. Explain how React Query would solve this problem.

---

# Answer

# Root Cause

The application stores:

```jsx
users;
```

as both:

```text
Server State
```

and

```text
UI Editing State
```

inside the same object.

This is the root architectural problem.

---

# What's Happening?

Initial server response:

```js
[
  {
    id: 1,
    name: "John",
  },
];
```

stored in:

```jsx
users;
```

---

## User Starts Editing

User changes:

```text
John
↓
Johnny
```

State becomes:

```js
[
  {
    id: 1,
    name: "Johnny",
  },
];
```

---

## Background Refresh Happens

Server still returns:

```js
[
  {
    id: 1,
    name: "John",
  },
];
```

because save has not happened yet.

This line executes:

```jsx
setUsers(data);
```

Result:

```js
[
  {
    id: 1,
    name: "John",
  },
];
```

User changes disappear.

---

# Why This Is an Architectural Bug

The application mixes:

```text
Server State
```

with:

```text
Client Draft State
```

These are fundamentally different things.

---

## Server State

Owned by backend.

Example:

```js
{
  id: 1,
  name: "John"
}
```

---

## Draft State

Owned by frontend.

Example:

```js
{
  id: 1,
  name: "Johnny"
}
```

until saved.

---

# Correct Architecture

Maintain separate states.

```jsx
serverUsers;
```

and

```jsx
editedUsers;
```

---

# Fixed Implementation

```jsx
import { useEffect, useState } from "react";

export default function UserGrid() {
  const [serverUsers, setServerUsers] = useState([]);

  const [editedUsers, setEditedUsers] = useState({});

  useEffect(() => {
    fetchUsers();

    const interval = setInterval(fetchUsers, 30000);

    return () => clearInterval(interval);
  }, []);

  const fetchUsers = async () => {
    const response = await fetch("/api/users");

    const data = await response.json();

    setServerUsers(data);
  };

  const updateName = (id, value) => {
    setEditedUsers((previousEdits) => ({
      ...previousEdits,
      [id]: {
        ...previousEdits[id],
        name: value,
      },
    }));
  };

  const displayedUsers = serverUsers.map((serverUser) => ({
    ...serverUser,
    ...editedUsers[serverUser.id],
  }));

  return (
    <table>
      <tbody>
        {displayedUsers.map((user) => (
          <tr key={user.id}>
            <td>
              <input
                value={user.name}
                onChange={(e) => updateName(user.id, e.target.value)}
              />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

---

# Why This Works

Server refresh:

```text
New Server Data
↓
Update serverUsers
```

Draft changes:

```text
User Typing
↓
Update editedUsers
```

remain independent.

---

## Render Process

```text
serverUsers
+
editedUsers
↓
Merge
↓
Display
```

User edits survive background refreshes.

---

# Hidden Performance Problem

Many candidates stop here.

A Senior Engineer should notice:

```jsx
const displayedUsers =
  serverUsers.map(...)
```

runs on every render.

For:

```text
10 rows
```

not an issue.

For:

```text
50,000 rows
```

this becomes expensive.

---

# Optimization

```jsx
const displayedUsers = useMemo(() => {
  return serverUsers.map((serverUser) => ({
    ...serverUser,
    ...editedUsers[serverUser.id],
  }));
}, [serverUsers, editedUsers]);
```

Now recalculation only happens when necessary.

---

# Enterprise-Level Solution

A strong candidate should discuss:

```text
Optimistic Updates
```

---

## Example

User edits:

```text
John
↓
Johnny
```

Immediately update UI.

Do not wait for server response.

Save in background.

```text
Fast User Experience
```

---

## Rollback Strategy

If save fails:

```text
Server Error
```

rollback:

```text
Johnny
↓
John
```

and show error.

---

# How React Query Solves This

Most enterprise applications would use:

```text
TanStack Query
```

instead of manual polling.

---

## React Query Example

```jsx
const { data: users } = useQuery({
  queryKey: ["users"],
  queryFn: fetchUsers,
  refetchInterval: 30000,
});
```

Benefits:

- Background refresh
- Request deduplication
- Cache management
- Retry handling
- Stale data management

---

## Optimistic Update Example

```jsx
queryClient.setQueryData(["users"], updater);
```

UI updates instantly.

Server synchronization happens later.

---

# Hidden Real-World Problem

Imagine:

```text
User A edits row
```

while:

```text
User B edits same row
```

on another machine.

This introduces:

```text
Conflict Resolution
```

Questions a Senior Engineer should ask:

- Last write wins?
- Version numbers?
- ETags?
- Merge strategy?

Most candidates never think this far.

---

# Common Interview Follow-up Questions

## Why Not Store Everything in One State?

Because:

```text
Server State
```

and

```text
Draft State
```

have different lifecycles.

Mixing them causes:

- Data loss
- Sync bugs
- Difficult debugging

---

## What If Multiple Rows Are Edited?

The same architecture works.

```jsx
editedUsers = {
  1: {...},
  2: {...},
  5: {...}
}
```

Each row maintains independent draft state.

---

## What If Refresh Returns New Rows?

No problem.

The merge process automatically combines:

```text
Fresh Server Data
```

with:

```text
Existing Draft Changes
```

---

# What Interviewers Are Evaluating

This question evaluates:

- State Modeling
- Server State vs Client State
- Editable Grid Design
- Background Refresh Handling
- Optimistic Updates
- React Query Knowledge
- Enterprise Architecture

### Junior-Level Answer

> Background refresh overwrites user edits.

---

### Mid-Level Answer

> Separate server data and edited data.

---

### Senior-Level Answer

> Server state and draft state are different domains and should never share the same source of truth. Large-scale applications should use optimistic updates, cache synchronization, and conflict-resolution strategies.

This is a very common enterprise React problem found in CRM systems, admin portals, ERP applications, inventory systems, and financial dashboards where background refreshes and inline editing coexist.
