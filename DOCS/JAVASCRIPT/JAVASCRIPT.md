## 1. JavaScript Fundamentals (But at Expert Depth)

### Core Concepts

- Execution context (global, function, eval)
- Call stack & memory heap
- Single-threaded model
- Blocking vs non-blocking code
- JavaScript engine (V8 basics)

### Common Interview Angles

- Why JS is single-threaded
- What happens when a JS file loads
- How stack overflow happens

### Hands-on Coding

- Simulate call stack behavior
- Predict output-based questions
- Fix stack overflow scenarios

---

## 2. Scope, Closures & Lexical Environment (VERY IMPORTANT)

### Topics

- Global, function, block scope
- Lexical scoping
- Closures (real use cases)
- Garbage collection with closures
- Common closure pitfalls

### Hands-on Coding

- Implement private variables using closures
- Fix bugs caused by closures in loops
- Create memoization using closures

<pre class="overflow-visible! px-0!" data-start="1257" data-end="1303"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="w-full overflow-x-hidden overflow-y-auto"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼ5 ͼj"><div class="cm-scroller"><div class="cm-content q9tKkq_readonly"><span class="ͼ8">function</span><span> </span><span class="ͼe">once</span><span>(</span><span class="ͼe">fn</span><span>) {</span><br/><span>  </span><span class="ͼ6">// implement</span><br/><span>}</span></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

## 3. Hoisting & Temporal Dead Zone

### Topics

- Hoisting of`var`,`let`,`const`
- Function declaration vs function expression
- TDZ (Temporal Dead Zone)
- Real-world bugs due to hoisting

### Hands-on Coding

- Output prediction questions
- Refactor hoisting-related bugs

---

## 4. `this` Keyword (Interview Favorite)

### Topics

- `this` in:
  - global scope
  - regular functions
  - arrow functions
  - object methods
  - classes
- Explicit binding:`call`,`apply`,`bind`
- Implicit binding
- Hard vs soft binding

### Hands-on Coding

- Implement`bind` polyfill
- Fix`this` issues in callbacks
- Predict outputs

<pre class="overflow-visible! px-0!" data-start="1935" data-end="2019"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="w-full overflow-x-hidden overflow-y-auto"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼ5 ͼj"><div class="cm-scroller"><div class="cm-content q9tKkq_readonly"><span class="ͼe">Function</span><span class="ͼ8">.</span><span>prototype</span><span class="ͼ8">.</span><span>myBind </span><span class="ͼ8">=</span><span> </span><span class="ͼ8">function</span><span>(</span><span class="ͼe">context</span><span>, ...</span><span class="ͼe">args</span><span>) {</span><br/><span>  </span><span class="ͼ6">// implement</span><br/><span>};</span></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

## 5. Functions Deep Dive

### Topics

- First-class functions
- Higher-order functions
- Pure vs impure functions
- Function currying
- Partial application
- Idempotency

### Hands-on Coding

- Implement`curry`
- Convert normal function → curried
- Build reusable HOF utilities

---

## 6. Asynchronous JavaScript (CRITICAL)

### Topics

- Event loop
- Microtask vs macrotask queue
- `setTimeout`,`setImmediate`,`requestAnimationFrame`
- Promises internals
- Async/Await execution flow
- Error handling in async code

### Hands-on Coding

- Predict output (classic async puzzles)
- Convert promise chains → async/await
- Write retry logic
- Promise race / all / allSettled polyfills

<pre class="overflow-visible! px-0!" data-start="2710" data-end="2774"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="w-full overflow-x-hidden overflow-y-auto"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼ5 ͼj"><div class="cm-scroller"><div class="cm-content q9tKkq_readonly"><span class="ͼe">Promise</span><span class="ͼ8">.</span><span>myAll </span><span class="ͼ8">=</span><span> </span><span class="ͼ8">function</span><span>(</span><span class="ͼe">promises</span><span>) {</span><br/><span>  </span><span class="ͼ6">// implement</span><br/><span>};</span></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

## 7. Advanced Promises & Async Patterns

### Topics

