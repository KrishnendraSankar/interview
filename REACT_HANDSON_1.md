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
