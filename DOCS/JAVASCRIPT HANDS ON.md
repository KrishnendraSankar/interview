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

### ✅ Interview-Ready Answer (Code)

```

```

### 🧠 Explanation (What You Say in Interview)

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

### ⭐ Senior-Level Bonus (Constructor-Safe `bind`)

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

### 🚩 Interview Red Flags to Avoid

- Forgetting partial arguments
- Losing `this` context
- Not knowing why `apply` is used
- Over-engineering before asked

## Question 3

**Topic: Promises & Asynchronous Control Flow**

**Implement `Promise.all` from scratch.**

Your implementation should:

- Accept an array of promises (or values)
- Resolve with an array of results **in the same order**
- Resolve only when **all promises resolve**
- Reject immediately if **any promise rejects**

### Example

<pre class="overflow-visible! px-0!" data-start="503" data-end="642"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-title class_">Promise</span></span><span>.</span><span><span class="hljs-title function_">myAll</span></span><span>([
  </span><span><span class="hljs-title class_">Promise</span></span><span>.</span><span><span class="hljs-title function_">resolve</span></span><span>(</span><span><span class="hljs-number">1</span></span><span>),
  </span><span><span class="hljs-keyword">new</span></span><span> </span><span><span class="hljs-title class_">Promise</span></span><span>(</span><span><span class="hljs-function"><span class="hljs-params">res</span></span></span><span> => </span><span><span class="hljs-built_in">setTimeout</span></span><span>(</span><span><span class="hljs-function">() =></span></span><span> </span><span><span class="hljs-title function_">res</span></span><span>(</span><span><span class="hljs-number">2</span></span><span>), </span><span><span class="hljs-number">100</span></span><span>)),
  </span><span><span class="hljs-number">3</span></span><span>
]).</span><span><span class="hljs-title function_">then</span></span><span>(</span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-property">log</span></span><span>); </span><span><span class="hljs-comment">// [1, 2, 3]</span></span><span>
</span></span></code></div></div></pre>

---

### ✅ Interview-Ready Answer (Code)

<pre class="overflow-visible! px-0!" data-start="685" data-end="1122"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-title class_">Promise</span></span><span>.</span><span><span class="hljs-property">myAll</span></span><span> = </span><span><span class="hljs-keyword">function</span></span><span> (</span><span><span class="hljs-params">promises</span></span><span>) {
  </span><span><span class="hljs-keyword">return</span></span><span> </span><span><span class="hljs-keyword">new</span></span><span> </span><span><span class="hljs-title class_">Promise</span></span><span>(</span><span><span class="hljs-function">(<span class="hljs-params">resolve, reject</span></span></span><span>) => {
    </span><span><span class="hljs-keyword">const</span></span><span> results = [];
    </span><span><span class="hljs-keyword">let</span></span><span> completed = </span><span><span class="hljs-number">0</span></span><span>;

    promises.</span><span><span class="hljs-title function_">forEach</span></span><span>(</span><span><span class="hljs-function">(<span class="hljs-params">promise, index</span></span></span><span>) => {
      </span><span><span class="hljs-title class_">Promise</span></span><span>.</span><span><span class="hljs-title function_">resolve</span></span><span>(promise)
        .</span><span><span class="hljs-title function_">then</span></span><span>(</span><span><span class="hljs-function"><span class="hljs-params">value</span></span></span><span> => {
          results[index] = value;
          completed++;

          </span><span><span class="hljs-keyword">if</span></span><span> (completed === promises.</span><span><span class="hljs-property">length</span></span><span>) {
            </span><span><span class="hljs-title function_">resolve</span></span><span>(results);
          }
        })
        .</span><span><span class="hljs-title function_">catch</span></span><span>(reject);
    });
  });
};
</span></span></code></div></div></pre>

---

### 🧠 Explanation (What You Say in Interview)

- `Promise.myAll` returns a new promise
- We iterate over the input array
- `Promise.resolve`:
  - Handles non-promise values gracefully
- Each promise:
  - Stores its resolved value at the correct index
  - Increments `completed`
- Once all promises resolve:
  - Resolve with the ordered `results`
- If any promise rejects:
  - Immediately reject the outer promise

---

### 🔥 Follow-up Questions Interviewers Ask

### 1. **Why not just `push` results?**

- Order would break due to async completion
- Index-based assignment preserves order

---

### 2. **What happens if the input array is empty?**

👉 Important edge case (mention proactively!)

<pre class="overflow-visible! px-0!" data-start="1823" data-end="1878"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">if</span></span><span> (promises.</span><span><span class="hljs-property">length</span></span><span> === </span><span><span class="hljs-number">0</span></span><span>) {
  </span><span><span class="hljs-title function_">resolve</span></span><span>([]);
}
</span></span></code></div></div></pre>

---

### 3. **Does this run promises in parallel or sequence?**

- **Parallel**
- All promises start execution immediately

---

### 4. **How is `Promise.all` different from `Promise.allSettled`?**

- `Promise.all` → fails fast
- `Promise.allSettled` → waits for all outcomes

---

### ⭐ Senior-Level Enhancement (Edge Case Safe)

<pre class="overflow-visible! px-0!" data-start="2208" data-end="2696"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-title class_">Promise</span></span><span>.</span><span><span class="hljs-property">myAll</span></span><span> = </span><span><span class="hljs-keyword">function</span></span><span> (</span><span><span class="hljs-params">promises</span></span><span>) {
  </span><span><span class="hljs-keyword">return</span></span><span> </span><span><span class="hljs-keyword">new</span></span><span> </span><span><span class="hljs-title class_">Promise</span></span><span>(</span><span><span class="hljs-function">(<span class="hljs-params">resolve, reject</span></span></span><span>) => {
    </span><span><span class="hljs-keyword">if</span></span><span> (promises.</span><span><span class="hljs-property">length</span></span><span> === </span><span><span class="hljs-number">0</span></span><span>) {
      </span><span><span class="hljs-title function_">resolve</span></span><span>([]);
      </span><span><span class="hljs-keyword">return</span></span><span>;
    }

    </span><span><span class="hljs-keyword">const</span></span><span> results = [];
    </span><span><span class="hljs-keyword">let</span></span><span> completed = </span><span><span class="hljs-number">0</span></span><span>;

    promises.</span><span><span class="hljs-title function_">forEach</span></span><span>(</span><span><span class="hljs-function">(<span class="hljs-params">promise, index</span></span></span><span>) => {
      </span><span><span class="hljs-title class_">Promise</span></span><span>.</span><span><span class="hljs-title function_">resolve</span></span><span>(promise)
        .</span><span><span class="hljs-title function_">then</span></span><span>(</span><span><span class="hljs-function"><span class="hljs-params">value</span></span></span><span> => {
          results[index] = value;
          </span><span><span class="hljs-keyword">if</span></span><span> (++completed === promises.</span><span><span class="hljs-property">length</span></span><span>) {
            </span><span><span class="hljs-title function_">resolve</span></span><span>(results);
          }
        })
        .</span><span><span class="hljs-title function_">catch</span></span><span>(reject);
    });
  });
};
</span></span></code></div></div></pre>

---

### 🚩 Common Mistakes

- Forgetting non-promise values
- Losing order of results
- Not handling empty array
- Resolving multiple times

## Question 4

**Topic: Event Loop, Microtasks & Macrotasks**

**What will be the output of the following code and WHY?**

<pre class="overflow-visible! px-0!" data-start="261" data-end="489"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-string">"start"</span></span><span>);

</span><span><span class="hljs-built_in">setTimeout</span></span><span>(</span><span><span class="hljs-function">() =></span></span><span> {
  </span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-string">"setTimeout"</span></span><span>);
}, </span><span><span class="hljs-number">0</span></span><span>);

</span><span><span class="hljs-title class_">Promise</span></span><span>.</span><span><span class="hljs-title function_">resolve</span></span><span>()
  .</span><span><span class="hljs-title function_">then</span></span><span>(</span><span><span class="hljs-function">() =></span></span><span> {
    </span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-string">"promise1"</span></span><span>);
  })
  .</span><span><span class="hljs-title function_">then</span></span><span>(</span><span><span class="hljs-function">() =></span></span><span> {
    </span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-string">"promise2"</span></span><span>);
  });

</span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-string">"end"</span></span><span>);
</span></span></code></div></div></pre>

---

### ✅ Correct Output

<pre class="overflow-visible! px-0!" data-start="517" data-end="566"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-txt"><span><span>start
end
promise1
promise2
setTimeout
</span></span></code></div></div></pre>

---

### 🧠 Interview-Ready Explanation (This is what matters)

Walk the interviewer through the **event loop step by step** :

### 1️⃣ Synchronous Phase (Call Stack)

<pre class="overflow-visible! px-0!" data-start="733" data-end="817"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-txt"><span><span>console.log("start") → prints "start"
console.log("end")   → prints "end"
</span></span></code></div></div></pre>

---

### 2️⃣ Task Queues Breakdown

| Code           | Queue               |
| -------------- | ------------------- |
| `setTimeout`   | **Macrotask queue** |
| `Promise.then` | **Microtask queue** |

---

### 3️⃣ Event Loop Priority Rule

> **Microtasks are always executed before macrotasks**

Execution order:

1. Call stack empty
2. Execute **all microtasks**
3. Then execute **one macrotask**

---

### 4️⃣ Final Execution Order

- `promise1` (microtask)
- `promise2` (microtask chained)
- `setTimeout` (macrotask)

---

### 🔥 Follow-up Variations Interviewers Love

#### Variation 1

<pre class="overflow-visible! px-0!" data-start="1349" data-end="1509"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-built_in">setTimeout</span></span><span>(</span><span><span class="hljs-function">() =></span></span><span> </span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-string">"timeout"</span></span><span>));

</span><span><span class="hljs-title class_">Promise</span></span><span>.</span><span><span class="hljs-title function_">resolve</span></span><span>().</span><span><span class="hljs-title function_">then</span></span><span>(</span><span><span class="hljs-function">() =></span></span><span> </span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-string">"promise"</span></span><span>));

</span><span><span class="hljs-title function_">queueMicrotask</span></span><span>(</span><span><span class="hljs-function">() =></span></span><span> </span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-string">"queueMicrotask"</span></span><span>));
</span></span></code></div></div></pre>

**Output**

<pre class="overflow-visible! px-0!" data-start="1522" data-end="1563"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-txt"><span><span>promise
queueMicrotask
timeout
</span></span></code></div></div></pre>

---

#### Variation 2 (Trick Question)

<pre class="overflow-visible! px-0!" data-start="1603" data-end="1720"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-title class_">Promise</span></span><span>.</span><span><span class="hljs-title function_">resolve</span></span><span>().</span><span><span class="hljs-title function_">then</span></span><span>(</span><span><span class="hljs-function">() =></span></span><span> {
  </span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-string">"promise"</span></span><span>);
  </span><span><span class="hljs-built_in">setTimeout</span></span><span>(</span><span><span class="hljs-function">() =></span></span><span> </span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-string">"timeout"</span></span><span>), </span><span><span class="hljs-number">0</span></span><span>);
});
</span></span></code></div></div></pre>

**Output**

<pre class="overflow-visible! px-0!" data-start="1733" data-end="1759"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-txt"><span><span>promise
timeout
</span></span></code></div></div></pre>

---

### ⭐ Senior-Level Talking Points (Say These)

- JS engine executes **synchronous code first**
- Microtasks:
  - `Promise.then`
  - `queueMicrotask`
  - `MutationObserver`
- Macrotasks:
  - `setTimeout`
  - `setInterval`
  - `setImmediate`
- Microtask queue is **fully drained** before moving on

---

### 🚩 Common Candidate Mistakes

- Saying `setTimeout(0)` runs immediately ❌
- Mixing microtask/macrotask priorities ❌
- Forgetting chained `.then()` scheduling ❌

## Question 5

**Topic: `async / await` Execution Order (Event Loop Mastery)**

**What will be the output of the following code and WHY?**

<pre class="overflow-visible! px-0!" data-start="307" data-end="526"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">async</span></span><span> </span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">foo</span></span><span>(</span><span><span class="hljs-params"></span></span><span>) {
  </span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-string">"foo start"</span></span><span>);

  </span><span><span class="hljs-keyword">await</span></span><span> </span><span><span class="hljs-title function_">bar</span></span><span>();

  </span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-string">"foo end"</span></span><span>);
}

</span><span><span class="hljs-keyword">async</span></span><span> </span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">bar</span></span><span>(</span><span><span class="hljs-params"></span></span><span>) {
  </span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-string">"bar"</span></span><span>);
}

</span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-string">"script start"</span></span><span>);

</span><span><span class="hljs-title function_">foo</span></span><span>();

</span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-string">"script end"</span></span><span>);
</span></span></code></div></div></pre>

---

### ✅ Correct Output

<pre class="overflow-visible! px-0!" data-start="554" data-end="610"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-txt"><span><span>script start
foo start
bar
script end
foo end
</span></span></code></div></div></pre>

---

### 🧠 Interview-Ready Explanation (Say it clearly)

#### 1️⃣ Synchronous Phase

<pre class="overflow-visible! px-0!" data-start="695" data-end="758"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-txt"><span><span>console.log("script start") → prints
foo() is called
</span></span></code></div></div></pre>

Inside `foo()`:

<pre class="overflow-visible! px-0!" data-start="776" data-end="820"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-txt"><span><span>console.log("foo start") → prints
</span></span></code></div></div></pre>

---

#### 2️⃣ `await` Behavior (KEY POINT)

<pre class="overflow-visible! px-0!" data-start="864" data-end="886"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">await</span></span><span> </span><span><span class="hljs-title function_">bar</span></span><span>();
</span></span></code></div></div></pre>

- `bar()` is called **immediately**
- `bar()` logs:

<pre class="overflow-visible! px-0!" data-start="940" data-end="954"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-txt"><span><span>bar
</span></span></code></div></div></pre>

- `await`:
  - Pauses `foo`
  - Converts the rest of `foo` into a **microtask**
  - Control returns to main thread

---

#### 3️⃣ Continue Synchronous Code

<pre class="overflow-visible! px-0!" data-start="1111" data-end="1156"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-txt"><span><span>console.log("script end") → prints
</span></span></code></div></div></pre>

---

#### 4️⃣ Microtask Queue Executes

<pre class="overflow-visible! px-0!" data-start="1196" data-end="1229"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-txt"><span><span>console.log("foo end")
</span></span></code></div></div></pre>

---

### 🔥 Critical Interview Line (Memorize This)

> \*\*`await` does NOT block the call stack.
>
> It only pauses the async function and schedules the rest as a microtask.\*\*

---

### ⭐ Follow-up Question (Very Common)

#### What if `bar` returns a Promise with `setTimeout`?

