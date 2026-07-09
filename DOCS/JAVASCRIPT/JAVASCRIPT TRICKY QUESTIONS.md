# Tricky JavaScript Snippet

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

## Question 2

**Concept: `this` + Arrow Functions**

**What will be the output of the following code and why?**

<pre class="overflow-visible! px-0!" data-start="262" data-end="532"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">const</span></span><span> obj = {
  </span><span><span class="hljs-attr">name</span></span><span>: </span><span><span class="hljs-string">"Amit"</span></span><span>,
  </span><span><span class="hljs-attr">regularFn</span></span><span>: </span><span><span class="hljs-keyword">function</span></span><span> (</span><span><span class="hljs-params"></span></span><span>) {
    </span><span><span class="hljs-built_in">setTimeout</span></span><span>(</span><span><span class="hljs-keyword">function</span></span><span> (</span><span><span class="hljs-params"></span></span><span>) {
      </span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">name</span></span><span>);
    }, </span><span><span class="hljs-number">0</span></span><span>);
  },
  </span><span><span class="hljs-attr">arrowFn</span></span><span>: </span><span><span class="hljs-keyword">function</span></span><span> (</span><span><span class="hljs-params"></span></span><span>) {
    </span><span><span class="hljs-built_in">setTimeout</span></span><span>(</span><span><span class="hljs-function">() =></span></span><span> {
      </span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">name</span></span><span>);
    }, </span><span><span class="hljs-number">0</span></span><span>);
  }
};

obj.</span><span><span class="hljs-title function_">regularFn</span></span><span>();
obj.</span><span><span class="hljs-title function_">arrowFn</span></span><span>();
</span></span></code></div></div></pre>

---

### ✅ Correct Output

<pre class="overflow-visible! px-0!" data-start="560" data-end="585"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-txt"><span><span>undefined
Amit
</span></span></code></div></div></pre>

---

### 🧠 Interview-Ready Explanation

### `regularFn`

<pre class="overflow-visible! px-0!" data-start="643" data-end="707"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-built_in">setTimeout</span></span><span>(</span><span><span class="hljs-keyword">function</span></span><span> (</span><span><span class="hljs-params"></span></span><span>) {
  </span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">name</span></span><span>);
});
</span></span></code></div></div></pre>

- Regular function → **own `this`**
- `this` is determined by **call site**
- `setTimeout` calls it without an object
- `this` → `window` / `undefined` (strict mode)
- `this.name` → `undefined`

---

### `arrowFn`

<pre class="overflow-visible! px-0!" data-start="923" data-end="981"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-built_in">setTimeout</span></span><span>(</span><span><span class="hljs-function">() =></span></span><span> {
  </span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">name</span></span><span>);
});
</span></span></code></div></div></pre>

- Arrow functions **do NOT have their own `this`**
- They **lexically capture `this`**
- `this` refers to `obj`
- `this.name` → `"Amit"`

---

### 🔥 Key Concept Tested

- `this` binding rules
- Arrow vs regular functions
- Callback execution context

---

### ⭐ Follow-up Questions Interviewers Ask

#### 1. **Why not always use arrow functions?**

- Cannot be used as constructors
- No `arguments`
- Not suitable for prototype methods

---

#### 2. **How to fix `regularFn` without arrow function?**

<pre class="overflow-visible! px-0!" data-start="1480" data-end="1601"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-attr">regularFn</span></span><span>: </span><span><span class="hljs-keyword">function</span></span><span> (</span><span><span class="hljs-params"></span></span><span>) {
  </span><span><span class="hljs-keyword">const</span></span><span> self = </span><span><span class="hljs-variable language_">this</span></span><span>;
  </span><span><span class="hljs-built_in">setTimeout</span></span><span>(</span><span><span class="hljs-keyword">function</span></span><span> (</span><span><span class="hljs-params"></span></span><span>) {
    </span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(self.</span><span><span class="hljs-property">name</span></span><span>);
  }, </span><span><span class="hljs-number">0</span></span><span>);
}
</span></span></code></div></div></pre>

OR

<pre class="overflow-visible! px-0!" data-start="1607" data-end="1685"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-built_in">setTimeout</span></span><span>(</span><span><span class="hljs-keyword">function</span></span><span> (</span><span><span class="hljs-params"></span></span><span>) {
  </span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-variable language_">this</span></span><span>.</span><span><span class="hljs-property">name</span></span><span>);
}.</span><span><span class="hljs-title function_">bind</span></span><span>(</span><span><span class="hljs-variable language_">this</span></span><span>), </span><span><span class="hljs-number">0</span></span><span>);
</span></span></code></div></div></pre>

---

### 🚩 Common Candidate Mistake

> “Arrow function has `this`” ❌
>
> ❗ Correct statement: **Arrow function inherits `this`**

## Question 3

**Concept: Hoisting + Function Declarations vs Function Expressions**

**What will be the output of the following code and why?**

<pre class="overflow-visible! px-0!" data-start="295" data-end="436"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-title function_">foo</span></span><span>();

