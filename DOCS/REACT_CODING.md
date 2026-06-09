# React Hands-on Coding Interview Question #1

## Preventing Unnecessary API Calls While Typing (Debounce Search Input)

### Interview Question

In enterprise applications, a common requirement is implementing a search box that fetches data from an API.

The following implementation works, but it causes an API call on every key press, which can lead to:

- Excessive server load
- Poor application performance
- API rate limiting issues
- Unnecessary network traffic

```jsx
import { useEffect, useState } from "react";

function UserSearch() {
  const [searchText, setSearchText] = useState("");

  useEffect(() => {
    if (searchText) {
      fetch(`/api/users?search=${searchText}`)
        .then((res) => res.json())
        .then((data) => console.log(data));
    }
  }, [searchText]);

  return (
    <input
      type="text"
      value={searchText}
      onChange={(e) => setSearchText(e.target.value)}
      placeholder="Search users..."
    />
  );
}
```

### Task

Modify the component so that the API is called only after the user stops typing for **500ms** .

---

# Answer

## Solution

```jsx
import { useEffect, useState } from "react";

function UserSearch() {
  const [searchText, setSearchText] = useState("");
  const [debouncedSearchText, setDebouncedSearchText] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchText(searchText);
    }, 500);

    return () => {
      clearTimeout(timer);
    };
  }, [searchText]);

  useEffect(() => {
    if (!debouncedSearchText) return;

    fetch(`/api/users?search=${debouncedSearchText}`)
      .then((res) => res.json())
      .then((data) => console.log(data));
  }, [debouncedSearchText]);

  return (
    <input
      type="text"
      value={searchText}
      onChange={(e) => setSearchText(e.target.value)}
      placeholder="Search users..."
    />
  );
}

export default UserSearch;
```

---

# Explanation

The original implementation triggers the API call every time the user types a character.

For example, when a user types:

```text
john
```

React updates state multiple times:

```text
j
jo
joh
john
```

This results in four separate API requests:

```text
/api/users?search=j
/api/users?search=jo
/api/users?search=joh
/api/users?search=john
```

In a real enterprise application, this behavior can:

- Increase backend load significantly
- Create unnecessary database queries
- Waste bandwidth
- Slow down the user experience

---

## How Debouncing Solves the Problem

Debouncing delays an action until the user has stopped typing for a specified duration.

In this example:

```jsx
setTimeout(() => {
  setDebouncedSearchText(searchText);
}, 500);
```

React waits for 500ms.

If the user types again before 500ms completes:

```jsx
clearTimeout(timer);
```

the previous timer is cancelled and a new timer starts.

As a result:

```text
User types:
j -> timer starts
jo -> previous timer cancelled
joh -> previous timer cancelled
john -> previous timer cancelled

500ms later:
API call made only once
```

```text
/api/users?search=john
```

---

## Why Two useEffect Hooks?

### First Effect

Responsible only for debouncing.

```jsx
useEffect(() => {
  const timer = setTimeout(() => {
    setDebouncedSearchText(searchText);
  }, 500);

  return () => clearTimeout(timer);
}, [searchText]);
```

Purpose:

- Track user typing
- Delay updates
- Cancel previous timers

---

### Second Effect

Responsible only for API calls.

```jsx
useEffect(() => {
  if (!debouncedSearchText) return;

  fetch(`/api/users?search=${debouncedSearchText}`);
}, [debouncedSearchText]);
```

Purpose:

- Execute side effects
- Trigger API calls only when the debounced value changes

This separation follows the Single Responsibility Principle and makes the code easier to maintain.

---

# Enterprise-Level Follow-up Discussion

A senior developer should also identify additional issues in the above implementation.

## Issue 1: Race Condition

Suppose:

```text
Request A -> john
Request B -> john d
```

If Request A returns after Request B:

```text
Request B result displayed
Request A result displayed later
```

The UI shows stale data.

A common solution is using:

```jsx
AbortController;
```

or a library such as:

- React Query
- TanStack Query
- SWR

---

## Issue 2: Caching

Users often search for the same term repeatedly.

Instead of:

```text
john -> API call
john -> API call again
```

A caching strategy can return previously fetched results immediately.

Common solutions:

- React Query
- SWR
- Custom cache layer

---

## Issue 3: Loading State

Production applications should show feedback.

Example:

```jsx
const [loading, setLoading] = useState(false);
```

```jsx
setLoading(true);
await fetch(...);
setLoading(false);
```

UI:

```jsx
{
  loading && <Spinner />;
}
```

---

## Issue 4: Error Handling

Always handle failures.

```jsx
try {
  const response = await fetch(url);
} catch (error) {
  setError("Failed to load users");
}
```

---

# What Interviewers Are Evaluating

This question is not merely about `setTimeout`.

Interviewers are checking whether you understand:

1. React state updates
2. Side effects using `useEffect`
3. Cleanup functions
4. Debouncing techniques
5. API optimization strategies
6. Performance considerations
7. Real-world enterprise application concerns
8. Separation of responsibilities within components

A Senior Engineer or Frontend Architect is expected to discuss both the implementation and the architectural implications of frequent API calls in large-scale applications.

# React Hands-on Coding Interview Question #2

# Fix the Bug: Lost WebSocket Messages in a Chat Application

## Interview Question

You are working on a real-time chat application.

A developer has implemented the following component to receive messages from a WebSocket connection.

Users have reported that some messages randomly disappear from the chat window, especially when multiple messages arrive quickly.

```jsx
import { useEffect, useState } from "react";

function ChatRoom({ socket }) {
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    socket.on("message", (newMessage) => {
      setMessages([...messages, newMessage]);
    });
  }, []);

  return (
    <div>
      {messages.map((message, index) => (
        <div key={index}>{message.text}</div>
      ))}
    </div>
  );
}

export default ChatRoom;
```

### Tasks

1. Identify the bug.
2. Explain why messages are being lost.
3. Fix the implementation.
4. Identify any additional issues in the code.
5. Suggest improvements suitable for a production-scale application.

---

# Answer

## Fixed Implementation

```jsx
import { useEffect, useState } from "react";

function ChatRoom({ socket }) {
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    const handleMessage = (newMessage) => {
      setMessages((previousMessages) => [...previousMessages, newMessage]);
    };

    socket.on("message", handleMessage);

    return () => {
      socket.off("message", handleMessage);
    };
  }, [socket]);

  return (
    <div>
      {messages.map((message) => (
        <div key={message.id}>{message.text}</div>
      ))}
    </div>
  );
}

export default ChatRoom;
```

