# 1. How would you design and architect a large-scale React application used by millions of users that must be performant, scalable, and maintainable by multiple teams?

A.

Explain:

- Folder structure
- State management strategy
- Performance optimization
- Code splitting
- Testing strategy
- CI/CD & quality
- Example code where relevant

---

# ✅ Strong Interview Answer (What you should say)

As a Senior Technical Lead/Frontend Architect, my focus is on **scalability, maintainability, performance, and team productivity** — not just writing components.

I’ll explain my approach in structured layers.

---

# 🧱 1. High-Level Architecture Principles

When designing large-scale frontend systems:

**Core principles I follow:**

- Domain-driven folder structure (not type-based)
- Clear separation of concerns
- Scalable state management
- Performance-first mindset
- Independent feature ownership
- Strong linting/testing/CI

## For millions of users → performance & bundle size become critical.

# 📁 2. Scalable Folder Structure (Feature-Based)

Avoid old pattern:

<pre class="overflow-visible! px-0!" data-start="1497" data-end="1537"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre!"><span><span>components/
hooks/
utils/
pages/
</span></span></code></div></div></pre>

Instead use **feature/domain-based architecture** :

<pre class="overflow-visible! px-0!" data-start="1591" data-end="2077"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre!"><span><span>src/
 ├── core/                </span><span><span class="hljs-meta"># app setup, providers, routing</span></span><span>
 ├── shared/              </span><span><span class="hljs-meta"># reusable UI & utilities</span></span><span>
 │    ├── components/
 │    ├── hooks/
 │    └── utils/
 ├── features/
 │    ├── auth/
 │    │    ├── api/
 │    │    ├── components/
 │    │    ├── hooks/
 │    │    ├── store/
 │    │    └── pages/
 │    │
 │    ├── dashboard/
 │    └── payments/
 │
 ├── services/            </span><span><span class="hljs-meta"># axios, websocket, interceptors</span></span><span>
 ├── store/               </span><span><span class="hljs-meta"># global store</span></span><span>
 └── types/
</span></span></code></div></div></pre>

### Why?

- Teams can own features independently
- Easier scaling across multiple squads
- Easier lazy loading
- Better maintainability

# 🧠 3. State Management Strategy (Architect-level)

We should NOT use single global state for everything.

### My layered approach:

| Type                    | Tool                         |
| ----------------------- | ---------------------------- |
| UI local state          | useState                     |
| Component complex logic | useReducer                   |
| Server state            | React Query / TanStack Query |
| Global state            | Redux Toolkit / Zustand      |
| Form state              | React Hook Form              |

### Why React Query for server state?

Avoid:

- unnecessary Redux usage
- manual caching
- complex loading handling

### Example (React Query)

<pre class="overflow-visible! px-0!" data-start="2716" data-end="3038"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-ts"><span><span><span class="hljs-keyword">import</span></span><span> { useQuery } </span><span><span class="hljs-keyword">from</span></span><span> </span><span><span class="hljs-string">'@tanstack/react-query'</span></span><span>
</span><span><span class="hljs-keyword">import</span></span><span> axios </span><span><span class="hljs-keyword">from</span></span><span> </span><span><span class="hljs-string">'axios'</span></span><span>

</span><span><span class="hljs-keyword">const</span></span><span> </span><span><span class="hljs-title function_">fetchUsers</span></span><span> = </span><span><span class="hljs-keyword">async</span></span><span> (</span><span><span class="hljs-params"></span></span><span>) => {
  </span><span><span class="hljs-keyword">const</span></span><span> { data } = </span><span><span class="hljs-keyword">await</span></span><span> axios.</span><span><span class="hljs-title function_">get</span></span><span>(</span><span><span class="hljs-string">'/api/users'</span></span><span>)
  </span><span><span class="hljs-keyword">return</span></span><span> data
}

</span><span><span class="hljs-keyword">export</span></span><span> </span><span><span class="hljs-keyword">const</span></span><span> </span><span><span class="hljs-title function_">useUsers</span></span><span> = (</span><span><span class="hljs-params"></span></span><span>) => {
  </span><span><span class="hljs-keyword">return</span></span><span> </span><span><span class="hljs-title function_">useQuery</span></span><span>({
    </span><span><span class="hljs-attr">queryKey</span></span><span>: [</span><span><span class="hljs-string">'users'</span></span><span>],
    </span><span><span class="hljs-attr">queryFn</span></span><span>: fetchUsers,
    </span><span><span class="hljs-attr">staleTime</span></span><span>: </span><span><span class="hljs-number">1000</span></span><span> * </span><span><span class="hljs-number">60</span></span><span> * </span><span><span class="hljs-number">5</span></span><span>
  })
}
</span></span></code></div></div></pre>

# ⚡ 4. Performance Optimization (Very Important for Architect Role)

### a) Code Splitting

Use route-based splitting:

<pre class="overflow-visible! px-0!" data-start="3165" data-end="3348"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-tsx"><span><span><span class="hljs-keyword">import</span></span><span> { lazy, </span><span><span class="hljs-title class_">Suspense</span></span><span> } </span><span><span class="hljs-keyword">from</span></span><span> </span><span><span class="hljs-string">'react'</span></span><span>

</span><span><span class="hljs-keyword">const</span></span><span> </span><span><span class="hljs-title class_">Dashboard</span></span><span> = </span><span><span class="hljs-title function_">lazy</span></span><span>(</span><span><span class="hljs-function">() =></span></span><span> </span><span><span class="hljs-keyword">import</span></span><span>(</span><span><span class="hljs-string">'./features/dashboard/Dashboard'</span></span><span>))

<</span><span><span class="hljs-title class_">Suspense</span></span><span> fallback={</span><span><span class="language-xml"><span class="hljs-tag"><<span class="hljs-name">Loader</span></span></span></span><span> />}>
  </span><span><span class="language-xml"><span class="hljs-tag"><<span class="hljs-name">Dashboard</span></span></span></span><span> />
</</span><span><span class="hljs-title class_">Suspense</span></span><span>>
</span></span></code></div></div></pre>

### b) Memoization

Avoid unnecessary re-renders:

<pre class="overflow-visible! px-0!" data-start="3401" data-end="3519"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-tsx"><span><span><span class="hljs-keyword">const</span></span><span> </span><span><span class="hljs-title class_">ExpensiveComponent</span></span><span> = </span><span><span class="hljs-title class_">React</span></span><span>.</span><span><span class="hljs-title function_">memo</span></span><span>(</span><span><span class="hljs-function">(<span class="hljs-params">{ data }</span></span></span><span>) => {
  </span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-string">"render"</span></span><span>)
  </span><span><span class="hljs-keyword">return</span></span><span> </span><span><span class="language-xml"><span class="hljs-tag"><<span class="hljs-name">div</span></span></span></span><span>>{data}</span><span><span class="hljs-tag"></<span class="hljs-name">div</span></span></span><span>>
})
</span></span></code></div></div></pre>

### c) useMemo & useCallback

<pre class="overflow-visible! px-0!" data-start="3551" data-end="3655"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-tsx"><span><span><span class="hljs-keyword">const</span></span><span> sortedList = </span><span><span class="hljs-title function_">useMemo</span></span><span>(</span><span><span class="hljs-function">() =></span></span><span> {
  </span><span><span class="hljs-keyword">return</span></span><span> list.</span><span><span class="hljs-title function_">sort</span></span><span>(</span><span><span class="hljs-function">(<span class="hljs-params">a, b</span></span></span><span>) => a.</span><span><span class="hljs-property">price</span></span><span> - b.</span><span><span class="hljs-property">price</span></span><span>)
}, [list])
</span></span></code></div></div></pre>

### d) Virtualization for large lists

Use:

- react-window
- react-virtualized

---

# 🧩 5. Microfrontend (For Multiple Teams)

If multiple teams working:

Use:

- Module Federation (Webpack)
- Microfrontend architecture

Benefits:

- Independent deployments
- Separate ownership
- Faster scaling org-wise

---

# 🧪 6. Testing Strategy

| Type           | Tool                  |
| -------------- | --------------------- |
| Unit test      | Jest                  |
| Component test | React Testing Library |
| E2E            | Playwright / Cypress  |
| Visual test    | Chromatic             |

Example:

<pre class="overflow-visible! px-0!" data-start="4152" data-end="4377"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-tsx"><span><span><span class="hljs-keyword">import</span></span><span> { render, screen } </span><span><span class="hljs-keyword">from</span></span><span> </span><span><span class="hljs-string">'@testing-library/react'</span></span><span>
</span><span><span class="hljs-keyword">import</span></span><span> </span><span><span class="hljs-title class_">Button</span></span><span> </span><span><span class="hljs-keyword">from</span></span><span> </span><span><span class="hljs-string">'./Button'</span></span><span>

</span><span><span class="hljs-title function_">test</span></span><span>(</span><span><span class="hljs-string">'renders button text'</span></span><span>, </span><span><span class="hljs-function">() =></span></span><span> {
  </span><span><span class="hljs-title function_">render</span></span><span>(</span><span><span class="language-xml"><span class="hljs-tag"><<span class="hljs-name">Button</span></span></span></span><span>>Click</span><span><span class="hljs-tag"></<span class="hljs-name">Button</span></span></span><span>>)
  </span><span><span class="hljs-title function_">expect</span></span><span>(screen.</span><span><span class="hljs-title function_">getByText</span></span><span>(</span><span><span class="hljs-string">'Click'</span></span><span>)).</span><span><span class="hljs-title function_">toBeInTheDocument</span></span><span>()
})
</span></span></code></div></div></pre>

# 🚀 7. CI/CD & Code Quality

### Mandatory for senior role answer:

**Pre-commit:**

- ESLint
- Prettier
- Husky

**CI/CD pipeline:**

- Run tests
- Lint check
- Build check
- Bundle size check
- SonarQube (optional)

**Deployment:**

- Vercel / Netlify / AWS
- Canary deployment
- Feature flags (LaunchDarkly)

---

# 🔐 8. Security Considerations

Senior candidates MUST mention:

- XSS prevention
- Sanitization
- Secure token storage (httpOnly cookies)
- CSP headers
- API interceptors

---

# 🧠 9. How I Lead as Tech Lead

As Senior Lead:

- Define coding standards
- PR review strategy
- Performance budget
- Mentoring devs
- Architecture documentation
- RFC process before big changes

---

# 🎯 How to End Answer in Interview (Very Strong Closing)

“I focus not only on writing React components but on building a scalable frontend architecture that multiple teams can work on efficiently for years. My decisions always balance performance, developer experience, and business scalability.”

## **Question 2: React Rendering & Reconciliation (Core but Deep)**

### ❓ Question

**How does React’s reconciliation algorithm work, and what role do keys play in optimizing rendering? Also, what problems can arise if keys are not used correctly?**

---

### ✅ Answer (What interviewers expect at your level)

React’s reconciliation is the process of **diffing the previous Virtual DOM with the new Virtual DOM** to determine the minimal set of changes required to update the real DOM efficiently.

---

### 🔹 1. Core Principle of Reconciliation

React uses a **heuristic O(n) diffing algorithm** instead of a costly O(n³) tree comparison.

It makes two key assumptions:

1. **Different element types → completely different trees**
2. **Keys help identify stable elements across renders**

---

### 🔹 2. Diffing Behavior

#### a. Same Type Elements

- React updates only the changed attributes
- Recursively compares children

#### b. Different Type Elements

- React**unmounts the old tree**
- Mounts a completely new one

👉 This is expensive and resets state

---

### 🔹 3. List Diffing (Where Keys Matter Most)

Without keys:

- React compares elements**by index**
- Leads to inefficient updates and bugs

With keys:

- React can**match elements correctly across renders**
- Enables reordering, insertion, deletion efficiently

---

### 🔹 4. Example

<pre class="overflow-visible! px-0!" data-start="1483" data-end="1617"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼe">// Without keys</span><br/><span class="ͼm">items</span><span class="ͼg">.</span><span>map(</span><span class="ͼm">item</span><span> => </span><span class="ͼo"><li></span><span>{</span><span class="ͼm">item</span><span class="ͼg">.</span><span>name}</span><span class="ͼo"></li></span><span>)</span><br/><br/><span class="ͼe">// With keys</span><br/><span class="ͼm">items</span><span class="ͼg">.</span><span>map(</span><span class="ͼm">item</span><span> => </span><span class="ͼo"><li</span><span> </span><span class="ͼn">key</span><span class="ͼg">=</span><span>{</span><span class="ͼm">item</span><span class="ͼg">.</span><span>id}</span><span class="ͼo">></span><span>{</span><span class="ͼm">item</span><span class="ͼg">.</span><span>name}</span><span class="ͼo"></li></span><span>)</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

### 🔹 5. Why Keys Are Critical

Keys help React:

- Identify which items changed
- Preserve component state
- Avoid unnecessary re-renders

---

### 🔹 6. Problems with Wrong Keys (Very Important)

#### 🚨 Using Index as Key (Common Pitfall)

<pre class="overflow-visible! px-0!" data-start="1867" data-end="1938"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">items</span><span class="ͼg">.</span><span>map((</span><span class="ͼm">item</span><span>, </span><span class="ͼm">index</span><span>) => </span><span class="ͼo"><li</span><span> </span><span class="ͼn">key</span><span class="ͼg">=</span><span>{</span><span class="ͼm">index</span><span>}</span><span class="ͼo">></span><span>{</span><span class="ͼm">item</span><span class="ͼg">.</span><span>name}</span><span class="ͼo"></li></span><span>)</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

**Issues:**

- Wrong state association when list order changes
- Bugs in input fields, animations
- Poor performance in dynamic lists

👉 Example:

- If an item is removed, React reuses DOM incorrectly
- Input values may “shift” between items

---

### 🔹 7. Real Interview Insight (Senior-Level Answer Add-on)

At your level, you should also mention:

- Keys are only meaningful**among siblings**
- Stable keys are crucial in:
  - Dynamic lists
  - Forms
  - Drag-and-drop UIs
- In large apps, incorrect keys can cause**hard-to-debug UI inconsistencies**

---

### 🔹 8. Bonus: When Index is Acceptable

Only when:

- List is**static**
- No reordering, insertion, or deletion
- No stateful children

---

### 🎯 One-Line Summary

> React’s reconciliation efficiently updates the DOM using a heuristic diffing algorithm, and keys are essential for correctly identifying elements across renders to ensure performance and state consistency.

## **Question 3: useEffect Deep Dive (Lifecycle, Closures, and Pitfalls)**

### Question

**How does `useEffect` actually work under the hood, and what are common pitfalls like stale closures and dependency array issues? How would you design effects correctly in a large-scale application?**

---

### ✅ Answer (Senior-Level Expectation)

`useEffect` is a hook that allows you to **synchronize React components with external systems** (DOM, APIs, subscriptions, timers, etc.) after rendering.

---

## 🔹 1. Mental Model (Most Important)

> `useEffect` runs **after render is committed to the DOM** , not during render.

- It does**not block UI rendering**
- It runs**asynchronously after paint** (in most cases)

---

## 🔹 2. Effect Lifecycle

For this code:

<pre class="overflow-visible! px-0!" data-start="809" data-end="941"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>  </span><span class="ͼm">console</span><span class="ͼg">.</span><span>log(</span><span class="ͼk">"Effect runs"</span><span>);</span><br/><br/><span>  </span><span class="ͼg">return</span><span> () => {</span><br/><span>    </span><span class="ͼm">console</span><span class="ͼg">.</span><span>log(</span><span class="ͼk">"Cleanup runs"</span><span>);</span><br/><span>  };</span><br/><span>}, [</span><span class="ͼm">dependency</span><span>]);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

### Execution Flow:

1. Initial render → effect runs
2. On dependency change:
   - Cleanup runs first (previous effect)
   - Then new effect runs
3. On unmount:
   - Cleanup runs

---

## 🔹 3. Dependency Array Behavior

### Cases:

#### ✅ No dependency array

<pre class="overflow-visible! px-0!" data-start="1202" data-end="1232"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">useEffect</span><span>(() => {})</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

- Runs after**every render**

---

#### ✅ Empty dependency array

<pre class="overflow-visible! px-0!" data-start="1299" data-end="1333"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">useEffect</span><span>(() => {}, [])</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

- Runs**once (mount only)**

---

#### ✅ With dependencies

<pre class="overflow-visible! px-0!" data-start="1394" data-end="1432"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">useEffect</span><span>(() => {}, [</span><span class="ͼm">a</span><span>, </span><span class="ͼm">b</span><span>])</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

- Runs when**a or b changes**

---

## 🔹 4. Stale Closure Problem (Very Common Interview Topic)

### ❌ Example:

<pre class="overflow-visible! px-0!" data-start="1548" data-end="1697"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> [</span><span class="ͼm">count</span><span>, </span><span class="ͼm">setCount</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼj">0</span><span>);</span><br/><br/><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>  </span><span class="ͼm">setInterval</span><span>(() => {</span><br/><span>    </span><span class="ͼm">console</span><span class="ͼg">.</span><span>log(</span><span class="ͼm">count</span><span>); </span><span class="ͼe">// stale value</span><br/><span>  }, </span><span class="ͼj">1000</span><span>);</span><br/><span>}, []);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

### 🔴 Problem:

- `count` is captured from**initial render**
- Effect doesn’t see updated values

---

### ✅ Fix Options:

#### Option 1: Add dependency

<pre class="overflow-visible! px-0!" data-start="1853" data-end="1998"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>  </span><span class="ͼg">const</span><span> </span><span class="ͼm">id</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">setInterval</span><span>(() => {</span><br/><span>    </span><span class="ͼm">console</span><span class="ͼg">.</span><span>log(</span><span class="ͼm">count</span><span>);</span><br/><span>  }, </span><span class="ͼj">1000</span><span>);</span><br/><br/><span>  </span><span class="ͼg">return</span><span> () => </span><span class="ͼm">clearInterval</span><span>(</span><span class="ͼm">id</span><span>);</span><br/><span>}, [</span><span class="ͼm">count</span><span>]);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

#### Option 2: Use ref (better for performance)

<pre class="overflow-visible! px-0!" data-start="2048" data-end="2292"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">countRef</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">useRef</span><span>(</span><span class="ͼm">count</span><span>);</span><br/><br/><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>  </span><span class="ͼm">countRef</span><span class="ͼg">.</span><span>current </span><span class="ͼg">=</span><span> </span><span class="ͼm">count</span><span>;</span><br/><span>}, [</span><span class="ͼm">count</span><span>]);</span><br/><br/><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>  </span><span class="ͼg">const</span><span> </span><span class="ͼm">id</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">setInterval</span><span>(() => {</span><br/><span>    </span><span class="ͼm">console</span><span class="ͼg">.</span><span>log(</span><span class="ͼm">countRef</span><span class="ͼg">.</span><span>current);</span><br/><span>  }, </span><span class="ͼj">1000</span><span>);</span><br/><br/><span>  </span><span class="ͼg">return</span><span> () => </span><span class="ͼm">clearInterval</span><span>(</span><span class="ͼm">id</span><span>);</span><br/><span>}, []);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

## 🔹 5. Infinite Loop Pitfall

### ❌ Example:

<pre class="overflow-visible! px-0!" data-start="2347" data-end="2411"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>  </span><span class="ͼm">setData</span><span>(</span><span class="ͼm">fetchData</span><span>());</span><br/><span>}, [</span><span class="ͼm">data</span><span>]);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

👉 Causes infinite re-renders

---

### ✅ Fix:

- Remove derived state
- Use correct dependencies

---

## 🔹 6. Splitting Effects (Best Practice)

❌ Bad:

<pre class="overflow-visible! px-0!" data-start="2567" data-end="2646"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>  </span><span class="ͼm">fetchData</span><span>();</span><br/><span>  </span><span class="ͼm">document</span><span class="ͼg">.</span><span>title </span><span class="ͼg">=</span><span> </span><span class="ͼk">"Hello"</span><span>;</span><br/><span>}, []);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

✅ Good:

<pre class="overflow-visible! px-0!" data-start="2656" data-end="2762"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>  </span><span class="ͼm">fetchData</span><span>();</span><br/><span>}, []);</span><br/><br/><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>  </span><span class="ͼm">document</span><span class="ͼg">.</span><span>title </span><span class="ͼg">=</span><span> </span><span class="ͼk">"Hello"</span><span>;</span><br/><span>}, []);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

👉 Each effect should handle **one concern**

---

## 🔹 7. When NOT to Use useEffect (Very Important for Senior Roles)

Avoid using `useEffect` for:

- Deriving state from props
- Pure computations
- Updating state unnecessarily

👉 Use:

- Derived variables
- `useMemo`
- Direct computation in render

---

## 🔹 8. useEffect vs useLayoutEffect

| Hook              | Timing                  |
| ----------------- | ----------------------- |
| `useEffect`       | After paint             |
| `useLayoutEffect` | Before paint (blocking) |

👉 Use `useLayoutEffect` for:

- DOM measurements
- Layout calculations

---

## 🔹 9. Real-World Best Practices (Architect-Level Insight)

- Treat effects as**synchronization** , not lifecycle
- Avoid large, monolithic effects
- Prefer**event-driven logic over effect-driven logic**
- Use**custom hooks to encapsulate effects**
- Minimize dependencies using stable references

---

## 🔹 10. Common Interview Insight

> “Most bugs in React apps come from incorrect useEffect usage, especially stale closures and dependency mismanagement.”

---

### 🎯 One-Line Summary

> `useEffect` runs after render to sync with external systems, but incorrect dependency handling and closures can lead to bugs, making disciplined effect design critical in large-scale apps.

# **Question 4: React Re-rendering & Performance Optimization**

### ❓ Question

**What causes React components to re-render? How would you optimize unnecessary re-renders in a large-scale React application? Explain `React.memo`, `useMemo`, and `useCallback` with practical examples and trade-offs.**

---

# ✅ Answer

This is one of the most important React interview topics for senior/frontend architect roles because it directly relates to:

- application scalability,
- rendering performance,
- UI responsiveness,
- and maintainable optimization strategies.

A strong answer should demonstrate:

1. Understanding of React rendering behavior
2. Ability to identify unnecessary renders
3. Knowing when optimization helps vs hurts

---

# 🔹 1. What Causes a React Component to Re-render?

A component re-renders when:

| Trigger               | Explanation                    |
| --------------------- | ------------------------------ |
| State changes         | `setState` / `useState` update |
| Parent re-renders     | Child re-renders by default    |
| Props change          | New props trigger render       |
| Context value changes | All consumers re-render        |
| Forced update         | Rare manual case               |

---

# 🔹 2. Important React Rendering Principle

> React does NOT automatically prevent unnecessary re-renders.

By default:

- Parent re-render → child re-render
- Even if child props are unchanged

This is one of the biggest misunderstandings among developers.

---

# 🔹 3. Example: Parent Re-rendering Child

<pre class="overflow-visible! px-0!" data-start="1406" data-end="1718"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">function</span><span> </span><span class="ͼm">Parent</span><span>() {</span><br/><span>  </span><span class="ͼg">const</span><span> [</span><span class="ͼm">count</span><span>, </span><span class="ͼm">setCount</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼj">0</span><span>);</span><br/><br/><span>  </span><span class="ͼg">return</span><span> (</span><br/><span>    </span><span class="ͼo"><></span><br/><span>      </span><span class="ͼo"><button</span><span> </span><span class="ͼn">onClick</span><span class="ͼg">=</span><span>{() => </span><span class="ͼm">setCount</span><span>(</span><span class="ͼm">count</span><span> </span><span class="ͼg">+</span><span> </span><span class="ͼj">1</span><span>)}</span><span class="ͼo">></span><br/><span>        Increment</span><br/><span>      </span><span class="ͼo"></button></span><br/><br/><span>      </span><span class="ͼo"><Child</span><span> </span><span class="ͼo">/></span><br/><span>    </span><span class="ͼo"></></span><br/><span>  );</span><br/><span>}</span><br/><br/><span class="ͼg">function</span><span> </span><span class="ͼm">Child</span><span>() {</span><br/><span>  </span><span class="ͼm">console</span><span class="ͼg">.</span><span>log(</span><span class="ͼk">"Child rendered"</span><span>);</span><br/><br/><span>  </span><span class="ͼg">return</span><span> </span><span class="ͼo"><div></span><span>Child Component</span><span class="ͼo"></div></span><span>;</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔍 What Happens Here?

### Initial Render

- `Parent` renders
- `Child` renders

---

### Button Click

When button is clicked:

<pre class="overflow-visible! px-0!" data-start="1854" data-end="1896"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">setCount</span><span>(</span><span class="ͼm">count</span><span> </span><span class="ͼg">+</span><span> </span><span class="ͼj">1</span><span>)</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

This updates state in `Parent`.

React now:

1. Re-renders`Parent`
2. During Parent render,`<Child />` is recreated
3. So`Child` also re-renders

Even though:

- Child has no props
- Child data did not change

---

# 🔹 4. Preventing Unnecessary Re-renders with `React.memo`

<pre class="overflow-visible! px-0!" data-start="2175" data-end="2316"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">Child</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">React</span><span class="ͼg">.</span><span>memo(</span><span class="ͼg">function</span><span> </span><span class="ͼm">Child</span><span>() {</span><br/><span>  </span><span class="ͼm">console</span><span class="ͼg">.</span><span>log(</span><span class="ͼk">"Child rendered"</span><span>);</span><br/><br/><span>  </span><span class="ͼg">return</span><span> </span><span class="ͼo"><div></span><span>Child Component</span><span class="ͼo"></div></span><span>;</span><br/><span>});</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔍 What `React.memo` Does

`React.memo` memoizes the component result.

React now:

1. Compares previous props with new props
2. If props are unchanged:
   - skips re-render
   - reuses previous rendered output

---

# 🔍 Why It Works Here

Child has:

- no changing props
- same render output

So React skips rendering Child.

---

# 🔹 5. Important Limitation of `React.memo`

`React.memo` only performs:

- **shallow comparison**

Meaning:

<pre class="overflow-visible! px-0!" data-start="2766" data-end="2812"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">prevProps</span><span> </span><span class="ͼg">===</span><span> </span><span class="ͼm">nextProps</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

for primitive values and object references.

---

# 🔴 Problem Example

<pre class="overflow-visible! px-0!" data-start="2886" data-end="2942"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼo"><Child</span><span> </span><span class="ͼn">user</span><span class="ͼg">=</span><span>{{ name: </span><span class="ͼk">"John"</span><span> }} </span><span class="ͼo">/></span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Even if values are same:

- object reference is NEW every render

So:

- memo comparison fails
- Child re-renders

---

# 🔹 6. Fixing Object Recreation with `useMemo`

<pre class="overflow-visible! px-0!" data-start="3111" data-end="3220"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">user</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">useMemo</span><span>(() => {</span><br/><span>  </span><span class="ͼg">return</span><span> { name: </span><span class="ͼk">"John"</span><span> };</span><br/><span>}, []);</span><br/><br/><span class="ͼo"><Child</span><span> </span><span class="ͼn">user</span><span class="ͼg">=</span><span>{</span><span class="ͼm">user</span><span>} </span><span class="ͼo">/></span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔍 What is Happening Here?

Without `useMemo`:

<pre class="overflow-visible! px-0!" data-start="3277" data-end="3316"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>{ </span><span class="ͼo">name</span><span>: </span><span class="ͼk">"John"</span><span> }</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

creates a NEW object every render.

React sees:

- old reference !== new reference

So memoized child still re-renders.

---

With `useMemo`:

- object is cached
- same reference reused
- memo comparison succeeds

---

# 🔹 7. `useCallback` for Function Stability

Functions also recreate every render.

---

## ❌ Problem Example

<pre class="overflow-visible! px-0!" data-start="3647" data-end="3839"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">function</span><span> </span><span class="ͼm">Parent</span><span>() {</span><br/><span>  </span><span class="ͼg">const</span><span> [</span><span class="ͼm">count</span><span>, </span><span class="ͼm">setCount</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼj">0</span><span>);</span><br/><br/><span>  </span><span class="ͼg">const</span><span> </span><span class="ͼm">handleClick</span><span> </span><span class="ͼg">=</span><span> () => {</span><br/><span>    </span><span class="ͼm">console</span><span class="ͼg">.</span><span>log(</span><span class="ͼk">"clicked"</span><span>);</span><br/><span>  };</span><br/><br/><span>  </span><span class="ͼg">return</span><span> </span><span class="ͼo"><Child</span><span> </span><span class="ͼn">onClick</span><span class="ͼg">=</span><span>{</span><span class="ͼm">handleClick</span><span>} </span><span class="ͼo">/></span><span>;</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔍 What Happens?

Each render creates:

<pre class="overflow-visible! px-0!" data-start="3887" data-end="3938"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">handleClick</span><span> </span><span class="ͼg">=</span><span> () => {}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

new function reference.

So:

- `Child` receives new prop
- `React.memo` fails
- Child re-renders

---

# ✅ Solution Using `useCallback`

<pre class="overflow-visible! px-0!" data-start="4077" data-end="4173"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">handleClick</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">useCallback</span><span>(() => {</span><br/><span>  </span><span class="ͼm">console</span><span class="ͼg">.</span><span>log(</span><span class="ͼk">"clicked"</span><span>);</span><br/><span>}, []);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔍 Why This Works

`useCallback` memoizes function reference.

Now:

- same function reused between renders
- child props remain stable
- memoization works

---

# 🔹 8. Difference Between `useMemo` and `useCallback`

| Hook          | Purpose          |
| ------------- | ---------------- |
| `useMemo`     | Memoize VALUE    |
| `useCallback` | Memoize FUNCTION |

---

# 🔹 9. Very Important Senior-Level Insight

> Memoization is NOT free.

Every memoization adds:

- memory usage
- dependency tracking
- comparison cost

Overusing memoization can:

- reduce readability
- worsen performance

---

# 🔹 10. When Optimization Actually Helps

Optimization is useful when:

- component renders frequently
- rendering is expensive
- large lists exist
- deep component trees exist
- props are stable

---

# 🔹 11. Common Real-World Optimization Areas

### Large Lists

Use:

- virtualization
- stable keys
- memoized rows

Libraries:

- `react-window`
- `react-virtualized`

---

### Context Performance Problems

Context updates can re-render all consumers.

Solutions:

- split contexts
- context selectors
- external state managers

---

### Expensive Computation

<pre class="overflow-visible! px-0!" data-start="5290" data-end="5407"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">filteredItems</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">useMemo</span><span>(() => {</span><br/><span>  </span><span class="ͼg">return</span><span> </span><span class="ͼm">items</span><span class="ͼg">.</span><span>filter(</span><span class="ͼm">item</span><span> => </span><span class="ͼm">item</span><span class="ͼg">.</span><span>active);</span><br/><span>}, [</span><span class="ͼm">items</span><span>]);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔍 Why This Helps

Without `useMemo`:

- filtering runs every render

With `useMemo`:

- computation only runs when`items` changes

Important for:

- large datasets
- sorting
- filtering
- transformations

---

# 🔹 12. Architect-Level Best Practices

### ✅ Prefer:

- state colocation
- smaller components
- stable props
- avoiding unnecessary state

### ❌ Avoid:

- premature optimization
- wrapping everything in memo
- excessive dependency complexity

---

# 🔹 13. Interview-Level Trade-off Statement

A very strong senior answer:

> “I first try to reduce unnecessary renders through good component architecture and state placement before applying memoization hooks. Memoization should solve measured performance problems, not be used blindly.”

This is the kind of answer senior interviewers love.

---

# 🎯 One-Line Summary

> React re-renders components whenever state, props, parent renders, or context changes occur, and performance optimization relies on stabilizing props and avoiding unnecessary recalculations using tools like `React.memo`, `useMemo`, and `useCallback` strategically.

## **Question 5: useEffect Deep Dive (Lifecycle, Closures, and Pitfalls)**

### ❓ Question

**How does `useEffect` actually work under the hood, and what are common pitfalls like stale closures and dependency array issues? How would you design effects correctly in a large-scale application?**

---

### ✅ Answer (Senior-Level Expectation)

`useEffect` is a hook that allows you to **synchronize React components with external systems** (DOM, APIs, subscriptions, timers, etc.) after rendering.

---

## 🔹 1. Mental Model (Most Important)

> `useEffect` runs **after render is committed to the DOM** , not during render.

- It does**not block UI rendering**
- It runs**asynchronously after paint** (in most cases)

---

## 🔹 2. Effect Lifecycle

For this code:

<pre class="overflow-visible! px-0!" data-start="809" data-end="941"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>  </span><span class="ͼm">console</span><span class="ͼg">.</span><span>log(</span><span class="ͼk">"Effect runs"</span><span>);</span><br/><br/><span>  </span><span class="ͼg">return</span><span> () => {</span><br/><span>    </span><span class="ͼm">console</span><span class="ͼg">.</span><span>log(</span><span class="ͼk">"Cleanup runs"</span><span>);</span><br/><span>  };</span><br/><span>}, [</span><span class="ͼm">dependency</span><span>]);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

### Execution Flow:

1. Initial render → effect runs
2. On dependency change:
   - Cleanup runs first (previous effect)
   - Then new effect runs
3. On unmount:
   - Cleanup runs

---

## 🔹 3. Dependency Array Behavior

### Cases:

#### ✅ No dependency array

<pre class="overflow-visible! px-0!" data-start="1202" data-end="1232"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">useEffect</span><span>(() => {})</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

- Runs after**every render**

---

#### ✅ Empty dependency array

<pre class="overflow-visible! px-0!" data-start="1299" data-end="1333"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">useEffect</span><span>(() => {}, [])</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

- Runs**once (mount only)**

---

#### ✅ With dependencies

<pre class="overflow-visible! px-0!" data-start="1394" data-end="1432"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">useEffect</span><span>(() => {}, [</span><span class="ͼm">a</span><span>, </span><span class="ͼm">b</span><span>])</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