</span><span><span class="hljs-keyword">var</span></span><span> foo = </span><span><span class="hljs-keyword">function</span></span><span> (</span><span><span class="hljs-params"></span></span><span>) {
  </span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-string">"Function Expression"</span></span><span>);
};

</span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">foo</span></span><span>(</span><span><span class="hljs-params"></span></span><span>) {
  </span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-string">"Function Declaration"</span></span><span>);
}
</span></span></code></div></div></pre>

---

### ✅ Correct Output

<pre class="overflow-visible! px-0!" data-start="464" data-end="495"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-txt"><span><span>Function Declaration
</span></span></code></div></div></pre>

---

### 🧠 Interview-Ready Explanation

JS hoisting happens in **two phases** :

#### 1️⃣ Creation Phase

- Function declarations are **fully hoisted**
- `var` declarations are hoisted as `undefined`

So effectively, JS sees:

<pre class="overflow-visible! px-0!" data-start="721" data-end="806"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">foo</span></span><span>(</span><span><span class="hljs-params"></span></span><span>) {
  </span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-string">"Function Declaration"</span></span><span>);
}

</span><span><span class="hljs-keyword">var</span></span><span> foo;

</span><span><span class="hljs-title function_">foo</span></span><span>();
</span></span></code></div></div></pre>

---

#### 2️⃣ Execution Phase

- `foo()` is called **before** assignment
- `foo` still points to the **function declaration**
- Function expression is assigned **later**

---

### 🔥 Key Concept Tested

- Hoisting
- Function declaration vs expression
- Execution context phases

---

### ⭐ Follow-up Variation (VERY COMMON)

<pre class="overflow-visible! px-0!" data-start="1128" data-end="1240"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-title function_">foo</span></span><span>();

</span><span><span class="hljs-keyword">var</span></span><span> </span><span><span class="hljs-title function_">foo</span></span><span> = (</span><span><span class="hljs-params"></span></span><span>) => {
  </span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-string">"Arrow"</span></span><span>);
};

</span><span><span class="hljs-keyword">function</span></span><span> </span><span><span class="hljs-title function_">foo</span></span><span>(</span><span><span class="hljs-params"></span></span><span>) {
  </span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-string">"Declaration"</span></span><span>);
}
</span></span></code></div></div></pre>

👉 Output:

<pre class="overflow-visible! px-0!" data-start="1253" data-end="1275"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-txt"><span><span>Declaration
</span></span></code></div></div></pre>

Same reason.

---

### 🚩 Common Candidate Mistake

> “Because function is hoisted” ❌
>
> ❗ Correct explanation must mention **priority over `var`** .

---

### 🧠 Senior-Level Line (Say This)

> Function declarations are hoisted **with implementation** ,
>
> variables are hoisted **without assignment** .

## Question 4

**Concept: Temporal Dead Zone (TDZ) with `let` / `const`**

**What will be the output of the following code and why?**

<pre class="overflow-visible! px-0!" data-start="299" data-end="337"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(a);

</span><span><span class="hljs-keyword">let</span></span><span> a = </span><span><span class="hljs-number">10</span></span><span>;
</span></span></code></div></div></pre>

---

### ✅ Correct Output

<pre class="overflow-visible! px-0!" data-start="365" data-end="431"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-txt"><span><span>ReferenceError: Cannot access 'a' before initialization
</span></span></code></div></div></pre>

---

### 🧠 Interview-Ready Explanation

- `let` **is hoisted** , but **not initialized**
- From the start of the scope until the declaration line:
  - Variable is in the **Temporal Dead Zone (TDZ)**
- Accessing it before initialization:
  - Throws **ReferenceError**
- This is **intentional design** to prevent bugs

---

#### ❌ What people wrongly say

> "`let` is not hoisted" ❌

✔️ Correct statement:

> `let` is hoisted, but not initialized

---

### 🔥 Key Concept Tested

- Hoisting internals
- TDZ
- Difference between `var` and `let`

---

### ⭐ Follow-up Variation (VERY COMMON)

<pre class="overflow-visible! px-0!" data-start="1015" data-end="1090"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">var</span></span><span> b = </span><span><span class="hljs-number">10</span></span><span>;

(</span><span><span class="hljs-keyword">function</span></span><span> (</span><span><span class="hljs-params"></span></span><span>) {
  </span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(b);
  </span><span><span class="hljs-keyword">let</span></span><span> b = </span><span><span class="hljs-number">20</span></span><span>;
})();
</span></span></code></div></div></pre>

#### ✅ Output

<pre class="overflow-visible! px-0!" data-start="1105" data-end="1171"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-txt"><span><span>ReferenceError: Cannot access 'b' before initialization
</span></span></code></div></div></pre>

#### Why?

- Inner `b` shadows outer `b`
- Inner `b` is in TDZ until `let b = 20`

---

### 🚩 Common Candidate Mistake

> “It should log 10 from outer scope” ❌
>
> ❗ Shadowing + TDZ overrides outer variable.

---

### 🧠 Senior-Level One-Liner

