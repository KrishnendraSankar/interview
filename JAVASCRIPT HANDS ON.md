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