- Runs when**a or b changes**

---

## 🔹 4. Stale Closure Problem (Very Common Interview Topic)

### ❌ Example:

<pre class="overflow-visible! px-0!" data-start="1548" data-end="1697"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> [</span><span class="ͼm">count</span><span>, </span><span class="ͼm">setCount</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼj">0</span><span>);</span><br/><br/><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>  </span><span class="ͼm">setInterval</span><span>(() => {</span><br/><span>    </span><span class="ͼm">console</span><span class="ͼg">.</span><span>log(</span><span class="ͼm">count</span><span>); </span><span class="ͼe">// stale value</span><br/><span>  }, </span><span class="ͼj">1000</span><span>);</span><br/><span>}, []);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

### 🔴 Problem:

- `count` is captured from**initial render**
- Effect doesn’t see updated values

---

### ✅ Fix Options:

#### Option 1: Add dependency

<pre class="overflow-visible! px-0!" data-start="1853" data-end="1998"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>  </span><span class="ͼg">const</span><span> </span><span class="ͼm">id</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">setInterval</span><span>(() => {</span><br/><span>    </span><span class="ͼm">console</span><span class="ͼg">.</span><span>log(</span><span class="ͼm">count</span><span>);</span><br/><span>  }, </span><span class="ͼj">1000</span><span>);</span><br/><br/><span>  </span><span class="ͼg">return</span><span> () => </span><span class="ͼm">clearInterval</span><span>(</span><span class="ͼm">id</span><span>);</span><br/><span>}, [</span><span class="ͼm">count</span><span>]);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

#### Option 2: Use ref (better for performance)

<pre class="overflow-visible! px-0!" data-start="2048" data-end="2292"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">countRef</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">useRef</span><span>(</span><span class="ͼm">count</span><span>);</span><br/><br/><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>  </span><span class="ͼm">countRef</span><span class="ͼg">.</span><span>current </span><span class="ͼg">=</span><span> </span><span class="ͼm">count</span><span>;</span><br/><span>}, [</span><span class="ͼm">count</span><span>]);</span><br/><br/><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>  </span><span class="ͼg">const</span><span> </span><span class="ͼm">id</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">setInterval</span><span>(() => {</span><br/><span>    </span><span class="ͼm">console</span><span class="ͼg">.</span><span>log(</span><span class="ͼm">countRef</span><span class="ͼg">.</span><span>current);</span><br/><span>  }, </span><span class="ͼj">1000</span><span>);</span><br/><br/><span>  </span><span class="ͼg">return</span><span> () => </span><span class="ͼm">clearInterval</span><span>(</span><span class="ͼm">id</span><span>);</span><br/><span>}, []);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

## 🔹 5. Infinite Loop Pitfall

### ❌ Example:

<pre class="overflow-visible! px-0!" data-start="2347" data-end="2411"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>  </span><span class="ͼm">setData</span><span>(</span><span class="ͼm">fetchData</span><span>());</span><br/><span>}, [</span><span class="ͼm">data</span><span>]);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

👉 Causes infinite re-renders

---

### ✅ Fix:

- Remove derived state
- Use correct dependencies

---

## 🔹 6. Splitting Effects (Best Practice)

❌ Bad:

<pre class="overflow-visible! px-0!" data-start="2567" data-end="2646"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>  </span><span class="ͼm">fetchData</span><span>();</span><br/><span>  </span><span class="ͼm">document</span><span class="ͼg">.</span><span>title </span><span class="ͼg">=</span><span> </span><span class="ͼk">"Hello"</span><span>;</span><br/><span>}, []);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

✅ Good:

<pre class="overflow-visible! px-0!" data-start="2656" data-end="2762"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>  </span><span class="ͼm">fetchData</span><span>();</span><br/><span>}, []);</span><br/><br/><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>  </span><span class="ͼm">document</span><span class="ͼg">.</span><span>title </span><span class="ͼg">=</span><span> </span><span class="ͼk">"Hello"</span><span>;</span><br/><span>}, []);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

👉 Each effect should handle **one concern**

---

## 🔹 7. When NOT to Use useEffect (Very Important for Senior Roles)

Avoid using `useEffect` for:

- Deriving state from props
- Pure computations
- Updating state unnecessarily

👉 Use:

- Derived variables
- `useMemo`
- Direct computation in render

---

## 🔹 8. useEffect vs useLayoutEffect

| Hook              | Timing                  |
| ----------------- | ----------------------- |
| `useEffect`       | After paint             |
| `useLayoutEffect` | Before paint (blocking) |

👉 Use `useLayoutEffect` for:

- DOM measurements
- Layout calculations

---

## 🔹 9. Real-World Best Practices (Architect-Level Insight)

- Treat effects as**synchronization** , not lifecycle
- Avoid large, monolithic effects
- Prefer**event-driven logic over effect-driven logic**
- Use**custom hooks to encapsulate effects**
- Minimize dependencies using stable references

---

## 🔹 10. Common Interview Insight

> “Most bugs in React apps come from incorrect useEffect usage, especially stale closures and dependency mismanagement.”

---

### 🎯 One-Line Summary

> `useEffect` runs after render to sync with external systems, but incorrect dependency handling and closures can lead to bugs, making disciplined effect design critical in large-scale apps.

# **Question 4: React State Management Architecture**

### ❓ Question

**How do you decide between local state, Context API, Redux, and server-state libraries like React Query? Explain the architectural trade-offs and how you would design state management in a large-scale React application.**

---

# ✅ Answer

This is a very important **Senior Lead / Frontend Architect** question because interviewers want to evaluate:

- architectural thinking,
- scalability awareness,
- separation of concerns,
- and whether you understand that “not all state is the same.”

A weak candidate says:

> “We use Redux for state management.”

A strong candidate explains:

- different categories of state,
- ownership,
- update frequency,
- caching,
- and performance trade-offs.

---

# 🔹 1. First Principle: Not All State Should Be Global

One of the biggest architectural mistakes in React applications is:

> putting everything into Redux/global state.

A scalable frontend starts by classifying state correctly.

---

# 🔹 2. Types of State in React Applications

| State Type          | Examples             | Best Solution       |
| ------------------- | -------------------- | ------------------- |
| UI State            | modal open, dropdown | Local state         |
| Shared Client State | theme, auth user     | Context / Redux     |
| Complex App State   | workflows, filters   | Redux/Zustand       |
| Server State        | API data             | React Query         |
| Form State          | input fields         | React Hook Form     |
| URL State           | pagination, filters  | Router / URL params |

---

# 🔹 3. Local Component State (`useState`, `useReducer`)

---

## ✅ When to Use

Use local state when:

- state belongs to one component
- no other component needs it
- lifecycle is local

---

## Example

<pre class="overflow-visible! px-0!" data-start="1637" data-end="1882"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">function</span><span> </span><span class="ͼm">Accordion</span><span>() {</span><br/><span>  </span><span class="ͼg">const</span><span> [</span><span class="ͼm">isOpen</span><span>, </span><span class="ͼm">setIsOpen</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼj">false</span><span>);</span><br/><br/><span>  </span><span class="ͼg">return</span><span> (</span><br/><span>    </span><span class="ͼo"><></span><br/><span>      </span><span class="ͼo"><button</span><span> </span><span class="ͼn">onClick</span><span class="ͼg">=</span><span>{() => </span><span class="ͼm">setIsOpen</span><span>(</span><span class="ͼg">!</span><span class="ͼm">isOpen</span><span>)}</span><span class="ͼo">></span><br/><span>        Toggle</span><br/><span>      </span><span class="ͼo"></button></span><br/><br/><span>      {</span><span class="ͼm">isOpen</span><span> </span><span class="ͼg">&&</span><span> </span><span class="ͼo"><div></span><span>Content</span><span class="ͼo"></div></span><span>}</span><br/><span>    </span><span class="ͼo"></></span><br/><span>  );</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔍 What is Happening Here?