> TDZ exists to force **correct variable usage order** .

## Question 5

**Concept: `==` vs `===` with Objects & Type Coercion**

**What will be the output of the following code and why?**

<pre class="overflow-visible! px-0!" data-start="276" data-end="334"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>([] == ![]);
</span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>([] === ![]);
</span></span></code></div></div></pre>

---

### ✅ Correct Output

<pre class="overflow-visible! px-0!" data-start="362" data-end="383"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-txt"><span><span>true
false
</span></span></code></div></div></pre>

---

### 🧠 Interview-Ready Explanation

#### Step-by-step breakdown of:

<pre class="overflow-visible! px-0!" data-start="456" data-end="475"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span>[] == ![]
</span></span></code></div></div></pre>

1. `![]`
   - `[]` is truthy
   - `![]` → `false`
2. Expression becomes:

<pre class="overflow-visible! px-0!" data-start="551" data-end="572"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span>[] == </span><span><span class="hljs-literal">false</span></span><span>
</span></span></code></div></div></pre>

3. `==` triggers coercion:
   - `false` → `0`
   - `[]` → `""` → `0`
4. Final comparison:

<pre class="overflow-visible! px-0!" data-start="665" data-end="688"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-number">0</span></span><span> == </span><span><span class="hljs-number">0</span></span><span> → </span><span><span class="hljs-literal">true</span></span><span>
</span></span></code></div></div></pre>

---

#### For:

<pre class="overflow-visible! px-0!" data-start="704" data-end="724"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span>[] === ![]
</span></span></code></div></div></pre>

- `===` does **no coercion**
- Object (`[]`) ≠ boolean (`false`)
- Result → `false`

---

### 🔥 Key Concept Tested

- Loose equality coercion rules
- Object → primitive conversion
- Truthy / falsy values

---

### ⭐ Follow-up Variations Interviewers Ask

#### Variation 1

<pre class="overflow-visible! px-0!" data-start="995" data-end="1086"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-literal">null</span></span><span> == </span><span><span class="hljs-literal">undefined</span></span><span>); </span><span><span class="hljs-comment">// true</span></span><span>
</span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-literal">null</span></span><span> === </span><span><span class="hljs-literal">undefined</span></span><span>); </span><span><span class="hljs-comment">// false</span></span><span>
</span></span></code></div></div></pre>

---

#### Variation 2

<pre class="overflow-visible! px-0!" data-start="1109" data-end="1184"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>({} == {});  </span><span><span class="hljs-comment">// false</span></span><span>
</span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>([] == []);  </span><span><span class="hljs-comment">// false</span></span><span>
</span></span></code></div></div></pre>

👉 Objects are compared by **reference** , not value.

---

### 🚩 Common Candidate Mistake

> “Because JS is weird” ❌
>
> ❗ Must explain **coercion steps** .

---

### 🧠 Senior-Level Rule (Say This)

> `==` compares values _after coercion_ ,
>
> `===` compares **type + reference** .

## Question 6

**Concept: Floating-Point Precision (IEEE 754)**

**What will be the output of the following code and why?**

<pre class="overflow-visible! px-0!" data-start="307" data-end="372"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-number">0.1</span></span><span> + </span><span><span class="hljs-number">0.2</span></span><span>);
</span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-number">0.1</span></span><span> + </span><span><span class="hljs-number">0.2</span></span><span> === </span><span><span class="hljs-number">0.3</span></span><span>);
</span></span></code></div></div></pre>

---

### ✅ Correct Output

<pre class="overflow-visible! px-0!" data-start="400" data-end="436"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-txt"><span><span>0.30000000000000004
false
</span></span></code></div></div></pre>

---

### 🧠 Interview-Ready Explanation

- JavaScript numbers are stored as **64-bit floating-point values** (IEEE 754)
- Some decimal fractions **cannot be represented exactly in binary**
- `0.1` and `0.2` are approximations
- Their sum is slightly greater than `0.3`

So:

<pre class="overflow-visible! px-0!" data-start="711" data-end="754"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-number">0.1</span></span><span> + </span><span><span class="hljs-number">0.2</span></span><span> === </span><span><span class="hljs-number">0.30000000000000004</span></span><span>
</span></span></code></div></div></pre>

Which is why strict equality fails.

---

### 🔥 Key Concept Tested

- Floating-point arithmetic
- Binary representation of decimals
- Why strict equality can fail with numbers

---

### ⭐ Follow-up (VERY COMMON)

**How do you safely compare floating-point numbers?**

#### Option 1 – Use an epsilon

<pre class="overflow-visible! px-0!" data-start="1052" data-end="1113"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-title class_">Math</span></span><span>.</span><span><span class="hljs-title function_">abs</span></span><span>(</span><span><span class="hljs-number">0.1</span></span><span> + </span><span><span class="hljs-number">0.2</span></span><span> - </span><span><span class="hljs-number">0.3</span></span><span>) < </span><span><span class="hljs-title class_">Number</span></span><span>.</span><span><span class="hljs-property">EPSILON</span></span><span>; </span><span><span class="hljs-comment">// true</span></span><span>
</span></span></code></div></div></pre>