---

# Root Cause Analysis

At first glance, the implementation appears correct.

```jsx
setMessages([...messages, newMessage]);
```

Many developers assume this line simply appends the latest message.

However, the issue comes from a **stale closure** .

---

## Understanding the Problem

When the component first renders:

```jsx
const [messages, setMessages] = useState([]);
```

The `useEffect` runs once because of:

```jsx
useEffect(() => {
  ...
}, []);
```

At this moment:

```js
messages = [];
```

The event handler captures this value.

```jsx
socket.on("message", (newMessage) => {
  setMessages([...messages, newMessage]);
});
```

The callback permanently remembers:

```js
messages = [];
```

because it was created during the initial render.

---

## What Happens When Messages Arrive?

### First Message

```js
Hello;
```

Handler executes:

```jsx
setMessages([...[], hello]);
```

Result:

```js
["Hello"];
```

UI updates correctly.

---

### Second Message

```js
How are you?
```

The callback still remembers:

```js
messages = [];
```

Therefore:

```jsx
setMessages([...[], secondMessage]);
```

Result:

```js
["How are you?"];
```

The previous message is lost.

---

### Third Message

```js
Welcome;
```

Again:

```jsx
setMessages([...[], thirdMessage]);
```

Result:

```js
["Welcome"];
```

Only the most recent message remains.

---

# Why Functional Updates Fix the Problem

Instead of using the stale value:

```jsx
setMessages([...messages, newMessage]);
```

use:

```jsx
setMessages((previousMessages) => [...previousMessages, newMessage]);
```

React guarantees that:

```jsx
previousMessages;
```

always contains the latest state.

Example:

```text
[]
↓
["Hello"]
↓
["Hello", "How are you?"]
↓
["Hello", "How are you?", "Welcome"]
```

No messages are lost.

---

# Additional Bug #1: Event Listener Memory Leak

The original code:

```jsx
useEffect(() => {
  socket.on("message", callback);
}, []);
```

never removes the listener.

If the component unmounts and mounts again:

```text
Mount #1 -> Listener Added
Mount #2 -> Listener Added
Mount #3 -> Listener Added
```

Multiple listeners become active.

Symptoms:

- Duplicate messages
- Memory leaks
- Increasing CPU usage
- Unexpected behavior

---

## Correct Cleanup

```jsx
return () => {
  socket.off("message", handleMessage);
};
```

This ensures that the listener is removed when the component unmounts.

---

# Additional Bug #2: Using Array Index as Key

Original implementation:

```jsx
key = { index };
```

Using array indexes as keys is dangerous.

Problems:

- Incorrect re-rendering
- Lost component state
- UI glitches
- Poor reconciliation performance

Instead:

```jsx
key={message.id}
```

Use a stable unique identifier.

---

# Production-Scale Improvements

## Improvement 1: Message Deduplication

Sometimes backend systems can resend events.

Example:

```js
{
  id: 101,
  text: "Hello"
}
```

received twice.

Possible solution:

```jsx
setMessages((previousMessages) => {
  const exists = previousMessages.some(
    (message) => message.id === newMessage.id,
  );

  if (exists) {
    return previousMessages;
  }

  return [...previousMessages, newMessage];
});
```

---

## Improvement 2: Virtualization

Imagine:

```text
50,000 chat messages
```

Rendering all messages simultaneously is expensive.

Solutions:

- react-window
- react-virtualized

This significantly improves rendering performance.

---

## Improvement 3: Separate Message Store

For large chat applications:

```text
WhatsApp
Slack
Microsoft Teams
```

storing everything inside component state becomes difficult.

A better architecture may involve:

- Redux Toolkit
- Zustand
- React Query + WebSocket synchronization

---

# Common Follow-up Questions

## Why not add `messages` to the dependency array?

Example:

```jsx
useEffect(() => {
  socket.on("message", callback);
}, [messages]);
```

This creates a new listener every time a message arrives.

Result:

```text
Listener Added
Listener Added
Listener Added
Listener Added
```

Eventually causing duplicate events.

This is not the correct solution.

---

## What React Concept Is Being Tested?

This question evaluates understanding of:

- React state updates
- Closures
- Stale closures
- Functional state updates
- Event subscriptions
- Effect cleanup
- React reconciliation
- Real-time application architecture

---

# What Interviewers Are Looking For

A Senior Frontend Engineer should immediately identify:

1. Stale closure bug.
2. Functional state update solution.
3. Missing event cleanup.
4. Incorrect key usage.
5. Scalability concerns.

A Technical Lead or Frontend Architect should additionally discuss:

- WebSocket lifecycle management
- Memory leak prevention
- Real-time state architecture
- Performance optimization for large message volumes
- Production readiness considerations

This is a very realistic enterprise-level React bug and frequently appears in chat systems, notification centers, live dashboards, and collaborative applications.

# React Hands-on Coding Interview Question #3

# Build a Reusable Search Component and Fix the API Race Condition

## Interview Question

You are building a user search feature for an enterprise application.

A developer has implemented the following component.

```jsx
import { useEffect, useState } from "react";

function UserSearch() {
  const [searchTerm, setSearchTerm] = useState("");
  const [users, setUsers] = useState([]);

  useEffect(() => {
    if (!searchTerm) return;

    fetch(`/api/users?search=${searchTerm}`)
      .then((response) => response.json())
      .then((data) => {
        setUsers(data);
      });
  }, [searchTerm]);

  return (
    <div>
      <input
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="Search users"
      />

      <ul>
        {users.map((user) => (
          <li key={user.id}>{user.name}</li>
        ))}
      </ul>
    </div>
  );
}

export default UserSearch;
```

The feature works most of the time.

However, users occasionally report that search results show incorrect data.

Example:

```text
User types: "john"
Immediately types: "john doe"
```

Sometimes the results for:

```text
john
```

appear after:

```text
john doe
```

and overwrite the latest search results.

---

## Tasks

1. Explain the bug.
2. Fix the implementation.
3. Add request cancellation.
4. Add loading state.
5. Discuss how this should be implemented in a production-scale application.

---

# Answer

## Root Cause

The issue is a classic **API race condition** .

The application fires a new API request every time the user types.

Example:

```text
Request A
/api/users?search=john
```