<pre class="overflow-visible! px-0!" data-start="1919" data-end="1986"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> [</span><span class="ͼm">isOpen</span><span>, </span><span class="ͼm">setIsOpen</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼj">false</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

creates local component state.

This state:

- belongs only to`Accordion`
- disappears when component unmounts
- does not affect the rest of the app

---

# 🔍 Why Local State is Preferred

Local state:

- is simpler
- avoids unnecessary global re-renders
- improves maintainability
- reduces coupling

---

# 🔴 Common Anti-pattern

Putting temporary UI state into Redux:

<pre class="overflow-visible! px-0!" data-start="2361" data-end="2404"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">reduxStore</span><span class="ͼg">.</span><span>modalOpen</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

This creates:

- unnecessary complexity
- extra boilerplate
- global coupling

---

# 🔹 4. Context API

Context is useful for:

- low-frequency shared state
- avoiding prop drilling

---

## Example

<pre class="overflow-visible! px-0!" data-start="2605" data-end="2791"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">ThemeContext</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">createContext</span><span>();</span><br/><br/><span class="ͼg">function</span><span> </span><span class="ͼm">App</span><span>() {</span><br/><span>  </span><span class="ͼg">return</span><span> (</span><br/><span>    </span><span class="ͼo"><ThemeContext</span><span class="ͼg">.</span><span class="ͼo">Provider</span><span> </span><span class="ͼn">value</span><span class="ͼg">=</span><span class="ͼk">"dark"</span><span class="ͼo">></span><br/><span>      </span><span class="ͼo"><Dashboard</span><span> </span><span class="ͼo">/></span><br/><span>    </span><span class="ͼo"></ThemeContext</span><span class="ͼg">.</span><span class="ͼo">Provider></span><br/><span>  );</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔍 What is Happening Here?

`ThemeContext.Provider` makes the value available to all descendants.

Any component can consume it:

<pre class="overflow-visible! px-0!" data-start="2930" data-end="2992"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">theme</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">useContext</span><span>(</span><span class="ͼm">ThemeContext</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

without manually passing props through multiple layers.

---

# 🔍 Why Context Exists

Without Context:

<pre class="overflow-visible! px-0!" data-start="3099" data-end="3191"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼo"><App</span><span> </span><span class="ͼn">theme</span><span class="ͼg">=</span><span>{</span><span class="ͼm">theme</span><span>}</span><span class="ͼo">></span><br/><span>  </span><span class="ͼo"><Layout</span><span> </span><span class="ͼn">theme</span><span class="ͼg">=</span><span>{</span><span class="ͼm">theme</span><span>}</span><span class="ͼo">></span><br/><span>    </span><span class="ͼo"><Page</span><span> </span><span class="ͼn">theme</span><span class="ͼg">=</span><span>{</span><span class="ͼm">theme</span><span>}</span><span class="ͼo">></span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

This becomes:

- prop drilling
- hard to maintain

Context solves this.

---

# 🔴 Important Performance Problem

Many developers misuse Context as Redux replacement.

Problem:

> ALL consumers re-render when context value changes.

---

## Example Problem

<pre class="overflow-visible! px-0!" data-start="3449" data-end="3518"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼo"><AuthContext</span><span class="ͼg">.</span><span class="ͼo">Provider</span><span> </span><span class="ͼn">value</span><span class="ͼg">=</span><span>{{ user, login }}</span><span class="ͼo">></span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Each render creates:

<pre class="overflow-visible! px-0!" data-start="3541" data-end="3579"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>{ </span><span class="ͼm">user</span><span>, </span><span class="ͼm">login</span><span> }</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

new object reference.

Result:

- all consumers re-render

---

# ✅ Better Solution

<pre class="overflow-visible! px-0!" data-start="3665" data-end="3781"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">value</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">useMemo</span><span>(() => ({ user, login }), [</span><span class="ͼm">user</span><span>]);</span><br/><br/><span class="ͼo"><AuthContext</span><span class="ͼg">.</span><span class="ͼo">Provider</span><span> </span><span class="ͼn">value</span><span class="ͼg">=</span><span>{</span><span class="ͼm">value</span><span>}</span><span class="ͼo">></span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔍 Why This Helps

`useMemo` stabilizes the object reference.

Without it:

- new object every render
- unnecessary context updates

With it:

- consumers update only when dependencies change

---

# 🔹 5. Redux / Global Client State

Redux is useful when:

- state is truly global
- business logic is complex
- updates come from many places
- predictable state transitions matter

---

# ✅ Good Redux Use Cases

- authentication state
- feature flags
- workflow engines
- multi-step flows
- cross-page coordination
- offline support

---

# 🔹 Example Redux Flow

<pre class="overflow-visible! px-0!" data-start="4352" data-end="4404"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">dispatch</span><span>(</span><span class="ͼm">addToCart</span><span>(</span><span class="ͼm">product</span><span>));</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Redux flow:

1. Action dispatched
2. Reducer receives action
3. New immutable state created
4. React components subscribed to slice update

---

# 🔍 Why Redux Helps

Redux provides:

- centralized state
- predictable updates
- debugging tools
- middleware support

Very valuable in large teams.

---

# 🔴 Common Redux Mistakes

---

## ❌ Storing Server Data in Redux

Bad:

<pre class="overflow-visible! px-0!" data-start="4780" data-end="4833"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">reduxStore</span><span class="ͼg">.</span><span>users </span><span class="ͼg">=</span><span> </span><span class="ͼm">apiResponse</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Why bad?

- manual caching
- manual loading states
- duplicate synchronization logic

This is where React Query is better.

---

# 🔹 6. Server State vs Client State (VERY IMPORTANT)

This distinction is extremely important in modern frontend interviews.

---

## Server State Characteristics

Server state:

- comes from backend
- shared across users
- asynchronous
- requires caching
- can become stale

Examples:

- products
- users
- orders
- notifications

---

# 🔹 Why Redux is Poor for Server State

Managing server data manually requires:

- loading state
- caching
- retries
- refetching
- deduplication
- stale handling

Huge complexity.

---

# 🔹 7. React Query / TanStack Query

Modern frontend architecture usually separates:

| Type         | Tool          |
| ------------ | ------------- |
| Client state | Redux/Zustand |
| Server state | React Query   |

---

## Example

<pre class="overflow-visible! px-0!" data-start="5681" data-end="5792"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> { data, isLoading } </span><span class="ͼg">=</span><span> </span><span class="ͼm">useQuery</span><span>({</span><br/><span>  queryKey: [</span><span class="ͼk">"users"</span><span>],</span><br/><span>  queryFn: </span><span class="ͼm">fetchUsers</span><span>,</span><br/><span>});</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔍 What is Happening Internally?

React Query:

1. Calls API
2. Caches result
3. Tracks loading/error states
4. Prevents duplicate requests
5. Refetches automatically when needed

---

# 🔍 Why This is Powerful

Without React Query:

you manually write:

- loading states
- cache handling
- retry logic
- invalidation
- synchronization

React Query abstracts all this.

---

# 🔹 8. State Architecture Strategy in Large Apps

A scalable architecture often looks like:

| State Category           | Solution        |
| ------------------------ | --------------- |
| UI state                 | `useState`      |
| Shared lightweight state | Context         |
| Complex client workflows | Redux/Zustand   |
| Server state             | React Query     |
| Forms                    | React Hook Form |
| URL/shareable state      | Router params   |

---

# 🔹 9. Senior-Level Architectural Insight

> The best state management solution is minimizing unnecessary global state.

This is a very strong interview statement.

---

# 🔹 10. Common Large-Scale Problems

---

## Problem 1: “Redux Everywhere”

Results:

- massive store
- tight coupling
- hard debugging

---

## Problem 2: Overusing Context

Results:

- performance issues
- cascading re-renders

---

## Problem 3: Duplicating Server State

Results:

- synchronization bugs
- stale data
- inconsistent UI

---

# 🔹 11. What Interviewers Really Want to Hear

Strong candidates discuss:

- trade-offs
- performance
- ownership
- scalability
- separation of responsibilities

Not just library APIs.

---

# 🎯 One-Line Summary

Scalable React applications classify state by responsibility—using local state for UI behavior, Context for lightweight shared data, Redux for complex client workflows, and React Query for asynchronous server state management.

# **Question 7: Build a Debounced Search Component in React**

### ❓ Question

**Implement a debounced search input in React. Explain why debouncing is needed, how it improves performance, and what common mistakes developers make while implementing it.**

---

# ✅ Why Interviewers Ask This

This question evaluates multiple important frontend skills together:

- React hooks knowledge
- Event handling
- Performance optimization
- API efficiency
- `useEffect` understanding
- Cleanup handling
- Real-world UI engineering

This is extremely common in:

- search bars
- filters
- autosuggestions
- API-heavy dashboards

---

# 🔹 1. First Understand the Problem

Imagine this search input:

<pre class="overflow-visible! px-0!" data-start="689" data-end="745"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼo"><input</span><span> </span><span class="ͼn">onChange</span><span class="ͼg">=</span><span>{</span><span class="ͼm">handleSearch</span><span>} </span><span class="ͼo">/></span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

If the user types:

<pre class="overflow-visible! px-0!" data-start="767" data-end="795"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>react</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

The browser triggers:

- r
- re
- rea
- reac
- react

That means:

- 5 renders
- 5 API calls
- unnecessary server load

In large applications this becomes:

- expensive
- slow
- bad UX

---

# 🔹 2. What is Debouncing?

Debouncing means:

> Delay execution until the user stops typing for a certain time.

Example:

- user types continuously
- timer resets continuously
- API only fires after pause

This reduces:

- unnecessary requests
- UI lag
- rendering pressure

---

# ✅ 3. Basic Debounced Search Implementation

<pre class="overflow-visible! px-0!" data-start="1313" data-end="2056"><div class="relative w-full mt-4 mb-1"><div class=""><div data-custom-highlighting-behavior="boundary" class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative [container-type:inline-size]"><div class="w-full overflow-x-hidden overflow-y-auto"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">import</span><span> { </span><span class="ͼm">useEffect</span><span>, </span><span class="ͼm">useState</span><span> } </span><span class="ͼg">from</span><span> </span><span class="ͼk">"react"</span><span>;</span><br/><br/><span class="ͼg">export</span><span> </span><span class="ͼg">default</span><span> </span><span class="ͼg">function</span><span> </span><span class="ͼm">SearchComponent</span><span>() {</span><br/><span>  </span><span class="ͼg">const</span><span> [</span><span class="ͼm">query</span><span>, </span><span class="ͼm">setQuery</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼk">""</span><span>);</span><br/><span>  </span><span class="ͼg">const</span><span> [</span><span class="ͼm">debouncedQuery</span><span>, </span><span class="ͼm">setDebouncedQuery</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼk">""</span><span>);</span><br/><br/><span>  </span><span class="ͼe">// Debouncing effect</span><br/><span>  </span><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>    </span><span class="ͼg">const</span><span> </span><span class="ͼm">timer</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">setTimeout</span><span>(() => {</span><br/><span>      </span><span class="ͼm">setDebouncedQuery</span><span>(</span><span class="ͼm">query</span><span>);</span><br/><span>    }, </span><span class="ͼj">500</span><span>);</span><br/><br/><span>    </span><span class="ͼg">return</span><span> () => {</span><br/><span>      </span><span class="ͼm">clearTimeout</span><span>(</span><span class="ͼm">timer</span><span>);</span><br/><span>    };</span><br/><span>  }, [</span><span class="ͼm">query</span><span>]);</span><br/><br/><span>  </span><span class="ͼe">// API call effect</span><br/><span>  </span><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>    </span><span class="ͼg">if</span><span> (</span><span class="ͼg">!</span><span class="ͼm">debouncedQuery</span><span>) </span><span class="ͼg">return</span><span>;</span><br/><br/><span>    </span><span class="ͼm">console</span><span class="ͼg">.</span><span>log(</span><span class="ͼk">"API Call:"</span><span>, </span><span class="ͼm">debouncedQuery</span><span>);</span><br/><br/><span>    </span><span class="ͼe">// fetchData(debouncedQuery)</span><br/><span>  }, [</span><span class="ͼm">debouncedQuery</span><span>]);</span><br/><br/><span>  </span><span class="ͼg">return</span><span> (</span><br/><span>    </span><span class="ͼo"><input</span><br/><span>      </span><span class="ͼn">type</span><span class="ͼg">=</span><span class="ͼk">"text"</span><br/><span>      </span><span class="ͼn">placeholder</span><span class="ͼg">=</span><span class="ͼk">"Search..."</span><br/><span>      </span><span class="ͼn">value</span><span class="ͼg">=</span><span>{</span><span class="ͼm">query</span><span>}</span><br/><span>      </span><span class="ͼn">onChange</span><span class="ͼg">=</span><span>{(</span><span class="ͼm">e</span><span>) => </span><span class="ͼm">setQuery</span><span>(</span><span class="ͼm">e</span><span class="ͼg">.</span><span>target</span><span class="ͼg">.</span><span>value)}</span><br/><span>    </span><span class="ͼo">/></span><br/><span>  );</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔍 4. Step-by-Step Explanation

---

## Step 1: Local State

<pre class="overflow-visible! px-0!" data-start="2126" data-end="2188"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> [</span><span class="ͼm">query</span><span>, </span><span class="ͼm">setQuery</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼk">""</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

This stores:

- current input value
- updates immediately while typing

---

## Step 2: Debounced State

<pre class="overflow-visible! px-0!" data-start="2294" data-end="2374"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> [</span><span class="ͼm">debouncedQuery</span><span>, </span><span class="ͼm">setDebouncedQuery</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼk">""</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

This stores:

- delayed value
- updates only after user pauses

This separation is important.

---

# 🔹 5. Understanding the Debouncing Effect

<pre class="overflow-visible! px-0!" data-start="2520" data-end="2697"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>  </span><span class="ͼg">const</span><span> </span><span class="ͼm">timer</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">setTimeout</span><span>(() => {</span><br/><span>    </span><span class="ͼm">setDebouncedQuery</span><span>(</span><span class="ͼm">query</span><span>);</span><br/><span>  }, </span><span class="ͼj">500</span><span>);</span><br/><br/><span>  </span><span class="ͼg">return</span><span> () => {</span><br/><span>    </span><span class="ͼm">clearTimeout</span><span>(</span><span class="ͼm">timer</span><span>);</span><br/><span>  };</span><br/><span>}, [</span><span class="ͼm">query</span><span>]);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔍 What Happens Internally?

Whenever `query` changes:

<pre class="overflow-visible! px-0!" data-start="2762" data-end="2792"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>[</span><span class="ͼm">query</span><span>]</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

the effect runs again.

---

## Example Timeline

User types:

<pre class="overflow-visible! px-0!" data-start="2857" data-end="2892"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>r → re → rea</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

### First keystroke

<pre class="overflow-visible! px-0!" data-start="2914" data-end="2948"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">query</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼk">"r"</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Effect schedules:

<pre class="overflow-visible! px-0!" data-start="2969" data-end="3012"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">setTimeout</span><span>(..., </span><span class="ͼj">500</span><span>)</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

### Before 500ms finishes

User types again:

<pre class="overflow-visible! px-0!" data-start="3065" data-end="3100"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">query</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼk">"re"</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

React now:

1. runs cleanup
2. clears old timer
3. creates new timer

---

### Same for next keystrokes

Only after user stops typing for 500ms:

- timer completes
- `debouncedQuery` updates

---

# 🔹 6. Why Cleanup is Critical

<pre class="overflow-visible! px-0!" data-start="3330" data-end="3393"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">return</span><span> () => {</span><br/><span>  </span><span class="ͼm">clearTimeout</span><span>(</span><span class="ͼm">timer</span><span>);</span><br/><span>};</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Without cleanup:

- old timers continue running
- multiple API calls happen
- memory leaks possible

This cleanup demonstrates proper effect handling.

---

# 🔹 7. API Call Effect

<pre class="overflow-visible! px-0!" data-start="3576" data-end="3714"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>  </span><span class="ͼg">if</span><span> (</span><span class="ͼg">!</span><span class="ͼm">debouncedQuery</span><span>) </span><span class="ͼg">return</span><span>;</span><br/><br/><span>  </span><span class="ͼm">console</span><span class="ͼg">.</span><span>log(</span><span class="ͼk">"API Call:"</span><span>, </span><span class="ͼm">debouncedQuery</span><span>);</span><br/><span>}, [</span><span class="ͼm">debouncedQuery</span><span>]);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔍 Why Separate This Effect?

This separation is architecturally cleaner.

One effect:

- handles debounce timing

Another effect:

- handles API synchronization

This follows:

> one effect = one responsibility

---

# 🔹 8. Common Mistake #1 — Debouncing Inside onChange

---

## ❌ Bad Example

<pre class="overflow-visible! px-0!" data-start="4017" data-end="4124"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">onChange</span><span class="ͼg">=</span><span>{(</span><span class="ͼm">e</span><span>) => {</span><br/><span>  </span><span class="ͼm">setTimeout</span><span>(() => {</span><br/><span>    </span><span class="ͼm">fetchData</span><span>(</span><span class="ͼm">e</span><span class="ͼg">.</span><span>target</span><span class="ͼg">.</span><span>value);</span><br/><span>  }, </span><span class="ͼj">500</span><span>);</span><br/><span>}}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔍 Why This is Wrong

Each keystroke creates:

- new timer
- old timers remain active

Results:

- many API calls still happen

This is NOT proper debouncing.

---

# 🔹 9. Common Mistake #2 — Recreating Debounced Function

---

## ❌ Bad Example

<pre class="overflow-visible! px-0!" data-start="4378" data-end="4450"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">debouncedSearch</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">debounce</span><span>(</span><span class="ͼm">fetchData</span><span>, </span><span class="ͼj">500</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

inside component render.

---

# 🔍 Why This is Wrong

Every render creates:

- new debounced function
- previous timer state lost

Debouncing breaks.

---

# ✅ Better Solution

Use:

- `useCallback`
- or`useRef`

to stabilize function references.

---

# 🔹 10. Production-Level Version Using `useCallback`

Example with lodash debounce:

<pre class="overflow-visible! px-0!" data-start="4791" data-end="4993"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">import</span><span> </span><span class="ͼm">debounce</span><span> </span><span class="ͼg">from</span><span> </span><span class="ͼk">"lodash.debounce"</span><span>;</span><br/><span class="ͼg">import</span><span> { </span><span class="ͼm">useCallback</span><span> } </span><span class="ͼg">from</span><span> </span><span class="ͼk">"react"</span><span>;</span><br/><br/><span class="ͼg">const</span><span> </span><span class="ͼm">debouncedSearch</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">useCallback</span><span>(</span><br/><span>  </span><span class="ͼm">debounce</span><span>((</span><span class="ͼm">value</span><span>) => {</span><br/><span>    </span><span class="ͼm">fetchData</span><span>(</span><span class="ͼm">value</span><span>);</span><br/><span>  }, </span><span class="ͼj">500</span><span>),</span><br/><span>  []</span><br/><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔍 Why `useCallback` Matters Here

Without `useCallback`:

- debounce recreated every render

With it:

- same debounced function reused
- timer preserved correctly

---

# 🔹 11. Real-World Considerations

In production systems you also handle:

- request cancellation
- race conditions
- loading states
- stale responses

---

# 🔴 Example Race Condition

User searches:

<pre class="overflow-visible! px-0!" data-start="5373" data-end="5401"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>react</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Then quickly:

<pre class="overflow-visible! px-0!" data-start="5417" data-end="5445"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>redux</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

If `react` response arrives later:

- old data may overwrite new UI

Solutions:

- AbortController
- request IDs
- React Query cancellation

---

# 🔹 12. Architect-Level Insight

Debouncing is not only about:

- API optimization

It also improves:

- rendering stability
- perceived responsiveness
- backend scalability

At scale, small frontend inefficiencies become infrastructure problems.

---

# 🔹 13. Follow-Up Questions Interviewers May Ask

Be ready for:

- debounce vs throttle
- cancelling requests
- React Query integration
- search suggestions
- stale API handling
- pagination with search
- optimistic UI

---

# 🎯 One-Line Summary

> Debouncing improves frontend and backend performance by delaying expensive operations until user activity stabilizes, and proper implementation requires effect cleanup, stable function references, and careful handling of async behavior.

# **Question 8: Implement a Custom `usePrevious` Hook**

### ❓ Question

**Create a custom React hook called `usePrevious` that returns the previous value of a state or prop. Explain how it works internally and why `useRef` is used instead of `useState`.**

---

# ✅ Why Interviewers Ask This

This question evaluates:

- React hooks fundamentals
- Rendering lifecycle understanding
- `useRef` knowledge
- Closure understanding
- Custom hook design
- Re-render behavior

This is a very common **mid-to-senior React interview question** because it reveals whether someone truly understands React rendering mechanics.

---

# 🔹 1. Problem Statement

Suppose we have:

<pre class="overflow-visible! px-0!" data-start="667" data-end="699"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">count</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼj">5</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

After update:

<pre class="overflow-visible! px-0!" data-start="716" data-end="748"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">count</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼj">6</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

We want access to:

- current value →`6`
- previous value →`5`

React does NOT provide this directly.

So we create a custom hook.

---

# ✅ 2. Implementation

<pre class="overflow-visible! px-0!" data-start="911" data-end="1117"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">import</span><span> { </span><span class="ͼm">useEffect</span><span>, </span><span class="ͼm">useRef</span><span> } </span><span class="ͼg">from</span><span> </span><span class="ͼk">"react"</span><span>;</span><br/><br/><span class="ͼg">function</span><span> </span><span class="ͼm">usePrevious</span><span>(</span><span class="ͼm">value</span><span>) {</span><br/><span>  </span><span class="ͼg">const</span><span> </span><span class="ͼm">ref</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">useRef</span><span>();</span><br/><br/><span>  </span><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>    </span><span class="ͼm">ref</span><span class="ͼg">.</span><span>current </span><span class="ͼg">=</span><span> </span><span class="ͼm">value</span><span>;</span><br/><span>  }, [</span><span class="ͼm">value</span><span>]);</span><br/><br/><span>  </span><span class="ͼg">return</span><span> </span><span class="ͼm">ref</span><span class="ͼg">.</span><span>current;</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# ✅ Usage Example

<pre class="overflow-visible! px-0!" data-start="1143" data-end="1517"><div class="relative w-full mt-4 mb-1"><div class=""><div data-custom-highlighting-behavior="boundary" class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative [container-type:inline-size]"><div class="w-full overflow-x-hidden overflow-y-auto"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">import</span><span> { </span><span class="ͼm">useState</span><span> } </span><span class="ͼg">from</span><span> </span><span class="ͼk">"react"</span><span>;</span><br/><br/><span class="ͼg">export</span><span> </span><span class="ͼg">default</span><span> </span><span class="ͼg">function</span><span> </span><span class="ͼm">App</span><span>() {</span><br/><span>  </span><span class="ͼg">const</span><span> [</span><span class="ͼm">count</span><span>, </span><span class="ͼm">setCount</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼj">0</span><span>);</span><br/><br/><span>  </span><span class="ͼg">const</span><span> </span><span class="ͼm">previousCount</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">usePrevious</span><span>(</span><span class="ͼm">count</span><span>);</span><br/><br/><span>  </span><span class="ͼg">return</span><span> (</span><br/><span>    </span><span class="ͼo"><div></span><br/><span>      </span><span class="ͼo"><h2></span><span>Current: {</span><span class="ͼm">count</span><span>}</span><span class="ͼo"></h2></span><br/><span>      </span><span class="ͼo"><h2></span><span>Previous: {</span><span class="ͼm">previousCount</span><span>}</span><span class="ͼo"></h2></span><br/><br/><span>      </span><span class="ͼo"><button</span><span> </span><span class="ͼn">onClick</span><span class="ͼg">=</span><span>{() => </span><span class="ͼm">setCount</span><span>(</span><span class="ͼm">count</span><span> </span><span class="ͼg">+</span><span> </span><span class="ͼj">1</span><span>)}</span><span class="ͼo">></span><br/><span>        Increment</span><br/><span>      </span><span class="ͼo"></button></span><br/><span>    </span><span class="ͼo"></div></span><br/><span>  );</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔍 3. Step-by-Step Internal Explanation

This is the most important part.

---

# 🔹 Step 1: Creating a Ref

<pre class="overflow-visible! px-0!" data-start="1635" data-end="1679"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">ref</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">useRef</span><span>();</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔍 What `useRef` Actually Does

`useRef` creates:

<pre class="overflow-visible! px-0!" data-start="1739" data-end="1786"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>{</span><br/><span>  </span><span class="ͼo">current</span><span>: </span><span class="ͼm">undefined</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Important properties:

- persists across renders
- mutable
- updating it DOES NOT trigger re-render

This makes it ideal for storing previous values.

---

# 🔹 Step 2: Initial Render

Suppose:

<pre class="overflow-visible! px-0!" data-start="1982" data-end="2014"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">count</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼj">0</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

During render:

<pre class="overflow-visible! px-0!" data-start="2032" data-end="2074"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">return</span><span> </span><span class="ͼm">ref</span><span class="ͼg">.</span><span>current;</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

At this point:

<pre class="overflow-visible! px-0!" data-start="2091" data-end="2139"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">ref</span><span class="ͼg">.</span><span>current </span><span class="ͼg">===</span><span> </span><span class="ͼm">undefined</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

because effect has not run yet.

So UI shows:

<pre class="overflow-visible! px-0!" data-start="2188" data-end="2241"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>Current: 0</span><br/><span>Previous: undefined</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔹 Step 3: Effect Runs After Render

<pre class="overflow-visible! px-0!" data-start="2287" data-end="2363"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>  </span><span class="ͼm">ref</span><span class="ͼg">.</span><span>current </span><span class="ͼg">=</span><span> </span><span class="ͼm">value</span><span>;</span><br/><span>}, [</span><span class="ͼm">value</span><span>]);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

After render commits:

- effect executes
- stores current value into ref

Now:

<pre class="overflow-visible! px-0!" data-start="2444" data-end="2482"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">ref</span><span class="ͼg">.</span><span>current </span><span class="ͼg">=</span><span> </span><span class="ͼj">0</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔹 Step 4: Next Render

User clicks increment.

Now:

<pre class="overflow-visible! px-0!" data-start="2544" data-end="2576"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">count</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼj">1</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Component re-renders.

BUT:

<pre class="overflow-visible! px-0!" data-start="2606" data-end="2640"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">ref</span><span class="ͼg">.</span><span>current</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

still contains:

<pre class="overflow-visible! px-0!" data-start="2658" data-end="2682"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼj">0</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

because effect for new render has not run yet.

So:

<pre class="overflow-visible! px-0!" data-start="2737" data-end="2782"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>Current: 1</span><br/><span>Previous: 0</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Exactly what we wanted.

---

# 🔹 Step 5: Effect Updates Ref Again

After render completes:

<pre class="overflow-visible! px-0!" data-start="2878" data-end="2916"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">ref</span><span class="ͼg">.</span><span>current </span><span class="ͼg">=</span><span> </span><span class="ͼj">1</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Now next render will access:

<pre class="overflow-visible! px-0!" data-start="2947" data-end="2981"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>Previous: 1</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔹 4. Why `useRef` Instead of `useState`?

This is VERY important interview knowledge.

---

# ❌ Wrong Approach Using State

<pre class="overflow-visible! px-0!" data-start="3115" data-end="3181"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> [</span><span class="ͼm">previous</span><span>, </span><span class="ͼm">setPrevious</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>();</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Then:

<pre class="overflow-visible! px-0!" data-start="3190" data-end="3232"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">setPrevious</span><span>(</span><span class="ͼm">value</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔍 Why This is Problematic

Updating state:

- triggers re-render

This creates:

- extra render cycles
- potential infinite loops
- unnecessary complexity

---

# ✅ Why `useRef` is Perfect

`useRef`:

- persists values
- survives renders
- does not trigger rendering

Perfect for:

- previous values
- timers
- DOM references
- mutable containers

---

# 🔹 5. Important Rendering Timeline

Understanding timing is critical.

---

# Render Phase

<pre class="overflow-visible! px-0!" data-start="3685" data-end="3726"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>Component executes</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

During this phase:

- React calculates UI
- effects do NOT run yet

---

# Commit Phase

React updates DOM.

---

# Effect Phase

Now `useEffect` executes:

<pre class="overflow-visible! px-0!" data-start="3884" data-end="3927"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">ref</span><span class="ͼg">.</span><span>current </span><span class="ͼg">=</span><span> </span><span class="ͼm">value</span><span>;</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

This timing is exactly why previous value works.

---

# 🔹 6. Common Mistake #1 — Updating Ref During Render

---

## ❌ Bad Example

<pre class="overflow-visible! px-0!" data-start="4063" data-end="4106"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">ref</span><span class="ͼg">.</span><span>current </span><span class="ͼg">=</span><span> </span><span class="ͼm">value</span><span>;</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

inside component body.

---

# 🔍 Why This Breaks

Render phase should remain:

- pure
- predictable

Mutating refs during render can create:

- inconsistent behavior
- bugs in concurrent rendering

---

# ✅ Correct Approach

Always update refs inside:

- effects
- event handlers

---

# 🔹 7. Common Mistake #2 — Expecting Ref Changes to Re-render UI

---

## ❌ Example

<pre class="overflow-visible! px-0!" data-start="4478" data-end="4518"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">ref</span><span class="ͼg">.</span><span>current </span><span class="ͼg">=</span><span> </span><span class="ͼj">10</span><span>;</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Developers sometimes expect UI update.

---

# 🔍 Why UI Doesn't Update

React re-renders only when:

- state changes
- props change
- context changes

Refs are invisible to React rendering.

---

# 🔹 8. Real-World Use Cases

`usePrevious` is useful for:

- animation comparisons
- detecting prop changes
- form dirty checking
- analytics tracking
- undo/redo systems
- transition detection

---

# 🔹 9. Production-Level Enhanced Version

Sometimes we want initial default value.

---

## Improved Hook

<pre class="overflow-visible! px-0!" data-start="5024" data-end="5212"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">function</span><span> </span><span class="ͼm">usePrevious</span><span>(</span><span class="ͼm">value</span><span>, </span><span class="ͼm">initialValue</span><span>) {</span><br/><span>  </span><span class="ͼg">const</span><span> </span><span class="ͼm">ref</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">useRef</span><span>(</span><span class="ͼm">initialValue</span><span>);</span><br/><br/><span>  </span><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>    </span><span class="ͼm">ref</span><span class="ͼg">.</span><span>current </span><span class="ͼg">=</span><span> </span><span class="ͼm">value</span><span>;</span><br/><span>  }, [</span><span class="ͼm">value</span><span>]);</span><br/><br/><span>  </span><span class="ͼg">return</span><span> </span><span class="ͼm">ref</span><span class="ͼg">.</span><span>current;</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔍 Why This Helps

Instead of:

<pre class="overflow-visible! px-0!" data-start="5252" data-end="5284"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>undefined</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

we can initialize:

<pre class="overflow-visible! px-0!" data-start="5305" data-end="5349"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">usePrevious</span><span>(</span><span class="ͼm">count</span><span>, </span><span class="ͼj">0</span><span>)</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Better UX and predictable behavior.

---

# 🔹 10. Senior-Level Insight

This question is really testing whether you understand:

- React render lifecycle
- mutable vs reactive data
- effect timing
- render purity

Not just hooks syntax.

---

# 🎯 One-Line Summary

> `usePrevious` works by storing values inside a persistent mutable ref after render completion, allowing the next render to access the previous render’s value without triggering additional re-renders.

# WHY useRef is USED?

# 🔹 First Understand What Happens During React Re-render

Consider this component:

<pre class="overflow-visible! px-0!" data-start="476" data-end="689"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">function</span><span> </span><span class="ͼm">Counter</span><span>() {</span><br/><span>  </span><span class="ͼg">let</span><span> </span><span class="ͼm">count</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼj">0</span><span>;</span><br/><br/><span>  </span><span class="ͼg">function</span><span> </span><span class="ͼm">handleClick</span><span>() {</span><br/><span>    </span><span class="ͼm">count</span><span class="ͼg">++</span><span>;</span><br/><span>    </span><span class="ͼm">console</span><span class="ͼg">.</span><span>log(</span><span class="ͼm">count</span><span>);</span><br/><span>  }</span><br/><br/><span>  </span><span class="ͼg">return</span><span> (</span><br/><span>    </span><span class="ͼo"><button</span><span> </span><span class="ͼn">onClick</span><span class="ͼg">=</span><span>{</span><span class="ͼm">handleClick</span><span>}</span><span class="ͼo">></span><br/><span>      Increment</span><br/><span>    </span><span class="ͼo"></button></span><br/><span>  );</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# ❓ What Do Beginners Usually Think?

Many people think:

> `count` variable lives forever inside component.

But this is WRONG.

---

# 🔹 Reality: Component Function Runs Again on Every Render

React component is just a JavaScript function.

Whenever React re-renders:

<pre class="overflow-visible! px-0!" data-start="967" data-end="999"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">Counter</span><span>()</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

runs AGAIN from top to bottom.

---

# 🔍 Imagine This Timeline

---

## Initial Render

React executes:

<pre class="overflow-visible! px-0!" data-start="1107" data-end="1139"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">Counter</span><span>()</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Now:

<pre class="overflow-visible! px-0!" data-start="1147" data-end="1184"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">let</span><span> </span><span class="ͼm">count</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼj">0</span><span>;</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

creates a brand new variable in memory.

UI appears.

---

## Button Click

<pre class="overflow-visible! px-0!" data-start="1262" data-end="1293"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">count</span><span class="ͼg">++</span><span>;</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Now count becomes:

<pre class="overflow-visible! px-0!" data-start="1315" data-end="1339"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>1</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Console prints:

<pre class="overflow-visible! px-0!" data-start="1357" data-end="1381"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>1</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Looks fine.

---

## But What Happens on Next Render?

React re-renders component.

Again executes:

<pre class="overflow-visible! px-0!" data-start="1484" data-end="1516"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">Counter</span><span>()</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

from the beginning.

So this line runs AGAIN:

<pre class="overflow-visible! px-0!" data-start="1565" data-end="1602"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">let</span><span> </span><span class="ͼm">count</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼj">0</span><span>;</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

A NEW variable is created.

Old variable is gone.

---

# 🔴 Very Important Understanding

Every render creates:

- new variables
- new functions
- new closures

unless React specifically preserves them.

---

# 🔹 Then How Does `useState` Work?

Because React stores state OUTSIDE the component function.

React internally does something conceptually like:

<pre class="overflow-visible! px-0!" data-start="1962" data-end="2024"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">ReactInternalStorage</span><span> </span><span class="ͼg">=</span><span> {</span><br/><span>  state: [</span><span class="ͼj">0</span><span>]</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

When component re-renders:

- React gives back stored value.

That’s why state survives renders.

---

# 🔹 Now Let’s Understand `useRef`

---

## Example

<pre class="overflow-visible! px-0!" data-start="2181" data-end="2226"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">ref</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">useRef</span><span>(</span><span class="ͼj">0</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# ❓ What Does `useRef` Return?

It returns an object:

<pre class="overflow-visible! px-0!" data-start="2288" data-end="2327"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>{</span><br/><span>  </span><span class="ͼo">current</span><span>: </span><span class="ͼj">0</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔍 Important Difference

Unlike normal variables:

<pre class="overflow-visible! px-0!" data-start="2387" data-end="2424"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">let</span><span> </span><span class="ͼm">count</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼj">0</span><span>;</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

React preserves this ref object between renders.

---

# 🔹 Think of useRef Like a Box

<pre class="overflow-visible! px-0!" data-start="2514" data-end="2565"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">ref</span><span> </span><span class="ͼg">=</span><span> {</span><br/><span>  current: </span><span class="ͼj">0</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

React stores this box somewhere safe.

On every render:

- React gives SAME box back.

---

# 🔍 This is the Most Important Concept

With normal variables:

<pre class="overflow-visible! px-0!" data-start="2723" data-end="2760"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">let</span><span> </span><span class="ͼm">count</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼj">0</span><span>;</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

new variable created every render.

With `useRef`:

<pre class="overflow-visible! px-0!" data-start="2814" data-end="2859"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">ref</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">useRef</span><span>(</span><span class="ͼj">0</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

same object reused every render.

---

# 🔹 Visual Understanding

---

## First Render

<pre class="overflow-visible! px-0!" data-start="2949" data-end="2994"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">ref</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">useRef</span><span>(</span><span class="ͼj">0</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

React creates:

<pre class="overflow-visible! px-0!" data-start="3012" data-end="3064"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>Memory Box A</span><br/><span>{</span><br/><span>  current: 0</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

## Second Render

React DOES NOT create new object.

It returns SAME object:

<pre class="overflow-visible! px-0!" data-start="3149" data-end="3202"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>Memory Box A</span><br/><span>{</span><br/><span>  current: 0</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

## Third Render

Still same object:

<pre class="overflow-visible! px-0!" data-start="3246" data-end="3298"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>Memory Box A</span><br/><span>{</span><br/><span>  current: 0</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔹 Why Updating `.current` Does NOT Re-render?

This is VERY important.

---

# React Re-rendering Rule

React re-renders when:

- state changes
- props change
- context changes

---

# But Ref Mutation is Invisible to React

Example:

<pre class="overflow-visible! px-0!" data-start="3542" data-end="3582"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">ref</span><span class="ͼg">.</span><span>current </span><span class="ͼg">=</span><span> </span><span class="ͼj">10</span><span>;</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

You are mutating object property.

React sees:

<pre class="overflow-visible! px-0!" data-start="3632" data-end="3676"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>same object reference</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

So React says:

> "Nothing changed."

No re-render happens.

---

# 🔹 Compare with useState

---

## useState

<pre class="overflow-visible! px-0!" data-start="3789" data-end="3825"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">setCount</span><span>(</span><span class="ͼj">10</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

React internally schedules:

- component re-render

because state is reactive.

---

## useRef

<pre class="overflow-visible! px-0!" data-start="3922" data-end="3962"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">ref</span><span class="ͼg">.</span><span>current </span><span class="ͼg">=</span><span> </span><span class="ͼj">10</span><span>;</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

React does NOT care.

No render scheduled.

---

# 🔹 Real Example to Understand Difference

---

## Example

<pre class="overflow-visible! px-0!" data-start="4074" data-end="4530"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">function</span><span> </span><span class="ͼm">Example</span><span>() {</span><br/><span>  </span><span class="ͼg">const</span><span> </span><span class="ͼm">ref</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">useRef</span><span>(</span><span class="ͼj">0</span><span>);</span><br/><span>  </span><span class="ͼg">const</span><span> [</span><span class="ͼm">state</span><span>, </span><span class="ͼm">setState</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼj">0</span><span>);</span><br/><br/><span>  </span><span class="ͼm">console</span><span class="ͼg">.</span><span>log(</span><span class="ͼk">"render"</span><span>);</span><br/><br/><span>  </span><span class="ͼg">return</span><span> (</span><br/><span>    </span><span class="ͼo"><div></span><br/><span>      </span><span class="ͼo"><button</span><br/><span>        </span><span class="ͼn">onClick</span><span class="ͼg">=</span><span>{() => {</span><br/><span>          </span><span class="ͼm">ref</span><span class="ͼg">.</span><span>current</span><span class="ͼg">++</span><span>;</span><br/><span>          </span><span class="ͼm">console</span><span class="ͼg">.</span><span>log(</span><span class="ͼm">ref</span><span class="ͼg">.</span><span>current);</span><br/><span>        }}</span><br/><span>      </span><span class="ͼo">></span><br/><span>        Update Ref</span><br/><span>      </span><span class="ͼo"></button></span><br/><br/><span>      </span><span class="ͼo"><button</span><br/><span>        </span><span class="ͼn">onClick</span><span class="ͼg">=</span><span>{() => {</span><br/><span>          </span><span class="ͼm">setState</span><span>(</span><span class="ͼm">state</span><span> </span><span class="ͼg">+</span><span> </span><span class="ͼj">1</span><span>);</span><br/><span>        }}</span><br/><span>      </span><span class="ͼo">></span><br/><span>        Update State</span><br/><span>      </span><span class="ͼo"></button></span><br/><span>    </span><span class="ͼo"></div></span><br/><span>  );</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔍 What Happens Here?

---

## Clicking "Update Ref"

<pre class="overflow-visible! px-0!" data-start="4593" data-end="4630"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">ref</span><span class="ͼg">.</span><span>current</span><span class="ͼg">++</span><span>;</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

updates value.

Console changes.

BUT:

<pre class="overflow-visible! px-0!" data-start="4671" data-end="4700"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>render</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

does NOT print again.

Because component did not re-render.

---

## Clicking "Update State"

<pre class="overflow-visible! px-0!" data-start="4796" data-end="4840"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">setState</span><span>(</span><span class="ͼm">state</span><span> </span><span class="ͼg">+</span><span> </span><span class="ͼj">1</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

React schedules render.

Console prints:

<pre class="overflow-visible! px-0!" data-start="4883" data-end="4912"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>render</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

again.

---

# 🔹 Why useRef is Perfect for usePrevious

Now let’s connect this to previous question.

---

## Code

<pre class="overflow-visible! px-0!" data-start="5031" data-end="5075"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">ref</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">useRef</span><span>();</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

This ref survives renders.

---

## Effect Runs

<pre class="overflow-visible! px-0!" data-start="5126" data-end="5202"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>  </span><span class="ͼm">ref</span><span class="ͼg">.</span><span>current </span><span class="ͼg">=</span><span> </span><span class="ͼm">value</span><span>;</span><br/><span>}, [</span><span class="ͼm">value</span><span>]);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

After render:

- current value stored into ref

---

## Next Render

Since ref survives:

- old value still exists

So we can access:

<pre class="overflow-visible! px-0!" data-start="5336" data-end="5373"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>previous value</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

That is the entire trick behind `usePrevious`.

---

# 🔹 One Simple Mental Model

---

## `useState`

> "Changing this should update UI."

---

## `useRef`

> "I want to store something between renders, but changing it should NOT update UI."

---

# 🔹 Common Real Uses of useRef

---

## DOM Access

<pre class="overflow-visible! px-0!" data-start="5675" data-end="5723"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">inputRef</span><span class="ͼg">.</span><span>current</span><span class="ͼg">.</span><span>focus();</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

## Timer IDs

<pre class="overflow-visible! px-0!" data-start="5744" data-end="5801"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">timerRef</span><span class="ͼg">.</span><span>current </span><span class="ͼg">=</span><span> </span><span class="ͼm">setTimeout</span><span>(...)</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

## Previous Values

<pre class="overflow-visible! px-0!" data-start="5828" data-end="5884"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">previousValueRef</span><span class="ͼg">.</span><span>current </span><span class="ͼg">=</span><span> </span><span class="ͼm">value</span><span>;</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

## Avoiding Stale Closures

Very common advanced use case.

---

# 🔹 Final Deep Understanding

`useRef` is basically:

- persistent mutable storage
- attached to component instance
- survives renders
- does not trigger rendering

This is why it is fundamentally different from:

- normal variables
- state

---

# 🎯 Ultimate Interview Definition

> `useRef` provides a persistent mutable object whose `.current` property survives component re-renders without causing additional renders when mutated.

# USE REF CODE PRACTISE

```
import React from 'react';
import { useState, useEffect, useRef } from 'react'

function usePrevious(value) {
const ref = useRef()

useEffect(()=>{
  ref.current = value
  console.log("Updated Ref Value", ref.current)
}, [value])
console.log("Current Ref value: ", value)
return ref.current
}

function App() {
  const [count, setCount] = useState(0)
console.log("Render")
  return (
    <div>
      <div>
        <button onClick={() => setCount((count) => count + 1)}>
          count {count}
        </button>
      </div>
      <div>Previous (ref.current): {usePrevious(count) ?? "UNDEFINED"}</div>
      <div>Current (state variable): {count}</div>
    </div>
  )
}

export default App

```

# **Question 8: Why Does React State Update Feel Asynchronous?**

### ❓ Question

**Why does React state not update immediately after calling `setState` or `setCount`? Explain batching, render cycles, closures, and how React schedules updates internally.**

This is one of the most frequently misunderstood React concepts.

A lot of developers memorize:

> “State updates are asynchronous”

without actually understanding:

- what that means,
- why React behaves this way,
- and what is happening internally.

A strong senior engineer should deeply understand this.

---

# 🔹 1. Let’s Start With a Simple Example

<pre class="overflow-visible! px-0!" data-start="613" data-end="869"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">function</span><span> </span><span class="ͼm">Counter</span><span>() {</span><br/><span>  </span><span class="ͼg">const</span><span> [</span><span class="ͼm">count</span><span>, </span><span class="ͼm">setCount</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼj">0</span><span>);</span><br/><br/><span>  </span><span class="ͼg">function</span><span> </span><span class="ͼm">handleClick</span><span>() {</span><br/><span>    </span><span class="ͼm">setCount</span><span>(</span><span class="ͼm">count</span><span> </span><span class="ͼg">+</span><span> </span><span class="ͼj">1</span><span>);</span><br/><br/><span>    </span><span class="ͼm">console</span><span class="ͼg">.</span><span>log(</span><span class="ͼm">count</span><span>);</span><br/><span>  }</span><br/><br/><span>  </span><span class="ͼg">return</span><span> (</span><br/><span>    </span><span class="ͼo"><button</span><span> </span><span class="ͼn">onClick</span><span class="ͼg">=</span><span>{</span><span class="ͼm">handleClick</span><span>}</span><span class="ͼo">></span><br/><span>      Count: {</span><span class="ͼm">count</span><span>}</span><br/><span>    </span><span class="ͼo"></button></span><br/><span>  );</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# ❓ Interview Question

When button is clicked:

What gets printed?

Most beginners expect:

<pre class="overflow-visible! px-0!" data-start="969" data-end="993"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>1</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

But actual output is:

<pre class="overflow-visible! px-0!" data-start="1018" data-end="1042"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>0</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Why?

This is where React rendering understanding becomes important.

---

# 🔹 2. First Understand: React State Does NOT Mutate Variables Directly

This is the biggest misunderstanding.

Developers think:

<pre class="overflow-visible! px-0!" data-start="1251" data-end="1294"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">setCount</span><span>(</span><span class="ͼm">count</span><span> </span><span class="ͼg">+</span><span> </span><span class="ͼj">1</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

means:

<pre class="overflow-visible! px-0!" data-start="1304" data-end="1345"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">count</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">count</span><span> </span><span class="ͼg">+</span><span> </span><span class="ͼj">1</span><span>;</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

But React does NOT work like this.

---

# 🔹 3. What `setCount` Actually Does

`setCount` does NOT immediately change `count`.

Instead it says to React:

> “Please schedule a re-render with new state.”

Very important distinction.

---

# 🔹 4. Step-by-Step Internal Flow

Let’s deeply understand what happens.

---

# Initial Render

React executes component:

<pre class="overflow-visible! px-0!" data-start="1711" data-end="1743"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">Counter</span><span>()</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

At this moment:

<pre class="overflow-visible! px-0!" data-start="1762" data-end="1794"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">count</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼj">0</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

React renders UI:

<pre class="overflow-visible! px-0!" data-start="1815" data-end="1846"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>Count: 0</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# User Clicks Button

Now this function executes:

<pre class="overflow-visible! px-0!" data-start="1904" data-end="1999"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">function</span><span> </span><span class="ͼm">handleClick</span><span>() {</span><br/><span>  </span><span class="ͼm">setCount</span><span>(</span><span class="ͼm">count</span><span> </span><span class="ͼg">+</span><span> </span><span class="ͼj">1</span><span>);</span><br/><br/><span>  </span><span class="ͼm">console</span><span class="ͼg">.</span><span>log(</span><span class="ͼm">count</span><span>);</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Important:

Inside THIS render,

`count` is STILL:

<pre class="overflow-visible! px-0!" data-start="2052" data-end="2076"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>0</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

because this function belongs to current render.

---

# 🔹 5. What Happens When `setCount` Runs?

<pre class="overflow-visible! px-0!" data-start="2177" data-end="2220"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">setCount</span><span>(</span><span class="ͼm">count</span><span> </span><span class="ͼg">+</span><span> </span><span class="ͼj">1</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

becomes:

<pre class="overflow-visible! px-0!" data-start="2232" data-end="2267"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">setCount</span><span>(</span><span class="ͼj">1</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

React internally:

- queues state update
- marks component for re-render

BUT:

React does NOT instantly re-run component.

---

# 🔹 6. Why Console Still Prints Old Value

Immediately after:

<pre class="overflow-visible! px-0!" data-start="2460" data-end="2495"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">setCount</span><span>(</span><span class="ͼj">1</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

this line runs:

<pre class="overflow-visible! px-0!" data-start="2514" data-end="2556"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">console</span><span class="ͼg">.</span><span>log(</span><span class="ͼm">count</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

But remember:

- current render still has old value
- React has NOT re-rendered yet

So console prints:

<pre class="overflow-visible! px-0!" data-start="2662" data-end="2686"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>0</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔹 7. Then When Does New State Appear?

After event handler completes,

React performs re-render.

Now React executes component AGAIN:

<pre class="overflow-visible! px-0!" data-start="2830" data-end="2862"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">Counter</span><span>()</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

This time React provides updated state:

<pre class="overflow-visible! px-0!" data-start="2905" data-end="2937"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">count</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼj">1</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Now UI updates.

---

# 🔹 8. Most Important Mental Model

Each render has its OWN snapshot of state.

This is critical.

---

# Example

Render #1:

<pre class="overflow-visible! px-0!" data-start="3089" data-end="3121"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>count = 0</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Render #2:

<pre class="overflow-visible! px-0!" data-start="3135" data-end="3167"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>count = 1</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Render #3:

<pre class="overflow-visible! px-0!" data-start="3181" data-end="3213"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>count = 2</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Each render creates:

- new variables
- new functions
- new closures

Functions from old render cannot magically see future state.

---

# 🔹 9. This is a JavaScript Closure Concept

React behavior heavily depends on closures.

---

# Example

<pre class="overflow-visible! px-0!" data-start="3458" data-end="3763"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">function</span><span> </span><span class="ͼm">App</span><span>() {</span><br/><span>  </span><span class="ͼg">const</span><span> [</span><span class="ͼm">count</span><span>, </span><span class="ͼm">setCount</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼj">0</span><span>);</span><br/><br/><span>  </span><span class="ͼg">function</span><span> </span><span class="ͼm">log</span><span>() {</span><br/><span>    </span><span class="ͼm">console</span><span class="ͼg">.</span><span>log(</span><span class="ͼm">count</span><span>);</span><br/><span>  }</span><br/><br/><span>  </span><span class="ͼg">return</span><span> (</span><br/><span>    </span><span class="ͼo"><></span><br/><span>      </span><span class="ͼo"><button</span><span> </span><span class="ͼn">onClick</span><span class="ͼg">=</span><span>{() => </span><span class="ͼm">setCount</span><span>(</span><span class="ͼm">count</span><span> </span><span class="ͼg">+</span><span> </span><span class="ͼj">1</span><span>)}</span><span class="ͼo">></span><br/><span>        Increment</span><br/><span>      </span><span class="ͼo"></button></span><br/><br/><span>      </span><span class="ͼo"><button</span><span> </span><span class="ͼn">onClick</span><span class="ͼg">=</span><span>{</span><span class="ͼm">log</span><span>}</span><span class="ͼo">></span><br/><span>        Log</span><br/><span>      </span><span class="ͼo"></button></span><br/><span>    </span><span class="ͼo"></></span><br/><span>  );</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔍 What Happens?

Suppose current render has:

<pre class="overflow-visible! px-0!" data-start="3819" data-end="3851"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>count = 0</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

The `log` function closes over:

<pre class="overflow-visible! px-0!" data-start="3886" data-end="3918"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>count = 0</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

That closure is fixed for that render.

After re-render:

- NEW function created
- NEW closure created

This is fundamental React behavior.

---

# 🔹 10. React Batching

Now let’s understand batching.

---

# Example

<pre class="overflow-visible! px-0!" data-start="4138" data-end="4256"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">function</span><span> </span><span class="ͼm">handleClick</span><span>() {</span><br/><span>  </span><span class="ͼm">setCount</span><span>(</span><span class="ͼm">count</span><span> </span><span class="ͼg">+</span><span> </span><span class="ͼj">1</span><span>);</span><br/><span>  </span><span class="ͼm">setCount</span><span>(</span><span class="ͼm">count</span><span> </span><span class="ͼg">+</span><span> </span><span class="ͼj">1</span><span>);</span><br/><span>  </span><span class="ͼm">setCount</span><span>(</span><span class="ͼm">count</span><span> </span><span class="ͼg">+</span><span> </span><span class="ͼj">1</span><span>);</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# ❓ What Will Final Count Be?

Most people expect:

<pre class="overflow-visible! px-0!" data-start="4315" data-end="4339"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>3</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Actual result:

<pre class="overflow-visible! px-0!" data-start="4357" data-end="4381"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>1</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Why?

---

# 🔹 11. Understanding State Snapshot

Current render has:

<pre class="overflow-visible! px-0!" data-start="4454" data-end="4486"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>count = 0</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

So all three lines become:

<pre class="overflow-visible! px-0!" data-start="4516" data-end="4578"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">setCount</span><span>(</span><span class="ͼj">1</span><span>);</span><br/><span class="ͼm">setCount</span><span>(</span><span class="ͼj">1</span><span>);</span><br/><span class="ͼm">setCount</span><span>(</span><span class="ͼj">1</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

React batches them.

Final state:

<pre class="overflow-visible! px-0!" data-start="4614" data-end="4638"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>1</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔹 12. Correct Solution: Functional Updates

<pre class="overflow-visible! px-0!" data-start="4692" data-end="4798"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">setCount</span><span>(</span><span class="ͼm">prev</span><span> => </span><span class="ͼm">prev</span><span> </span><span class="ͼg">+</span><span> </span><span class="ͼj">1</span><span>);</span><br/><span class="ͼm">setCount</span><span>(</span><span class="ͼm">prev</span><span> => </span><span class="ͼm">prev</span><span> </span><span class="ͼg">+</span><span> </span><span class="ͼj">1</span><span>);</span><br/><span class="ͼm">setCount</span><span>(</span><span class="ͼm">prev</span><span> => </span><span class="ͼm">prev</span><span> </span><span class="ͼg">+</span><span> </span><span class="ͼj">1</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔍 Why This Works

Now React processes updates sequentially:

---

## First Update

<pre class="overflow-visible! px-0!" data-start="4891" data-end="4922"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>prev = 0</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

returns:

<pre class="overflow-visible! px-0!" data-start="4933" data-end="4957"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>1</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

## Second Update

<pre class="overflow-visible! px-0!" data-start="4982" data-end="5013"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>prev = 1</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

returns:

<pre class="overflow-visible! px-0!" data-start="5024" data-end="5048"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>2</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

## Third Update

<pre class="overflow-visible! px-0!" data-start="5072" data-end="5103"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>prev = 2</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

returns:

<pre class="overflow-visible! px-0!" data-start="5114" data-end="5138"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>3</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Final result:

<pre class="overflow-visible! px-0!" data-start="5154" data-end="5178"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>3</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔹 13. Why React Uses Batching

Without batching:

<pre class="overflow-visible! px-0!" data-start="5238" data-end="5301"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">setCount</span><span>(...)</span><br/><span class="ͼm">setName</span><span>(...)</span><br/><span class="ͼm">setTheme</span><span>(...)</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

would cause:

- multiple renders
- poor performance

Batching allows React to:

- combine updates
- render once
- improve efficiency

---

# 🔹 14. React 18 Automatic Batching

Older React only batched inside:

- React events

React 18 batches more aggressively:

- promises
- timeouts
- async callbacks

This improves performance significantly.

---

# 🔹 15. Real Interview Insight

A very strong answer is:

> “State updates are not truly asynchronous in the Promise sense. React queues updates and applies them during the next render cycle. Each render has isolated state snapshots because component functions and closures are recreated on every render.”

This demonstrates actual understanding.

---

# 🔹 16. Common Beginner Mistake

---

## ❌ Bad Pattern

<pre class="overflow-visible! px-0!" data-start="6062" data-end="6126"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">setCount</span><span>(</span><span class="ͼm">count</span><span> </span><span class="ͼg">+</span><span> </span><span class="ͼj">1</span><span>);</span><br/><span class="ͼm">setCount</span><span>(</span><span class="ͼm">count</span><span> </span><span class="ͼg">+</span><span> </span><span class="ͼj">1</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Expecting incremental updates.

---

# ✅ Better

<pre class="overflow-visible! px-0!" data-start="6177" data-end="6255"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">setCount</span><span>(</span><span class="ͼm">prev</span><span> => </span><span class="ͼm">prev</span><span> </span><span class="ͼg">+</span><span> </span><span class="ͼj">1</span><span>);</span><br/><span class="ͼm">setCount</span><span>(</span><span class="ͼm">prev</span><span> => </span><span class="ͼm">prev</span><span> </span><span class="ͼg">+</span><span> </span><span class="ͼj">1</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔹 17. Real-World Importance

Understanding this helps avoid:

- stale state bugs
- race conditions
- incorrect effects
- broken async logic
- rendering confusion

This knowledge becomes critical in:

- complex dashboards
- websocket apps
- collaborative UIs
- high-frequency updates

---

# 🎯 Ultimate Mental Model

React state updates work like:

> “Requesting React to render the component again with new data,”

NOT:

> “Immediately mutating variables.”

---

# 🎯 One-Line Summary

> React state updates appear asynchronous because `setState` schedules future renders rather than immediately mutating current render variables, and each render operates with its own isolated snapshot of state and closures.

### This is exactly where **Senior Frontend interviews** become different from mid-level interviews.

Junior/mid interviews ask:

> “Why does state update asynchronously?”

Senior interviews ask:

> “Tell me about a production issue caused by stale state or render timing.”

At your experience level, interviewers expect:

- practical debugging ability,
- render-cycle understanding,
- async coordination knowledge,
- and architectural thinking.

Below are some very realistic interview scenarios based on the previous concept.

---

# 🔹 Scenario 1: Double Click Increment Bug

---

## ❓ Interview Scenario

A developer writes:

<pre class="overflow-visible! px-0!" data-start="645" data-end="899"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">function</span><span> </span><span class="ͼm">Counter</span><span>() {</span><br/><span>  </span><span class="ͼg">const</span><span> [</span><span class="ͼm">count</span><span>, </span><span class="ͼm">setCount</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼj">0</span><span>);</span><br/><br/><span>  </span><span class="ͼg">function</span><span> </span><span class="ͼm">incrementTwice</span><span>() {</span><br/><span>    </span><span class="ͼm">setCount</span><span>(</span><span class="ͼm">count</span><span> </span><span class="ͼg">+</span><span> </span><span class="ͼj">1</span><span>);</span><br/><span>    </span><span class="ͼm">setCount</span><span>(</span><span class="ͼm">count</span><span> </span><span class="ͼg">+</span><span> </span><span class="ͼj">1</span><span>);</span><br/><span>  }</span><br/><br/><span>  </span><span class="ͼg">return</span><span> (</span><br/><span>    </span><span class="ͼo"><button</span><span> </span><span class="ͼn">onClick</span><span class="ͼg">=</span><span>{</span><span class="ͼm">incrementTwice</span><span>}</span><span class="ͼo">></span><br/><span>      {</span><span class="ͼm">count</span><span>}</span><br/><span>    </span><span class="ͼo"></button></span><br/><span>  );</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

The expectation:

<pre class="overflow-visible! px-0!" data-start="918" data-end="946"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>0 → 2</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Actual result:

<pre class="overflow-visible! px-0!" data-start="963" data-end="991"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>0 → 1</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Explain why this happens and fix it.

---

# ✅ What Interviewer Wants

They want to test:

- render snapshots
- batching
- closure understanding

---

# ✅ Correct Explanation

Both updates use SAME render snapshot.

Current render has:

<pre class="overflow-visible! px-0!" data-start="1229" data-end="1261"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>count = 0</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

So both lines become:

<pre class="overflow-visible! px-0!" data-start="1286" data-end="1334"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">setCount</span><span>(</span><span class="ͼj">1</span><span>);</span><br/><span class="ͼm">setCount</span><span>(</span><span class="ͼj">1</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

React batches them.

Final value:

<pre class="overflow-visible! px-0!" data-start="1370" data-end="1394"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>1</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# ✅ Correct Fix

<pre class="overflow-visible! px-0!" data-start="1418" data-end="1496"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">setCount</span><span>(</span><span class="ͼm">prev</span><span> => </span><span class="ͼm">prev</span><span> </span><span class="ͼg">+</span><span> </span><span class="ͼj">1</span><span>);</span><br/><span class="ͼm">setCount</span><span>(</span><span class="ͼm">prev</span><span> => </span><span class="ͼm">prev</span><span> </span><span class="ͼg">+</span><span> </span><span class="ͼj">1</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Now React processes sequentially:

- 0 → 1
- 1 → 2

---

# 🔥 Senior-Level Insight

This problem commonly appears in:

- counters
- cart quantities
- websocket updates
- optimistic UI

---

# 🔹 Scenario 2: Stale State Inside setTimeout

---

## ❓ Interview Scenario

<pre class="overflow-visible! px-0!" data-start="1764" data-end="2130"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">function</span><span> </span><span class="ͼm">App</span><span>() {</span><br/><span>  </span><span class="ͼg">const</span><span> [</span><span class="ͼm">count</span><span>, </span><span class="ͼm">setCount</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼj">0</span><span>);</span><br/><br/><span>  </span><span class="ͼg">function</span><span> </span><span class="ͼm">handleClick</span><span>() {</span><br/><span>    </span><span class="ͼm">setTimeout</span><span>(() => {</span><br/><span>      </span><span class="ͼm">console</span><span class="ͼg">.</span><span>log(</span><span class="ͼm">count</span><span>);</span><br/><span>    }, </span><span class="ͼj">3000</span><span>);</span><br/><span>  }</span><br/><br/><span>  </span><span class="ͼg">return</span><span> (</span><br/><span>    </span><span class="ͼo"><></span><br/><span>      </span><span class="ͼo"><button</span><span> </span><span class="ͼn">onClick</span><span class="ͼg">=</span><span>{() => </span><span class="ͼm">setCount</span><span>(</span><span class="ͼm">count</span><span> </span><span class="ͼg">+</span><span> </span><span class="ͼj">1</span><span>)}</span><span class="ͼo">></span><br/><span>        Increment</span><br/><span>      </span><span class="ͼo"></button></span><br/><br/><span>      </span><span class="ͼo"><button</span><span> </span><span class="ͼn">onClick</span><span class="ͼg">=</span><span>{</span><span class="ͼm">handleClick</span><span>}</span><span class="ͼo">></span><br/><span>        Log Later</span><br/><span>      </span><span class="ͼo"></button></span><br/><span>    </span><span class="ͼo"></></span><br/><span>  );</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Suppose:

1. count = 0
2. Click "Log Later"
3. Increment count to 5 before timeout finishes

What prints?

---

# ✅ Actual Output

<pre class="overflow-visible! px-0!" data-start="2262" data-end="2286"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>0</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

NOT:

<pre class="overflow-visible! px-0!" data-start="2293" data-end="2317"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>5</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# ✅ Why?

Because timeout callback closes over OLD render.

When `handleClick` ran:

<pre class="overflow-visible! px-0!" data-start="2408" data-end="2440"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>count = 0</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

That closure is preserved.

Even future renders cannot change old closure values.

---

# 🔥 This is a VERY Common Production Bug

Appears in:

- polling
- delayed actions
- analytics
- websocket handlers
- debounced search
- retry logic

---

# ✅ Real Fix Using useRef

<pre class="overflow-visible! px-0!" data-start="2712" data-end="2889"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">countRef</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">useRef</span><span>(</span><span class="ͼm">count</span><span>);</span><br/><br/><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>  </span><span class="ͼm">countRef</span><span class="ͼg">.</span><span>current </span><span class="ͼg">=</span><span> </span><span class="ͼm">count</span><span>;</span><br/><span>}, [</span><span class="ͼm">count</span><span>]);</span><br/><br/><span class="ͼm">setTimeout</span><span>(() => {</span><br/><span>  </span><span class="ͼm">console</span><span class="ͼg">.</span><span>log(</span><span class="ͼm">countRef</span><span class="ͼg">.</span><span>current);</span><br/><span>}, </span><span class="ͼj">3000</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔍 Why This Works

Refs are mutable containers.

Closures always access latest:

<pre class="overflow-visible! px-0!" data-start="2978" data-end="3017"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">countRef</span><span class="ͼg">.</span><span>current</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

instead of stale render variable.

---

# 🔹 Scenario 3: API Request Uses Old Search Query

---

## ❓ Interview Scenario

<pre class="overflow-visible! px-0!" data-start="3141" data-end="3329"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">function</span><span> </span><span class="ͼm">Search</span><span>() {</span><br/><span>  </span><span class="ͼg">const</span><span> [</span><span class="ͼm">query</span><span>, </span><span class="ͼm">setQuery</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼk">""</span><span>);</span><br/><br/><span>  </span><span class="ͼg">function</span><span> </span><span class="ͼm">handleSearch</span><span>() {</span><br/><span>    </span><span class="ͼm">setTimeout</span><span>(() => {</span><br/><span>      </span><span class="ͼm">fetch</span><span>(</span><span class="ͼk">`/api?q=</span><span>${</span><span class="ͼm">query</span><span>}</span><span class="ͼk">`</span><span>);</span><br/><span>    }, </span><span class="ͼj">1000</span><span>);</span><br/><span>  }</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

User:

1. types`"react"`
2. quickly changes to`"redux"`

API still sends:

<pre class="overflow-visible! px-0!" data-start="3406" data-end="3434"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>react</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Why?

---

# ✅ Explanation

Timeout callback captured OLD closure.

At timeout creation:

<pre class="overflow-visible! px-0!" data-start="3525" data-end="3563"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>query = "react"</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Closure remains fixed.

---

# 🔥 Real Production Impact

This causes:

- stale search results
- inconsistent UI
- race conditions
- incorrect analytics

---

# 🔹 Scenario 4: State Logging Confusion

---

## ❓ Interview Scenario

<pre class="overflow-visible! px-0!" data-start="3795" data-end="3992"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">function</span><span> </span><span class="ͼm">App</span><span>() {</span><br/><span>  </span><span class="ͼg">const</span><span> [</span><span class="ͼm">user</span><span>, </span><span class="ͼm">setUser</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼj">null</span><span>);</span><br/><br/><span>  </span><span class="ͼg">async</span><span> </span><span class="ͼg">function</span><span> </span><span class="ͼm">fetchUser</span><span>() {</span><br/><span>    </span><span class="ͼg">const</span><span> </span><span class="ͼm">data</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼg">await</span><span> </span><span class="ͼm">apiCall</span><span>();</span><br/><br/><span>    </span><span class="ͼm">setUser</span><span>(</span><span class="ͼm">data</span><span>);</span><br/><br/><span>    </span><span class="ͼm">console</span><span class="ͼg">.</span><span>log(</span><span class="ͼm">user</span><span>);</span><br/><span>  }</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Developer expects:

<pre class="overflow-visible! px-0!" data-start="4013" data-end="4044"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>new user</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

but gets:

<pre class="overflow-visible! px-0!" data-start="4056" data-end="4083"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>null</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Why?

---

# ✅ Explanation

Current render still has old value.

`setUser(data)` schedules future render.

It does NOT mutate:

<pre class="overflow-visible! px-0!" data-start="4212" data-end="4239"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">user</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

inside current function execution.

---

# ✅ Correct Pattern

Use effect:

<pre class="overflow-visible! px-0!" data-start="4316" data-end="4389"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>  </span><span class="ͼm">console</span><span class="ͼg">.</span><span>log(</span><span class="ͼm">user</span><span>);</span><br/><span>}, [</span><span class="ͼm">user</span><span>]);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Now effect runs AFTER render with updated state.

---

# 🔹 Scenario 5: Infinite useEffect Loop

---

## ❓ Interview Scenario

<pre class="overflow-visible! px-0!" data-start="4518" data-end="4594"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>  </span><span class="ͼm">setCount</span><span>(</span><span class="ͼm">count</span><span> </span><span class="ͼg">+</span><span> </span><span class="ͼj">1</span><span>);</span><br/><span>}, [</span><span class="ͼm">count</span><span>]);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Why does app crash?