#### Option 2 – Scale to integers (when possible)

<pre class="overflow-visible! px-0!" data-start="1164" data-end="1217"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span>(</span><span><span class="hljs-number">0.1</span></span><span> * </span><span><span class="hljs-number">10</span></span><span> + </span><span><span class="hljs-number">0.2</span></span><span> * </span><span><span class="hljs-number">10</span></span><span>) / </span><span><span class="hljs-number">10</span></span><span> === </span><span><span class="hljs-number">0.3</span></span><span>; </span><span><span class="hljs-comment">// true</span></span><span>
</span></span></code></div></div></pre>

---

### 🚩 Common Candidate Mistake

> “JavaScript has a bug” ❌
>
> ❗ This is **not a JS bug** — it’s how floating-point math works everywhere.

---

### 🧠 Senior-Level One-Liner

> Never compare floating-point numbers using `===` in business logic.

## Question 7

**Concept: `NaN` (Not-a-Number) Traps**

**What will be the output of the following code and why?**

<pre class="overflow-visible! px-0!" data-start="251" data-end="376"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-title class_">NaN</span></span><span> === </span><span><span class="hljs-title class_">NaN</span></span><span>);
</span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-keyword">typeof</span></span><span> </span><span><span class="hljs-title class_">NaN</span></span><span>);
</span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-built_in">isNaN</span></span><span>(</span><span><span class="hljs-string">"hello"</span></span><span>));
</span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(</span><span><span class="hljs-title class_">Number</span></span><span>.</span><span><span class="hljs-built_in">isNaN</span></span><span>(</span><span><span class="hljs-string">"hello"</span></span><span>));
</span></span></code></div></div></pre>

---

### ✅ Correct Output

<pre class="overflow-visible! px-0!" data-start="404" data-end="440"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-txt"><span><span>false
"number"
true
false
</span></span></code></div></div></pre>

---

### 🧠 Interview-Ready Explanation

#### 1️⃣ `NaN === NaN`

<pre class="overflow-visible! px-0!" data-start="504" data-end="534"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-title class_">NaN</span></span><span> === </span><span><span class="hljs-title class_">NaN</span></span><span> </span><span><span class="hljs-comment">// false</span></span><span>
</span></span></code></div></div></pre>

- `NaN` is **not equal to anything**
- Even **itself**
- Defined by IEEE 754 standard

---

#### 2️⃣ `typeof NaN`

<pre class="overflow-visible! px-0!" data-start="649" data-end="681"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">typeof</span></span><span> </span><span><span class="hljs-title class_">NaN</span></span><span> </span><span><span class="hljs-comment">// "number"</span></span><span>
</span></span></code></div></div></pre>

- `NaN` is a **numeric value**
- It represents an invalid number result

---

#### 3️⃣ `isNaN("hello")`

<pre class="overflow-visible! px-0!" data-start="786" data-end="818"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-built_in">isNaN</span></span><span>(</span><span><span class="hljs-string">"hello"</span></span><span>) </span><span><span class="hljs-comment">// true</span></span><span>
</span></span></code></div></div></pre>

- `isNaN` **coerces** the value first
- `"hello"` → Number("hello") → `NaN`
- Hence returns `true`

---

#### 4️⃣ `Number.isNaN("hello")`

<pre class="overflow-visible! px-0!" data-start="957" data-end="997"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-title class_">Number</span></span><span>.</span><span><span class="hljs-built_in">isNaN</span></span><span>(</span><span><span class="hljs-string">"hello"</span></span><span>) </span><span><span class="hljs-comment">// false</span></span><span>
</span></span></code></div></div></pre>

- **No coercion**
- Checks strictly if value is `NaN`
- `"hello"` is a string → not NaN

---

### 🔥 Key Concept Tested

- `NaN` behavior
- Type coercion
- Difference between `isNaN` and `Number.isNaN`

---

### ⭐ Interview Rule (VERY IMPORTANT)

> **Always use `Number.isNaN` in production code.**

---

### 🚩 Common Candidate Mistakes

- Thinking `NaN === NaN` is `true` ❌
- Using `isNaN` blindly ❌
- Saying `NaN` is a type ❌

---

### 🧠 Senior-Level One-Liner

> `NaN` is the only JS value that is not equal to itself.

## Question 8

**Concept: Array `length` Manipulation & Sparse Arrays**

**What will be the output of the following code and why?**

<pre class="overflow-visible! px-0!" data-start="266" data-end="380"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">const</span></span><span> arr = [</span><span><span class="hljs-number">1</span></span><span>, </span><span><span class="hljs-number">2</span></span><span>, </span><span><span class="hljs-number">3</span></span><span>];

arr.</span><span><span class="hljs-property">length</span></span><span> = </span><span><span class="hljs-number">5</span></span><span>;