- Promise chaining
- Sequential vs parallel execution
- Throttling async calls
- Debouncing async APIs
- Cancellation patterns
- AbortController

### Hands-on Coding

- Limit concurrent API calls
- Implement retry with exponential backoff
- Build async queue

---

## 8. Objects & Prototypes

### Topics

- Object creation patterns
- Prototypal inheritance
- `__proto__` vs`prototype`
- Property descriptors
- Getters & setters
- `Object.freeze`,`seal`,`preventExtensions`

### Hands-on Coding

- Implement inheritance without`class`
- Deep clone objects
- Custom`new` keyword implementation

<pre class="overflow-visible! px-0!" data-start="3429" data-end="3494"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="w-full overflow-x-hidden overflow-y-auto"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼ5 ͼj"><div class="cm-scroller"><div class="cm-content q9tKkq_readonly"><span class="ͼ8">function</span><span> </span><span class="ͼe">myNew</span><span>(</span><span class="ͼe">Constructor</span><span>, ...</span><span class="ͼe">args</span><span>) {</span><br/><span>  </span><span class="ͼ6">// implement</span><br/><span>}</span></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

## 9. ES6+ Features (Must Know Internals)

### Topics

- `let`,`const`
- Spread vs rest
- Destructuring (advanced patterns)
- Optional chaining
- Nullish coalescing
- Modules (`import/export`)
- Dynamic imports

### Hands-on Coding

- Refactor legacy ES5 → modern ES
- Build utility helpers using ES6 features

---

## 10. Arrays & Objects – Mastery Level

### Topics

- Array methods (`map`,`filter`,`reduce`,`flat`,`some`,`every`)
- Mutation vs immutability
- Performance implications
- Shallow vs deep copy

### Hands-on Coding

- Implement`map`,`filter`,`reduce`
- Flatten nested arrays
- Group data by key
- Transform API responses

---

## 11. Data Structures & Algorithms in JavaScript

### Topics

- Arrays, stacks, queues
- Hash maps
- Sets & Maps
- Linked lists (basic understanding)
- Time & space complexity

### Hands-on Coding

- LRU cache
- Debounce & throttle
- Frequency counters
- Sliding window problems

---

## 12. Browser & Web APIs (Frontend Lead Level)

### Topics

- DOM tree & rendering
- Reflow vs repaint
- Event propagation
- Event delegation
- Custom events
- Web storage
- Cookies vs localStorage vs sessionStorage

### Hands-on Coding

- Event delegation implementation
- Infinite scroll
- Custom event emitter

---

## 13. Memory Management & Performance

### Topics

- Memory leaks
- Garbage collection basics
- WeakMap / WeakSet
- Performance profiling
- Optimizing loops & closures

### Hands-on Coding

- Identify memory leaks
- Optimize large data rendering logic

---

## 14. Security (Often Ignored but Important)

### Topics

- XSS basics
- CSRF basics
- Secure handling of user input
- `eval` dangers
- CORS fundamentals

### Hands-on Coding

- Sanitize inputs
- Secure data handling patterns

---

## 15. Polyfills & Low-Level Understanding (ARCHITECT LEVEL)

### Must-Implement Polyfills

- `call`,`apply`,`bind`
- `Promise.all`
- `debounce`,`throttle`
- `deepClone`
- `once`

Interviewers LOVE this section.

---

## 16. Real-World JavaScript Design Problems

### Topics

- Writing scalable utilities
- Error handling strategies
- Logging systems
- Feature toggles
- State handling patterns

### Hands-on Coding

- Event bus
- Pub-sub system
- Observer pattern
- Rate limiter

---

## 17. Output-Based & Tricky Questions

You should be comfortable with:

- `==` vs`===`
- Type coercion edge cases
- `NaN`,`null`,`undefined`
- Floating-point precision
- Weird JS outputs 😄

---

## How Interviewers Evaluate You at Your Level

They look for:

- **Clarity of mental model**
- **Ability to explain WHY, not just WHAT**
- **Performance awareness**
- **Clean, readable code**
- **Trade-off discussions**