---

# ✅ What Happens?

---

## Initial Render

<pre class="overflow-visible! px-0!" data-start="4665" data-end="4697"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>count = 0</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Effect runs:

<pre class="overflow-visible! px-0!" data-start="4712" data-end="4746"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">setCount</span><span>(</span><span class="ͼj">1</span><span>)</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Triggers re-render.

---

## Next Render

<pre class="overflow-visible! px-0!" data-start="4790" data-end="4822"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>count = 1</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Dependency changed again.

Effect runs again:

<pre class="overflow-visible! px-0!" data-start="4870" data-end="4904"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">setCount</span><span>(</span><span class="ͼj">2</span><span>)</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Infinite cycle begins.

---

# 🔥 Real Interview Expectation

Senior engineers should identify:

- render loop
- effect dependency problem
- state synchronization issue

immediately.

---

# 🔹 Scenario 6: Real Architect-Level Scenario — WebSocket Updates Lost

---

## ❓ Interview Scenario

<pre class="overflow-visible! px-0!" data-start="5197" data-end="5290"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">socket</span><span class="ͼg">.</span><span>on(</span><span class="ͼk">"message"</span><span>, (</span><span class="ͼm">msg</span><span>) => {</span><br/><span>  </span><span class="ͼm">setMessages</span><span>([...</span><span class="ͼm">messages</span><span>, </span><span class="ͼm">msg</span><span>]);</span><br/><span>});</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Sometimes messages disappear.