</span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(arr);
</span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(arr[</span><span><span class="hljs-number">3</span></span><span>]);
</span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(arr.</span><span><span class="hljs-property">length</span></span><span>);
</span></span></code></div></div></pre>

---

### ✅ Correct Output

<pre class="overflow-visible! px-0!" data-start="408" data-end="457"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-txt"><span><span>[1, 2, 3, <2 empty items>]
undefined
5
</span></span></code></div></div></pre>

---

### 🧠 Interview-Ready Explanation

- JavaScript arrays are **objects with numeric keys**
- `length` is **not a count of elements** , but:
  > `highest index + 1`

#### Step-by-step:

<pre class="overflow-visible! px-0!" data-start="644" data-end="729"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span>arr = [</span><span><span class="hljs-number">1</span></span><span>, </span><span><span class="hljs-number">2</span></span><span>, </span><span><span class="hljs-number">3</span></span><span>]        </span><span><span class="hljs-comment">// length = 3</span></span><span>
arr.</span><span><span class="hljs-property">length</span></span><span> = </span><span><span class="hljs-number">5</span></span><span>        </span><span><span class="hljs-comment">// expands array</span></span><span>
</span></span></code></div></div></pre>

- No values are added
- Indices `3` and `4` are **empty slots (holes)**

<pre class="overflow-visible! px-0!" data-start="804" data-end="833"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span>arr[</span><span><span class="hljs-number">3</span></span><span>] </span><span><span class="hljs-comment">// undefined</span></span><span>
</span></span></code></div></div></pre>

But ⚠️ important distinction:

- `undefined` ≠ empty slot

---

### 🔥 Key Concept Tested

- Sparse arrays
- `length` property behavior
- Difference between `undefined` and empty slot

---

### ⭐ Follow-up (VERY COMMON)

<pre class="overflow-visible! px-0!" data-start="1052" data-end="1121"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-js"><span><span><span class="hljs-keyword">const</span></span><span> arr = [</span><span><span class="hljs-number">1</span></span><span>, </span><span><span class="hljs-number">2</span></span><span>, </span><span><span class="hljs-number">3</span></span><span>, </span><span><span class="hljs-number">4</span></span><span>];
arr.</span><span><span class="hljs-property">length</span></span><span> = </span><span><span class="hljs-number">2</span></span><span>;
</span><span><span class="hljs-variable language_">console</span></span><span>.</span><span><span class="hljs-title function_">log</span></span><span>(arr);
</span></span></code></div></div></pre>

#### Output

<pre class="overflow-visible! px-0!" data-start="1134" data-end="1151"><div class="contain-inline-size rounded-2xl corner-superellipse/1.1 relative bg-token-sidebar-surface-primary"><div class="sticky top-[calc(var(--sticky-padding-top)+9*var(--spacing))]"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-txt"><span><span>[1, 2]
</span></span></code></div></div></pre>

👉 Truncating `length` **deletes elements** .

---

### 🚩 Common Candidate Mistakes

- Thinking new elements are `undefined` ❌
- Thinking `length` is read-only ❌
- Forgetting arrays can be sparse ❌

---

### 🧠 Senior-Level One-Liner

> JavaScript arrays are **not contiguous memory** like in C/C++.

\*\*

## Question 9

**Concept: `delete` vs `undefined` in Arrays**

---

### ❓ Interview Question

**What will be the output of the following code and why?**

<pre class="overflow-visible! px-0!" data-start="304" data-end="419"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="w-full overflow-x-hidden overflow-y-auto"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼ5 ͼj"><div class="cm-scroller"><div class="cm-content q9tKkq_readonly"><span class="ͼ8">const</span><span> </span><span class="ͼe">arr</span><span> </span><span class="ͼ8">=</span><span> [</span><span class="ͼb">1</span><span>, </span><span class="ͼb">2</span><span>, </span><span class="ͼb">3</span><span>];</span><br/><br/><span class="ͼ8">delete</span><span> </span><span class="ͼe">arr</span><span>[</span><span class="ͼb">1</span><span>];</span><br/><br/><span class="ͼe">console</span><span class="ͼ8">.</span><span>log(</span><span class="ͼe">arr</span><span>);</span><br/><span class="ͼe">console</span><span class="ͼ8">.</span><span>log(</span><span class="ͼe">arr</span><span class="ͼ8">.</span><span>length);</span><br/><span class="ͼe">console</span><span class="ͼ8">.</span><span>log(</span><span class="ͼb">1</span><span> </span><span class="ͼ8">in</span><span> </span><span class="ͼe">arr</span><span>);</span></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

### ✅ Correct Output

<pre class="overflow-visible! px-0!" data-start="447" data-end="488"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="w-full overflow-x-hidden overflow-y-auto pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼ5 ͼj"><div class="cm-scroller"><div class="cm-content q9tKkq_readonly"><span>[1, <1 empty item>, 3]</span><br/><span>3</span><br/><span>false</span></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

### 🧠 Interview-Ready Explanation

#### 1️⃣ `delete arr[1]`

- Removes the element at index`1`
- BUT does**NOT change array length**
- Creates a**hole (empty slot)**