<pre class="overflow-visible! px-0!" data-start="1504" data-end="1616"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">async</span></span><span> </span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">bar</span></span><span>(</span><span><span class="hljs-params"></span></span><span>) {
  </span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-string">"bar"</span></span><span>);
  </span><span><span class="hljs-keyword">return</span></span><span> </span><span><span class="hljs-keyword">new</span></span><span> </span><span><span class="hljs-title class_">Promise</span></span><span>(</span><span><span class="hljs-function"><span class="hljs-params">res</span></span></span><span> =>
    </span><span><span class="hljs-built_in">setTimeout</span></span><span>(res, </span><span><span class="hljs-number">0</span></span><span>)
  );
}
</span></span></code></div></div></pre>

**Output**

<pre class="overflow-visible! px-0!" data-start="1629" data-end="1685"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-txt"><span><span>script start
foo start
bar
script end
foo end
</span></span></code></div></div></pre>

👉 `foo end` waits until the promise resolves, but still runs as a microtask **after resolution**

---

### 🚩 Common Mistakes

- Saying `await` blocks JS ❌
- Forgetting `await` always returns a Promise ❌
- Confusing microtasks with macrotasks ❌

---

### 🧠 Architect-Level Insight

- `async/await` is **syntax sugar over Promises**
- Improves readability, **not performance**
- Execution model remains the same

## Question 6

**Topic: Debounce vs Throttle (Performance & UX)**

**Implement a `debounce` function.**

`debounce(fn, delay)` should:

- Delay function execution until **after `delay` ms**
- Reset the timer if called again within the delay
- Execute **only once after the last call**
- Preserve `this` and arguments

#### Real-world Use Case

- Search input
- Window resize
- Auto-save

---

### ✅ Interview-Ready Answer (Code)

<pre class="overflow-visible! px-0!" data-start="577" data-end="804"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">debounce</span></span><span>(</span><span><span class="hljs-params">fn, delay</span></span><span>) {
  </span><span><span class="hljs-keyword">let</span></span><span> timerId;

  </span><span><span class="hljs-keyword">return</span></span><span> </span><span><span class="hljs-keyword">function</span></span><span> (</span><span><span class="hljs-params">...args</span></span><span>) {
    </span><span><span class="hljs-keyword">const</span></span><span> context = </span><span><span class="hljs-variable language_">this</span></span><span>;

    </span><span><span class="hljs-built_in">clearTimeout</span></span><span>(timerId);

    timerId = </span><span><span class="hljs-built_in">setTimeout</span></span><span>(</span><span><span class="hljs-function">() =></span></span><span> {
      fn.</span><span><span class="hljs-title function_">apply</span></span><span>(context, args);
    }, delay);
  };
}
</span></span></code></div></div></pre>

---

### 🧠 Interview-Ready Explanation

- Uses **closure** to store `timerId`
- Each call:
  - Cancels previous timer
  - Schedules a new one
- Function executes **only after calls stop**
- `apply` preserves:
  - `this`
  - arguments

---

### 🔥 Follow-up Questions Interviewers Ask

#### 1. **Difference between debounce and throttle?**

| Debounce             | Throttle              |
| -------------------- | --------------------- |
| Executes after delay | Executes every`delay` |
| Best for search      | Best for scroll       |
| Fewer calls          | Controlled calls      |

---

#### 2. **Leading vs trailing debounce?**

- Trailing → default (after delay)
- Leading → execute immediately, then wait

---

### ⭐ Senior-Level Enhancement (Leading + Trailing)

<pre class="overflow-visible! px-0!" data-start="1490" data-end="1892"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">debounce</span></span><span>(</span><span><span class="hljs-params">fn, delay, immediate = <span class="hljs-literal">false</span></span></span><span>) {
  </span><span><span class="hljs-keyword">let</span></span><span> timerId;

  </span><span><span class="hljs-keyword">return</span></span><span> </span><span><span class="hljs-keyword">function</span></span><span> (</span><span><span class="hljs-params">...args</span></span><span>) {
    </span><span><span class="hljs-keyword">const</span></span><span> context = </span><span><span class="hljs-variable language_">this</span></span><span>;
    </span><span><span class="hljs-keyword">const</span></span><span> callNow = immediate && !timerId;

    </span><span><span class="hljs-built_in">clearTimeout</span></span><span>(timerId);

    timerId = </span><span><span class="hljs-built_in">setTimeout</span></span><span>(</span><span><span class="hljs-function">() =></span></span><span> {
      timerId = </span><span><span class="hljs-literal">null</span></span><span>;
      </span><span><span class="hljs-keyword">if</span></span><span> (!immediate) {
        fn.</span><span><span class="hljs-title function_">apply</span></span><span>(context, args);
      }
    }, delay);

    </span><span><span class="hljs-keyword">if</span></span><span> (callNow) {
      fn.</span><span><span class="hljs-title function_">apply</span></span><span>(context, args);
    }
  };
}
</span></span></code></div></div></pre>

---

### 🚩 Common Mistakes

- Forgetting `clearTimeout`
- Losing `this`
- Creating timer inside function ❌

---

### 🧠 Architect-Level Talking Point

> Debounce improves **performance and UX** , not just performance.

## Question 7

**Topic: Throttle (Execution Control & Performance)**

**Implement a `throttle` function.**

`throttle(fn, delay)` should:

- Ensure `fn` is executed **at most once every `delay` ms**
- Ignore intermediate calls
- Preserve `this` and arguments
- Execute immediately on the first call (leading)

### Real-world Use Case

- Scroll handlers
- Mouse move
- Window resize (with UI updates)

---

### ✅ Interview-Ready Answer (Code)

<pre class="overflow-visible! px-0!" data-start="608" data-end="855"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">throttle</span></span><span>(</span><span><span class="hljs-params">fn, delay</span></span><span>) {
  </span><span><span class="hljs-keyword">let</span></span><span> lastCall = </span><span><span class="hljs-number">0</span></span><span>;

  </span><span><span class="hljs-keyword">return</span></span><span> </span><span><span class="hljs-keyword">function</span></span><span> (</span><span><span class="hljs-params">...args</span></span><span>) {
    </span><span><span class="hljs-keyword">const</span></span><span> context = </span><span><span class="hljs-variable language_">this</span></span><span>;
    </span><span><span class="hljs-keyword">const</span></span><span> now = </span><span><span class="hljs-title class_">Date</span></span><span>.</span><span><span class="hljs-title function_">now</span></span><span>();

    </span><span><span class="hljs-keyword">if</span></span><span> (now - lastCall >= delay) {
      lastCall = now;
      fn.</span><span><span class="hljs-title function_">apply</span></span><span>(context, args);
    }
  };
}
</span></span></code></div></div></pre>

---

### 🧠 Interview-Ready Explanation

- `lastCall` is stored in a **closure**
- On each invocation:
  - Check elapsed time
  - Execute only if delay has passed
- Ensures predictable execution rate
- Uses `apply` to preserve context and arguments

---

### 🔥 Follow-up Questions Interviewers Ask

#### 1. **Throttle vs Debounce — when to use which?**

| Scenario              | Use      |
| --------------------- | -------- |
| Search input          | Debounce |
| Scroll position       | Throttle |
| Resize with UI update | Throttle |
| Auto-save             | Debounce |

---

#### 2. **Leading vs trailing throttle?**

- Leading → first call runs immediately
- Trailing → last call runs after delay

---

### ⭐ Senior-Level Enhancement (Leading + Trailing Throttle)

<pre class="overflow-visible! px-0!" data-start="1559" data-end="2276"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">throttle</span></span><span>(</span><span><span class="hljs-params">fn, delay, options = { leading: <span class="hljs-literal">true</span></span></span><span>, trailing: </span><span><span class="hljs-literal">true</span></span><span> }) {
  </span><span><span class="hljs-keyword">let</span></span><span> lastCall = </span><span><span class="hljs-number">0</span></span><span>;
  </span><span><span class="hljs-keyword">let</span></span><span> timerId = </span><span><span class="hljs-literal">null</span></span><span>;

  </span><span><span class="hljs-keyword">return</span></span><span> </span><span><span class="hljs-keyword">function</span></span><span> (</span><span><span class="hljs-params">...args</span></span><span>) {
    </span><span><span class="hljs-keyword">const</span></span><span> context = </span><span><span class="hljs-variable language_">this</span></span><span>;
    </span><span><span class="hljs-keyword">const</span></span><span> now = </span><span><span class="hljs-title class_">Date</span></span><span>.</span><span><span class="hljs-title function_">now</span></span><span>();

    </span><span><span class="hljs-keyword">if</span></span><span> (!lastCall && options.</span><span><span class="hljs-property">leading</span></span><span> === </span><span><span class="hljs-literal">false</span></span><span>) {
      lastCall = now;
    }

    </span><span><span class="hljs-keyword">const</span></span><span> remaining = delay - (now - lastCall);

    </span><span><span class="hljs-keyword">if</span></span><span> (remaining <= </span><span><span class="hljs-number">0</span></span><span>) {
      </span><span><span class="hljs-built_in">clearTimeout</span></span><span>(timerId);
      timerId = </span><span><span class="hljs-literal">null</span></span><span>;
      lastCall = now;
      fn.</span><span><span class="hljs-title function_">apply</span></span><span>(context, args);
    } </span><span><span class="hljs-keyword">else</span></span><span> </span><span><span class="hljs-keyword">if</span></span><span> (!timerId && options.</span><span><span class="hljs-property">trailing</span></span><span> !== </span><span><span class="hljs-literal">false</span></span><span>) {
      timerId = </span><span><span class="hljs-built_in">setTimeout</span></span><span>(</span><span><span class="hljs-function">() =></span></span><span> {
        lastCall = options.</span><span><span class="hljs-property">leading</span></span><span> === </span><span><span class="hljs-literal">false</span></span><span> ? </span><span><span class="hljs-number">0</span></span><span> : </span><span><span class="hljs-title class_">Date</span></span><span>.</span><span><span class="hljs-title function_">now</span></span><span>();
        timerId = </span><span><span class="hljs-literal">null</span></span><span>;
        fn.</span><span><span class="hljs-title function_">apply</span></span><span>(context, args);
      }, remaining);
    }
  };
}
</span></span></code></div></div></pre>

---

### 🚩 Common Mistakes

- Confusing throttle with debounce ❌
- Using `setTimeout` incorrectly ❌
- Losing arguments on trailing call ❌

---

### 🧠 Architect-Level Insight

- Throttling ensures **consistent frame rendering**
- Often paired with `requestAnimationFrame` for UI work

## Question 8

**Topic: Deep Clone Objects (Immutability & Edge Cases)**

**Implement a `deepClone` function.**

It should:

- Deeply copy nested objects and arrays
- Not mutate the original object
- Handle basic data types correctly

(Handling circular references is a **bonus** , not mandatory unless asked.)

### Example

<pre class="overflow-visible! px-0!" data-start="494" data-end="621"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">const</span></span><span> obj = {
  </span><span><span class="hljs-attr">a</span></span><span>: </span><span><span class="hljs-number">1</span></span><span>,
  </span><span><span class="hljs-attr">b</span></span><span>: {
    </span><span><span class="hljs-attr">c</span></span><span>: </span><span><span class="hljs-number">2</span></span><span>
  }
};

</span><span><span class="hljs-keyword">const</span></span><span> copy = </span><span><span class="hljs-title function_">deepClone</span></span><span>(obj);
copy.</span><span><span class="hljs-property">b</span></span><span>.</span><span><span class="hljs-property">c</span></span><span> = </span><span><span class="hljs-number">42</span></span><span>;

</span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(obj.</span><span><span class="hljs-property">b</span></span><span>.</span><span><span class="hljs-property">c</span></span><span>); </span><span><span class="hljs-comment">// 2</span></span><span>
</span></span></code></div></div></pre>

---

### ✅ Interview-Ready Answer (Basic Version)

<pre class="overflow-visible! px-0!" data-start="673" data-end="1012"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">deepClone</span></span><span>(</span><span><span class="hljs-params">value</span></span><span>) {
  </span><span><span class="hljs-keyword">if</span></span><span> (value === </span><span><span class="hljs-literal">null</span></span><span> || </span><span><span class="hljs-keyword">typeof</span></span><span> value !== </span><span><span class="hljs-string">"object"</span></span><span>) {
    </span><span><span class="hljs-keyword">return</span></span><span> value;
  }

  </span><span><span class="hljs-keyword">if</span></span><span> (</span><span><span class="hljs-title class_">Array</span></span><span>.</span><span><span class="hljs-title function_">isArray</span></span><span>(value)) {
    </span><span><span class="hljs-keyword">return</span></span><span> value.</span><span><span class="hljs-title function_">map</span></span><span>(deepClone);
  }

  </span><span><span class="hljs-keyword">const</span></span><span> result = {};
  </span><span><span class="hljs-keyword">for</span></span><span> (</span><span><span class="hljs-keyword">let</span></span><span> key </span><span><span class="hljs-keyword">in</span></span><span> value) {
    </span><span><span class="hljs-keyword">if</span></span><span> (value.</span><span><span class="hljs-title function_">hasOwnProperty</span></span><span>(key)) {
      result[key] = </span><span><span class="hljs-title function_">deepClone</span></span><span>(value[key]);
    }
  }

  </span><span><span class="hljs-keyword">return</span></span><span> result;
}
</span></span></code></div></div></pre>

---

### 🧠 Interview-Ready Explanation

- Primitive values are returned as-is
- Arrays are cloned element by element
- Objects are recursively copied
- Ensures **new memory references**
- Avoids mutation of original data

---

### 🔥 Follow-up Questions Interviewers Ask

#### 1. **Why not use `JSON.parse(JSON.stringify(obj))`?**

- Loses:
  - `undefined`
  - `Symbol`
  - `Date`
  - `Map`, `Set`
  - Functions
- Fails on circular references

---

#### 2. **How do you handle circular references?** (Senior-level)

<pre class="overflow-visible! px-0!" data-start="1526" data-end="1954"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">deepClone</span></span><span>(</span><span><span class="hljs-params">value, weakMap = <span class="hljs-keyword">new</span></span></span><span> </span><span><span class="hljs-built_in">WeakMap</span></span><span>()) {
  </span><span><span class="hljs-keyword">if</span></span><span> (value === </span><span><span class="hljs-literal">null</span></span><span> || </span><span><span class="hljs-keyword">typeof</span></span><span> value !== </span><span><span class="hljs-string">"object"</span></span><span>) {
    </span><span><span class="hljs-keyword">return</span></span><span> value;
  }

  </span><span><span class="hljs-keyword">if</span></span><span> (weakMap.</span><span><span class="hljs-title function_">has</span></span><span>(value)) {
    </span><span><span class="hljs-keyword">return</span></span><span> weakMap.</span><span><span class="hljs-title function_">get</span></span><span>(value);
  }

  </span><span><span class="hljs-keyword">const</span></span><span> result = </span><span><span class="hljs-title class_">Array</span></span><span>.</span><span><span class="hljs-title function_">isArray</span></span><span>(value) ? [] : {};
  weakMap.</span><span><span class="hljs-title function_">set</span></span><span>(value, result);

  </span><span><span class="hljs-keyword">for</span></span><span> (</span><span><span class="hljs-keyword">let</span></span><span> key </span><span><span class="hljs-keyword">in</span></span><span> value) {
    </span><span><span class="hljs-keyword">if</span></span><span> (value.</span><span><span class="hljs-title function_">hasOwnProperty</span></span><span>(key)) {
      result[key] = </span><span><span class="hljs-title function_">deepClone</span></span><span>(value[key], weakMap);
    }
  }

  </span><span><span class="hljs-keyword">return</span></span><span> result;
}
</span></span></code></div></div></pre>