and immediately after:

```text
Request B
/api/users?search=john doe
```

Most developers assume:

```text
Request A finishes first
Request B finishes second
```

However, network requests are asynchronous.

The actual execution may be:

```text
Request B finishes first
Request A finishes later
```

Result:

```text
Correct result displayed
↓
Older result overwrites it
```

The UI now shows stale data.

---

# Fixed Implementation Using AbortController

```jsx
import { useEffect, useState } from "react";

function UserSearch() {
  const [searchTerm, setSearchTerm] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!searchTerm) {
      setUsers([]);
      return;
    }

    const controller = new AbortController();

    const fetchUsers = async () => {
      try {
        setLoading(true);

        const response = await fetch(`/api/users?search=${searchTerm}`, {
          signal: controller.signal,
        });

        const data = await response.json();

        setUsers(data);
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error(error);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();

    return () => {
      controller.abort();
    };
  }, [searchTerm]);

  return (
    <div>
      <input
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="Search users"
      />

      {loading && <p>Loading...</p>}

      <ul>
        {users.map((user) => (
          <li key={user.id}>{user.name}</li>
        ))}
      </ul>
    </div>
  );
}

export default UserSearch;
```

---

# Understanding the Fix

## Step 1: Create an AbortController

```jsx
const controller = new AbortController();
```

This controller can cancel an active request.

---

## Step 2: Attach the Signal

```jsx
fetch(url, {
  signal: controller.signal,
});
```

Now the request is linked to the controller.

---

## Step 3: Abort Previous Requests

```jsx
return () => {
  controller.abort();
};
```

When the search term changes:

```text
john
↓
john d
↓
john do
↓
john doe
```

React executes cleanup from the previous effect.

This automatically cancels older requests.

---

# Execution Flow

Without cancellation:

```text
Request A -> john
Request B -> john doe

Request B finishes
UI shows "john doe"

Request A finishes later
UI shows "john"
```

Wrong result.

---

With cancellation:

```text
Request A -> john

User types again

Request A cancelled

Request B -> john doe

Request B finishes

UI shows "john doe"
```

Correct result.

---

# Additional Improvement: Debouncing

The current implementation still fires an API request on every keystroke.

Example:

```text
j
jo
joh
john
```

Four API calls.

A better implementation introduces debouncing.

Example:

```text
User stops typing
↓
Wait 500ms
↓
Make one API request
```

Benefits:

- Lower server load
- Better user experience
- Reduced network traffic

---

# Production Version Architecture

In a real enterprise application, many teams would avoid writing this logic manually.

Instead they would use:

```text
TanStack Query (React Query)
```

or

```text
SWR
```

because these libraries provide:

- Request cancellation
- Caching
- Retry logic
- Background refetching
- Request deduplication
- Error handling

out of the box.

---

# Production Example with React Query

A common pattern:

```jsx
const { data, isLoading } = useQuery({
  queryKey: ["users", searchTerm],
  queryFn: () => fetchUsers(searchTerm),
  enabled: !!searchTerm,
});
```

Benefits:

- Automatic caching
- Automatic stale request handling
- Better performance
- Less boilerplate

---

# Additional Bug Hidden in the Original Code

The original implementation has no error handling.

```jsx
fetch(...)
  .then(...)
```

If the API fails:

```text
500 Server Error
Network Error
Timeout
```

The user receives no feedback.

Production applications should include:

```jsx
const [error, setError] = useState(null);
```

and display meaningful UI.

Example:

```jsx
{
  error && <div>Failed to load users</div>;
}
```

---

# Follow-up Interview Questions

## How would you debounce the search?

Possible approaches:

- setTimeout
- Custom useDebounce hook
- lodash.debounce

---

## What happens if the component unmounts during a request?

Without cancellation:

```text
API returns after component unmount
```

Potential warning:

```text
State update on unmounted component
```

Request cancellation prevents this issue.

---

## How would you cache repeated searches?

Example:

```text
john
↓
jane
↓
john
```

Avoid calling the API again for "john".

Solutions:

- React Query cache
- SWR cache
- Local cache store

---

# What Interviewers Are Evaluating

This question evaluates a developer's understanding of:

- useEffect
- Async operations
- API integration
- Race conditions
- Cleanup functions
- AbortController
- Loading and error states
- Search optimization
- Production-grade React architecture

A Senior Frontend Engineer should immediately recognize the race condition and propose request cancellation.

A Technical Lead or Frontend Architect should additionally discuss:

- Debouncing
- Caching
- Query management libraries
- Scalability concerns
- Backend impact of frequent searches
- User experience trade-offs

This is one of the most common real-world React problems encountered in search boxes, filters, autocomplete components, dashboards, and enterprise management systems.

# React Hands-on Coding Interview Question #4

# Fix the Performance Issue: Unnecessary Re-renders in a User Dashboard

## Interview Question

You are working on a dashboard page that displays a list of users.

A developer notices that the application becomes slow when the number of users grows.

After profiling the application using React DevTools, they discover that every `UserCard` component re-renders whenever the selected user changes.

Consider the following implementation:

```jsx
import { useState } from "react";

function UserCard({ user, onSelect }) {
  console.log("Rendering:", user.name);

  return (
    <div>
      <h3>{user.name}</h3>
      <button onClick={() => onSelect(user)}>Select</button>
    </div>
  );
}

export default function Dashboard() {
  const [selectedUser, setSelectedUser] = useState(null);

  const users = [
    { id: 1, name: "John" },
    { id: 2, name: "Jane" },
    { id: 3, name: "Bob" },
  ];

  return (
    <>
      <h2>
        Selected User:
        {selectedUser?.name || "None"}
      </h2>

      {users.map((user) => (
        <UserCard
          key={user.id}
          user={user}
          onSelect={(selected) => setSelectedUser(selected)}
        />
      ))}
    </>
  );
}
```

### Tasks

1. Explain why all `UserCard` components re-render.
2. Fix the performance issue.
3. Explain why your solution works.
4. Discuss how this problem becomes serious in large enterprise applications.
5. Mention situations where optimization is unnecessary.

---

# Answer

## Root Cause

Many developers assume that only the selected card should re-render.

However, React re-renders all child components whenever the parent component re-renders.

When:

```jsx
setSelectedUser(selected);
```

executes, React updates:

```jsx
Dashboard;
```

which causes:

```jsx
Dashboard
  ├── UserCard
  ├── UserCard
  └── UserCard
```

to render again.

---

## The Bigger Problem

The inline callback creates a new function during every render.

```jsx
onSelect={(selected) =>
  setSelectedUser(selected)
}
```

Every render produces:

```js
function A
```

then:

```js
function B
```

then:

```js
function C
```

Each function has a different reference.

React sees:

```jsx
Previous Render:
onSelect = Function A
```

```jsx
Next Render:
onSelect = Function B
```

and assumes the prop has changed.

Therefore every `UserCard` re-renders.

---

# Optimized Solution

## Step 1: Memoize UserCard

```jsx
import React from "react";

const UserCard = React.memo(function UserCard({ user, onSelect }) {
  console.log("Rendering:", user.name);

  return (
    <div>
      <h3>{user.name}</h3>

      <button onClick={() => onSelect(user)}>Select</button>
    </div>
  );
});

export default UserCard;
```

---

## Step 2: Memoize the Callback

```jsx
import { useCallback, useState } from "react";
import UserCard from "./UserCard";

export default function Dashboard() {
  const [selectedUser, setSelectedUser] = useState(null);

  const users = [
    { id: 1, name: "John" },
    { id: 2, name: "Jane" },
    { id: 3, name: "Bob" },
  ];

  const handleSelect = useCallback((user) => {
    setSelectedUser(user);
  }, []);

  return (
    <>
      <h2>
        Selected User:
        {selectedUser?.name || "None"}
      </h2>

      {users.map((user) => (
        <UserCard key={user.id} user={user} onSelect={handleSelect} />
      ))}
    </>
  );
}
```

---

# Why This Works

## React.memo

```jsx
React.memo(Component);
```

tells React:

> Only re-render this component if its props change.

Without memoization:

```text
Parent Re-render
↓
All Children Re-render
```

With memoization:

```text
Parent Re-render
↓
Compare Props
↓
Props Same?
↓
Skip Re-render
```

---

## useCallback

Without:

```jsx
onSelect={(user) => {
  setSelectedUser(user);
}}
```

Every render creates:

```js
new Function();
```

Therefore:

```text
Old Reference !== New Reference
```

and React treats the prop as changed.

---

With:

```jsx
const handleSelect = useCallback((user) => {
  setSelectedUser(user);
}, []);
```

React reuses the same function reference.

```text
Old Reference === New Reference
```

so memoized children can skip rendering.

---

# How to Verify the Improvement

Before optimization:

```text
Rendering: John
Rendering: Jane
Rendering: Bob
```

Clicking a user:

```text
Rendering: John
Rendering: Jane
Rendering: Bob
```

All cards render again.

---

After optimization:

```text
Rendering: John
Rendering: Jane
Rendering: Bob
```

Initial render only.

Clicking another user:

```text
No UserCard re-render
```

Only the parent component updates.

---

# Enterprise-Level Scenario

Imagine:

```text
10,000 users
```

instead of:

```text
3 users
```

Every click causes:

```text
10,000 component renders
```

This can result in:

- UI lag
- Increased CPU usage
- Poor user experience
- Battery drain on mobile devices

---

## Common Places This Happens

### Admin Dashboards

```text
User Management
Customer Management
Orders
Products
```

Large data grids frequently suffer from unnecessary re-renders.

---

### Analytics Applications

```text
Charts
Widgets
Filters
```

A small state update can accidentally trigger hundreds of expensive components.

---

### Trading Platforms

```text
Positions
Orders
Watchlists
```

Performance becomes critical because updates happen continuously.

---

# Hidden Optimization Opportunity

The users array is recreated on every render.

```jsx
const users = [
  { id: 1, name: "John" },
  { id: 2, name: "Jane" },
  { id: 3, name: "Bob" },
];
```

This creates new object references.

For static data:

```jsx
const USERS = [
  { id: 1, name: "John" },
  { id: 2, name: "Jane" },
  { id: 3, name: "Bob" },
];
```

outside the component is better.

Or:

```jsx
const users = useMemo(
  () => [...],
  []
);
```

for computed data.

---

# Common Interview Follow-up Question

## Should we always use React.memo?

No.

Many developers misuse memoization.

This:

```jsx
React.memo(SimpleButton);
```

may actually hurt performance because React must now compare props during every render.

Memoization only makes sense when:

- Rendering is expensive.
- Components render frequently.
- Props rarely change.
- Profiling confirms a bottleneck.

---

## Should we always use useCallback?

No.

This:

```jsx
const handleClick = useCallback(() => {}, []);
```

introduces its own overhead.

Use it when:

- Passing callbacks to memoized children.
- Preventing expensive re-renders.
- Solving an actual performance problem.

---

# What Interviewers Are Evaluating

This question evaluates understanding of:

- React rendering behavior
- Parent-child rendering relationships
- Referential equality
- Function identity
- React.memo
- useCallback
- Performance profiling
- Large-scale UI optimization

A Senior Frontend Engineer should identify the unnecessary re-render issue and propose memoization.

A Technical Lead or Frontend Architect should additionally discuss:

- Profiling before optimizing
- Cost of memoization
- Rendering strategies for large applications
- Virtualization
- Component architecture decisions

This is one of the most common performance issues found in enterprise React applications and a favorite topic in senior-level frontend interviews.

# React Hands-on Coding Interview Question #5

# Fix the Performance Issue: Why Does React.memo Not Work?

## Interview Question

You are working on an enterprise dashboard that displays a list of users.

A developer noticed that selecting a user causes every `UserCard` component to re-render, even after wrapping the component with `React.memo`.

The developer believes that `React.memo` should prevent unnecessary re-renders.

Consider the following implementation:

```jsx
import React, { useState } from "react";

const UserCard = React.memo(function UserCard({ user, onSelect }) {
  console.log("Rendering:", user.name);

  return (
    <div>
      <h3>{user.name}</h3>

      <button onClick={() => onSelect(user)}>Select</button>
    </div>
  );
});

export default function Dashboard() {
  const [selectedUser, setSelectedUser] = useState(null);

  const users = [
    { id: 1, name: "John" },
    { id: 2, name: "Jane" },
    { id: 3, name: "Bob" },
  ];

  return (
    <>
      <h2>
        Selected User:
        {selectedUser?.name || "None"}
      </h2>

      {users.map((user) => (
        <UserCard
          key={user.id}
          user={user}
          onSelect={(selectedUser) => setSelectedUser(selectedUser)}
        />
      ))}
    </>
  );
}
```