---

#### 2️⃣ Array becomes:

<pre class="overflow-visible! px-0!" data-start="691" data-end="716"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="w-full overflow-x-hidden overflow-y-auto"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼ5 ͼj"><div class="cm-scroller"><div class="cm-content q9tKkq_readonly"><span>[</span><span class="ͼb">1</span><span>, </span><span class="ͼg"><empty></span><span>, 3]</span></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

#### 3️⃣ `arr.length`

<pre class="overflow-visible! px-0!" data-start="744" data-end="755"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="w-full overflow-x-hidden overflow-y-auto"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼ5 ͼj"><div class="cm-scroller"><div class="cm-content q9tKkq_readonly"><span class="ͼb">3</span></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

- Length remains unchanged

---

#### 4️⃣ `1 in arr`

<pre class="overflow-visible! px-0!" data-start="808" data-end="823"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="w-full overflow-x-hidden overflow-y-auto"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼ5 ͼj"><div class="cm-scroller"><div class="cm-content q9tKkq_readonly"><span class="ͼb">false</span></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

- Because index`1` no longer exists

---

### 🔥 Key Concept Tested

- Sparse arrays
- `delete` operator behavior
- Difference between "missing" vs "undefined"

---

### ⭐ Follow-up Comparison (VERY IMPORTANT)

<pre class="overflow-visible! px-0!" data-start="1033" data-end="1127"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="w-full overflow-x-hidden overflow-y-auto"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼ5 ͼj"><div class="cm-scroller"><div class="cm-content q9tKkq_readonly"><span class="ͼ8">const</span><span> </span><span class="ͼe">arr</span><span> </span><span class="ͼ8">=</span><span> [</span><span class="ͼb">1</span><span>, </span><span class="ͼb">2</span><span>, </span><span class="ͼb">3</span><span>];</span><br/><span class="ͼe">arr</span><span>[</span><span class="ͼb">1</span><span>] </span><span class="ͼ8">=</span><span> </span><span class="ͼe">undefined</span><span>;</span><br/><br/><span class="ͼe">console</span><span class="ͼ8">.</span><span>log(</span><span class="ͼe">arr</span><span>);</span><br/><span class="ͼe">console</span><span class="ͼ8">.</span><span>log(</span><span class="ͼb">1</span><span> </span><span class="ͼ8">in</span><span> </span><span class="ͼe">arr</span><span>);</span></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

#### Output

<pre class="overflow-visible! px-0!" data-start="1140" data-end="1173"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="w-full overflow-x-hidden overflow-y-auto pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼ5 ͼj"><div class="cm-scroller"><div class="cm-content q9tKkq_readonly"><span>[1, undefined, 3]</span><br/><span>true</span></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

### ⚡ Key Difference

| Operation            | Result                             |
| -------------------- | ---------------------------------- |
| `delete arr[1]`      | Removes element → hole             |
| `arr[1] = undefined` | Keeps element → value is undefined |

---

### 🚩 Common Candidate Mistakes

- Thinking`delete` shrinks array ❌
- Not distinguishing hole vs undefined ❌
- Misusing`delete` in real apps ❌

---

### 🧠 Senior-Level Advice

> Never use `delete` on arrays — use:

<pre class="overflow-visible! px-0!" data-start="1567" data-end="1598"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="w-full overflow-x-hidden overflow-y-auto"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼ5 ͼj"><div class="cm-scroller"><div class="cm-content q9tKkq_readonly"><span class="ͼe">arr</span><span class="ͼ8">.</span><span>splice(</span><span class="ͼe">index</span><span>, </span><span class="ͼb">1</span><span>);</span></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

## Question 10

**Topic: Prototype Chain & Property Shadowing**

---

### ❓ Interview Question

**What will be the output of the following code and why?**

<pre class="overflow-visible! px-0!" data-start="284" data-end="502"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="w-full overflow-x-hidden overflow-y-auto"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼ5 ͼj"><div class="cm-scroller"><div class="cm-content q9tKkq_readonly"><span class="ͼ8">function</span><span> </span><span class="ͼe">Person</span><span>() {}</span><br/><span class="ͼe">Person</span><span class="ͼ8">.</span><span>prototype</span><span class="ͼ8">.</span><span>name </span><span class="ͼ8">=</span><span> </span><span class="ͼc">"Amit"</span><span>;</span><br/><br/><span class="ͼ8">const</span><span> </span><span class="ͼe">p1</span><span> </span><span class="ͼ8">=</span><span> </span><span class="ͼ8">new</span><span> </span><span class="ͼe">Person</span><span>();</span><br/><span class="ͼ8">const</span><span> </span><span class="ͼe">p2</span><span> </span><span class="ͼ8">=</span><span> </span><span class="ͼ8">new</span><span> </span><span class="ͼe">Person</span><span>();</span><br/><br/><span class="ͼe">p1</span><span class="ͼ8">.</span><span>name </span><span class="ͼ8">=</span><span> </span><span class="ͼc">"Rahul"</span><span>;</span><br/><br/><span class="ͼe">console</span><span class="ͼ8">.</span><span>log(</span><span class="ͼe">p1</span><span class="ͼ8">.</span><span>name);</span><br/><span class="ͼe">console</span><span class="ͼ8">.</span><span>log(</span><span class="ͼe">p2</span><span class="ͼ8">.</span><span>name);</span><br/><br/><span class="ͼ8">delete</span><span> </span><span class="ͼe">p1</span><span class="ͼ8">.</span><span>name;</span><br/><br/><span class="ͼe">console</span><span class="ͼ8">.</span><span>log(</span><span class="ͼe">p1</span><span class="ͼ8">.</span><span>name);</span></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