---

### ⭐ Architect-Level Talking Points

- Use **WeakMap** to avoid memory leaks
- Deep cloning is expensive — avoid in hot paths
- Prefer **structural sharing** when possible
- Immutable data patterns matter in React & state management

---

### 🚩 Common Mistakes

- Forgetting `null` check
- Treating arrays as objects
- Infinite recursion with circular refs ❌

## Question 9

**Topic: LRU Cache (Data Structures + Performance)**

**Implement an LRU (Least Recently Used) Cache.**

Requirements:

- Constructor accepts a `capacity`
- `get(key)`:
  - Return value if present
  - Mark item as **most recently used**
  - Return `-1` if not found
- `put(key, value)`:
  - Insert or update value
  - If capacity exceeds, evict **least recently used**
- All operations should be **O(1)**

#### Example

<pre class="overflow-visible! px-0!" data-start="618" data-end="771"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">const</span></span><span> cache = </span><span><span class="hljs-keyword">new</span></span><span> </span><span><span class="hljs-title class_">LRUCache</span></span><span>(</span><span><span class="hljs-number">2</span></span><span>);

cache.</span><span><span class="hljs-title function_">put</span></span><span>(</span><span><span class="hljs-number">1</span></span><span>, </span><span><span class="hljs-number">1</span></span><span>);
cache.</span><span><span class="hljs-title function_">put</span></span><span>(</span><span><span class="hljs-number">2</span></span><span>, </span><span><span class="hljs-number">2</span></span><span>);
cache.</span><span><span class="hljs-title function_">get</span></span><span>(</span><span><span class="hljs-number">1</span></span><span>);    </span><span><span class="hljs-comment">// 1</span></span><span>
cache.</span><span><span class="hljs-title function_">put</span></span><span>(</span><span><span class="hljs-number">3</span></span><span>, </span><span><span class="hljs-number">3</span></span><span>); </span><span><span class="hljs-comment">// evicts key 2</span></span><span>
cache.</span><span><span class="hljs-title function_">get</span></span><span>(</span><span><span class="hljs-number">2</span></span><span>);    </span><span><span class="hljs-comment">// -1</span></span><span>
</span></span></code></div></div></pre>

---

### ✅ Interview-Ready Answer (Optimal O(1) Solution)

We use:

- **Map** → O(1) lookup
- **Doubly Linked List** → O(1) insert/delete

---

#### ✅ Implementation

<pre class="overflow-visible! px-0!" data-start="937" data-end="1877"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">class</span></span><span> </span><span><span class="hljs-title class_">LRUCache</span></span><span> {
  </span><span><span class="hljs-title function_">constructor</span></span><span>(</span><span><span class="hljs-params">capacity</span></span><span>) {
    </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">capacity</span></span><span> = capacity;
    </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">map</span></span><span> = </span><span><span class="hljs-keyword">new</span></span><span> </span><span><span class="hljs-title class_">Map</span></span><span>();

    </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">head</span></span><span> = {};
    </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">tail</span></span><span> = {};

    </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">head</span></span><span>.</span><span><span class="hljs-property">next</span></span><span> = </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">tail</span></span><span>;
    </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">tail</span></span><span>.</span><span><span class="hljs-property">prev</span></span><span> = </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">head</span></span><span>;
  }

  </span><span><span class="hljs-title function_">_remove</span></span><span>(</span><span><span class="hljs-params">node</span></span><span>) {
    node.</span><span><span class="hljs-property">prev</span></span><span>.</span><span><span class="hljs-property">next</span></span><span> = node.</span><span><span class="hljs-property">next</span></span><span>;
    node.</span><span><span class="hljs-property">next</span></span><span>.</span><span><span class="hljs-property">prev</span></span><span> = node.</span><span><span class="hljs-property">prev</span></span><span>;
  }

  </span><span><span class="hljs-title function_">_insert</span></span><span>(</span><span><span class="hljs-params">node</span></span><span>) {
    node.</span><span><span class="hljs-property">next</span></span><span> = </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">head</span></span><span>.</span><span><span class="hljs-property">next</span></span><span>;
    node.</span><span><span class="hljs-property">prev</span></span><span> = </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">head</span></span><span>;

    </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">head</span></span><span>.</span><span><span class="hljs-property">next</span></span><span>.</span><span><span class="hljs-property">prev</span></span><span> = node;
    </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">head</span></span><span>.</span><span><span class="hljs-property">next</span></span><span> = node;
  }

  </span><span><span class="hljs-title function_">get</span></span><span>(</span><span><span class="hljs-params">key</span></span><span>) {
    </span><span><span class="hljs-keyword">if</span></span><span> (!</span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">map</span></span><span>.</span><span><span class="hljs-title function_">has</span></span><span>(key)) </span><span><span class="hljs-keyword">return</span></span><span> -</span><span><span class="hljs-number">1</span></span><span>;

    </span><span><span class="hljs-keyword">const</span></span><span> node = </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">map</span></span><span>.</span><span><span class="hljs-title function_">get</span></span><span>(key);
    </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-title function_">_remove</span></span><span>(node);
    </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-title function_">_insert</span></span><span>(node);

    </span><span><span class="hljs-keyword">return</span></span><span> node.</span><span><span class="hljs-property">value</span></span><span>;
  }

  </span><span><span class="hljs-title function_">put</span></span><span>(</span><span><span class="hljs-params">key, value</span></span><span>) {
    </span><span><span class="hljs-keyword">if</span></span><span> (</span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">map</span></span><span>.</span><span><span class="hljs-title function_">has</span></span><span>(key)) {
      </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-title function_">_remove</span></span><span>(</span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">map</span></span><span>.</span><span><span class="hljs-title function_">get</span></span><span>(key));
    }

    </span><span><span class="hljs-keyword">const</span></span><span> node = { key, value };
    </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-title function_">_insert</span></span><span>(node);
    </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">map</span></span><span>.</span><span><span class="hljs-title function_">set</span></span><span>(key, node);

    </span><span><span class="hljs-keyword">if</span></span><span> (</span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">map</span></span><span>.</span><span><span class="hljs-property">size</span></span><span> > </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">capacity</span></span><span>) {
      </span><span><span class="hljs-keyword">const</span></span><span> lru = </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">tail</span></span><span>.</span><span><span class="hljs-property">prev</span></span><span>;
      </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-title function_">_remove</span></span><span>(lru);
      </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">map</span></span><span>.</span><span><span class="hljs-title function_">delete</span></span><span>(lru.</span><span><span class="hljs-property">key</span></span><span>);
    }
  }
}
</span></span></code></div></div></pre>

---

### 🧠 Interview-Ready Explanation

Say this confidently:

- **Map** gives O(1) access to nodes
- **Doubly linked list** maintains usage order
- Most recently used → near `head`
- Least recently used → near `tail`
- `get`:
  - Move node to front
- `put`:
  - Insert/update node
  - Evict from tail if capacity exceeded

---

### 🔥 Follow-up Questions Interviewers Ask

#### 1. **Why not just use an array?**

- Deletion from middle → O(n)
- Violates O(1) requirement

---

#### 2. **Can this be simplified using `Map` only?** (JS-specific)

👉 Yes, and this is a **great JS insight** :

<pre class="overflow-visible! px-0!" data-start="2466" data-end="2998"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">class</span></span><span> </span><span><span class="hljs-title class_">LRUCache</span></span><span> {
  </span><span><span class="hljs-title function_">constructor</span></span><span>(</span><span><span class="hljs-params">capacity</span></span><span>) {
    </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">capacity</span></span><span> = capacity;
    </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">map</span></span><span> = </span><span><span class="hljs-keyword">new</span></span><span> </span><span><span class="hljs-title class_">Map</span></span><span>();
  }

  </span><span><span class="hljs-title function_">get</span></span><span>(</span><span><span class="hljs-params">key</span></span><span>) {
    </span><span><span class="hljs-keyword">if</span></span><span> (!</span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">map</span></span><span>.</span><span><span class="hljs-title function_">has</span></span><span>(key)) </span><span><span class="hljs-keyword">return</span></span><span> -</span><span><span class="hljs-number">1</span></span><span>;

    </span><span><span class="hljs-keyword">const</span></span><span> value = </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">map</span></span><span>.</span><span><span class="hljs-title function_">get</span></span><span>(key);
    </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">map</span></span><span>.</span><span><span class="hljs-title function_">delete</span></span><span>(key);
    </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">map</span></span><span>.</span><span><span class="hljs-title function_">set</span></span><span>(key, value);
    </span><span><span class="hljs-keyword">return</span></span><span> value;
  }

  </span><span><span class="hljs-title function_">put</span></span><span>(</span><span><span class="hljs-params">key, value</span></span><span>) {
    </span><span><span class="hljs-keyword">if</span></span><span> (</span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">map</span></span><span>.</span><span><span class="hljs-title function_">has</span></span><span>(key)) {
      </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">map</span></span><span>.</span><span><span class="hljs-title function_">delete</span></span><span>(key);
    }

    </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">map</span></span><span>.</span><span><span class="hljs-title function_">set</span></span><span>(key, value);

    </span><span><span class="hljs-keyword">if</span></span><span> (</span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">map</span></span><span>.</span><span><span class="hljs-property">size</span></span><span> > </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">capacity</span></span><span>) {
      </span><span><span class="hljs-keyword">const</span></span><span> lruKey = </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">map</span></span><span>.</span><span><span class="hljs-title function_">keys</span></span><span>().</span><span><span class="hljs-title function_">next</span></span><span>().</span><span><span class="hljs-property">value</span></span><span>;
      </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">map</span></span><span>.</span><span><span class="hljs-title function_">delete</span></span><span>(lruKey);
    }
  }
}
</span></span></code></div></div></pre>

💡 JS `Map` maintains **insertion order** , which we exploit.

---

### ⭐ Architect-Level Talking Points

- LRU is used in:
  - Browser caches
  - API caching
  - Memoization
- Trade-off:
  - Memory vs speed
- Real systems may need:
  - TTL
  - Size-based eviction
  - LFU instead of LRU

---

### 🚩 Common Mistakes

- Using plain objects ❌
- O(n) eviction ❌
- Forgetting to update recency ❌

## Question 10

**Topic: Event Emitter / Pub-Sub Pattern**

**Implement an `EventEmitter` (Pub-Sub system).**

It should support:

- `on(event, listener)` → subscribe
- `emit(event, ...args)` → notify all listeners
- `off(event, listener)` → unsubscribe
- Multiple listeners per event
- Execution order = subscription order

#### Example

<pre class="overflow-visible! px-0!" data-start="536" data-end="841"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">const</span></span><span> emitter = </span><span><span class="hljs-keyword">new</span></span><span> </span><span><span class="hljs-title class_">EventEmitter</span></span><span>();

</span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">onUserLogin</span></span><span>(</span><span><span class="hljs-params">user</span></span><span>) {
  </span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-string">"User logged in:"</span></span><span>, user);
}

emitter.</span><span><span class="hljs-title function_">on</span></span><span>(</span><span><span class="hljs-string">"login"</span></span><span>, onUserLogin);
emitter.</span><span><span class="hljs-title function_">emit</span></span><span>(</span><span><span class="hljs-string">"login"</span></span><span>, { </span><span><span class="hljs-attr">id</span></span><span>: </span><span><span class="hljs-number">1</span></span><span> });

</span><span><span class="hljs-comment">// User logged in: { id: 1 }</span></span><span>

emitter.</span><span><span class="hljs-title function_">off</span></span><span>(</span><span><span class="hljs-string">"login"</span></span><span>, onUserLogin);
emitter.</span><span><span class="hljs-title function_">emit</span></span><span>(</span><span><span class="hljs-string">"login"</span></span><span>, { </span><span><span class="hljs-attr">id</span></span><span>: </span><span><span class="hljs-number">1</span></span><span> }); </span><span><span class="hljs-comment">// nothing happens</span></span><span>
</span></span></code></div></div></pre>

---

### ✅ Interview-Ready Answer (Clean & Correct)

<pre class="overflow-visible! px-0!" data-start="895" data-end="1406"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">class</span></span><span> </span><span><span class="hljs-title class_">EventEmitter</span></span><span> {
  </span><span><span class="hljs-title function_">constructor</span></span><span>(</span><span><span class="hljs-params"></span></span><span>) {
    </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">events</span></span><span> = {};
  }

  </span><span><span class="hljs-title function_">on</span></span><span>(</span><span><span class="hljs-params">event, listener</span></span><span>) {
    </span><span><span class="hljs-keyword">if</span></span><span> (!</span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">events</span></span><span>[event]) {
      </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">events</span></span><span>[event] = [];
    }
    </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">events</span></span><span>[event].</span><span><span class="hljs-title function_">push</span></span><span>(listener);
  }

  </span><span><span class="hljs-title function_">off</span></span><span>(</span><span><span class="hljs-params">event, listener</span></span><span>) {
    </span><span><span class="hljs-keyword">if</span></span><span> (!</span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">events</span></span><span>[event]) </span><span><span class="hljs-keyword">return</span></span><span>;

    </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">events</span></span><span>[event] = </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">events</span></span><span>[event].</span><span><span class="hljs-title function_">filter</span></span><span>(
      </span><span><span class="hljs-function"><span class="hljs-params">l</span></span></span><span> => l !== listener
    );
  }

  </span><span><span class="hljs-title function_">emit</span></span><span>(</span><span><span class="hljs-params">event, ...args</span></span><span>) {
    </span><span><span class="hljs-keyword">if</span></span><span> (!</span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">events</span></span><span>[event]) </span><span><span class="hljs-keyword">return</span></span><span>;

    </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">events</span></span><span>[event].</span><span><span class="hljs-title function_">forEach</span></span><span>(</span><span><span class="hljs-function"><span class="hljs-params">listener</span></span></span><span> => {
      </span><span><span class="hljs-title function_">listener</span></span><span>(...args);
    });
  }
}
</span></span></code></div></div></pre>

---

### 🧠 Interview-Ready Explanation (Say This)

- Uses an object (`events`) to map:
  - event name → array of listeners
- `on`:
  - Registers listeners
- `emit`:
  - Iterates and executes listeners
- `off`:
  - Removes a specific listener
- Simple, predictable, extensible

---

### 🔥 Follow-up Questions Interviewers Ask

#### 1. **How do you implement `once`?**