### Tasks

1. Why is `React.memo` not preventing re-renders?
2. Identify all performance issues in the code.
3. Fix the implementation.
4. Explain why the fix works.
5. Discuss whether this optimization is always necessary.

---

# Answer

## Root Cause Analysis

Many developers immediately identify this issue:

```jsx
onSelect={(selectedUser) =>
  setSelectedUser(selectedUser)
}
```

and conclude that the problem is caused by a new callback being created during every render.

While this is true, it is **not the only problem** .

A Senior Engineer should identify **two separate issues** .

---

# Issue #1: New Callback Reference on Every Render

Every render creates a brand-new function.

```jsx
onSelect={(selectedUser) =>
  setSelectedUser(selectedUser)
}
```

Render #1:

```js
function A
```

Render #2:

```js
function B
```

Render #3:

```js
function C
```

Even though the logic is identical:

```js
function A !== function B
```

React compares props using shallow comparison.

Therefore:

```jsx
Previous Render
onSelect -> Function A
```

```jsx
Next Render
onSelect -> Function B
```

React detects a prop change and re-renders the component.

---

# Issue #2: User Objects Are Recreated on Every Render

Most developers miss this issue.

The users array is declared inside the component:

```jsx
const users = [
  { id: 1, name: "John" },
  { id: 2, name: "Jane" },
  { id: 3, name: "Bob" },
];
```

Every render creates:

```js
[
  { id: 1, name: "John" },
  { id: 2, name: "Jane" },
  { id: 3, name: "Bob" },
];
```

again.

Although the data looks identical, React sees completely new object references.

Render #1:

```js
userA = { id: 1, name: "John" };
```

Render #2:

```js
userB = { id: 1, name: "John" };
```

Comparison:

```js
userA === userB;
// false
```

Because the object reference changed, React.memo cannot skip rendering.

React sees:

```jsx
Previous Props
user -> Object A
```

```jsx
Next Props
user -> Object B
```

Therefore:

```js
Object A !== Object B
```

and a re-render occurs.

---

# Correct Solution

## Step 1: Move Static Data Outside the Component

```jsx
const USERS = [
  { id: 1, name: "John" },
  { id: 2, name: "Jane" },
  { id: 3, name: "Bob" },
];
```

This ensures the same object references are reused.

---

## Step 2: Memoize the Callback

```jsx
const handleSelect = useCallback((user) => {
  setSelectedUser(user);
}, []);
```

This prevents callback recreation.

---

## Step 3: Keep UserCard Memoized

```jsx
const UserCard = React.memo(function UserCard({
  user,
  onSelect,
}) {
  ...
});
```

Now React can properly compare props.

---

# Final Optimized Solution

```jsx
import React, { useState, useCallback } from "react";

const USERS = [
  { id: 1, name: "John" },
  { id: 2, name: "Jane" },
  { id: 3, name: "Bob" },
];

const UserCard = React.memo(function UserCard({ user, onSelect }) {
  console.log("Rendering:", user.name);

  return (
    <div>
      <h3>{user.name}</h3>

      <button onClick={() => onSelect(user)}>Select</button>
    </div>
  );
});

export default function Dashboard() {
  const [selectedUser, setSelectedUser] = useState(null);

  const handleSelect = useCallback((user) => {
    setSelectedUser(user);
  }, []);

  return (
    <>
      <h2>
        Selected User:
        {selectedUser?.name || "None"}
      </h2>

      {USERS.map((user) => (
        <UserCard key={user.id} user={user} onSelect={handleSelect} />
      ))}
    </>
  );
}
```

---

# Why the Optimized Version Works

React.memo performs a shallow comparison.

For memoization to work:

```text
Previous Props === Next Props
```

must be true.

After optimization:

### Callback Reference

```js
previousOnSelect === nextOnSelect;
// true
```

because of:

```jsx
useCallback(...)
```

---

### User Object Reference

```js
previousUser === nextUser;
// true
```

because the data is no longer recreated during rendering.

---

### Result

React sees:

```text
Props Unchanged
↓
Skip Re-render
```

The `UserCard` components no longer re-render unnecessarily.

---

# How to Verify the Optimization

### Before Fix

Initial render:

```text
Rendering: John
Rendering: Jane
Rendering: Bob
```

Select a user:

```text
Rendering: John
Rendering: Jane
Rendering: Bob
```

All cards render again.

---

### After Fix

Initial render:

```text
Rendering: John
Rendering: Jane
Rendering: Bob
```

Select a user:

```text
(no UserCard render logs)
```

Only the parent component re-renders.

---

# Common Interview Follow-up Questions

## Why Not Use useMemo Instead of Moving Data Outside?

For static data:

```jsx
const USERS = [...]
```

outside the component is simpler.

Using:

```jsx
const users = useMemo(
  () => [...],
  []
);
```

works but adds unnecessary complexity.

---

## What If Users Come From an API?

Then the data would naturally come from state:

```jsx
const [users, setUsers] = useState([]);
```

In that case, object references remain stable until new data is fetched.

---

## Is React.memo Always Beneficial?

No.

React.memo itself has a cost.

React must compare props on every render.

For small components:

```jsx
<Button />
<Icon />
<Label />
```

memoization may actually hurt performance.

Always optimize based on:

- React DevTools Profiler
- Real performance bottlenecks
- Actual rendering cost

---

# What Interviewers Are Evaluating

This question evaluates understanding of:

- React rendering lifecycle
- Parent-child re-renders
- Shallow comparison
- Referential equality
- React.memo
- useCallback
- Object identity
- Performance optimization

### Junior-Level Answer

> Use React.memo.

---

### Mid-Level Answer

> Use React.memo and useCallback.

---

### Senior-Level Answer

> React.memo still fails because:
>
> 1. The callback reference changes.
> 2. The user objects are recreated on every render.
>
> Both references must remain stable for memoization to work correctly.

Recognizing both issues is a strong indicator of real-world React performance optimization experience and is commonly expected in Senior Frontend Engineer, Technical Lead, and Frontend Architect interviews.

# React Hands-on Coding Interview Question #6

# Build an Editable User Table and Fix the State Mutation Bug

## Interview Question

You are building a user management screen for an admin portal.

Users are displayed in a table and can be edited inline.

A developer implemented the following feature:

```jsx
import { useState } from "react";

export default function UserTable() {
  const [users, setUsers] = useState([
    { id: 1, name: "John", role: "Admin" },
    { id: 2, name: "Jane", role: "User" },
  ]);

  const updateUserName = (id, value) => {
    const user = users.find((u) => u.id === id);

    user.name = value;

    setUsers(users);
  };

  return (
    <table>
      <tbody>
        {users.map((user) => (
          <tr key={user.id}>
            <td>
              <input
                value={user.name}
                onChange={(e) => updateUserName(user.id, e.target.value)}
              />
            </td>

            <td>{user.role}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

Sometimes the UI updates.

Sometimes it doesn't.

Different developers report inconsistent behavior.

---

## Tasks

1. Identify the bug.
2. Explain why React does not always re-render.
3. Fix the implementation.
4. Explain the React concept being violated.
5. Discuss why this bug is extremely common in enterprise applications.

---

# Answer

## Root Cause

The problem is direct state mutation.

This line modifies an object that belongs to React state:

```jsx
user.name = value;
```

React state should always be treated as immutable.

However, the code is directly modifying the existing object.

---

## What's Happening Internally?

Initial state:

```js
users = [
  { id: 1, name: "John" },
  { id: 2, name: "Jane" },
];
```

React stores a reference:

```js
Reference A
```

The following code:

```jsx
const user = users.find((u) => u.id === id);

user.name = value;
```

changes the object inside the existing array.

After mutation:

```js
Reference A
```

still points to the same array.

The contents changed.

The reference did not.

---

## Why React Doesn't Re-render Reliably

After mutation:

```jsx
setUsers(users);
```

React receives:

```js
Previous State === Next State
```

because both variables reference the same array.

```js
users === users;
// true
```

React performs a shallow comparison.

Since the reference did not change:

```text
No state change detected
```

and React may skip rendering.

---

# Incorrect Mental Model

Many developers think:

```jsx
user.name = "New Name";

setUsers(users);
```

means:

```text
State changed
```

But React only sees:

```js
Same Array Reference
```

Therefore React cannot reliably determine that state changed.

---

# Correct Solution

Always create a new array and a new object.

```jsx
import { useState } from "react";