### ✅ Correct Output

<pre class="overflow-visible! px-0!" data-start="530" data-end="556"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="w-full overflow-x-hidden overflow-y-auto pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼ5 ͼj"><div class="cm-scroller"><div class="cm-content q9tKkq_readonly"><span>Rahul</span><br/><span>Amit</span><br/><span>Amit</span></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

### 🧠 Interview-Ready Explanation

#### Step 1️⃣ Prototype Setup

<pre class="overflow-visible! px-0!" data-start="627" data-end="668"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="w-full overflow-x-hidden overflow-y-auto"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼ5 ͼj"><div class="cm-scroller"><div class="cm-content q9tKkq_readonly"><span class="ͼe">Person</span><span class="ͼ8">.</span><span>prototype</span><span class="ͼ8">.</span><span>name </span><span class="ͼ8">=</span><span> </span><span class="ͼc">"Amit"</span><span>;</span></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

- All instances inherit`name` via prototype

---

#### Step 2️⃣ Instance Creation

<pre class="overflow-visible! px-0!" data-start="751" data-end="810"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="w-full overflow-x-hidden overflow-y-auto"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼ5 ͼj"><div class="cm-scroller"><div class="cm-content q9tKkq_readonly"><span class="ͼ8">const</span><span> </span><span class="ͼe">p1</span><span> </span><span class="ͼ8">=</span><span> </span><span class="ͼ8">new</span><span> </span><span class="ͼe">Person</span><span>();</span><br/><span class="ͼ8">const</span><span> </span><span class="ͼe">p2</span><span> </span><span class="ͼ8">=</span><span> </span><span class="ͼ8">new</span><span> </span><span class="ͼe">Person</span><span>();</span></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

- Both initially resolve`name` from prototype

---

#### Step 3️⃣ Shadowing

<pre class="overflow-visible! px-0!" data-start="887" data-end="915"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="w-full overflow-x-hidden overflow-y-auto"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼ5 ͼj"><div class="cm-scroller"><div class="cm-content q9tKkq_readonly"><span class="ͼe">p1</span><span class="ͼ8">.</span><span>name </span><span class="ͼ8">=</span><span> </span><span class="ͼc">"Rahul"</span><span>;</span></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

- Creates**own property** on`p1`
- Shadows prototype property

So:

<pre class="overflow-visible! px-0!" data-start="985" data-end="1030"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="w-full overflow-x-hidden overflow-y-auto pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼ5 ͼj"><div class="cm-scroller"><div class="cm-content q9tKkq_readonly"><span>p1.name → "Rahul"</span><br/><span>p2.name → "Amit"</span></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

#### Step 4️⃣ Delete Own Property

<pre class="overflow-visible! px-0!" data-start="1070" data-end="1095"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="w-full overflow-x-hidden overflow-y-auto"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼ5 ͼj"><div class="cm-scroller"><div class="cm-content q9tKkq_readonly"><span class="ͼ8">delete</span><span> </span><span class="ͼe">p1</span><span class="ͼ8">.</span><span>name;</span></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

- Removes**own property**
- Now lookup falls back to prototype

<pre class="overflow-visible! px-0!" data-start="1161" data-end="1188"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="w-full overflow-x-hidden overflow-y-auto pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼ5 ͼj"><div class="cm-scroller"><div class="cm-content q9tKkq_readonly"><span>p1.name → "Amit"</span></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

### 🔥 Key Concept Tested

- Prototype chain lookup
- Property shadowing
- `delete` behavior with objects

---

### ⭐ How JS Resolves Properties (Say This)

> JS looks for a property:

1. On the object itself
2. Then up the prototype chain
3. Until found or`null`

---

### 🚩 Common Candidate Mistakes

- Thinking`delete` removes prototype property ❌
- Not understanding shadowing ❌
- Confusing instance vs prototype ❌

---

### 🧠 Senior-Level One-Liner

> Objects don’t copy properties from prototypes — they **delegate lookup** .

## Question 11

**Topic: `arguments` Object vs Parameters**

---

### ❓ Interview Question

**What will be the output of the following code and why?**