<pre class="overflow-visible! px-0!" data-start="1775" data-end="1929"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-title function_">once</span></span><span>(</span><span><span class="hljs-params">event, listener</span></span><span>) {
  </span><span><span class="hljs-keyword">const</span></span><span> </span><span><span class="hljs-title function_">wrapper</span></span><span> = (</span><span><span class="hljs-params">...args</span></span><span>) => {
    </span><span><span class="hljs-title function_">listener</span></span><span>(...args);
    </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-title function_">off</span></span><span>(event, wrapper);
  };

  </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-title function_">on</span></span><span>(event, wrapper);
}
</span></span></code></div></div></pre>

---

#### 2. **How do you avoid memory leaks?**

- Remove listeners when no longer needed
- Use `once` for one-time events
- Clear event map on teardown

---

#### 3. **Sync or async emitter?**

Current version → **synchronous**

Async version:

<pre class="overflow-visible! px-0!" data-start="2172" data-end="2335"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-title function_">emit</span></span><span>(</span><span><span class="hljs-params">event, ...args</span></span><span>) {
  </span><span><span class="hljs-keyword">if</span></span><span> (!</span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">events</span></span><span>[event]) </span><span><span class="hljs-keyword">return</span></span><span>;

  </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">events</span></span><span>[event].</span><span><span class="hljs-title function_">forEach</span></span><span>(</span><span><span class="hljs-function"><span class="hljs-params">listener</span></span></span><span> => {
    </span><span><span class="hljs-built_in">setTimeout</span></span><span>(</span><span><span class="hljs-function">() =></span></span><span> </span><span><span class="hljs-title function_">listener</span></span><span>(...args), </span><span><span class="hljs-number">0</span></span><span>);
  });
}
</span></span></code></div></div></pre>

---

### ⭐ Architect-Level Talking Points

- Pub-Sub enables:
  - Loose coupling
  - Scalable architecture
- Used in:
  - Analytics
  - Logging
  - State management
- Trade-offs:
  - Harder debugging
  - Event explosion if uncontrolled

---

### 🚩 Common Mistakes

- Overwriting listeners ❌
- Forgetting cleanup ❌
- Tight coupling with business logic ❌

## Question 11

**Topic: `Array.prototype.reduce` Polyfill**

**Implement a polyfill for `Array.prototype.reduce`.**

Your implementation should:

- Work like native `reduce`
- Accept:
  - Callback `(accumulator, currentValue, index, array)`
  - Optional `initialValue`
- Handle edge cases correctly

#### Example

<pre class="overflow-visible! px-0!" data-start="471" data-end="535"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span>[</span><span><span class="hljs-number">1</span></span><span>, </span><span><span class="hljs-number">2</span></span><span>, </span><span><span class="hljs-number">3</span></span><span>].</span><span><span class="hljs-title function_">myReduce</span></span><span>(</span><span><span class="hljs-function">(<span class="hljs-params">acc, curr</span></span></span><span>) => acc + curr, </span><span><span class="hljs-number">0</span></span><span>); </span><span><span class="hljs-comment">// 6</span></span><span>
</span></span></code></div></div></pre>

---

### ✅ Interview-Ready Answer (Full Polyfill)

<pre class="overflow-visible! px-0!" data-start="587" data-end="1235"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-title class_">Array</span></span><span>.</span><span><span class="hljs-property"><span class="hljs-keyword">prototype</span></span></span><span>.</span><span><span class="hljs-property">myReduce</span></span><span> = </span><span><span class="hljs-keyword">function</span></span><span> (</span><span><span class="hljs-params">callback, initialValue</span></span><span>) {
  </span><span><span class="hljs-keyword">if</span></span><span> (</span><span><span class="hljs-keyword">typeof</span></span><span> callback !== </span><span><span class="hljs-string">"function"</span></span><span>) {
    </span><span><span class="hljs-keyword">throw</span></span><span> </span><span><span class="hljs-keyword">new</span></span><span> </span><span><span class="hljs-title class_">TypeError</span></span><span>(callback + </span><span><span class="hljs-string">" is not a function"</span></span><span>);
  }

  </span><span><span class="hljs-keyword">const</span></span><span> array = </span><span><span class="hljs-variable language_">this</span></span><span>;
  </span><span><span class="hljs-keyword">let</span></span><span> accumulator;
  </span><span><span class="hljs-keyword">let</span></span><span> startIndex = </span><span><span class="hljs-number">0</span></span><span>;

  </span><span><span class="hljs-keyword">if</span></span><span> (</span><span><span class="hljs-variable language_">arguments</span></span><span>.</span><span><span class="hljs-property">length</span></span><span> > </span><span><span class="hljs-number">1</span></span><span>) {
    accumulator = initialValue;
  } </span><span><span class="hljs-keyword">else</span></span><span> {
    </span><span><span class="hljs-keyword">if</span></span><span> (array.</span><span><span class="hljs-property">length</span></span><span> === </span><span><span class="hljs-number">0</span></span><span>) {
      </span><span><span class="hljs-keyword">throw</span></span><span> </span><span><span class="hljs-keyword">new</span></span><span> </span><span><span class="hljs-title class_">TypeError</span></span><span>(</span><span><span class="hljs-string">"Reduce of empty array with no initial value"</span></span><span>);
    }
    accumulator = array[</span><span><span class="hljs-number">0</span></span><span>];
    startIndex = </span><span><span class="hljs-number">1</span></span><span>;
  }

  </span><span><span class="hljs-keyword">for</span></span><span> (</span><span><span class="hljs-keyword">let</span></span><span> i = startIndex; i < array.</span><span><span class="hljs-property">length</span></span><span>; i++) {
    </span><span><span class="hljs-keyword">if</span></span><span> (i </span><span><span class="hljs-keyword">in</span></span><span> array) {
      accumulator = </span><span><span class="hljs-title function_">callback</span></span><span>(accumulator, array[i], i, array);
    }
  }

  </span><span><span class="hljs-keyword">return</span></span><span> accumulator;
};
</span></span></code></div></div></pre>

---

### 🧠 Interview-Ready Explanation

- Validates callback
- Handles presence/absence of `initialValue`
- Throws correct error on empty array
- Skips sparse array holes (`i in array`)
- Matches native behavior closely

---

### 🔥 Follow-up Questions Interviewers Ask

#### 1. **Why check `i in array`?**

- Native `reduce` skips empty slots in sparse arrays

---

#### 2. **What happens without `initialValue`?**

- First element becomes accumulator
- Iteration starts from index `1`

---

#### 3. **Can `reduce` replace `map` and `filter`?**

Yes — but readability suffers.

<pre class="overflow-visible! px-0!" data-start="1809" data-end="1892"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span>array.</span><span><span class="hljs-title function_">reduce</span></span><span>(</span><span><span class="hljs-function">(<span class="hljs-params">acc, curr</span></span></span><span>) => {
  acc.</span><span><span class="hljs-title function_">push</span></span><span>(curr * </span><span><span class="hljs-number">2</span></span><span>);
  </span><span><span class="hljs-keyword">return</span></span><span> acc;
}, []);
</span></span></code></div></div></pre>

---

### ⭐ Architect-Level Talking Points

- `reduce` enables:
  - Data transformations
  - Aggregations
  - Immutable updates
- Overuse can hurt readability
- Prefer clarity over cleverness

---

### 🚩 Common Mistakes

- Ignoring empty array case ❌
- Not handling `initialValue` ❌
- Breaking sparse array behavior ❌

## Question 12

**Topic: Flatten Deeply Nested Arrays**

**Implement a function to flatten a deeply nested array.**

Requirements:

- Flatten to a single-level array
- Handle arbitrary nesting depth
- Do NOT use `Array.prototype.flat()`

#### Example

<pre class="overflow-visible! px-0!" data-start="409" data-end="470"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-title function_">flatten</span></span><span>([</span><span><span class="hljs-number">1</span></span><span>, [</span><span><span class="hljs-number">2</span></span><span>, [</span><span><span class="hljs-number">3</span></span><span>, [</span><span><span class="hljs-number">4</span></span><span>]], </span><span><span class="hljs-number">5</span></span><span>]]); 
</span><span><span class="hljs-comment">// [1, 2, 3, 4, 5]</span></span><span>
</span></span></code></div></div></pre>

---

### ✅ Interview-Ready Answer (Recursive – Most Expected)

<pre class="overflow-visible! px-0!" data-start="534" data-end="796"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">flatten</span></span><span>(</span><span><span class="hljs-params">arr</span></span><span>) {
  </span><span><span class="hljs-keyword">const</span></span><span> result = [];

  </span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">helper</span></span><span>(</span><span><span class="hljs-params">input</span></span><span>) {
    </span><span><span class="hljs-keyword">for</span></span><span> (</span><span><span class="hljs-keyword">let</span></span><span> item </span><span><span class="hljs-keyword">of</span></span><span> input) {
      </span><span><span class="hljs-keyword">if</span></span><span> (</span><span><span class="hljs-title class_">Array</span></span><span>.</span><span><span class="hljs-title function_">isArray</span></span><span>(item)) {
        </span><span><span class="hljs-title function_">helper</span></span><span>(item);
      } </span><span><span class="hljs-keyword">else</span></span><span> {
        result.</span><span><span class="hljs-title function_">push</span></span><span>(item);
      }
    }
  }

  </span><span><span class="hljs-title function_">helper</span></span><span>(arr);
  </span><span><span class="hljs-keyword">return</span></span><span> result;
}
</span></span></code></div></div></pre>

---

### 🧠 Interview-Ready Explanation

- Uses recursion to traverse nested arrays
- Depth-first traversal
- Pushes non-array values into result
- Simple and readable

---

### 🔥 Follow-up Questions Interviewers Ask

#### 1. **Time & space complexity?**

- Time → **O(n)** (visits every element once)
- Space → **O(n)** (result + call stack)

---

#### 2. **What if nesting is very deep?**

- Risk of stack overflow
- Use iterative approach instead

---

### ⭐ Iterative Solution (Senior-Level)

<pre class="overflow-visible! px-0!" data-start="1289" data-end="1562"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">flatten</span></span><span>(</span><span><span class="hljs-params">arr</span></span><span>) {
  </span><span><span class="hljs-keyword">const</span></span><span> result = [];
  </span><span><span class="hljs-keyword">const</span></span><span> stack = [...arr];

  </span><span><span class="hljs-keyword">while</span></span><span> (stack.</span><span><span class="hljs-property">length</span></span><span>) {
    </span><span><span class="hljs-keyword">const</span></span><span> item = stack.</span><span><span class="hljs-title function_">pop</span></span><span>();

    </span><span><span class="hljs-keyword">if</span></span><span> (</span><span><span class="hljs-title class_">Array</span></span><span>.</span><span><span class="hljs-title function_">isArray</span></span><span>(item)) {
      stack.</span><span><span class="hljs-title function_">push</span></span><span>(...item);
    } </span><span><span class="hljs-keyword">else</span></span><span> {
      result.</span><span><span class="hljs-title function_">push</span></span><span>(item);
    }
  }

  </span><span><span class="hljs-keyword">return</span></span><span> result.</span><span><span class="hljs-title function_">reverse</span></span><span>();
}
</span></span></code></div></div></pre>

---

### 🔥 Interview Bonus: `reduce` Version

<pre class="overflow-visible! px-0!" data-start="1610" data-end="1771"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">flatten</span></span><span>(</span><span><span class="hljs-params">arr</span></span><span>) {
  </span><span><span class="hljs-keyword">return</span></span><span> arr.</span><span><span class="hljs-title function_">reduce</span></span><span>(</span><span><span class="hljs-function">(<span class="hljs-params">acc, curr</span></span></span><span>) => {
    </span><span><span class="hljs-keyword">return</span></span><span> acc.</span><span><span class="hljs-title function_">concat</span></span><span>(
      </span><span><span class="hljs-title class_">Array</span></span><span>.</span><span><span class="hljs-title function_">isArray</span></span><span>(curr) ? </span><span><span class="hljs-title function_">flatten</span></span><span>(curr) : curr
    );
  }, []);
}
</span></span></code></div></div></pre>

---

#### 🚩 Common Mistakes

- Mutating input array ❌
- Forgetting deep nesting ❌
- Stack overflow risk ❌

## Question 13

**Topic: `call` & `apply` Polyfills**

**Implement polyfills for `Function.prototype.call` and `Function.prototype.apply`.**

Requirements:

- Explicitly bind `this`
- Accept arguments correctly
- Work for any function
- Avoid modifying the context permanently

### Example

<pre class="overflow-visible! px-0!" data-start="441" data-end="653"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">greet</span></span><span>(</span><span><span class="hljs-params">city, country</span></span><span>) {
  </span><span><span class="hljs-keyword">return</span></span><span> </span><span><span class="hljs-string">`<span class="hljs-subst">${<span class="hljs-variable language_">this</span></span></span></span><span>.name} from </span><span><span class="hljs-subst">${city}</span></span><span>, </span><span><span class="hljs-subst">${country}</span></span><span>`;
}

</span><span><span class="hljs-keyword">const</span></span><span> person = { </span><span><span class="hljs-attr">name</span></span><span>: </span><span><span class="hljs-string">"Amit"</span></span><span> };

greet.</span><span><span class="hljs-title function_">myCall</span></span><span>(person, </span><span><span class="hljs-string">"Delhi"</span></span><span>, </span><span><span class="hljs-string">"India"</span></span><span>); 
greet.</span><span><span class="hljs-title function_">myApply</span></span><span>(person, [</span><span><span class="hljs-string">"Delhi"</span></span><span>, </span><span><span class="hljs-string">"India"</span></span><span>]);
</span></span></code></div></div></pre>

---

### ✅ Interview-Ready Answer (Correct & Clean)

### `call` Polyfill

<pre class="overflow-visible! px-0!" data-start="728" data-end="983"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-title class_">Function</span></span><span>.</span><span><span class="hljs-property"><span class="hljs-keyword">prototype</span></span></span><span>.</span><span><span class="hljs-property">myCall</span></span><span> = </span><span><span class="hljs-keyword">function</span></span><span> (</span><span><span class="hljs-params">context, ...args</span></span><span>) {
  context = context || globalThis;

  </span><span><span class="hljs-keyword">const</span></span><span> fnSymbol = </span><span><span class="hljs-title class_">Symbol</span></span><span>();
  context[fnSymbol] = </span><span><span class="hljs-variable language_">this</span></span><span>;

  </span><span><span class="hljs-keyword">const</span></span><span> result = context[fnSymbol](...args);
  </span><span><span class="hljs-keyword">delete</span></span><span> context[fnSymbol];

  </span><span><span class="hljs-keyword">return</span></span><span> result;
};
</span></span></code></div></div></pre>

---

### `apply` Polyfill

<pre class="overflow-visible! px-0!" data-start="1012" data-end="1270"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-title class_">Function</span></span><span>.</span><span><span class="hljs-property"><span class="hljs-keyword">prototype</span></span></span><span>.</span><span><span class="hljs-property">myApply</span></span><span> = </span><span><span class="hljs-keyword">function</span></span><span> (</span><span><span class="hljs-params">context, args = []</span></span><span>) {
  context = context || globalThis;

  </span><span><span class="hljs-keyword">const</span></span><span> fnSymbol = </span><span><span class="hljs-title class_">Symbol</span></span><span>();
  context[fnSymbol] = </span><span><span class="hljs-variable language_">this</span></span><span>;

  </span><span><span class="hljs-keyword">const</span></span><span> result = context[fnSymbol](...args);
  </span><span><span class="hljs-keyword">delete</span></span><span> context[fnSymbol];

  </span><span><span class="hljs-keyword">return</span></span><span> result;
};
</span></span></code></div></div></pre>