export default function UserTable() {
  const [users, setUsers] = useState([
    { id: 1, name: "John", role: "Admin" },
    { id: 2, name: "Jane", role: "User" },
  ]);

  const updateUserName = (id, value) => {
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
                onChange={(e) => updateUserName(user.id, e.target.value)}
              />
            </td>

            <td>{user.role}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

---

# Why This Works

Instead of mutating:

```jsx
user.name = value;
```

we create:

```jsx
{
  ...user,
  name: value
}
```

which produces a brand-new object.

React now receives:

```js
Old Object !== New Object
```

and:

```js
Old Array !== New Array
```

because `.map()` returns a new array.

React detects the state change and re-renders correctly.

---

# Visual Comparison

## Wrong Approach

```js
users
│
├── User 1
├── User 2
```

Update:

```js
User1.name = "New Name";
```

Result:

```js
Same Array
Same Object
```

React sees:

```js
Old Reference === New Reference
```

---

## Correct Approach

```js
users.map(...)
```

creates:

```js
New Array
│
├── Updated User
├── Existing User
```

React sees:

```js
Old Reference !== New Reference
```

and updates the UI.

---

# Common Enterprise Scenario

This bug frequently appears in:

## Editable Tables

```text
User Management
Product Management
Order Management
Inventory Systems
```

Developers often mutate rows directly.

Example:

```jsx
row.quantity = 10;
```

instead of:

```jsx
{
  ...row,
  quantity: 10
}
```

---

## Dynamic Forms

```jsx
formData.firstName = value;
```

instead of:

```jsx
setFormData({
  ...formData,
  firstName: value,
});
```

---

## Redux Stores

A common beginner mistake:

```jsx
state.users.push(user);
```

instead of returning a new state object.

---

# Alternative Solution Using Immer

Many enterprise teams use Immer.

Example:

```jsx
import produce from "immer";

setUsers(
  produce((draft) => {
    const user = draft.find((u) => u.id === id);

    user.name = value;
  }),
);
```

Immer allows mutation-like syntax while producing immutable updates internally.

Libraries using this approach:

- Redux Toolkit
- Zustand (optional)
- Many enterprise state management systems

---

# Hidden Performance Discussion

Consider:

```jsx
previousUsers.map(...)
```

For:

```text
5 users
```

this is trivial.

For:

```text
50,000 users
```

this becomes expensive.

A Senior Engineer should discuss:

- Normalization
- Dictionary-based state

Example:

```js
{
  byId: {
    1: {...},
    2: {...}
  }
}
```

instead of repeatedly traversing large arrays.

---

# Common Interview Follow-up Questions

## Why Does React Prefer Immutability?

Because React relies heavily on:

```text
Reference Equality
```

to determine whether updates occurred.

Example:

```js
oldArray === newArray;
```

Fast.

Deep comparison:

```js
compare every property
```

Slow.

Immutability enables efficient rendering.

---

## What Happens If We Deep Clone Everything?

Example:

```jsx
JSON.parse(JSON.stringify(users));
```

Technically works.

However:

- Slow
- Memory intensive
- Loses special object types
- Not scalable

Usually not recommended.

---

# What Interviewers Are Evaluating

This question evaluates understanding of:

- State immutability
- React rendering behavior
- Reference equality
- Array updates
- Object updates
- Functional state updates
- Large-scale state management

### Junior-Level Answer

> React state should not be mutated.

---

### Mid-Level Answer

> Use map() and spread operator.

---

### Senior-Level Answer

> React relies on reference equality.
>
> Mutating nested state preserves references and breaks React's ability to detect updates efficiently.
>
> Immutable update patterns are essential for predictable rendering, memoization, Redux integration, and scalable state management.

This is one of the most common bugs found in enterprise React applications involving editable grids, forms, dashboards, and admin portals.

# React Hands-on Coding Interview Question #5

# Build a Modal Component and Fix the Memory Leak

## Interview Question

You are building a reusable Modal component for an enterprise application.

Requirements:

- Modal should open when a button is clicked.
- Pressing the `Escape` key should close the modal.
- Clicking outside the modal should close it.
- Multiple pages in the application will reuse this component.

A developer implemented the following solution:

```jsx
import { useEffect, useState } from "react";

function Modal({ isOpen, onClose, children }) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
  }, []);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="backdrop">
      <div className="modal">{children}</div>
    </div>
  );
}

export default function App() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button onClick={() => setIsOpen(true)}>Open Modal</button>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)}>
        User Details
      </Modal>
    </>
  );
}
```

After a few minutes of usage, developers observe:

- Multiple event listeners are attached.
- Memory usage gradually increases.
- Escape key sometimes behaves unexpectedly.
- Performance degrades over time.

---

## Tasks

1. Identify all issues in the implementation.
2. Fix the memory leak.
3. Add outside-click functionality.
4. Explain why the original implementation is dangerous.
5. Discuss how you would build a production-ready modal component.

---

# Answer

## Issue #1: Event Listener Memory Leak

The modal adds a global event listener:

```jsx
window.addEventListener("keydown", handleKeyDown);
```

However, it never removes it.

When the component unmounts:

```text
Modal Opens
↓
Listener Added

Modal Closes
↓
Listener Still Exists

Modal Opens Again
↓
Another Listener Added
```

Eventually:

```text
Listener #1
Listener #2
Listener #3
Listener #4
```

all become active.

This leads to:

- Duplicate execution
- Memory leaks
- Unexpected behavior
- Difficult debugging

---

# Issue #2: Stale Closure Risk

The effect uses:

```jsx
useEffect(() => {
  ...
}, []);
```

The callback captures the initial version of:

```jsx
onClose;
```

If the parent component recreates `onClose`, the event listener may still use an outdated version.

This is a classic stale closure issue.

---

# Issue #3: Missing Outside Click Handling

Requirement:

```text
Click Outside Modal
↓
Close Modal
```

Current implementation does not support this.

---

# Correct Implementation

```jsx
import { useEffect, useRef } from "react";

function Modal({ isOpen, onClose, children }) {
  const modalRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleBackdropClick = (event) => {
    if (modalRef.current && !modalRef.current.contains(event.target)) {
      onClose();
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="backdrop" onClick={handleBackdropClick}>
      <div ref={modalRef} className="modal">
        {children}
      </div>
    </div>
  );
}
```

---

# Why Cleanup Is Important

Every effect that creates a subscription should also clean it up.

Bad:

```jsx
useEffect(() => {
  window.addEventListener("resize", handleResize);
}, []);
```

Good:

```jsx
useEffect(() => {
  window.addEventListener("resize", handleResize);

  return () => {
    window.removeEventListener("resize", handleResize);
  };
}, []);
```

Rule of thumb:

```text
Add Something
↓
Remove It
```

Common examples:

- Event listeners
- WebSocket subscriptions
- Timers
- Intervals
- Observers
- Media queries

---

# Why the Dependency Array Changed

Original:

```jsx
useEffect(() => {
  ...
}, []);
```

Improved:

```jsx
useEffect(() => {
  ...
}, [isOpen, onClose]);
```

This ensures the effect always uses the latest values.

Without this:

```text
Listener
↓
Captures Old Props
↓
Unexpected Behavior
```

---

# Better Outside Click Handling

Many candidates implement:

```jsx
onClick={() => onClose()}
```

on the backdrop.

Problem:

```text
Click Modal Content
↓
Event Bubbles
↓
Modal Closes
```

Incorrect behavior.

Using:

```jsx
modalRef.current.contains(event.target);
```

ensures that only clicks outside the modal trigger closing.

---

# Production-Level Improvements

A Senior Engineer should discuss additional concerns.

---

## Focus Management

When the modal opens:

```text
Keyboard Focus
↓
Move Into Modal
```

When it closes:

```text
Restore Previous Focus
```

This improves accessibility.

---

## Focus Trap

While the modal is open:

```text
Tab
↓
Stay Inside Modal
```

Users should not be able to tab into the background page.

Libraries:

- focus-trap
- react-focus-lock

---

## Scroll Lock

When modal is open:

```text
Background Page
↓
Should Not Scroll
```

Common implementation:

```jsx
useEffect(() => {
  document.body.style.overflow = "hidden";

  return () => {
    document.body.style.overflow = "";
  };
}, []);
```

---

## Portal Rendering

Enterprise applications usually render modals using:

```jsx
ReactDOM.createPortal(...)
```

instead of nesting inside the component tree.

Benefits:

- Avoid z-index issues
- Avoid overflow hidden problems
- Better layering

Example:

```jsx
createPortal(modalContent, document.body);
```

---

# Common Interview Follow-up Questions

## Why Not Keep the Listener Attached Permanently?

Possible.

However:

```text
Many Modals
Many Components
Many Listeners
```

can waste memory and CPU.

Attaching listeners only when needed is generally preferable.

---

## What Other APIs Cause Similar Memory Leaks?

### Timers

```jsx
setInterval(...)
```

Requires:

```jsx
clearInterval(...)
```

---

### WebSockets

```jsx
socket.on(...)
```

Requires:

```jsx
socket.off(...)
```

---

### Resize Observers

```jsx
observer.observe(...)
```

Requires:

```jsx
observer.disconnect(...)
```

---

# What Interviewers Are Evaluating

This question evaluates:

- useEffect lifecycle
- Cleanup functions
- Memory leak prevention
- Event handling
- Refs
- Outside click detection
- Accessibility awareness
- Production-grade component design

### Junior-Level Answer

> Add removeEventListener.

---

### Mid-Level Answer

> Add cleanup and outside click handling.

---

### Senior-Level Answer

> Implement cleanup, accessibility, focus management, portals, scroll locking, and prevent stale closure issues.

This question closely resembles real-world frontend work because reusable modal components exist in almost every enterprise React application and frequently become a source of memory leaks, accessibility issues, and performance problems if implemented incorrectly.

# React Hands-on Coding Interview Question #6

# Build an Infinite Scroll List and Prevent Duplicate API Calls

## Interview Question

You are building a product listing page similar to:

- Amazon
- Flipkart
- Myntra
- Netflix

Requirements:

- Initially load page 1.
- When the user scrolls near the bottom, load the next page.
- Append new items to the existing list.
- Show a loading indicator.
- Prevent duplicate API requests.

A developer implemented the following solution:

```jsx
import { useEffect, useState } from "react";

export default function ProductList() {
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchProducts();
  }, [page]);

  const fetchProducts = async () => {
    const response = await fetch(`/api/products?page=${page}`);

    const data = await response.json();

    setProducts([...products, ...data]);
  };

  useEffect(() => {
    const handleScroll = () => {
      const reachedBottom =
        window.innerHeight + window.scrollY >= document.body.offsetHeight - 100;

      if (reachedBottom) {
        setPage(page + 1);
      }
    };

    window.addEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      {products.map((product) => (
        <div key={product.id}>{product.name}</div>
      ))}
    </>
  );
}
```

Users report the following issues:

- Duplicate products appear.
- Multiple API calls happen for the same page.
- Sometimes pages are skipped.
- After some scrolling, the application becomes unstable.

---

## Tasks

1. Identify all bugs in the implementation.
2. Fix the implementation.
3. Prevent duplicate API requests.
4. Explain why stale closures occur.
5. Discuss how this should be implemented in a production application.

---

# Answer

# Bug #1: Stale State in fetchProducts

The following code looks correct:

```jsx
setProducts([...products, ...data]);
```

However, `products` comes from the render during which `fetchProducts` was created.

If multiple requests finish close together:

```text
Request A returns
Request B returns
```

both may use an outdated version of:

```jsx
products;
```

Result:

```text
Lost products
Duplicate products
Incorrect ordering
```

---

## Fix

Use a functional update.

```jsx
setProducts((previousProducts) => [...previousProducts, ...data]);
```

Now React always provides the latest state.

---

# Bug #2: Stale Closure in Scroll Handler

The event listener is registered only once:

```jsx
useEffect(() => {
  ...
}, []);
```

Inside the listener:

```jsx
setPage(page + 1);
```

The callback permanently remembers:

```jsx
page = 1;
```

because it was created during the initial render.

Therefore:

```text
Scroll
↓
setPage(2)

Scroll Again
↓
setPage(2)

Scroll Again
↓
setPage(2)
```

Unexpected behavior occurs.

---

## Fix

Use a functional state update.

```jsx
setPage((previousPage) => previousPage + 1);
```

This guarantees access to the latest value.

---

# Bug #3: Missing Cleanup

Original implementation:

```jsx
window.addEventListener("scroll", handleScroll);
```

but never removes it.

If the page unmounts:

```text
Navigate Away
↓
Listener Remains
```

Later:

```text
Navigate Back
↓
Another Listener Added
```

Now multiple listeners exist.

---

## Fix

```jsx
return () => {
  window.removeEventListener("scroll", handleScroll);
};
```

---

# Bug #4: Multiple Scroll Events Trigger Multiple Requests

When users reach the bottom:

```text
Scroll Event
Scroll Event
Scroll Event
Scroll Event
```

can fire many times before the API returns.

Result:

```text
Page 2 Requested
Page 2 Requested
Page 2 Requested
```

Duplicate API calls.

---

# Correct Implementation

```jsx
import { useEffect, useRef, useState } from "react";

export default function ProductList() {
  const [products, setProducts] = useState([]);

  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(false);

  const loadingRef = useRef(false);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        loadingRef.current = true;
        setLoading(true);

        const response = await fetch(`/api/products?page=${page}`);

        const data = await response.json();

        setProducts((previousProducts) => [...previousProducts, ...data]);
      } finally {
        loadingRef.current = false;

        setLoading(false);
      }
    };

    fetchProducts();
  }, [page]);

  useEffect(() => {
    const handleScroll = () => {
      const reachedBottom =
        window.innerHeight + window.scrollY >= document.body.offsetHeight - 100;

      if (reachedBottom && !loadingRef.current) {
        setPage((previousPage) => previousPage + 1);
      }
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <>
      {products.map((product) => (
        <div key={product.id}>{product.name}</div>
      ))}

      {loading && <p>Loading...</p>}
    </>
  );
}
```

---

# Why useRef Is Used Here

Many developers write:

```jsx
if (!loading) {
  setPage(...)
}
```

inside the scroll handler.

However:

```jsx
loading;
```

inside the event listener suffers from the same stale closure issue.

The listener remembers the old value.

Instead:

```jsx
loadingRef.current;
```

always contains the latest value.

---

# Production-Level Solution

A Senior Engineer should recognize that:

```jsx
window.addEventListener("scroll");
```

is not ideal.

Most modern applications use:

```jsx
IntersectionObserver;
```

instead.

---

## Why IntersectionObserver?

Instead of:

```text
Scroll Event
↓
Calculate Position
↓
Calculate Again
↓
Calculate Again
```

we render a sentinel element:

```jsx
<div ref={loaderRef} />
```

and observe when it becomes visible.

Benefits:

- Better performance
- Less CPU usage
- Cleaner code
- Browser optimized

---

# Production Example

```jsx
const observer = new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting) {
    loadNextPage();
  }
});
```

This is how infinite scrolling is commonly implemented in enterprise applications.

---

# Additional Production Concerns

A Senior Engineer should discuss:

## Request Cancellation

If a user navigates away:

```text
Request Still Running
```

Use:

```jsx
AbortController;
```

to cancel requests.

---

## Deduplication

Backend systems sometimes return duplicate data.

Example:

```text
Page 2
contains item already present in Page 1
```

Use:

```js
Map();
Set();
```

or ID-based deduplication.

---

## Virtualization

Imagine:

```text
100,000 Products
```

Rendering all items is expensive.

Solutions:

- react-window
- react-virtualized

---

# Common Interview Follow-up Questions

## Why Not Store Page in useRef?

Because:

```jsx
page;
```

affects rendering.

State should drive UI.

Refs should store mutable values that do not require re-renders.

---

## Why Use Functional State Updates?

Without:

```jsx
setPage(page + 1);
```

stale closures can produce incorrect values.

With:

```jsx
setPage((previousPage) => previousPage + 1);
```

React guarantees correctness.

---

# What Interviewers Are Evaluating

This question evaluates:

- Infinite scroll implementation
- Event listeners
- Cleanup logic
- Stale closures
- Functional state updates
- Duplicate API prevention
- Async state management
- Production-grade frontend architecture

### Junior-Level Answer

> Add loading state.

---

### Mid-Level Answer

> Use cleanup and functional updates.

---

### Senior-Level Answer

> Identify stale closures, prevent duplicate requests, discuss IntersectionObserver, request cancellation, virtualization, and scalability concerns.

This is a highly realistic enterprise React problem commonly found in e-commerce sites, streaming platforms, analytics dashboards, admin portals, and social media applications.