<pre class="overflow-visible! px-0!" data-start="295" data-end="374"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="w-full overflow-x-hidden overflow-y-auto"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼ5 ͼj"><div class="cm-scroller"><div class="cm-content q9tKkq_readonly"><span class="ͼ8">function</span><span> </span><span class="ͼe">test</span><span>(</span><span class="ͼe">a</span><span>) {</span><br/><span>  </span><span class="ͼe">a</span><span> </span><span class="ͼ8">=</span><span> </span><span class="ͼb">10</span><span>;</span><br/><span>  </span><span class="ͼe">console</span><span class="ͼ8">.</span><span>log(</span><span class="ͼe">arguments</span><span>[</span><span class="ͼb">0</span><span>]);</span><br/><span>}</span><br/><br/><span class="ͼe">test</span><span>(</span><span class="ͼb">5</span><span>);</span></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

### ✅ Correct Output

<pre class="overflow-visible! px-0!" data-start="402" data-end="415"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="w-full overflow-x-hidden overflow-y-auto pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼ5 ͼj"><div class="cm-scroller"><div class="cm-content q9tKkq_readonly"><span>10</span></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

### 🧠 Interview-Ready Explanation

- In**non-strict mode** , function parameters and`arguments` are**linked**
- Changing parameter`a` updates`arguments[0]`

So:

<pre class="overflow-visible! px-0!" data-start="587" data-end="622"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="w-full overflow-x-hidden overflow-y-auto"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼ5 ͼj"><div class="cm-scroller"><div class="cm-content q9tKkq_readonly"><span class="ͼe">a</span><span> </span><span class="ͼ8">=</span><span> </span><span class="ͼb">10</span><span>;</span><br/><span class="ͼe">arguments</span><span>[</span><span class="ͼb">0</span><span>] </span><span class="ͼe">→ </span><span class="ͼb">10</span></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

### 🔥 Key Concept Tested

- `arguments` object behavior
- Parameter mapping
- Strict vs non-strict mode

---

### ⭐ Follow-up (VERY IMPORTANT)

### Strict Mode Version

<pre class="overflow-visible! px-0!" data-start="796" data-end="890"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="w-full overflow-x-hidden overflow-y-auto"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼ5 ͼj"><div class="cm-scroller"><div class="cm-content q9tKkq_readonly"><span class="ͼc">"use strict"</span><span>;</span><br/><br/><span class="ͼ8">function</span><span> </span><span class="ͼe">test</span><span>(</span><span class="ͼe">a</span><span>) {</span><br/><span>  </span><span class="ͼe">a</span><span> </span><span class="ͼ8">=</span><span> </span><span class="ͼb">10</span><span>;</span><br/><span>  </span><span class="ͼe">console</span><span class="ͼ8">.</span><span>log(</span><span class="ͼe">arguments</span><span>[</span><span class="ͼb">0</span><span>]);</span><br/><span>}</span><br/><br/><span class="ͼe">test</span><span>(</span><span class="ͼb">5</span><span>);</span></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

#### ✅ Output

<pre class="overflow-visible! px-0!" data-start="905" data-end="917"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="w-full overflow-x-hidden overflow-y-auto pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼ5 ͼj"><div class="cm-scroller"><div class="cm-content q9tKkq_readonly"><span>5</span></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

### Why?

- In**strict mode** , parameters and`arguments` are**NOT linked**
- Changing`a` does NOT affect`arguments`

---

### ⚡ Another Trap (Arrow Function)

<pre class="overflow-visible! px-0!" data-start="1086" data-end="1145"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="w-full overflow-x-hidden overflow-y-auto"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼ5 ͼj"><div class="cm-scroller"><div class="cm-content q9tKkq_readonly"><span class="ͼ8">const</span><span> </span><span class="ͼe">test</span><span> </span><span class="ͼ8">=</span><span> () => {</span><br/><span>  </span><span class="ͼe">console</span><span class="ͼ8">.</span><span>log(</span><span class="ͼe">arguments</span><span>);</span><br/><span>};</span></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

👉 ❗ Throws error:

<pre class="overflow-visible! px-0!" data-start="1166" data-end="1217"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="w-full overflow-x-hidden overflow-y-auto pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼ5 ͼj"><div class="cm-scroller"><div class="cm-content q9tKkq_readonly"><span>ReferenceError: arguments is not defined</span></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

- Arrow functions**do not have `arguments`**

---

### 🚩 Common Candidate Mistakes

- Thinking`arguments` is always updated ❌
- Not mentioning strict mode ❌
- Using`arguments` in arrow functions ❌

---

### 🧠 Senior-Level Advice

> Prefer rest parameters over `arguments`:

<pre class="overflow-visible! px-0!" data-start="1494" data-end="1554"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="w-full overflow-x-hidden overflow-y-auto"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼ5 ͼj"><div class="cm-scroller"><div class="cm-content q9tKkq_readonly"><span class="ͼ8">function</span><span> </span><span class="ͼe">test</span><span>(...</span><span class="ͼe">args</span><span>) {</span><br/><span>  </span><span class="ͼe">console</span><span class="ͼ8">.</span><span>log(</span><span class="ͼe">args</span><span>[</span><span class="ͼb">0</span><span>]);</span><br/><span>}</span></div></div></div></div></div></div></div></div></div></div></div></div></pre>