---

### 🧠 Interview-Ready Explanation

- JS functions are objects
- We temporarily attach the function to the context
- Execute it so `this` points to the context
- Use `Symbol` to avoid property collision
- Clean up afterward

---

### 🔥 Follow-up Questions Interviewers Ask

#### 1. **Why use `Symbol`?**

- Prevents overwriting existing properties
- Ensures uniqueness

---

#### 2. **What if context is `null` or `undefined`?**

- Defaults to `globalThis`
- Matches native behavior (non-strict mode)

---

#### 3. **Difference between `call` & `apply`?**

- `call` → arguments individually
- `apply` → arguments as array

---

### ⭐ Senior-Level Insight

- These polyfills explain how:
  - `bind`
  - `new`
  - method invocation

    actually work internally

---

### 🚩 Common Mistakes

- Forgetting cleanup ❌
- Mutating context permanently ❌
- Ignoring `null` context ❌

## Question 14

**Topic: Implement the `new` Operator**

**Implement a custom `new` operator (`myNew`).**

Your implementation should:

- Create a new object
- Set the prototype correctly
- Bind `this` to the new object
- Return the correct value

#### Example

<pre class="overflow-visible! px-0!" data-start="418" data-end="605"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">Person</span></span><span>(</span><span><span class="hljs-params">name, age</span></span><span>) {
  </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">name</span></span><span> = name;
  </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">age</span></span><span> = age;
}

</span><span><span class="hljs-keyword">const</span></span><span> p = </span><span><span class="hljs-title function_">myNew</span></span><span>(</span><span><span class="hljs-title class_">Person</span></span><span>, </span><span><span class="hljs-string">"Amit"</span></span><span>, </span><span><span class="hljs-number">30</span></span><span>);
</span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(p.</span><span><span class="hljs-property">name</span></span><span>); </span><span><span class="hljs-comment">// Amit</span></span><span>
</span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(p </span><span><span class="hljs-keyword">instanceof</span></span><span> </span><span><span class="hljs-title class_">Person</span></span><span>); </span><span><span class="hljs-comment">// true</span></span><span>
</span></span></code></div></div></pre>

---

### ✅ Interview-Ready Answer (Correct Implementation)

<pre class="overflow-visible! px-0!" data-start="666" data-end="1023"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">myNew</span></span><span>(</span><span><span class="hljs-params">Constructor, ...args</span></span><span>) {
  </span><span><span class="hljs-comment">// 1. Create a new object</span></span><span>
  </span><span><span class="hljs-keyword">const</span></span><span> obj = </span><span><span class="hljs-title class_">Object</span></span><span>.</span><span><span class="hljs-title function_">create</span></span><span>(</span><span><span class="hljs-title class_">Constructor</span></span><span>.</span><span><span class="hljs-property"><span class="hljs-keyword">prototype</span></span></span><span>);

  </span><span><span class="hljs-comment">// 2. Call constructor with `this` bound to obj</span></span><span>
  </span><span><span class="hljs-keyword">const</span></span><span> result = </span><span><span class="hljs-title class_">Constructor</span></span><span>.</span><span><span class="hljs-title function_">apply</span></span><span>(obj, args);

  </span><span><span class="hljs-comment">// 3. If constructor returns an object, use it</span></span><span>
  </span><span><span class="hljs-keyword">return</span></span><span> result !== </span><span><span class="hljs-literal">null</span></span><span> && </span><span><span class="hljs-keyword">typeof</span></span><span> result === </span><span><span class="hljs-string">"object"</span></span><span>
    ? result
    : obj;
}
</span></span></code></div></div></pre>

---

### 🧠 Interview-Ready Explanation (Say This Clearly)

The `new` keyword does **four things** :

1. Creates a new empty object
2. Links it to `Constructor.prototype`
3. Binds `this` to the new object
4. Returns the object (unless constructor returns another object)

This implementation follows the same steps.

---

### 🔥 Follow-up Questions Interviewers Ask

#### 1. **Why `Object.create` instead of `{}`?**

- Ensures correct prototype chain
- `{}` does not link to `Constructor.prototype`

---

#### 2. **What if constructor returns a primitive?**

- Ignored
- Newly created object is returned

---

#### 3. **How does `instanceof` work here?**

- Prototype chain contains `Constructor.prototype`

---

### ⭐ Architect-Level Talking Points

- Understanding `new` helps with:
  - Prototypal inheritance
  - Memory efficiency
  - Debugging framework internals
- `class` is just syntax sugar over this behavior

---

### 🚩 Common Mistakes

- Forgetting prototype linking ❌
- Always returning constructor result ❌
- Using arrow functions as constructors ❌

## Question 15

**Topic: Currying & Partial Application**

**Implement a `curry` function.**

It should:

- Transform a function with multiple arguments
- Into a sequence of functions each taking one (or more) arguments
- Execute only when all arguments are provided

### Example

<pre class="overflow-visible! px-0!" data-start="464" data-end="640"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">sum</span></span><span>(</span><span><span class="hljs-params">a, b, c</span></span><span>) {
  </span><span><span class="hljs-keyword">return</span></span><span> a + b + c;
}

</span><span><span class="hljs-keyword">const</span></span><span> curriedSum = </span><span><span class="hljs-title function_">curry</span></span><span>(sum);

</span><span><span class="hljs-title function_">curriedSum</span></span><span>(</span><span><span class="hljs-number">1</span></span><span>)(</span><span><span class="hljs-number">2</span></span><span>)(</span><span><span class="hljs-number">3</span></span><span>);     </span><span><span class="hljs-comment">// 6</span></span><span>
</span><span><span class="hljs-title function_">curriedSum</span></span><span>(</span><span><span class="hljs-number">1</span></span><span>, </span><span><span class="hljs-number">2</span></span><span>)(</span><span><span class="hljs-number">3</span></span><span>);    </span><span><span class="hljs-comment">// 6</span></span><span>
</span><span><span class="hljs-title function_">curriedSum</span></span><span>(</span><span><span class="hljs-number">1</span></span><span>)(</span><span><span class="hljs-number">2</span></span><span>, </span><span><span class="hljs-number">3</span></span><span>);    </span><span><span class="hljs-comment">// 6</span></span><span>
</span></span></code></div></div></pre>

---

### ✅ Interview-Ready Answer (Flexible & Correct)

<pre class="overflow-visible! px-0!" data-start="697" data-end="949"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">curry</span></span><span>(</span><span><span class="hljs-params">fn</span></span><span>) {
  </span><span><span class="hljs-keyword">return</span></span><span> </span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">curried</span></span><span>(</span><span><span class="hljs-params">...args</span></span><span>) {
    </span><span><span class="hljs-keyword">if</span></span><span> (args.</span><span><span class="hljs-property">length</span></span><span> >= fn.</span><span><span class="hljs-property">length</span></span><span>) {
      </span><span><span class="hljs-keyword">return</span></span><span> fn.</span><span><span class="hljs-title function_">apply</span></span><span>(</span><span><span class="hljs-variable language_">this</span></span><span>, args);
    }

    </span><span><span class="hljs-keyword">return</span></span><span> </span><span><span class="hljs-keyword">function</span></span><span> (</span><span><span class="hljs-params">...nextArgs</span></span><span>) {
      </span><span><span class="hljs-keyword">return</span></span><span> curried.</span><span><span class="hljs-title function_">apply</span></span><span>(</span><span><span class="hljs-variable language_">this</span></span><span>, args.</span><span><span class="hljs-title function_">concat</span></span><span>(nextArgs));
    };
  };
}
</span></span></code></div></div></pre>

---

### 🧠 Interview-Ready Explanation

- `fn.length` gives number of expected parameters
- `curried` collects arguments using closure
- Once enough arguments are collected:
  - Original function is executed
- Supports flexible argument grouping

---

### 🔥 Follow-up Questions Interviewers Ask

#### 1. **Difference between currying & partial application?**

| Currying               | Partial Application  |
| ---------------------- | -------------------- |
| One argument at a time | Some arguments fixed |
| Functional programming | Utility-based        |
| `f(a)(b)(c)`           | `f(a, b)(c)`         |

---

#### 2. **Real-world use cases?**

- Reusable configuration
- Logging utilities
- Functional pipelines
- Redux-style reducers

---

### ⭐ Senior-Level Enhancement (Infinite Currying)

<pre class="overflow-visible! px-0!" data-start="1673" data-end="1805"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">infiniteSum</span></span><span>(</span><span><span class="hljs-params">a</span></span><span>) {
  </span><span><span class="hljs-keyword">return</span></span><span> </span><span><span class="hljs-keyword">function</span></span><span> (</span><span><span class="hljs-params">b</span></span><span>) {
    </span><span><span class="hljs-keyword">if</span></span><span> (b === </span><span><span class="hljs-literal">undefined</span></span><span>) </span><span><span class="hljs-keyword">return</span></span><span> a;
    </span><span><span class="hljs-keyword">return</span></span><span> </span><span><span class="hljs-title function_">infiniteSum</span></span><span>(a + b);
  };
}
</span></span></code></div></div></pre>

Usage:

<pre class="overflow-visible! px-0!" data-start="1814" data-end="1856"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-title function_">infiniteSum</span></span><span>(</span><span><span class="hljs-number">1</span></span><span>)(</span><span><span class="hljs-number">2</span></span><span>)(</span><span><span class="hljs-number">3</span></span><span>)(</span><span><span class="hljs-number">4</span></span><span>)(); </span><span><span class="hljs-comment">// 10</span></span><span>
</span></span></code></div></div></pre>

---

### 🚩 Common Mistakes

- Ignoring function arity
- Losing `this`
- Not handling multiple arguments

## Question 16

**Topic: Type Coercion & Tricky Outputs**

**What will be the output of the following code snippets and WHY?**

#### Snippet 1

<pre class="overflow-visible! px-0!" data-start="321" data-end="396"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>([] + []);
</span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>([] + {});
</span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>({} + []);
</span></span></code></div></div></pre>

---

### ✅ Correct Output

<pre class="overflow-visible! px-0!" data-start="424" data-end="473"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-txt"><span><span>""
"[object Object]"
"[object Object]"
</span></span></code></div></div></pre>

---

### 🧠 Interview-Ready Explanation

#### Key Rule

> `+` operator triggers **type coercion**
>
> Objects are converted using `ToPrimitive`

---

#### Breakdown

#### `[] + []`

- Both arrays → `""`
- `"" + ""` → empty string

#### `[] + {}`

- `[]` → `""`
- `{}` → `"[object Object]"`
- Result → `"[object Object]"`

#### `{}` + `[]`

⚠️ Tricky one

- `{}` is treated as an **empty block** , not an object
- Expression becomes:

<pre class="overflow-visible! px-0!" data-start="900" data-end="913"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span>+[]
</span></span></code></div></div></pre>

- `+[]` → `0`
- But in `console.log({} + [])`, `{}` is parsed as object
- Object → `"[object Object]"`

---

### ❓ Snippet 2

<pre class="overflow-visible! px-0!" data-start="1039" data-end="1170"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-string">"5"</span></span><span> - </span><span><span class="hljs-number">1</span></span><span>);
</span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-string">"5"</span></span><span> + </span><span><span class="hljs-number">1</span></span><span>);
</span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-literal">true</span></span><span> + </span><span><span class="hljs-literal">false</span></span><span>);
</span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-literal">null</span></span><span> + </span><span><span class="hljs-number">1</span></span><span>);
</span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-literal">undefined</span></span><span> + </span><span><span class="hljs-number">1</span></span><span>);
</span></span></code></div></div></pre>

---

### ✅ Correct Output

<pre class="overflow-visible! px-0!" data-start="1198" data-end="1223"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-txt"><span><span>4
"51"
1
1
NaN
</span></span></code></div></div></pre>

---

### 🧠 Explanation (Say This Confidently)

- `-` → numeric coercion
- `+` → string concatenation if one operand is string
- `true` → `1`, `false` → `0`
- `null` → `0`
- `undefined` → `NaN`

---

### ❓ Snippet 3 (Equality Madness)

<pre class="overflow-visible! px-0!" data-start="1459" data-end="1597"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-literal">false</span></span><span> == </span><span><span class="hljs-number">0</span></span><span>);
</span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-literal">false</span></span><span> == </span><span><span class="hljs-string">""</span></span><span>);
</span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-number">0</span></span><span> == </span><span><span class="hljs-string">""</span></span><span>);
</span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-literal">null</span></span><span> == </span><span><span class="hljs-literal">undefined</span></span><span>);
</span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-literal">null</span></span><span> == </span><span><span class="hljs-number">0</span></span><span>);
</span></span></code></div></div></pre>

---

### ✅ Output

<pre class="overflow-visible! px-0!" data-start="1617" data-end="1653"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-txt"><span><span>true
true
true
true
false
</span></span></code></div></div></pre>

---

### 🧠 Golden Interview Line (MEMORIZE)

> \*\*`==` performs coercion, `===` does not.
>
> Never explain equality without mentioning coercion rules.\*\*

---

### ⭐ Senior-Level Rule of Thumb

- Use `===` always
- Understand `==` for debugging legacy code only
- `null == undefined` is the **only intentional exception**

---

### 🚩 Common Candidate Mistakes

- Guessing outputs ❌
- Saying “JS is weird” ❌
- Not explaining coercion steps ❌

## Question 17

**Topic: Retry Mechanism with Exponential Backoff**

---

### ❓ Interview Question

**Implement a function `retry(fn, retries, delay)`**

It should:

- Retry an async function on failure
- Retry up to `retries` times
- Increase delay exponentially between retries
- Reject after all retries fail

#### Example