Why?

---

# ✅ Root Problem

WebSocket callback captures stale:

<pre class="overflow-visible! px-0!" data-start="5388" data-end="5419"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>messages</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Older callbacks use older arrays.

---

# ✅ Correct Fix

<pre class="overflow-visible! px-0!" data-start="5478" data-end="5537"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">setMessages</span><span>(</span><span class="ͼm">prev</span><span> => [...</span><span class="ͼm">prev</span><span>, </span><span class="ͼm">msg</span><span>]);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Now React always provides latest state.

---

# 🔥 This is VERY Common in Real Apps

Especially:

- chats
- notifications
- collaborative editors
- trading dashboards

---

# 🔹 Scenario 7: Multiple Async Requests Overwriting State

---

## ❓ Interview Scenario

User searches:

<pre class="overflow-visible! px-0!" data-start="5816" data-end="5844"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>react</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Then quickly:

<pre class="overflow-visible! px-0!" data-start="5860" data-end="5888"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>redux</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

But older response arrives later and overwrites UI.

---

# ✅ This Happens Because

Async operations complete out of order.

Not directly React issue,

but deeply related to:

- render timing
- stale closures
- async state updates

---

# ✅ Real Solutions

- AbortController
- request versioning
- React Query cancellation
- stale request guards

---

