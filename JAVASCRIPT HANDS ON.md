# Topic: Closures & Real-World Usage

### Hands-on JavaScript Interview

## Question 1

**Topic: Closures & Real-World Usage**

**Implement a `once` function.**

`once(fn)` should return a new function that:

- Calls `fn` **only the first time**
- Stores and returns the **same result** on every subsequent call
- Preserves `this` context and arguments

### Example

<pre class="overflow-visible! px-0!" data-start="418" data-end="615"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">const</span></span><span> initialize = </span><span><span class="hljs-title function_">once</span></span><span>(</span><span><span class="hljs-function">() =></span></span><span> {
  </span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-string">"Initialized"</span></span><span>);
  </span><span><span class="hljs-keyword">return</span></span><span> </span><span><span class="hljs-number">42</span></span><span>;
});

</span><span><span class="hljs-title function_">initialize</span></span><span>(); </span><span><span class="hljs-comment">// "Initialized", returns 42</span></span><span>
</span><span><span class="hljs-title function_">initialize</span></span><span>(); </span><span><span class="hljs-comment">// returns 42 (no log)</span></span><span>
</span><span><span class="hljs-title function_">initialize</span></span><span>(); </span><span><span class="hljs-comment">// returns 42</span></span><span>
</span></span></code></div></div></pre>

---

### ✅ Interview-Ready Answer (Code)

<pre class="overflow-visible! px-0!" data-start="658" data-end="863"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">once</span></span><span>(</span><span><span class="hljs-params">fn</span></span><span>) {
  </span><span><span class="hljs-keyword">let</span></span><span> called = </span><span><span class="hljs-literal">false</span></span><span>;
  </span><span><span class="hljs-keyword">let</span></span><span> result;

  </span><span><span class="hljs-keyword">return</span></span><span> </span><span><span class="hljs-keyword">function</span></span><span> (</span><span><span class="hljs-params">...args</span></span><span>) {
    </span><span><span class="hljs-keyword">if</span></span><span> (!called) {
      called = </span><span><span class="hljs-literal">true</span></span><span>;
      result = fn.</span><span><span class="hljs-title function_">apply</span></span><span>(</span><span><span class="hljs-variable language_">this</span></span><span>, args);
    }
    </span><span><span class="hljs-keyword">return</span></span><span> result;
  };
}
</span></span></code></div></div></pre>

---

### 🧠 Explanation (What You Say in Interview)

- This works because of **closure**
- `called` and `result` are stored in the lexical environment
- They persist across function calls
- `apply(this, args)` ensures:
  - Correct `this` binding
  - Arguments are passed transparently
- After first execution:
  - `fn` is never called again
  - Cached `result` is returned

---

### 🔥 Follow-up Questions Interviewers Often Ask

You should be ready to answer:

1. **Why not just use a global variable?**

   → Breaks encapsulation, not reusable, unsafe

2. **Is this memory-safe?**

   → Yes, but closure holds `result` until reference is released

3. **Real-world use cases?**
   - App initialization
   - Feature flags
   - Event listeners
   - Config loading
   - Analytics bootstrapping

4. **What if `fn` throws an error?**

   → `called` becomes true only after successful execution

   (can be modified depending on requirements)

---

### ⭐ Senior-Level Bonus (Optional Enhancement)

<pre class="overflow-visible! px-0!" data-start="1859" data-end="2066"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">once</span></span><span>(</span><span><span class="hljs-params">fn</span></span><span>) {
  </span><span><span class="hljs-keyword">let</span></span><span> called = </span><span><span class="hljs-literal">false</span></span><span>;
  </span><span><span class="hljs-keyword">let</span></span><span> result;

  </span><span><span class="hljs-keyword">return</span></span><span> </span><span><span class="hljs-keyword">function</span></span><span> (</span><span><span class="hljs-params">...args</span></span><span>) {
    </span><span><span class="hljs-keyword">if</span></span><span> (called) </span><span><span class="hljs-keyword">return</span></span><span> result;
    result = fn.</span><span><span class="hljs-title function_">apply</span></span><span>(</span><span><span class="hljs-variable language_">this</span></span><span>, args);
    called = </span><span><span class="hljs-literal">true</span></span><span>;
    </span><span><span class="hljs-keyword">return</span></span><span> result;
  };
}
</span></span></code></div></div></pre>