<pre class="overflow-visible! px-0!" data-start="447" data-end="527"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-title function_">retry</span></span><span>(fetchData, </span><span><span class="hljs-number">3</span></span><span>, </span><span><span class="hljs-number">500</span></span><span>)
  .</span><span><span class="hljs-title function_">then</span></span><span>(</span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-property">log</span></span><span>)
  .</span><span><span class="hljs-title function_">catch</span></span><span>(</span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-property">error</span></span><span>);
</span></span></code></div></div></pre>

Retry delays:

<pre class="overflow-visible! px-0!" data-start="543" data-end="574"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre!"><span><span>500ms → 1000ms → 2000ms
</span></span></code></div></div></pre>

---

### ✅ Interview-Ready Answer (Clean & Practical)

<pre class="overflow-visible! px-0!" data-start="630" data-end="1020"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">retry</span></span><span>(</span><span><span class="hljs-params">fn, retries, delay</span></span><span>) {
  </span><span><span class="hljs-keyword">return</span></span><span> </span><span><span class="hljs-keyword">new</span></span><span> </span><span><span class="hljs-title class_">Promise</span></span><span>(</span><span><span class="hljs-function">(<span class="hljs-params">resolve, reject</span></span></span><span>) => {
    </span><span><span class="hljs-title function_">fn</span></span><span>()
      .</span><span><span class="hljs-title function_">then</span></span><span>(resolve)
      .</span><span><span class="hljs-title function_">catch</span></span><span>(</span><span><span class="hljs-function"><span class="hljs-params">error</span></span></span><span> => {
        </span><span><span class="hljs-keyword">if</span></span><span> (retries === </span><span><span class="hljs-number">0</span></span><span>) {
          </span><span><span class="hljs-title function_">reject</span></span><span>(error);
          </span><span><span class="hljs-keyword">return</span></span><span>;
        }

        </span><span><span class="hljs-built_in">setTimeout</span></span><span>(</span><span><span class="hljs-function">() =></span></span><span> {
          </span><span><span class="hljs-title function_">retry</span></span><span>(fn, retries - </span><span><span class="hljs-number">1</span></span><span>, delay * </span><span><span class="hljs-number">2</span></span><span>)
            .</span><span><span class="hljs-title function_">then</span></span><span>(resolve)
            .</span><span><span class="hljs-title function_">catch</span></span><span>(reject);
        }, delay);
      });
  });
}
</span></span></code></div></div></pre>

---

### 🧠 Interview-Ready Explanation

- Calls `fn`
- If it fails:
  - Check retry count
  - Wait for `delay`
  - Retry with doubled delay
- Uses recursion for clarity
- Preserves promise chain

---

### 🔥 Follow-up Questions Interviewers Ask

#### 1. **Why exponential backoff?**

- Prevents server overload
- Improves stability
- Industry standard (AWS, Google)

---

#### 2. **How do you add jitter?** (Senior-level)

<pre class="overflow-visible! px-0!" data-start="1441" data-end="1521"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">const</span></span><span> jitter = </span><span><span class="hljs-title class_">Math</span></span><span>.</span><span><span class="hljs-title function_">random</span></span><span>() * delay;
</span><span><span class="hljs-built_in">setTimeout</span></span><span>(..., delay + jitter);
</span></span></code></div></div></pre>

---

#### 3. **How do you cancel retries?**

- Use `AbortController`
- Or external cancellation flag

---

### ⭐ Async/Await Version (Cleaner)

<pre class="overflow-visible! px-0!" data-start="1664" data-end="1905"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">async</span></span><span> </span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">retry</span></span><span>(</span><span><span class="hljs-params">fn, retries, delay</span></span><span>) {
  </span><span><span class="hljs-keyword">try</span></span><span> {
    </span><span><span class="hljs-keyword">return</span></span><span> </span><span><span class="hljs-keyword">await</span></span><span> </span><span><span class="hljs-title function_">fn</span></span><span>();
  } </span><span><span class="hljs-keyword">catch</span></span><span> (err) {
    </span><span><span class="hljs-keyword">if</span></span><span> (retries === </span><span><span class="hljs-number">0</span></span><span>) </span><span><span class="hljs-keyword">throw</span></span><span> err;
    </span><span><span class="hljs-keyword">await</span></span><span> </span><span><span class="hljs-keyword">new</span></span><span> </span><span><span class="hljs-title class_">Promise</span></span><span>(</span><span><span class="hljs-function"><span class="hljs-params">res</span></span></span><span> => </span><span><span class="hljs-built_in">setTimeout</span></span><span>(res, delay));
    </span><span><span class="hljs-keyword">return</span></span><span> </span><span><span class="hljs-title function_">retry</span></span><span>(fn, retries - </span><span><span class="hljs-number">1</span></span><span>, delay * </span><span><span class="hljs-number">2</span></span><span>);
  }
}
</span></span></code></div></div></pre>

---

### 🚩 Common Mistakes

- Infinite retries ❌
- Not returning promises ❌
- Fixed delay (no backoff) ❌

## Question 18

**Topic: Limit Concurrent Async Requests (Promise Pool)**

**Implement a function `promisePool(tasks, limit)`**

- `tasks` → array of functions returning promises
- `limit` → max number of concurrent executions
- Execute all tasks
- Resolve with results **in the same order**

#### Example

<pre class="overflow-visible! px-0!" data-start="472" data-end="629"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">const</span></span><span> tasks = [
  </span><span><span class="hljs-function">() =></span></span><span> </span><span><span class="hljs-title function_">fetchData</span></span><span>(</span><span><span class="hljs-number">1</span></span><span>),
  </span><span><span class="hljs-function">() =></span></span><span> </span><span><span class="hljs-title function_">fetchData</span></span><span>(</span><span><span class="hljs-number">2</span></span><span>),
  </span><span><span class="hljs-function">() =></span></span><span> </span><span><span class="hljs-title function_">fetchData</span></span><span>(</span><span><span class="hljs-number">3</span></span><span>),
  </span><span><span class="hljs-function">() =></span></span><span> </span><span><span class="hljs-title function_">fetchData</span></span><span>(</span><span><span class="hljs-number">4</span></span><span>)
];

</span><span><span class="hljs-title function_">promisePool</span></span><span>(tasks, </span><span><span class="hljs-number">2</span></span><span>).</span><span><span class="hljs-title function_">then</span></span><span>(</span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-property">log</span></span><span>);
</span></span></code></div></div></pre>

---

### ✅ Interview-Ready Answer (Clean & Efficient)

<pre class="overflow-visible! px-0!" data-start="685" data-end="1373"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">promisePool</span></span><span>(</span><span><span class="hljs-params">tasks, limit</span></span><span>) {
  </span><span><span class="hljs-keyword">return</span></span><span> </span><span><span class="hljs-keyword">new</span></span><span> </span><span><span class="hljs-title class_">Promise</span></span><span>(</span><span><span class="hljs-function">(<span class="hljs-params">resolve, reject</span></span></span><span>) => {
    </span><span><span class="hljs-keyword">const</span></span><span> results = [];
    </span><span><span class="hljs-keyword">let</span></span><span> inFlight = </span><span><span class="hljs-number">0</span></span><span>;
    </span><span><span class="hljs-keyword">let</span></span><span> index = </span><span><span class="hljs-number">0</span></span><span>;

    </span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">runNext</span></span><span>(</span><span><span class="hljs-params"></span></span><span>) {
      </span><span><span class="hljs-keyword">if</span></span><span> (index === tasks.</span><span><span class="hljs-property">length</span></span><span> && inFlight === </span><span><span class="hljs-number">0</span></span><span>) {
        </span><span><span class="hljs-title function_">resolve</span></span><span>(results);
        </span><span><span class="hljs-keyword">return</span></span><span>;
      }

      </span><span><span class="hljs-keyword">while</span></span><span> (inFlight < limit && index < tasks.</span><span><span class="hljs-property">length</span></span><span>) {
        </span><span><span class="hljs-keyword">const</span></span><span> currentIndex = index;
        </span><span><span class="hljs-keyword">const</span></span><span> task = tasks[index++];
        inFlight++;

        </span><span><span class="hljs-title function_">task</span></span><span>()
          .</span><span><span class="hljs-title function_">then</span></span><span>(</span><span><span class="hljs-function"><span class="hljs-params">result</span></span></span><span> => {
            results[currentIndex] = result;
          })
          .</span><span><span class="hljs-title function_">catch</span></span><span>(reject)
          .</span><span><span class="hljs-title function_">finally</span></span><span>(</span><span><span class="hljs-function">() =></span></span><span> {
            inFlight--;
            </span><span><span class="hljs-title function_">runNext</span></span><span>();
          });
      }
    }

    </span><span><span class="hljs-title function_">runNext</span></span><span>();
  });
}
</span></span></code></div></div></pre>

---

### 🧠 Interview-Ready Explanation

- Controls concurrency using `inFlight` counter
- Starts tasks until limit is reached
- On completion:
  - Stores result at correct index
  - Launches next task
- Resolves only when:
  - All tasks started
  - All promises settled

---

### 🔥 Follow-up Questions Interviewers Ask

#### 1. **Sequential vs parallel?**

- Sequential → limit = 1
- Parallel → limit = tasks.length
- Pool → controlled parallelism

---

#### 2. **What if one task fails?**

- Current implementation fails fast
- Can be modified to collect errors

---

#### 3. **Async/Await version?**

<pre class="overflow-visible! px-0!" data-start="1973" data-end="2294"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">async</span></span><span> </span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">promisePool</span></span><span>(</span><span><span class="hljs-params">tasks, limit</span></span><span>) {
  </span><span><span class="hljs-keyword">const</span></span><span> results = [];
  </span><span><span class="hljs-keyword">let</span></span><span> index = </span><span><span class="hljs-number">0</span></span><span>;

  </span><span><span class="hljs-keyword">async</span></span><span> </span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">worker</span></span><span>(</span><span><span class="hljs-params"></span></span><span>) {
    </span><span><span class="hljs-keyword">while</span></span><span> (index < tasks.</span><span><span class="hljs-property">length</span></span><span>) {
      </span><span><span class="hljs-keyword">const</span></span><span> current = index++;
      results[current] = </span><span><span class="hljs-keyword">await</span></span><span> tasks[current]();
    }
  }

  </span><span><span class="hljs-keyword">await</span></span><span> </span><span><span class="hljs-title class_">Promise</span></span><span>.</span><span><span class="hljs-title function_">all</span></span><span>(</span><span><span class="hljs-title class_">Array</span></span><span>(limit).</span><span><span class="hljs-title function_">fill</span></span><span>(</span><span><span class="hljs-number">0</span></span><span>).</span><span><span class="hljs-title function_">map</span></span><span>(worker));
  </span><span><span class="hljs-keyword">return</span></span><span> results;
}
</span></span></code></div></div></pre>

---

### ⭐ Architect-Level Talking Points

- Used in:
  - API batching
  - Image loading
  - Background processing
- Prevents:
  - Network congestion
  - Rate-limit violations

---

### 🚩 Common Mistakes

- Losing result order ❌
- Launching all promises ❌
- Race conditions ❌

## Question 19

**Topic: Memoization (Caching Function Results)**

**Implement a `memoize` function.**

It should:

- Cache results of function calls
- Return cached result for same inputs
- Work with multiple arguments
- Improve performance for expensive computations

### Example

<pre class="overflow-visible! px-0!" data-start="465" data-end="660"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">slowAdd</span></span><span>(</span><span><span class="hljs-params">a, b</span></span><span>) {
  </span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-string">"Computing..."</span></span><span>);
  </span><span><span class="hljs-keyword">return</span></span><span> a + b;
}

</span><span><span class="hljs-keyword">const</span></span><span> memoizedAdd = </span><span><span class="hljs-title function_">memoize</span></span><span>(slowAdd);

</span><span><span class="hljs-title function_">memoizedAdd</span></span><span>(</span><span><span class="hljs-number">2</span></span><span>, </span><span><span class="hljs-number">3</span></span><span>); </span><span><span class="hljs-comment">// Computing... → 5</span></span><span>
</span><span><span class="hljs-title function_">memoizedAdd</span></span><span>(</span><span><span class="hljs-number">2</span></span><span>, </span><span><span class="hljs-number">3</span></span><span>); </span><span><span class="hljs-comment">// 5 (cached)</span></span><span>
</span></span></code></div></div></pre>

---

### ✅ Interview-Ready Answer (Simple & Effective)

<pre class="overflow-visible! px-0!" data-start="717" data-end="1003"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">memoize</span></span><span>(</span><span><span class="hljs-params">fn</span></span><span>) {
  </span><span><span class="hljs-keyword">const</span></span><span> cache = </span><span><span class="hljs-keyword">new</span></span><span> </span><span><span class="hljs-title class_">Map</span></span><span>();

  </span><span><span class="hljs-keyword">return</span></span><span> </span><span><span class="hljs-keyword">function</span></span><span> (</span><span><span class="hljs-params">...args</span></span><span>) {
    </span><span><span class="hljs-keyword">const</span></span><span> key = </span><span><span class="hljs-title class_">JSON</span></span><span>.</span><span><span class="hljs-title function_">stringify</span></span><span>(args);

    </span><span><span class="hljs-keyword">if</span></span><span> (cache.</span><span><span class="hljs-title function_">has</span></span><span>(key)) {
      </span><span><span class="hljs-keyword">return</span></span><span> cache.</span><span><span class="hljs-title function_">get</span></span><span>(key);
    }

    </span><span><span class="hljs-keyword">const</span></span><span> result = fn.</span><span><span class="hljs-title function_">apply</span></span><span>(</span><span><span class="hljs-variable language_">this</span></span><span>, args);
    cache.</span><span><span class="hljs-title function_">set</span></span><span>(key, result);
    </span><span><span class="hljs-keyword">return</span></span><span> result;
  };
}
</span></span></code></div></div></pre>

---

### 🧠 Interview-Ready Explanation

- Uses closure to store cache
- `Map` for efficient lookup
- Arguments serialized as cache key
- Preserves `this` using `apply`

---

### 🔥 Follow-up Questions Interviewers Ask

#### 1. **Why not use an object instead of `Map`?**

- `Map` allows:
  - Any key type
  - Better performance
  - No prototype collisions

---

#### 2. **Problems with `JSON.stringify` as key?**

- Order-sensitive
- Fails for:
  - Functions
  - Circular references
- Acceptable for simple inputs

---

### ⭐ Senior-Level Enhancement (Reference-based Cache)

<pre class="overflow-visible! px-0!" data-start="1575" data-end="1820"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">memoize</span></span><span>(</span><span><span class="hljs-params">fn</span></span><span>) {
  </span><span><span class="hljs-keyword">const</span></span><span> cache = </span><span><span class="hljs-keyword">new</span></span><span> </span><span><span class="hljs-title class_">WeakMap</span></span><span>();

  </span><span><span class="hljs-keyword">return</span></span><span> </span><span><span class="hljs-keyword">function</span></span><span> (</span><span><span class="hljs-params">arg</span></span><span>) {
    </span><span><span class="hljs-keyword">if</span></span><span> (cache.</span><span><span class="hljs-title function_">has</span></span><span>(arg)) {
      </span><span><span class="hljs-keyword">return</span></span><span> cache.</span><span><span class="hljs-title function_">get</span></span><span>(arg);
    }

    </span><span><span class="hljs-keyword">const</span></span><span> result = fn.</span><span><span class="hljs-title function_">call</span></span><span>(</span><span><span class="hljs-variable language_">this</span></span><span>, arg);
    cache.</span><span><span class="hljs-title function_">set</span></span><span>(arg, result);
    </span><span><span class="hljs-keyword">return</span></span><span> result;
  };
}
</span></span></code></div></div></pre>

💡 Best for object-based arguments.

---

### 🧠 Architect-Level Talking Points

- Memoization trades **memory for speed**
- Great for:
  - Pure functions
  - Expensive computations
- Dangerous for:
  - Side-effect-heavy functions

---