# 🔹 What Senior Interviewers Really Evaluate

These scenarios test whether you understand:

- render lifecycle
- closures
- async behavior
- batching
- stale state
- concurrent rendering concepts

NOT just hook syntax.

---

# 🎯 Strong Senior-Level Summary

A very strong answer in interviews:

> “Most complex React bugs are not caused by JSX or hooks APIs themselves, but by misunderstanding render snapshots, closures, and asynchronous update scheduling.”

# **Question 9: Explain React Fiber Architecture**

### ❓ Question

**What is React Fiber? Why did React introduce Fiber architecture, and how does it improve rendering performance and user experience?**

This is a very strong **Senior Frontend / Architect-level** React question.

Interviewers ask this to evaluate whether you understand:

- how React works internally,
- rendering scheduling,
- UI responsiveness,
- concurrent rendering,
- and modern React architecture.

You are NOT expected to explain React source code line-by-line.

But you ARE expected to understand:

- the problem Fiber solved,
- how rendering changed,
- and its real-world impact.

---

# 🔹 1. First Understand the Problem in Old React

Before Fiber (older React versions), React rendering worked in a very synchronous way.

---

# 🔍 Old Rendering Model

Suppose React starts rendering a large tree:

<pre class="overflow-visible! px-0!" data-start="878" data-end="997"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span><App></span><br/><span>   <Dashboard></span><br/><span>      <Sidebar /></span><br/><span>      <Table /></span><br/><span>      <Charts /></span><br/><span>      <Filters /></span><br/><span></App></span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

React would:

1. start rendering
2. continue until entire tree finished

WITHOUT stopping.

---

# 🔴 Problem

JavaScript runs on a single thread.

So while React was rendering:

- browser could not respond
- clicks could not process
- animations could freeze
- scrolling could lag

Large updates blocked UI.

---

# 🔥 Real Production Problem

Imagine:

- huge dashboard
- 5000-row table
- expensive charts
- typing in search box

If rendering takes:

<pre class="overflow-visible! px-0!" data-start="1448" data-end="1476"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>200ms</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

browser becomes unresponsive.

User experiences:

- lag
- typing delay
- frozen UI

---

# 🔹 2. Why This Happened

Because old React rendering was:

<pre class="overflow-visible! px-0!" data-start="1627" data-end="1681"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>synchronous + non-interruptible</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Once rendering started:

- React could not pause
- could not prioritize
- could not cancel work

This was the core limitation.

---

# 🔹 3. React Needed Smarter Scheduling

React team wanted ability to:

- pause rendering
- split rendering into chunks
- prioritize important updates
- resume work later

This led to:

# ✅ React Fiber

---

# 🔹 4. What is React Fiber?

---

# ✅ Simple Definition

> Fiber is React’s reimplementation of the reconciliation algorithm that allows rendering work to be split into smaller units and scheduled intelligently.

---

# 🔍 Simpler Mental Model

Before Fiber:

<pre class="overflow-visible! px-0!" data-start="2282" data-end="2336"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>"Finish everything immediately"</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

After Fiber:

<pre class="overflow-visible! px-0!" data-start="2352" data-end="2435"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>"Do rendering in small chunks and prioritize important work"</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔹 5. Think of Fiber Like Task Scheduling

Imagine browser work queue:

<pre class="overflow-visible! px-0!" data-start="2516" data-end="2597"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>- User typing</span><br/><span>- Button click</span><br/><span>- Animation</span><br/><span>- React rendering</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Fiber allows React to:

- cooperate with browser
- yield control back
- continue later

This keeps UI responsive.

---

# 🔹 6. Important Concept — Interruptible Rendering

This is the HEART of Fiber.

---

# Without Fiber

<pre class="overflow-visible! px-0!" data-start="2822" data-end="2866"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>Render everything NOW</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Blocking.

---

# With Fiber

React can:

1. render part of tree
2. pause
3. let browser handle user input
4. continue rendering later

---

# 🔍 Real-World Analogy

Without Fiber:

<pre class="overflow-visible! px-0!" data-start="3049" data-end="3121"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>One person blocks entire road until work finishes</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

With Fiber:

<pre class="overflow-visible! px-0!" data-start="3136" data-end="3197"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>Traffic allowed between work intervals</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Much smoother UX.

---

# 🔹 7. What is a Fiber Node?

Each React element becomes a Fiber object internally.

---

# Example

<pre class="overflow-visible! px-0!" data-start="3325" data-end="3389"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼo"><App></span><br/><span>  </span><span class="ͼo"><Header</span><span> </span><span class="ͼo">/></span><br/><span>  </span><span class="ͼo"><Dashboard</span><span> </span><span class="ͼo">/></span><br/><span class="ͼo"></App></span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Internally becomes linked Fiber nodes.

Each node stores:

- component type
- props
- state
- child/sibling relationships
- pending work info

---

# 🔍 Why This Matters

React can now process:

- one Fiber node at a time
- instead of whole tree together

This enables:

- pausing
- prioritization
- resuming

---

# 🔹 8. Fiber Enables Priorities

Not all updates are equally important.

---

# Example

Typing input:

<pre class="overflow-visible! px-0!" data-start="3807" data-end="3843"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>HIGH priority</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Analytics update:

<pre class="overflow-visible! px-0!" data-start="3863" data-end="3898"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>LOW priority</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Old React:

- processed both equally

Fiber:

- prioritizes user interactions

This dramatically improves perceived performance.