Cleaner and avoids state change before succes

## Question 2

**Topic: `this`, `call`, `apply`, `bind` & Low-Level Understanding**

**Implement a polyfill for `Function.prototype.bind`.**

Your custom `myBind` should:

- Return a new function
- Bind the provided `this` context
- Support partial arguments
- Allow passing remaining arguments at call time
- Work correctly when the bound function is used as a normal function

  _(constructor support is a bonus, not mandatory unless asked)_

### Example

```
function greet(greeting, punctuation) {
  return `${greeting}, ${this.name}${punctuation}`;
}

const person = { name: "Amit" };

const greetAmit = greet.myBind(person, "Hello");
greetAmit("!"); // "Hello, Amit!"

```

---

## ✅ Interview-Ready Answer (Code)

```
Function.prototype.myBind = function (context, ...bindArgs) {
  const originalFn = this;

  return function (...callArgs) {
    return originalFn.apply(context, [...bindArgs, ...callArgs]);
  };
};

```

## 🧠 Explanation (What You Say in Interview)

- `myBind` is added to `Function.prototype`
- `this` refers to the function on which `myBind` is called
- We store it in `originalFn`
- Closure stores:
  - `context`
  - Partially applied arguments (`bindArgs`)
- When the returned function is invoked:
  - Remaining arguments are collected
  - `apply` is used to invoke the original function
  - `this` is explicitly set to `context`

---

## 🔥 Common Follow-up Questions

Be ready for these 👇

### 1. **Difference between `call`, `apply`, and `bind`?**

- `call` → invokes immediately, args comma-separated
- `apply` → invokes immediately, args as array
- `bind` → returns a new function with bound `this`

---

### 2. **Why does `bind` use closure?**

- To remember:
  - The original function
  - The bound `this`
  - Partially applied arguments

---

### 3. **What happens if the bound function is used as a constructor?**

- Native `bind` ignores the bound `this`
- `this` refers to the newly created object
- Requires prototype chaining logic

---

## ⭐ Senior-Level Bonus (Constructor-Safe `bind`)

Only explain if asked:

<pre class="overflow-visible! px-0!" data-start="2183" data-end="2543"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-title class_">Function</span></span><span>.</span><span><span class="hljs-property"><span class="hljs-keyword">prototype</span></span></span><span>.</span><span><span class="hljs-property">myBind</span></span><span> = </span><span><span class="hljs-keyword">function</span></span><span> (</span><span><span class="hljs-params">context, ...bindArgs</span></span><span>) {
  </span><span><span class="hljs-keyword">const</span></span><span> originalFn = </span><span><span class="hljs-variable language_">this</span></span><span>;

  </span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">boundFn</span></span><span>(</span><span><span class="hljs-params">...callArgs</span></span><span>) {
    </span><span><span class="hljs-keyword">const</span></span><span> isNew = </span><span><span class="hljs-variable language_">this</span></span><span> </span><span><span class="hljs-keyword">instanceof</span></span><span> boundFn;
    </span><span><span class="hljs-keyword">return</span></span><span> originalFn.</span><span><span class="hljs-title function_">apply</span></span><span>(
      isNew ? </span><span><span class="hljs-variable language_">this</span></span><span> : context,
      [...bindArgs, ...callArgs]
    );
  }

  boundFn.</span><span><span class="hljs-property"><span class="hljs-keyword">prototype</span></span></span><span> = </span><span><span class="hljs-title class_">Object</span></span><span>.</span><span><span class="hljs-title function_">create</span></span><span>(originalFn.</span><span><span class="hljs-property"><span class="hljs-keyword">prototype</span></span></span><span>);
  </span><span><span class="hljs-keyword">return</span></span><span> boundFn;
};
</span></span></code></div></div></pre>

---

## 🚩 Interview Red Flags to Avoid

- Forgetting partial arguments
- Losing `this` context
- Not knowing why `apply` is used
- Over-engineering before asked