### 🚩 Common Mistakes

- Caching mutable objects ❌
- Memory leaks ❌
- Using memoization blindly ❌

## Question 20

**Topic: Rate Limiter (System Design + JS)**

**Implement a rate limiter.**

Requirements:

- Allow **N requests per T milliseconds**
- Reject or delay requests beyond the limit
- Should work per user / per key
- Clean and reusable design

### Example

<pre class="overflow-visible! px-0!" data-start="459" data-end="640"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">const</span></span><span> limiter = </span><span><span class="hljs-keyword">new</span></span><span> </span><span><span class="hljs-title class_">RateLimiter</span></span><span>(</span><span><span class="hljs-number">3</span></span><span>, </span><span><span class="hljs-number">1000</span></span><span>);

limiter.</span><span><span class="hljs-title function_">allow</span></span><span>(</span><span><span class="hljs-string">"user1"</span></span><span>); </span><span><span class="hljs-comment">// true</span></span><span>
limiter.</span><span><span class="hljs-title function_">allow</span></span><span>(</span><span><span class="hljs-string">"user1"</span></span><span>); </span><span><span class="hljs-comment">// true</span></span><span>
limiter.</span><span><span class="hljs-title function_">allow</span></span><span>(</span><span><span class="hljs-string">"user1"</span></span><span>); </span><span><span class="hljs-comment">// true</span></span><span>
limiter.</span><span><span class="hljs-title function_">allow</span></span><span>(</span><span><span class="hljs-string">"user1"</span></span><span>); </span><span><span class="hljs-comment">// false</span></span><span>
</span></span></code></div></div></pre>

---

### ✅ Interview-Ready Answer (Sliding Window – Practical)

<pre class="overflow-visible! px-0!" data-start="705" data-end="1267"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">class</span></span><span> </span><span><span class="hljs-title class_">RateLimiter</span></span><span> {
  </span><span><span class="hljs-title function_">constructor</span></span><span>(</span><span><span class="hljs-params">limit, interval</span></span><span>) {
    </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">limit</span></span><span> = limit;
    </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">interval</span></span><span> = interval;
    </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">store</span></span><span> = </span><span><span class="hljs-keyword">new</span></span><span> </span><span><span class="hljs-title class_">Map</span></span><span>();
  }

  </span><span><span class="hljs-title function_">allow</span></span><span>(</span><span><span class="hljs-params">key</span></span><span>) {
    </span><span><span class="hljs-keyword">const</span></span><span> now = </span><span><span class="hljs-title class_">Date</span></span><span>.</span><span><span class="hljs-title function_">now</span></span><span>();

    </span><span><span class="hljs-keyword">if</span></span><span> (!</span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">store</span></span><span>.</span><span><span class="hljs-title function_">has</span></span><span>(key)) {
      </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">store</span></span><span>.</span><span><span class="hljs-title function_">set</span></span><span>(key, []);
    }

    </span><span><span class="hljs-keyword">const</span></span><span> timestamps = </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">store</span></span><span>.</span><span><span class="hljs-title function_">get</span></span><span>(key);

    </span><span><span class="hljs-comment">// Remove old timestamps</span></span><span>
    </span><span><span class="hljs-keyword">while</span></span><span> (timestamps.</span><span><span class="hljs-property">length</span></span><span> && timestamps[</span><span><span class="hljs-number">0</span></span><span>] <= now - </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">interval</span></span><span>) {
      timestamps.</span><span><span class="hljs-title function_">shift</span></span><span>();
    }

    </span><span><span class="hljs-keyword">if</span></span><span> (timestamps.</span><span><span class="hljs-property">length</span></span><span> < </span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">limit</span></span><span>) {
      timestamps.</span><span><span class="hljs-title function_">push</span></span><span>(now);
      </span><span><span class="hljs-keyword">return</span></span><span> </span><span><span class="hljs-literal">true</span></span><span>;
    }

    </span><span><span class="hljs-keyword">return</span></span><span> </span><span><span class="hljs-literal">false</span></span><span>;
  }
}
</span></span></code></div></div></pre>

---

### 🧠 Interview-Ready Explanation

- Each key maintains a list of request timestamps
- Old timestamps outside window are removed
- If count < limit → allow request
- Otherwise → reject

---

### 🔥 Follow-up Questions Interviewers Ask

#### 1. **Why sliding window instead of fixed window?**

- Fixed window causes traffic spikes
- Sliding window distributes load evenly

---

#### 2. **Time & space complexity?**

- Time → O(n) worst-case per request
- Space → O(limit × keys)

---

### ⭐ Senior-Level Optimization (Token Bucket – Mention Only)

<pre class="overflow-visible! px-0!" data-start="1815" data-end="1911"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-txt"><span><span>- Tokens added at fixed rate
- Each request consumes one token
- Allows burst traffic
</span></span></code></div></div></pre>

---

### 🧠 Architect-Level Talking Points

- Used in:
  - APIs
  - Authentication
  - DDoS prevention
- In distributed systems:
  - Redis-based counters
  - Lua scripts
  - Centralized rate limiting

---

### 🚩 Common Mistakes

- Using global limit ❌
- Not cleaning old timestamps ❌
- Memory leak for inactive keys ❌

## Question 21

**Topic: Design a Simple State Management Store (Redux-like Core)**

this is **frontend architecture territory** now. Interviewers ask this to see how well you understand **state, immutability, subscriptions** , not Redux APIs.

**Implement a simple state store similar to Redux core.**

Requirements:

- `getState()` → returns current state
- `dispatch(action)` → updates state
- `subscribe(listener)` → listens to state changes
- Uses a reducer `(state, action) => newState`
- Supports unsubscribe

#### Example

<pre class="overflow-visible! px-0!" data-start="611" data-end="939"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">reducer</span></span><span>(</span><span><span class="hljs-params">state = { count: <span class="hljs-number">0</span></span></span><span> }, action) {
  </span><span><span class="hljs-keyword">switch</span></span><span> (action.</span><span><span class="hljs-property">type</span></span><span>) {
    </span><span><span class="hljs-keyword">case</span></span><span> </span><span><span class="hljs-string">"INC"</span></span><span>:
      </span><span><span class="hljs-keyword">return</span></span><span> { </span><span><span class="hljs-attr">count</span></span><span>: state.</span><span><span class="hljs-property">count</span></span><span> + </span><span><span class="hljs-number">1</span></span><span> };
    </span><span><span class="hljs-attr">default</span></span><span>:
      </span><span><span class="hljs-keyword">return</span></span><span> state;
  }
}

</span><span><span class="hljs-keyword">const</span></span><span> store = </span><span><span class="hljs-title function_">createStore</span></span><span>(reducer);

store.</span><span><span class="hljs-title function_">subscribe</span></span><span>(</span><span><span class="hljs-function">() =></span></span><span> {
  </span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(store.</span><span><span class="hljs-title function_">getState</span></span><span>());
});

store.</span><span><span class="hljs-title function_">dispatch</span></span><span>({ </span><span><span class="hljs-attr">type</span></span><span>: </span><span><span class="hljs-string">"INC"</span></span><span> });
</span><span><span class="hljs-comment">// { count: 1 }</span></span><span>
</span></span></code></div></div></pre>

---

### ✅ Interview-Ready Answer (Minimal & Correct)

<pre class="overflow-visible! px-0!" data-start="995" data-end="1583"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">createStore</span></span><span>(</span><span><span class="hljs-params">reducer</span></span><span>) {
  </span><span><span class="hljs-keyword">let</span></span><span> state;
  </span><span><span class="hljs-keyword">const</span></span><span> listeners = [];

  </span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">getState</span></span><span>(</span><span><span class="hljs-params"></span></span><span>) {
    </span><span><span class="hljs-keyword">return</span></span><span> state;
  }

  </span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">dispatch</span></span><span>(</span><span><span class="hljs-params">action</span></span><span>) {
    state = </span><span><span class="hljs-title function_">reducer</span></span><span>(state, action);
    listeners.</span><span><span class="hljs-title function_">forEach</span></span><span>(</span><span><span class="hljs-function"><span class="hljs-params">listener</span></span></span><span> => </span><span><span class="hljs-title function_">listener</span></span><span>());
  }

  </span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">subscribe</span></span><span>(</span><span><span class="hljs-params">listener</span></span><span>) {
    listeners.</span><span><span class="hljs-title function_">push</span></span><span>(listener);

    </span><span><span class="hljs-keyword">return</span></span><span> </span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">unsubscribe</span></span><span>(</span><span><span class="hljs-params"></span></span><span>) {
      </span><span><span class="hljs-keyword">const</span></span><span> index = listeners.</span><span><span class="hljs-title function_">indexOf</span></span><span>(listener);
      </span><span><span class="hljs-keyword">if</span></span><span> (index > -</span><span><span class="hljs-number">1</span></span><span>) {
        listeners.</span><span><span class="hljs-title function_">splice</span></span><span>(index, </span><span><span class="hljs-number">1</span></span><span>);
      }
    };
  }

  </span><span><span class="hljs-comment">// Initialize state</span></span><span>
  </span><span><span class="hljs-title function_">dispatch</span></span><span>({ </span><span><span class="hljs-attr">type</span></span><span>: </span><span><span class="hljs-string">"@@INIT"</span></span><span> });

  </span><span><span class="hljs-keyword">return</span></span><span> {
    getState,
    dispatch,
    subscribe
  };
}
</span></span></code></div></div></pre>

---

### 🧠 Interview-Ready Explanation

Say this clearly:

- Store holds **single source of truth**
- Reducer is a **pure function**
- `dispatch`:
  - Computes next state
  - Notifies subscribers
- `subscribe` returns an **unsubscribe function**
- Initialization action sets default state

---

### 🔥 Follow-up Questions Interviewers Ask

#### 1. **Why reducer must be pure?**

- Predictable state updates
- Easier debugging
- Enables time-travel debugging

---

#### 2. **What happens if state is mutated?**

- UI may not re-render
- Bugs due to shared references
- Breaks immutability guarantees

---

#### 3. **How would you support middleware?** (Senior-level)

Conceptually:

<pre class="overflow-visible! px-0!" data-start="2260" data-end="2302"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-txt"><span><span>dispatch → middleware → reducer
</span></span></code></div></div></pre>

Example idea:

<pre class="overflow-visible! px-0!" data-start="2318" data-end="2435"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">const</span></span><span> </span><span><span class="hljs-title function_">middleware</span></span><span> = store => </span><span><span class="hljs-function"><span class="hljs-params">next</span></span></span><span> => </span><span><span class="hljs-function"><span class="hljs-params">action</span></span></span><span> => {
  </span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-string">"action:"</span></span><span>, action);
  </span><span><span class="hljs-keyword">return</span></span><span> </span><span><span class="hljs-title function_">next</span></span><span>(action);
};
</span></span></code></div></div></pre>

---

### ⭐ Architect-Level Talking Points

- Redux is just:
  - Store
  - Reducer
  - Subscription
- Libraries add:
  - Middleware
  - DevTools
  - Performance optimizations
- Same pattern used in:
  - Zustand
  - Recoil (conceptually)
  - Custom app stores

---

### 🚩 Common Mistakes

- Multiple stores ❌
- Side effects inside reducer ❌
- Forgetting unsubscribe ❌

## Question 22

**Topic: Immutable Update of Deeply Nested State**

this one **directly tests frontend architect thinking** : immutability + deep updates without libraries.

**Write a function to immutably update a deeply nested object.**

You must:

- NOT mutate the original object
- Update only the required path
- Preserve references for untouched branches

### Example

<pre class="overflow-visible! px-0!" data-start="453" data-end="720"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">const</span></span><span> state = {
  </span><span><span class="hljs-attr">user</span></span><span>: {
    </span><span><span class="hljs-attr">profile</span></span><span>: {
      </span><span><span class="hljs-attr">name</span></span><span>: </span><span><span class="hljs-string">"Amit"</span></span><span>,
      </span><span><span class="hljs-attr">age</span></span><span>: </span><span><span class="hljs-number">30</span></span><span>
    }
  }
};

</span><span><span class="hljs-keyword">const</span></span><span> newState = </span><span><span class="hljs-title function_">update</span></span><span>(state, [</span><span><span class="hljs-string">"user"</span></span><span>, </span><span><span class="hljs-string">"profile"</span></span><span>, </span><span><span class="hljs-string">"age"</span></span><span>], </span><span><span class="hljs-number">31</span></span><span>);

</span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(newState.</span><span><span class="hljs-property">user</span></span><span>.</span><span><span class="hljs-property">profile</span></span><span>.</span><span><span class="hljs-property">age</span></span><span>); </span><span><span class="hljs-comment">// 31</span></span><span>
</span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(state.</span><span><span class="hljs-property">user</span></span><span>.</span><span><span class="hljs-property">profile</span></span><span>.</span><span><span class="hljs-property">age</span></span><span>);    </span><span><span class="hljs-comment">// 30 (unchanged)</span></span><span>
</span></span></code></div></div></pre>

---

### ✅ Interview-Ready Answer (Recursive & Clean)

<pre class="overflow-visible! px-0!" data-start="776" data-end="974"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">update</span></span><span>(</span><span><span class="hljs-params">obj, path, value</span></span><span>) {
  </span><span><span class="hljs-keyword">if</span></span><span> (path.</span><span><span class="hljs-property">length</span></span><span> === </span><span><span class="hljs-number">0</span></span><span>) {
    </span><span><span class="hljs-keyword">return</span></span><span> value;
  }

  </span><span><span class="hljs-keyword">const</span></span><span> [key, ...rest] = path;

  </span><span><span class="hljs-keyword">return</span></span><span> {
    ...obj,
    [key]: </span><span><span class="hljs-title function_">update</span></span><span>(obj[key], rest, value)
  };
}
</span></span></code></div></div></pre>

---

### 🧠 Interview-Ready Explanation (Say This)

- Uses recursion to walk the path
- At each level:
  - Creates a **shallow copy**
  - Updates only the required key
- Unchanged branches retain **reference equality**
- This is critical for:
  - React re-renders
  - Redux performance

---

### 🔥 Follow-up Questions Interviewers Ask

#### 1. **Why not deep clone the entire object?**

- Expensive
- Breaks referential equality
- Causes unnecessary re-renders

---

#### 2. **How does this help React?**

- `===` comparison works
- Memoization (`useMemo`, `React.memo`) becomes effective

---

#### 3. **What about arrays?** (Very common follow-up)

<pre class="overflow-visible! px-0!" data-start="1621" data-end="1929"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">update</span></span><span>(</span><span><span class="hljs-params">obj, path, value</span></span><span>) {
  </span><span><span class="hljs-keyword">if</span></span><span> (path.</span><span><span class="hljs-property">length</span></span><span> === </span><span><span class="hljs-number">0</span></span><span>) </span><span><span class="hljs-keyword">return</span></span><span> value;

  </span><span><span class="hljs-keyword">const</span></span><span> [key, ...rest] = path;
  </span><span><span class="hljs-keyword">const</span></span><span> next = </span><span><span class="hljs-title function_">update</span></span><span>(obj[key], rest, value);

  </span><span><span class="hljs-keyword">if</span></span><span> (</span><span><span class="hljs-title class_">Array</span></span><span>.</span><span><span class="hljs-title function_">isArray</span></span><span>(obj)) {
    </span><span><span class="hljs-keyword">const</span></span><span> copy = [...obj];
    copy[key] = next;
    </span><span><span class="hljs-keyword">return</span></span><span> copy;
  }

  </span><span><span class="hljs-keyword">return</span></span><span> {
    ...obj,
    [key]: next
  };
}
</span></span></code></div></div></pre>