---

# 🔹 9. Example Scenario

Suppose user types in search input:

<pre class="overflow-visible! px-0!" data-start="4096" data-end="4128"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼo"><input</span><span> </span><span class="ͼo">/></span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

At same time:

- huge dashboard re-renders

Without Fiber:

- typing lags

With Fiber:

- typing gets priority
- background rendering deferred

Much smoother experience.

---

# 🔹 10. Fiber Introduced Two Phases

Very important interview concept.

---

# Phase 1: Render Phase

React:

- calculates changes
- builds work tree
- can pause/interupt

This phase is:

<pre class="overflow-visible! px-0!" data-start="4490" data-end="4526"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>interruptible</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# Phase 2: Commit Phase

React:

- updates real DOM
- runs effects

This phase is:

<pre class="overflow-visible! px-0!" data-start="4615" data-end="4649"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>synchronous</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

because DOM mutations must stay consistent.

---

# 🔍 Important Understanding

Fiber makes:

<pre class="overflow-visible! px-0!" data-start="4744" data-end="4793"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>render phase interruptible</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

NOT commit phase.

This distinction is important.

---

# 🔹 11. Fiber Enables Concurrent Features

Modern React features depend on Fiber.

---

# Examples

- Suspense
- `useTransition`
- Concurrent rendering
- Selective hydration
- Streaming SSR

All possible because Fiber supports scheduling.

---

# 🔹 12. Example — useTransition

<pre class="overflow-visible! px-0!" data-start="5131" data-end="5207"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> [</span><span class="ͼm">isPending</span><span>, </span><span class="ͼm">startTransition</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useTransition</span><span>();</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

React can now:

- treat updates as low priority
- keep urgent UI responsive

Fiber scheduling makes this possible.

---

# 🔹 13. Important Clarification

Fiber does NOT make rendering magically faster.

This is a very common misunderstanding.

---

# ❌ Wrong Understanding

<pre class="overflow-visible! px-0!" data-start="5483" data-end="5530"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>Fiber = faster rendering</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Not exactly.

---

# ✅ Correct Understanding

Fiber makes rendering:

- interruptible
- schedulable
- prioritizable

Result:

<pre class="overflow-visible! px-0!" data-start="5656" data-end="5700"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>better responsiveness</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

even if total work amount remains same.

---

# 🔹 14. Real-World Impact of Fiber

Fiber significantly improved:

- typing responsiveness
- animations
- concurrent UI updates
- perceived performance
- large app scalability

Especially important in:

- dashboards
- editors
- data-heavy apps
- mobile devices

---

# 🔹 15. Architect-Level Insight

Modern frontend performance is not only about:

<pre class="overflow-visible! px-0!" data-start="6095" data-end="6135"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>"doing less work"</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

but also:

<pre class="overflow-visible! px-0!" data-start="6147" data-end="6198"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>"doing important work first"</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Fiber enables this philosophy.

---

# 🔹 16. Common Interview Follow-Up Questions

After Fiber, interviewers may ask:

- concurrent rendering
- Suspense
- hydration
- reconciliation
- render vs commit phase
- useTransition
- priority scheduling

These are connected concepts.

---

# 🔹 17. Very Strong Senior-Level Answer

A strong architect-level statement:

> “Fiber transformed React from a purely synchronous rendering engine into a cooperative scheduling system capable of prioritizing user experience and enabling concurrent rendering features.”

This sounds very strong in interviews because it reflects conceptual understanding.

---

# 🎯 One-Line Summary

> React Fiber is a reimplementation of React’s reconciliation engine that breaks rendering work into smaller interruptible units, allowing React to prioritize urgent updates and keep applications responsive

# **Question 10: Build a React `useDebounce` Custom Hook**

### ❓ Question

**Implement a reusable `useDebounce` custom hook in React. Explain how it works internally, why cleanup is important, and how debouncing differs from throttling.**

This is a very practical senior-level React interview question because it tests:

- hooks understanding
- effect lifecycle
- closures
- timers
- cleanup handling
- reusable hook design
- frontend performance optimization

This is also a very real production use case.

---

# 🔹 1. First Understand the Problem

Imagine a search input:

<pre class="overflow-visible! px-0!" data-start="578" data-end="634"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼo"><input</span><span> </span><span class="ͼn">onChange</span><span class="ͼg">=</span><span>{</span><span class="ͼm">handleSearch</span><span>} </span><span class="ͼo">/></span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

User types:

<pre class="overflow-visible! px-0!" data-start="649" data-end="677"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>react</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Browser fires events:

<pre class="overflow-visible! px-0!" data-start="702" data-end="744"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>r</span><br/><span>re</span><br/><span>rea</span><br/><span>reac</span><br/><span>react</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

If every keystroke triggers API requests:

<pre class="overflow-visible! px-0!" data-start="789" data-end="823"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>5 API calls</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Problems:

- unnecessary backend load
- laggy UI
- excessive rendering
- race conditions
- wasted bandwidth

This becomes a serious scalability issue in large products.

---

# 🔹 2. What is Debouncing?

Debouncing means:

> “Delay execution until the user stops triggering the event for a specified duration.”

Example:

- user keeps typing
- timer keeps resetting
- action executes only after user pauses

---

# 🔹 3. Goal of Custom Hook

Instead of rewriting debounce logic repeatedly:

<pre class="overflow-visible! px-0!" data-start="1314" data-end="1351"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">useEffect</span><span>(...)</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

inside every component,

we build reusable abstraction:

<pre class="overflow-visible! px-0!" data-start="1409" data-end="1479"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">debouncedValue</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">useDebounce</span><span>(</span><span class="ͼm">value</span><span>, </span><span class="ͼj">500</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

This improves:

- reusability
- readability
- separation of concerns

---

# ✅ 4. Implementation

<pre class="overflow-visible! px-0!" data-start="1578" data-end="1955"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">import</span><span> { </span><span class="ͼm">useEffect</span><span>, </span><span class="ͼm">useState</span><span> } </span><span class="ͼg">from</span><span> </span><span class="ͼk">"react"</span><span>;</span><br/><br/><span class="ͼg">function</span><span> </span><span class="ͼm">useDebounce</span><span>(</span><span class="ͼm">value</span><span>, </span><span class="ͼm">delay</span><span>) {</span><br/><span>  </span><span class="ͼg">const</span><span> [</span><span class="ͼm">debouncedValue</span><span>, </span><span class="ͼm">setDebouncedValue</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼm">value</span><span>);</span><br/><br/><span>  </span><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>    </span><span class="ͼg">const</span><span> </span><span class="ͼm">timer</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">setTimeout</span><span>(() => {</span><br/><span>      </span><span class="ͼm">setDebouncedValue</span><span>(</span><span class="ͼm">value</span><span>);</span><br/><span>    }, </span><span class="ͼm">delay</span><span>);</span><br/><br/><span>    </span><span class="ͼg">return</span><span> () => {</span><br/><span>      </span><span class="ͼm">clearTimeout</span><span>(</span><span class="ͼm">timer</span><span>);</span><br/><span>    };</span><br/><span>  }, [</span><span class="ͼm">value</span><span>, </span><span class="ͼm">delay</span><span>]);</span><br/><br/><span>  </span><span class="ͼg">return</span><span> </span><span class="ͼm">debouncedValue</span><span>;</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔹 5. Usage Example

<pre class="overflow-visible! px-0!" data-start="1985" data-end="2424"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">function</span><span> </span><span class="ͼm">SearchComponent</span><span>() {</span><br/><span>  </span><span class="ͼg">const</span><span> [</span><span class="ͼm">query</span><span>, </span><span class="ͼm">setQuery</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼk">""</span><span>);</span><br/><br/><span>  </span><span class="ͼg">const</span><span> </span><span class="ͼm">debouncedQuery</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">useDebounce</span><span>(</span><span class="ͼm">query</span><span>, </span><span class="ͼj">500</span><span>);</span><br/><br/><span>  </span><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>    </span><span class="ͼg">if</span><span> (</span><span class="ͼg">!</span><span class="ͼm">debouncedQuery</span><span>) </span><span class="ͼg">return</span><span>;</span><br/><br/><span>    </span><span class="ͼm">console</span><span class="ͼg">.</span><span>log(</span><span class="ͼk">"API Call:"</span><span>, </span><span class="ͼm">debouncedQuery</span><span>);</span><br/><br/><span>    </span><span class="ͼe">// fetchData(debouncedQuery)</span><br/><span>  }, [</span><span class="ͼm">debouncedQuery</span><span>]);</span><br/><br/><span>  </span><span class="ͼg">return</span><span> (</span><br/><span>    </span><span class="ͼo"><input</span><br/><span>      </span><span class="ͼn">value</span><span class="ͼg">=</span><span>{</span><span class="ͼm">query</span><span>}</span><br/><span>      </span><span class="ͼn">onChange</span><span class="ͼg">=</span><span>{(</span><span class="ͼm">e</span><span>) => </span><span class="ͼm">setQuery</span><span>(</span><span class="ͼm">e</span><span class="ͼg">.</span><span>target</span><span class="ͼg">.</span><span>value)}</span><br/><span>      </span><span class="ͼn">placeholder</span><span class="ͼg">=</span><span class="ͼk">"Search..."</span><br/><span>    </span><span class="ͼo">/></span><br/><span>  );</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔍 6. Deep Step-by-Step Explanation

This is the most important part.

---

# Step 1 — Initial Render

Suppose initially:

<pre class="overflow-visible! px-0!" data-start="2556" data-end="2589"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>query = ""</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Component renders.

Hook executes:

<pre class="overflow-visible! px-0!" data-start="2627" data-end="2670"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">useDebounce</span><span>(</span><span class="ͼk">""</span><span>, </span><span class="ͼj">500</span><span>)</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Inside hook:

<pre class="overflow-visible! px-0!" data-start="2686" data-end="2769"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> [</span><span class="ͼm">debouncedValue</span><span>, </span><span class="ͼm">setDebouncedValue</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼm">value</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

So initially:

<pre class="overflow-visible! px-0!" data-start="2786" data-end="2828"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>debouncedValue = ""</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# Step 2 — User Types "r"

Input change fires:

<pre class="overflow-visible! px-0!" data-start="2883" data-end="2919"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">setQuery</span><span>(</span><span class="ͼk">"r"</span><span>)</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

React schedules re-render.

Now:

<pre class="overflow-visible! px-0!" data-start="2954" data-end="2988"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>query = "r"</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Component re-renders.

Hook runs again with updated value.

---

# Step 3 — Effect Runs

<pre class="overflow-visible! px-0!" data-start="3079" data-end="3119"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">useEffect</span><span>(() => {</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

runs because dependency changed:

<pre class="overflow-visible! px-0!" data-start="3155" data-end="3192"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>[</span><span class="ͼm">value</span><span>, </span><span class="ͼm">delay</span><span>]</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔍 What Happens Inside Effect?

React creates timer:

<pre class="overflow-visible! px-0!" data-start="3255" data-end="3349"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">timer</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">setTimeout</span><span>(() => {</span><br/><span>  </span><span class="ͼm">setDebouncedValue</span><span>(</span><span class="ͼm">value</span><span>);</span><br/><span>}, </span><span class="ͼm">delay</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

This means:

> “Wait 500ms. If nothing changes, update debounced value.”

At this moment:

- API is NOT called yet
- only timer is scheduled

---

# 🔹 7. User Types Again Before 500ms

Suppose user types quickly:

<pre class="overflow-visible! px-0!" data-start="3565" data-end="3590"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>re</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

before timer completes.

Now:

<pre class="overflow-visible! px-0!" data-start="3622" data-end="3659"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">setQuery</span><span>(</span><span class="ͼk">"re"</span><span>)</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

triggers another render.

---

# 🔍 Important React Behavior

Before running new effect,

React first runs cleanup from previous effect.

This cleanup executes:

<pre class="overflow-visible! px-0!" data-start="3822" data-end="3865"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">clearTimeout</span><span>(</span><span class="ͼm">timer</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔍 Why Cleanup is Critical

Without cleanup:

- previous timer continues running
- old API requests execute
- debounce breaks completely

You would accidentally trigger:

<pre class="overflow-visible! px-0!" data-start="4043" data-end="4080"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>r</span><br/><span>re</span><br/><span>rea</span><br/><span>react</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

all requests.

Cleanup ensures:

- old timers are cancelled
- only latest timer survives

This is the heart of debouncing.

---

# 🔹 8. Final Typing Stops

Suppose user stops at:

<pre class="overflow-visible! px-0!" data-start="4262" data-end="4290"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>react</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Now:

- no more typing occurs
- timer completes after 500ms

This executes:

<pre class="overflow-visible! px-0!" data-start="4368" data-end="4417"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">setDebouncedValue</span><span>(</span><span class="ͼk">"react"</span><span>)</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Now debounced value updates.

---

# 🔹 9. API Effect Runs

This effect:

<pre class="overflow-visible! px-0!" data-start="4493" data-end="4599"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>  </span><span class="ͼm">console</span><span class="ͼg">.</span><span>log(</span><span class="ͼk">"API Call:"</span><span>, </span><span class="ͼm">debouncedQuery</span><span>);</span><br/><span>}, [</span><span class="ͼm">debouncedQuery</span><span>]);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

runs ONLY ONCE:

<pre class="overflow-visible! px-0!" data-start="4618" data-end="4656"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>API Call: react</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Exactly what we wanted.

---

# 🔹 10. Why Separate Immediate State and Debounced State?

Very important architecture concept.

We maintain TWO states:

| State            | Purpose              |
| ---------------- | -------------------- |
| `query`          | immediate typing     |
| `debouncedQuery` | delayed stable value |

---

# 🔍 Why This Matters

Without separation:

- input would lag
- typing experience becomes bad

User should see typing instantly,

but expensive operations should delay.

This separation creates smooth UX.

---

# 🔹 11. Common Beginner Mistake

---

## ❌ Wrong Implementation

<pre class="overflow-visible! px-0!" data-start="5197" data-end="5304"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">onChange</span><span class="ͼg">=</span><span>{(</span><span class="ͼm">e</span><span>) => {</span><br/><span>  </span><span class="ͼm">setTimeout</span><span>(() => {</span><br/><span>    </span><span class="ͼm">fetchData</span><span>(</span><span class="ͼm">e</span><span class="ͼg">.</span><span>target</span><span class="ͼg">.</span><span>value);</span><br/><span>  }, </span><span class="ͼj">500</span><span>);</span><br/><span>}}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔍 Why This Fails

Every keystroke creates NEW timer.

No previous timers are cancelled.

Result:

<pre class="overflow-visible! px-0!" data-start="5411" data-end="5452"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>multiple API calls</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

This is NOT real debouncing.

---

# 🔹 12. Another Common Mistake — Stale Closures

Suppose:

<pre class="overflow-visible! px-0!" data-start="5549" data-end="5621"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">setTimeout</span><span>(() => {</span><br/><span>  </span><span class="ͼm">console</span><span class="ͼg">.</span><span>log(</span><span class="ͼm">query</span><span>);</span><br/><span>}, </span><span class="ͼj">500</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

If query changes later,

callback may use stale value.

Understanding:

- closures
- render snapshots
- refs

becomes important in advanced cases.

---

# 🔹 13. Debounce vs Throttle

Very common interview follow-up.

---

# ✅ Debounce

> Execute AFTER inactivity.

Example:

- search input

User stops typing → API fires.

---

# ✅ Throttle

> Execute at fixed intervals.

Example:

- scroll tracking
- resize handlers
- mouse movement

Even if events fire continuously,

execution limited to once per interval.

---

# 🔍 Example Difference

Suppose interval = 500ms

User types continuously for 5 seconds.

---

## Debounce

Runs:

<pre class="overflow-visible! px-0!" data-start="6252" data-end="6286"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>ONCE at end</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

## Throttle

Runs:

<pre class="overflow-visible! px-0!" data-start="6312" data-end="6346"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>every 500ms</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# 🔹 14. Production-Level Improvements

Senior engineers should also think about:

- request cancellation
- race conditions
- stale API responses
- React Query integration
- AbortController
- retry handling

---

# 🔹 15. Real Production Scenario

User searches:

<pre class="overflow-visible! px-0!" data-start="6616" data-end="6644"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>react</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

then quickly:

<pre class="overflow-visible! px-0!" data-start="6660" data-end="6688"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>redux</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

If older request finishes later,

UI may show incorrect results.

This is why:

- cancellation
- request versioning
- stale response handling

matter in real applications.

---

# 🔹 16. Architect-Level Insight

Debouncing is not just:

<pre class="overflow-visible! px-0!" data-start="6924" data-end="6968"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>frontend optimization</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

It directly affects:

- backend scalability
- API costs
- infra load
- perceived performance
- mobile responsiveness

At scale, small frontend inefficiencies become infrastructure problems.

---

# 🎯 One-Line Summary

> A debounce hook works by delaying state propagation through timers and effect cleanup, ensuring expensive operations execute only after user activity stabilizes, thereby improving both frontend responsiveness and backend efficiency.