---

### ⭐ Architect-Level Talking Points

- This is **structural sharing**
- Used internally by:
  - Redux
  - Immer
  - Immutable.js
- Avoids deep cloning
- Scales well with large state trees

---

### 🚩 Common Mistakes

- Mutating nested objects ❌
- Cloning entire tree ❌
- Forgetting array handling ❌

## Question 23

**Topic: Debounced Async Function with Cancellation**

**Implement a debounced async function.**

Requirements:

- Debounce an async function (like search API)
- Only the **latest call** should resolve
- Previous pending calls should be **cancelled / ignored**
- Preserve `this` and arguments

#### Example (Search)

<pre class="overflow-visible! px-0!" data-start="493" data-end="636"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">const</span></span><span> search = </span><span><span class="hljs-title function_">debounceAsync</span></span><span>(apiSearch, </span><span><span class="hljs-number">300</span></span><span>);

</span><span><span class="hljs-title function_">search</span></span><span>(</span><span><span class="hljs-string">"r"</span></span><span>);
</span><span><span class="hljs-title function_">search</span></span><span>(</span><span><span class="hljs-string">"re"</span></span><span>);
</span><span><span class="hljs-title function_">search</span></span><span>(</span><span><span class="hljs-string">"rea"</span></span><span>);
</span><span><span class="hljs-title function_">search</span></span><span>(</span><span><span class="hljs-string">"react"</span></span><span>); </span><span><span class="hljs-comment">// only this should execute</span></span><span>
</span></span></code></div></div></pre>

---

### ✅ Interview-Ready Answer (Clean & Production-Ready)

<pre class="overflow-visible! px-0!" data-start="699" data-end="1203"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">debounceAsync</span></span><span>(</span><span><span class="hljs-params">fn, delay</span></span><span>) {
  </span><span><span class="hljs-keyword">let</span></span><span> timerId;
  </span><span><span class="hljs-keyword">let</span></span><span> lastReject;

  </span><span><span class="hljs-keyword">return</span></span><span> </span><span><span class="hljs-keyword">function</span></span><span> (</span><span><span class="hljs-params">...args</span></span><span>) {
    </span><span><span class="hljs-keyword">const</span></span><span> context = </span><span><span class="hljs-variable language_">this</span></span><span>;

    </span><span><span class="hljs-comment">// Cancel previous promise</span></span><span>
    </span><span><span class="hljs-keyword">if</span></span><span> (lastReject) {
      </span><span><span class="hljs-title function_">lastReject</span></span><span>({ </span><span><span class="hljs-attr">cancelled</span></span><span>: </span><span><span class="hljs-literal">true</span></span><span> });
    }

    </span><span><span class="hljs-built_in">clearTimeout</span></span><span>(timerId);

    </span><span><span class="hljs-keyword">return</span></span><span> </span><span><span class="hljs-keyword">new</span></span><span> </span><span><span class="hljs-title class_">Promise</span></span><span>(</span><span><span class="hljs-function">(<span class="hljs-params">resolve, reject</span></span></span><span>) => {
      lastReject = reject;

      timerId = </span><span><span class="hljs-built_in">setTimeout</span></span><span>(</span><span><span class="hljs-function">() =></span></span><span> {
        </span><span><span class="hljs-title class_">Promise</span></span><span>.</span><span><span class="hljs-title function_">resolve</span></span><span>(fn.</span><span><span class="hljs-title function_">apply</span></span><span>(context, args))
          .</span><span><span class="hljs-title function_">then</span></span><span>(resolve)
          .</span><span><span class="hljs-title function_">catch</span></span><span>(reject);
      }, delay);
    });
  };
}
</span></span></code></div></div></pre>

---

### 🧠 Interview-Ready Explanation (Say This)

- Uses **debounce** to delay execution
- Wraps async call inside a Promise
- Cancels previous pending calls by rejecting them
- Ensures:
  - Only the **latest invocation** resolves
- Prevents:
  - Race conditions
  - Stale UI updates

---

### 🔥 Follow-up Questions Interviewers Ask

#### 1. **Why is this needed in search/autocomplete?**

- Users type fast
- Older API calls may resolve later
- Without cancellation → stale results overwrite new ones

---

#### 2. **How would you cancel the actual network request?** (Senior-level)

👉 Use `AbortController`

<pre class="overflow-visible! px-0!" data-start="1814" data-end="1928"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">const</span></span><span> controller = </span><span><span class="hljs-keyword">new</span></span><span> </span><span><span class="hljs-title class_">AbortController</span></span><span>();
</span><span><span class="hljs-title function_">fetch</span></span><span>(url, { </span><span><span class="hljs-attr">signal</span></span><span>: controller.</span><span><span class="hljs-property">signal</span></span><span> });
controller.</span><span><span class="hljs-title function_">abort</span></span><span>();
</span></span></code></div></div></pre>

---

### ⭐ Async/Await Version (Cleaner Explanation)

<pre class="overflow-visible! px-0!" data-start="1983" data-end="2316"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">debounceAsync</span></span><span>(</span><span><span class="hljs-params">fn, delay</span></span><span>) {
  </span><span><span class="hljs-keyword">let</span></span><span> timer;
  </span><span><span class="hljs-keyword">let</span></span><span> controller;

  </span><span><span class="hljs-keyword">return</span></span><span> </span><span><span class="hljs-keyword">async</span></span><span> </span><span><span class="hljs-keyword">function</span></span><span> (</span><span><span class="hljs-params">...args</span></span><span>) {
    </span><span><span class="hljs-keyword">if</span></span><span> (controller) controller.</span><span><span class="hljs-title function_">abort</span></span><span>();
    controller = </span><span><span class="hljs-keyword">new</span></span><span> </span><span><span class="hljs-title class_">AbortController</span></span><span>();

    </span><span><span class="hljs-built_in">clearTimeout</span></span><span>(timer);

    </span><span><span class="hljs-keyword">await</span></span><span> </span><span><span class="hljs-keyword">new</span></span><span> </span><span><span class="hljs-title class_">Promise</span></span><span>(</span><span><span class="hljs-function"><span class="hljs-params">res</span></span></span><span> => timer = </span><span><span class="hljs-built_in">setTimeout</span></span><span>(res, delay));

    </span><span><span class="hljs-keyword">return</span></span><span> </span><span><span class="hljs-title function_">fn</span></span><span>(...args, controller.</span><span><span class="hljs-property">signal</span></span><span>);
  };
}
</span></span></code></div></div></pre>

---

### 🧠 Architect-Level Talking Points

- Debounced async functions:
  - Improve UX
  - Reduce server load
- Cancellation is as important as debouncing
- Modern apps must handle race conditions explicitly

---

### 🚩 Common Mistakes

- Ignoring stale promises ❌
- Letting old responses update UI ❌
- Not handling cancellation ❌

## Question 24

**Topic: Function Composition (`compose` & `pipe`)**

**Functional composition** , a favorite for **clean-code & architecture** discussions.

**Implement `compose` and `pipe`.**

- `compose(f, g, h)` → executes **right to left**
- `pipe(f, g, h)` → executes **left to right**
- Should support any number of functions
- Each function takes a single argument

#### Example

<pre class="overflow-visible! px-0!" data-start="488" data-end="657"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">const</span></span><span> </span><span><span class="hljs-title function_">add1</span></span><span> = x => x + </span><span><span class="hljs-number">1</span></span><span>;
</span><span><span class="hljs-keyword">const</span></span><span> </span><span><span class="hljs-title function_">double</span></span><span> = x => x * </span><span><span class="hljs-number">2</span></span><span>;
</span><span><span class="hljs-keyword">const</span></span><span> </span><span><span class="hljs-title function_">square</span></span><span> = x => x * x;

</span><span><span class="hljs-title function_">compose</span></span><span>(square, double, add1)(</span><span><span class="hljs-number">2</span></span><span>); </span><span><span class="hljs-comment">// 36</span></span><span>
</span><span><span class="hljs-title function_">pipe</span></span><span>(add1, double, square)(</span><span><span class="hljs-number">2</span></span><span>);    </span><span><span class="hljs-comment">// 36</span></span><span>
</span></span></code></div></div></pre>

---

### ✅ Interview-Ready Answer (Minimal & Elegant)

### `compose`

<pre class="overflow-visible! px-0!" data-start="728" data-end="856"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">compose</span></span><span>(</span><span><span class="hljs-params">...fns</span></span><span>) {
  </span><span><span class="hljs-keyword">return</span></span><span> </span><span><span class="hljs-keyword">function</span></span><span> (</span><span><span class="hljs-params">value</span></span><span>) {
    </span><span><span class="hljs-keyword">return</span></span><span> fns.</span><span><span class="hljs-title function_">reduceRight</span></span><span>(</span><span><span class="hljs-function">(<span class="hljs-params">acc, fn</span></span></span><span>) => </span><span><span class="hljs-title function_">fn</span></span><span>(acc), value);
  };
}
</span></span></code></div></div></pre>

---

### `pipe`

<pre class="overflow-visible! px-0!" data-start="875" data-end="995"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">pipe</span></span><span>(</span><span><span class="hljs-params">...fns</span></span><span>) {
  </span><span><span class="hljs-keyword">return</span></span><span> </span><span><span class="hljs-keyword">function</span></span><span> (</span><span><span class="hljs-params">value</span></span><span>) {
    </span><span><span class="hljs-keyword">return</span></span><span> fns.</span><span><span class="hljs-title function_">reduce</span></span><span>(</span><span><span class="hljs-function">(<span class="hljs-params">acc, fn</span></span></span><span>) => </span><span><span class="hljs-title function_">fn</span></span><span>(acc), value);
  };
}
</span></span></code></div></div></pre>

---

### 🧠 Interview-Ready Explanation (Say This)

- Both return a new function
- `compose`:
  - Applies functions from **right to left**
- `pipe`:
  - Applies functions from **left to right**
- Improves:
  - Readability
  - Reusability
  - Testability

---

### 🔥 Follow-up Questions Interviewers Ask

#### 1. **Why prefer `pipe` in UI code?**

- Matches reading order
- Easier mental model

---

#### 2. **How do you handle async functions?** (Senior-level)

<pre class="overflow-visible! px-0!" data-start="1455" data-end="1598"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">asyncPipe</span></span><span>(</span><span><span class="hljs-params">...fns</span></span><span>) {
  </span><span><span class="hljs-keyword">return</span></span><span> </span><span><span class="hljs-function"><span class="hljs-params">value</span></span></span><span> =>
    fns.</span><span><span class="hljs-title function_">reduce</span></span><span>(
      </span><span><span class="hljs-function">(<span class="hljs-params">acc, fn</span></span></span><span>) => </span><span><span class="hljs-title class_">Promise</span></span><span>.</span><span><span class="hljs-title function_">resolve</span></span><span>(acc).</span><span><span class="hljs-title function_">then</span></span><span>(fn),
      value
    );
}
</span></span></code></div></div></pre>

---

#### 3. **Real-world usage?**

- Middleware chains
- Data transformations
- Redux enhancers
- Validation pipelines

---

### ⭐ Architect-Level Talking Points

- Functional composition:
  - Reduces side effects
  - Encourages pure functions
- Overuse can hurt readability
- Balance FP with pragmatism

---

### 🚩 Common Mistakes

- Forgetting return ❌
- Wrong execution order ❌
- Overcomplicating ❌

# 🔹 Tricky JavaScript Snippet

## Question 1

**Concept: Closures + `var` vs `let` (VERY COMMON)**

**What will be the output of the following code and why?**

<pre class="overflow-visible! px-0!" data-start="536" data-end="629"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">for</span></span><span> (</span><span><span class="hljs-keyword">var</span></span><span> i = </span><span><span class="hljs-number">0</span></span><span>; i < </span><span><span class="hljs-number">3</span></span><span>; i++) {
  </span><span><span class="hljs-built_in">setTimeout</span></span><span>(</span><span><span class="hljs-function">() =></span></span><span> {
    </span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(i);
  }, </span><span><span class="hljs-number">100</span></span><span>);
}
</span></span></code></div></div></pre>

---

### ✅ Correct Output

<pre class="overflow-visible! px-0!" data-start="657" data-end="673"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-txt"><span><span>3
3
3
</span></span></code></div></div></pre>

---

### 🧠 Interview-Ready Explanation

- `var` is **function-scoped** , not block-scoped
- The loop finishes execution **before** `setTimeout` callbacks run
- By the time callbacks execute:
  - `i === 3`
- All callbacks **share the same `i` reference**
- Hence, `3` is printed three times

---

### 🔥 Key Concept Tested

- Closures
- `var` scoping
- Async behavior
- Event loop timing

---

### ⭐ Follow-up (Interviewers LOVE This)

**How do you fix it?**

#### Solution 1 – Use `let`

<pre class="overflow-visible! px-0!" data-start="1157" data-end="1239"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">for</span></span><span> (</span><span><span class="hljs-keyword">let</span></span><span> i = </span><span><span class="hljs-number">0</span></span><span>; i < </span><span><span class="hljs-number">3</span></span><span>; i++) {
  </span><span><span class="hljs-built_in">setTimeout</span></span><span>(</span><span><span class="hljs-function">() =></span></span><span> </span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(i), </span><span><span class="hljs-number">100</span></span><span>);
}
</span></span></code></div></div></pre>

Output:

<pre class="overflow-visible! px-0!" data-start="1249" data-end="1265"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-txt"><span><span>0
1
2
</span></span></code></div></div></pre>

👉 `let` is **block-scoped** , each iteration gets its own `i`

---

#### Solution 2 – IIFE (Old-school but important)

<pre class="overflow-visible! px-0!" data-start="1384" data-end="1495"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">for</span></span><span> (</span><span><span class="hljs-keyword">var</span></span><span> i = </span><span><span class="hljs-number">0</span></span><span>; i < </span><span><span class="hljs-number">3</span></span><span>; i++) {
  (</span><span><span class="hljs-keyword">function</span></span><span> (</span><span><span class="hljs-params">j</span></span><span>) {
    </span><span><span class="hljs-built_in">setTimeout</span></span><span>(</span><span><span class="hljs-function">() =></span></span><span> </span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(j), </span><span><span class="hljs-number">100</span></span><span>);
  })(i);
}
</span></span></code></div></div></pre>

---

### 🚩 Common Candidate Mistake

“Because setTimeout runs after loop” ❌

❗ That’s incomplete — **scoping + closure** must be mentioned.
