# React Hands-on Interview Question #1

## Build a Debounced Search Input in React

This is a **very common real-world frontend interview problem** because it tests:

- React Hooks knowledge
- State management
- Performance optimization
- API call optimization
- Understanding of re-rendering and side effects
- User experience thinking

---

# Problem Statement

Create a search input component where:

- User can type in an input box
- API should NOT be called on every keystroke
- API should only be called after the user stops typing for 500ms
- Display loading state
- Display fetched results

You can use:

- React Hooks
- Functional components
- Mock API

---

# What Interviewer Is Actually Testing

Most candidates think this is just about `setTimeout`.

But interviewers are evaluating:

1. Can you manage side effects correctly?
2. Do you understand cleanup in`useEffect`?
3. Can you avoid unnecessary API calls?
4. Do you understand stale closures?
5. Can you separate UI state from async state?
6. Can you build reusable logic?

---

# Expected Solution

<pre class="overflow-visible! px-0!" data-start="1069" data-end="2741"><div class="relative w-full mt-4 mb-1"><div class=""><div data-custom-highlighting-behavior="boundary" class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative [container-type:inline-size]"><div class="w-full overflow-x-hidden overflow-y-auto"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">import</span><span> </span><span class="ͼm">React</span><span>, { </span><span class="ͼm">useEffect</span><span>, </span><span class="ͼm">useState</span><span> } </span><span class="ͼg">from</span><span> </span><span class="ͼk">"react"</span><span>;</span><br/><br/><span class="ͼg">function</span><span> </span><span class="ͼm">SearchComponent</span><span>() {</span><br/><span>  </span><span class="ͼg">const</span><span> [</span><span class="ͼm">query</span><span>, </span><span class="ͼm">setQuery</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼk">""</span><span>);</span><br/><span>  </span><span class="ͼg">const</span><span> [</span><span class="ͼm">debouncedQuery</span><span>, </span><span class="ͼm">setDebouncedQuery</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼk">""</span><span>);</span><br/><span>  </span><span class="ͼg">const</span><span> [</span><span class="ͼm">results</span><span>, </span><span class="ͼm">setResults</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>([]);</span><br/><span>  </span><span class="ͼg">const</span><span> [</span><span class="ͼm">loading</span><span>, </span><span class="ͼm">setLoading</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼj">false</span><span>);</span><br/><br/><span>  </span><span class="ͼe">// Debouncing logic</span><br/><span>  </span><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>    </span><span class="ͼg">const</span><span> </span><span class="ͼm">timer</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">setTimeout</span><span>(() => {</span><br/><span>      </span><span class="ͼm">setDebouncedQuery</span><span>(</span><span class="ͼm">query</span><span>);</span><br/><span>    }, </span><span class="ͼj">500</span><span>);</span><br/><br/><span>    </span><span class="ͼg">return</span><span> () => {</span><br/><span>      </span><span class="ͼm">clearTimeout</span><span>(</span><span class="ͼm">timer</span><span>);</span><br/><span>    };</span><br/><span>  }, [</span><span class="ͼm">query</span><span>]);</span><br/><br/><span>  </span><span class="ͼe">// API call effect</span><br/><span>  </span><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>    </span><span class="ͼg">if</span><span> (</span><span class="ͼg">!</span><span class="ͼm">debouncedQuery</span><span>) {</span><br/><span>      </span><span class="ͼm">setResults</span><span>([]);</span><br/><span>      </span><span class="ͼg">return</span><span>;</span><br/><span>    }</span><br/><br/><span>    </span><span class="ͼg">const</span><span> </span><span class="ͼm">fetchResults</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼg">async</span><span> () => {</span><br/><span>      </span><span class="ͼg">try</span><span> {</span><br/><span>        </span><span class="ͼm">setLoading</span><span>(</span><span class="ͼj">true</span><span>);</span><br/><br/><span>        </span><span class="ͼe">// Mock API call</span><br/><span>        </span><span class="ͼg">const</span><span> </span><span class="ͼm">response</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼg">await</span><span> </span><span class="ͼm">fetch</span><span>(</span><br/><span>          </span><span class="ͼk">`https://dummyjson.com/products/search?q=</span><span>${</span><span class="ͼm">debouncedQuery</span><span>}</span><span class="ͼk">`</span><br/><span>        );</span><br/><br/><span>        </span><span class="ͼg">const</span><span> </span><span class="ͼm">data</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼg">await</span><span> </span><span class="ͼm">response</span><span class="ͼg">.</span><span>json();</span><br/><br/><span>        </span><span class="ͼm">setResults</span><span>(</span><span class="ͼm">data</span><span class="ͼg">.</span><span>products </span><span class="ͼg">||</span><span> []);</span><br/><span>      } </span><span class="ͼg">catch</span><span> (</span><span class="ͼm">error</span><span>) {</span><br/><span>        </span><span class="ͼm">console</span><span class="ͼg">.</span><span>error(</span><span class="ͼk">"API Error:"</span><span>, </span><span class="ͼm">error</span><span>);</span><br/><span>      } </span><span class="ͼg">finally</span><span> {</span><br/><span>        </span><span class="ͼm">setLoading</span><span>(</span><span class="ͼj">false</span><span>);</span><br/><span>      }</span><br/><span>    };</span><br/><br/><span>    </span><span class="ͼm">fetchResults</span><span>();</span><br/><span>  }, [</span><span class="ͼm">debouncedQuery</span><span>]);</span><br/><br/><span>  </span><span class="ͼg">return</span><span> (</span><br/><span>    </span><span class="ͼo"><div</span><span> </span><span class="ͼn">style</span><span class="ͼg">=</span><span>{{ padding: </span><span class="ͼk">"20px"</span><span> }}</span><span class="ͼo">></span><br/><span>      </span><span class="ͼo"><h2></span><span>Debounced Search</span><span class="ͼo"></h2></span><br/><br/><span>      </span><span class="ͼo"><input</span><br/><span>        </span><span class="ͼn">type</span><span class="ͼg">=</span><span class="ͼk">"text"</span><br/><span>        </span><span class="ͼn">placeholder</span><span class="ͼg">=</span><span class="ͼk">"Search products..."</span><br/><span>        </span><span class="ͼn">value</span><span class="ͼg">=</span><span>{</span><span class="ͼm">query</span><span>}</span><br/><span>        </span><span class="ͼn">onChange</span><span class="ͼg">=</span><span>{(</span><span class="ͼm">e</span><span>) => </span><span class="ͼm">setQuery</span><span>(</span><span class="ͼm">e</span><span class="ͼg">.</span><span>target</span><span class="ͼg">.</span><span>value)}</span><br/><span>        </span><span class="ͼn">style</span><span class="ͼg">=</span><span>{{</span><br/><span>          padding: </span><span class="ͼk">"10px"</span><span>,</span><br/><span>          width: </span><span class="ͼk">"300px"</span><span>,</span><br/><span>          marginBottom: </span><span class="ͼk">"20px"</span><br/><span>        }}</span><br/><span>      </span><span class="ͼo">/></span><br/><br/><span>      {</span><span class="ͼm">loading</span><span> </span><span class="ͼg">&&</span><span> </span><span class="ͼo"><p></span><span>Loading...</span><span class="ͼo"></p></span><span>}</span><br/><br/><span>      {</span><span class="ͼg">!</span><span class="ͼm">loading</span><span> </span><span class="ͼg">&&</span><span> (</span><br/><span>        </span><span class="ͼo"><ul></span><br/><span>          {</span><span class="ͼm">results</span><span class="ͼg">.</span><span>map((</span><span class="ͼm">item</span><span>) => (</span><br/><span>            </span><span class="ͼo"><li</span><span> </span><span class="ͼn">key</span><span class="ͼg">=</span><span>{</span><span class="ͼm">item</span><span class="ͼg">.</span><span>id}</span><span class="ͼo">></span><span>{</span><span class="ͼm">item</span><span class="ͼg">.</span><span>title}</span><span class="ͼo"></li></span><br/><span>          ))}</span><br/><span>        </span><span class="ͼo"></ul></span><br/><span>      )}</span><br/><span>    </span><span class="ͼo"></div></span><br/><span>  );</span><br/><span>}</span><br/><br/><span class="ͼg">export</span><span> </span><span class="ͼg">default</span><span> </span><span class="ͼm">SearchComponent</span><span>;</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# Step-by-Step Deep Explanation

---

# Step 1 — Why We Need Debouncing

Without debouncing:

<pre class="overflow-visible! px-0!" data-start="2842" data-end="2866"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>Typing: react</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Triggers:

<pre class="overflow-visible! px-0!" data-start="2879" data-end="2969"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>r -> API call</span><br/><span>re -> API call</span><br/><span>rea -> API call</span><br/><span>reac -> API call</span><br/><span>react -> API call</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

This causes:

- Too many network requests
- Performance degradation
- Server overload
- Poor UX

Debouncing means:

> "Wait until user stops typing for X milliseconds before performing action."

---

# Step 2 — Understanding the State Design

<pre class="overflow-visible! px-0!" data-start="3213" data-end="3263"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> [</span><span class="ͼm">query</span><span>, </span><span class="ͼm">setQuery</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼk">""</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

This stores:

- Actual live input value
- Updates on every keystroke

---

<pre class="overflow-visible! px-0!" data-start="3339" data-end="3407"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> [</span><span class="ͼm">debouncedQuery</span><span>, </span><span class="ͼm">setDebouncedQuery</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼk">""</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

This stores:

- Delayed value
- Updates only after 500ms

This separation is extremely important.

Senior-level interviewers expect you to separate:

- Immediate UI state
- Delayed async state

---

# Step 3 — Understanding the Debouncing Effect

<pre class="overflow-visible! px-0!" data-start="3654" data-end="3819"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>  </span><span class="ͼg">const</span><span> </span><span class="ͼm">timer</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">setTimeout</span><span>(() => {</span><br/><span>    </span><span class="ͼm">setDebouncedQuery</span><span>(</span><span class="ͼm">query</span><span>);</span><br/><span>  }, </span><span class="ͼj">500</span><span>);</span><br/><br/><span>  </span><span class="ͼg">return</span><span> () => {</span><br/><span>    </span><span class="ͼm">clearTimeout</span><span>(</span><span class="ͼm">timer</span><span>);</span><br/><span>  };</span><br/><span>}, [</span><span class="ͼm">query</span><span>]);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

This is the heart of the problem.

---

## What Happens Internally

Suppose user types:

<pre class="overflow-visible! px-0!" data-start="3910" data-end="3929"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>r</span><br/><span>re</span><br/><span>rea</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Every time `query` changes:

- effect runs again
- previous timer gets cancelled
- new timer starts

---

## Why Cleanup Is Critical

Without:

<pre class="overflow-visible! px-0!" data-start="4074" data-end="4105"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">clearTimeout</span><span>(</span><span class="ͼm">timer</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

All timers execute.

Result:

- Multiple API calls still happen
- Debouncing fails

This tests understanding of:

- `useEffect` cleanup
- memory leak prevention
- stale async operations

---

# Step 4 — Why Separate API Effect

<pre class="overflow-visible! px-0!" data-start="4333" data-end="4402"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>   </span><span class="ͼm">fetchResults</span><span>();</span><br/><span>}, [</span><span class="ͼm">debouncedQuery</span><span>]);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

This is architecturally cleaner than combining everything into one effect.

Because:

- One effect = one responsibility
- Easier debugging
- Easier testing
- Better maintainability

This is a strong senior-level practice.

---

# Step 5 — Handling Empty Queries

<pre class="overflow-visible! px-0!" data-start="4666" data-end="4729"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">if</span><span> (</span><span class="ͼg">!</span><span class="ͼm">debouncedQuery</span><span>) {</span><br/><span>  </span><span class="ͼm">setResults</span><span>([]);</span><br/><span>  </span><span class="ͼg">return</span><span>;</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Important optimization.

Otherwise:

- Empty API calls happen
- Unnecessary rendering happens

Interviewers love these practical optimizations.

---

# Step 6 — Loading State Management

<pre class="overflow-visible! px-0!" data-start="4917" data-end="4945"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">setLoading</span><span>(</span><span class="ͼj">true</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

and

<pre class="overflow-visible! px-0!" data-start="4952" data-end="4995"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">finally</span><span> {</span><br/><span>  </span><span class="ͼm">setLoading</span><span>(</span><span class="ͼj">false</span><span>);</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

This ensures:

- spinner always resets
- even if API fails

A lot of candidates forget failure cases.

---

# Step 7 — Why `finally` Matters

Without `finally`:

<pre class="overflow-visible! px-0!" data-start="5158" data-end="5192"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">catch</span><span>(</span><span class="ͼm">error</span><span>) {</span><br/><span>   ...</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

If error occurs:

- loading remains`true`
- UI gets stuck

Senior engineers are expected to think about resilience.

---

# Important Follow-Up Questions Interviewers Ask

---

# Q1: Why Not Use Lodash Debounce?

You can.

Example:

<pre class="overflow-visible! px-0!" data-start="5427" data-end="5542"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">debouncedSearch</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">useCallback</span><span>(</span><br/><span>  </span><span class="ͼm">debounce</span><span>((</span><span class="ͼm">value</span><span>) => {</span><br/><span>    </span><span class="ͼm">fetchResults</span><span>(</span><span class="ͼm">value</span><span>);</span><br/><span>  }, </span><span class="ͼj">500</span><span>),</span><br/><span>  []</span><br/><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

But interviewers usually first want:

- manual implementation
- understanding of internals

Then you can discuss library-based optimization.

---

# Q2: What Problem Happens with Stale Closures?

Suppose async request for:

<pre class="overflow-visible! px-0!" data-start="5767" data-end="5781"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>rea</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

returns AFTER:

<pre class="overflow-visible! px-0!" data-start="5799" data-end="5815"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>react</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Then older results overwrite newer results.

This is a real production issue.

---

# Better Production-Level Solution

Use:

- AbortController
- Request cancellation
- Request tracking

Example:

<pre class="overflow-visible! px-0!" data-start="6013" data-end="6152"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">controller</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼg">new</span><span> </span><span class="ͼm">AbortController</span><span>();</span><br/><br/><span class="ͼm">fetch</span><span>(</span><span class="ͼm">url</span><span>, {</span><br/><span>  signal: </span><span class="ͼm">controller</span><span class="ͼg">.</span><span>signal</span><br/><span>});</span><br/><br/><span class="ͼg">return</span><span> () => {</span><br/><span>  </span><span class="ͼm">controller</span><span class="ͼg">.</span><span>abort();</span><br/><span>};</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

This is a strong architect-level discussion point.

---

# Q3: How Would You Reuse This Logic?

Create custom hook.

Example:

<pre class="overflow-visible! px-0!" data-start="6281" data-end="6585"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">function</span><span> </span><span class="ͼm">useDebounce</span><span>(</span><span class="ͼm">value</span><span>, </span><span class="ͼm">delay</span><span>) {</span><br/><span>  </span><span class="ͼg">const</span><span> [</span><span class="ͼm">debouncedValue</span><span>, </span><span class="ͼm">setDebouncedValue</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼm">value</span><span>);</span><br/><br/><span>  </span><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>    </span><span class="ͼg">const</span><span> </span><span class="ͼm">timer</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">setTimeout</span><span>(() => {</span><br/><span>      </span><span class="ͼm">setDebouncedValue</span><span>(</span><span class="ͼm">value</span><span>);</span><br/><span>    }, </span><span class="ͼm">delay</span><span>);</span><br/><br/><span>    </span><span class="ͼg">return</span><span> () => </span><span class="ͼm">clearTimeout</span><span>(</span><span class="ͼm">timer</span><span>);</span><br/><span>  }, [</span><span class="ͼm">value</span><span>, </span><span class="ͼm">delay</span><span>]);</span><br/><br/><span>  </span><span class="ͼg">return</span><span> </span><span class="ͼm">debouncedValue</span><span>;</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Usage:

<pre class="overflow-visible! px-0!" data-start="6595" data-end="6653"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">debouncedQuery</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">useDebounce</span><span>(</span><span class="ͼm">query</span><span>, </span><span class="ͼj">500</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

This demonstrates:

- abstraction
- reusability
- clean architecture

Very important for lead roles.

---

# Senior-Level Discussion Points

A strong candidate should also discuss:

- Debounce vs throttle
- API caching
- React Query / SWR integration
- Search result virtualization
- Accessibility concerns
- Race condition handling
- Optimistic rendering
- Retry mechanisms

---

# What Makes This a Strong Interview Answer

Strong candidates:

- Explain WHY cleanup matters
- Discuss stale requests
- Separate concerns properly
- Mention production optimizations
- Think about scalability

Weak candidates:

- Only write`setTimeout`
- Don’t explain effect cleanup
- Ignore race conditions
- Ignore architecture concerns

# React Hands-on Interview Question #2

# Build an Infinite Scroll List in React

This is an extremely common **product-company frontend interview problem** .

Companies ask this because it evaluates:

- React Hooks
- DOM event handling
- Performance optimization
- Pagination concepts
- Async data loading
- State management
- UX thinking
- Scalability awareness

For Senior/Lead roles, interviewers expect:

- Correct implementation
- Clean architecture
- Performance considerations
- Edge case handling

---

# Problem Statement

Build a component that:

- Fetches products/posts/users from an API
- Initially loads first page
- Automatically loads more data when user scrolls near bottom
- Shows loading indicator
- Prevents duplicate API calls
- Stops when all data is loaded

---

# What Interviewer Is Actually Testing

This problem is NOT about scrolling only.

Interviewers want to evaluate whether you understand:

- Side effect management
- Event cleanup
- Pagination state
- Request coordination
- Preventing redundant renders
- Efficient rendering strategies
- Real-world scalability

---

# Expected Solution

<pre class="overflow-visible! px-0!" data-start="1123" data-end="3119"><div class="relative w-full mt-4 mb-1"><div class=""><div data-custom-highlighting-behavior="boundary" class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative [container-type:inline-size]"><div class="w-full overflow-x-hidden overflow-y-auto"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">import</span><span> </span><span class="ͼm">React</span><span>, { </span><span class="ͼm">useEffect</span><span>, </span><span class="ͼm">useState</span><span>, </span><span class="ͼm">useCallback</span><span> } </span><span class="ͼg">from</span><span> </span><span class="ͼk">"react"</span><span>;</span><br/><br/><span class="ͼg">const</span><span> </span><span class="ͼm">LIMIT</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼj">10</span><span>;</span><br/><br/><span class="ͼg">function</span><span> </span><span class="ͼm">InfiniteScroll</span><span>() {</span><br/><span>  </span><span class="ͼg">const</span><span> [</span><span class="ͼm">items</span><span>, </span><span class="ͼm">setItems</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>([]);</span><br/><span>  </span><span class="ͼg">const</span><span> [</span><span class="ͼm">page</span><span>, </span><span class="ͼm">setPage</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼj">0</span><span>);</span><br/><span>  </span><span class="ͼg">const</span><span> [</span><span class="ͼm">loading</span><span>, </span><span class="ͼm">setLoading</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼj">false</span><span>);</span><br/><span>  </span><span class="ͼg">const</span><span> [</span><span class="ͼm">hasMore</span><span>, </span><span class="ͼm">setHasMore</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼj">true</span><span>);</span><br/><br/><span>  </span><span class="ͼg">const</span><span> </span><span class="ͼm">fetchData</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">useCallback</span><span>(</span><span class="ͼg">async</span><span> () => {</span><br/><span>    </span><span class="ͼg">if</span><span> (</span><span class="ͼm">loading</span><span> </span><span class="ͼg">||</span><span> </span><span class="ͼg">!</span><span class="ͼm">hasMore</span><span>) </span><span class="ͼg">return</span><span>;</span><br/><br/><span>    </span><span class="ͼg">try</span><span> {</span><br/><span>      </span><span class="ͼm">setLoading</span><span>(</span><span class="ͼj">true</span><span>);</span><br/><br/><span>      </span><span class="ͼg">const</span><span> </span><span class="ͼm">response</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼg">await</span><span> </span><span class="ͼm">fetch</span><span>(</span><br/><span>        </span><span class="ͼk">`https://dummyjson.com/products?limit=</span><span>${</span><span class="ͼm">LIMIT</span><span>}</span><span class="ͼk">&skip=</span><span>${</span><br/><span>          </span><span class="ͼm">page</span><span> </span><span class="ͼg">*</span><span> </span><span class="ͼm">LIMIT</span><br/><span>        }</span><span class="ͼk">`</span><br/><span>      );</span><br/><br/><span>      </span><span class="ͼg">const</span><span> </span><span class="ͼm">data</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼg">await</span><span> </span><span class="ͼm">response</span><span class="ͼg">.</span><span>json();</span><br/><br/><span>      </span><span class="ͼg">if</span><span> (</span><span class="ͼm">data</span><span class="ͼg">.</span><span>products</span><span class="ͼg">.</span><span>length </span><span class="ͼg">===</span><span> </span><span class="ͼj">0</span><span>) {</span><br/><span>        </span><span class="ͼm">setHasMore</span><span>(</span><span class="ͼj">false</span><span>);</span><br/><span>        </span><span class="ͼg">return</span><span>;</span><br/><span>      }</span><br/><br/><span>      </span><span class="ͼm">setItems</span><span>((</span><span class="ͼm">prev</span><span>) => [...</span><span class="ͼm">prev</span><span>, ...</span><span class="ͼm">data</span><span class="ͼg">.</span><span>products]);</span><br/><br/><span>      </span><span class="ͼm">setPage</span><span>((</span><span class="ͼm">prev</span><span>) => </span><span class="ͼm">prev</span><span> </span><span class="ͼg">+</span><span> </span><span class="ͼj">1</span><span>);</span><br/><span>    } </span><span class="ͼg">catch</span><span> (</span><span class="ͼm">error</span><span>) {</span><br/><span>      </span><span class="ͼm">console</span><span class="ͼg">.</span><span>error(</span><span class="ͼk">"Error fetching data:"</span><span>, </span><span class="ͼm">error</span><span>);</span><br/><span>    } </span><span class="ͼg">finally</span><span> {</span><br/><span>      </span><span class="ͼm">setLoading</span><span>(</span><span class="ͼj">false</span><span>);</span><br/><span>    }</span><br/><span>  }, [</span><span class="ͼm">page</span><span>, </span><span class="ͼm">loading</span><span>, </span><span class="ͼm">hasMore</span><span>]);</span><br/><br/><span>  </span><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>    </span><span class="ͼm">fetchData</span><span>();</span><br/><span>  }, []);</span><br/><br/><span>  </span><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>    </span><span class="ͼg">const</span><span> </span><span class="ͼm">handleScroll</span><span> </span><span class="ͼg">=</span><span> () => {</span><br/><span>      </span><span class="ͼg">const</span><span> </span><span class="ͼm">scrollTop</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">window</span><span class="ͼg">.</span><span>scrollY;</span><br/><span>      </span><span class="ͼg">const</span><span> </span><span class="ͼm">windowHeight</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">window</span><span class="ͼg">.</span><span>innerHeight;</span><br/><span>      </span><span class="ͼg">const</span><span> </span><span class="ͼm">fullHeight</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">document</span><span class="ͼg">.</span><span>documentElement</span><span class="ͼg">.</span><span>scrollHeight;</span><br/><br/><span>      </span><span class="ͼe">// Trigger when user reaches near bottom</span><br/><span>      </span><span class="ͼg">if</span><span> (</span><span class="ͼm">scrollTop</span><span> </span><span class="ͼg">+</span><span> </span><span class="ͼm">windowHeight</span><span> </span><span class="ͼg">>=</span><span> </span><span class="ͼm">fullHeight</span><span> </span><span class="ͼg">-</span><span> </span><span class="ͼj">200</span><span>) {</span><br/><span>        </span><span class="ͼm">fetchData</span><span>();</span><br/><span>      }</span><br/><span>    };</span><br/><br/><span>    </span><span class="ͼm">window</span><span class="ͼg">.</span><span>addEventListener(</span><span class="ͼk">"scroll"</span><span>, </span><span class="ͼm">handleScroll</span><span>);</span><br/><br/><span>    </span><span class="ͼg">return</span><span> () => {</span><br/><span>      </span><span class="ͼm">window</span><span class="ͼg">.</span><span>removeEventListener(</span><span class="ͼk">"scroll"</span><span>, </span><span class="ͼm">handleScroll</span><span>);</span><br/><span>    };</span><br/><span>  }, [</span><span class="ͼm">fetchData</span><span>]);</span><br/><br/><span>  </span><span class="ͼg">return</span><span> (</span><br/><span>    </span><span class="ͼo"><div</span><span> </span><span class="ͼn">style</span><span class="ͼg">=</span><span>{{ padding: </span><span class="ͼk">"20px"</span><span> }}</span><span class="ͼo">></span><br/><span>      </span><span class="ͼo"><h2></span><span>Infinite Scroll</span><span class="ͼo"></h2></span><br/><br/><span>      {</span><span class="ͼm">items</span><span class="ͼg">.</span><span>map((</span><span class="ͼm">item</span><span>) => (</span><br/><span>        </span><span class="ͼo"><div</span><br/><span>          </span><span class="ͼn">key</span><span class="ͼg">=</span><span>{</span><span class="ͼm">item</span><span class="ͼg">.</span><span>id}</span><br/><span>          </span><span class="ͼn">style</span><span class="ͼg">=</span><span>{{</span><br/><span>            padding: </span><span class="ͼk">"15px"</span><span>,</span><br/><span>            border: </span><span class="ͼk">"1px solid #ccc"</span><span>,</span><br/><span>            marginBottom: </span><span class="ͼk">"10px"</span><br/><span>          }}</span><br/><span>        </span><span class="ͼo">></span><br/><span>          {</span><span class="ͼm">item</span><span class="ͼg">.</span><span>title}</span><br/><span>        </span><span class="ͼo"></div></span><br/><span>      ))}</span><br/><br/><span>      {</span><span class="ͼm">loading</span><span> </span><span class="ͼg">&&</span><span> </span><span class="ͼo"><p></span><span>Loading more items...</span><span class="ͼo"></p></span><span>}</span><br/><br/><span>      {</span><span class="ͼg">!</span><span class="ͼm">hasMore</span><span> </span><span class="ͼg">&&</span><span> </span><span class="ͼo"><p></span><span>No more items to load.</span><span class="ͼo"></p></span><span>}</span><br/><span>    </span><span class="ͼo"></div></span><br/><span>  );</span><br/><span>}</span><br/><br/><span class="ͼg">export</span><span> </span><span class="ͼg">default</span><span> </span><span class="ͼm">InfiniteScroll</span><span>;</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# Deep Explanation (Interview Level)

---

# Step 1 — Understanding the Core Concept

Infinite scroll is basically:

<pre class="overflow-visible! px-0!" data-start="3243" data-end="3320"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>Scroll → detect bottom → fetch next page → append data</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

But the challenge is handling:

- duplicate calls
- race conditions
- performance
- cleanup
- memory leaks

---

# Step 2 — Understanding State Design

---

## Items State

<pre class="overflow-visible! px-0!" data-start="3494" data-end="3556"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> [</span><span class="ͼm">items</span><span>, </span><span class="ͼm">setItems</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>([]);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Stores:

- accumulated paginated data

We APPEND data instead of replacing it.

---

## Page State

<pre class="overflow-visible! px-0!" data-start="3657" data-end="3716"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> [</span><span class="ͼm">page</span><span>, </span><span class="ͼm">setPage</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼj">0</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Tracks:

- current pagination offset

---

## Loading State

<pre class="overflow-visible! px-0!" data-start="3778" data-end="3847"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> [</span><span class="ͼm">loading</span><span>, </span><span class="ͼm">setLoading</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼj">false</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Critical for:

- showing loader
- preventing duplicate requests

---

## hasMore State

<pre class="overflow-visible! px-0!" data-start="3936" data-end="4004"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> [</span><span class="ͼm">hasMore</span><span>, </span><span class="ͼm">setHasMore</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼj">true</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Prevents:

- unnecessary API calls after last page

This is a very important production optimization.

---

# Step 3 — Understanding Pagination Logic

---

## API Request

<pre class="overflow-visible! px-0!" data-start="4177" data-end="4219"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">skip</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">page</span><span> </span><span class="ͼg">*</span><span> </span><span class="ͼm">LIMIT</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Example:

| Page | Skip |
| ---- | ---- |
| 0    | 0    |
| 1    | 10   |
| 2    | 20   |

This implements offset-based pagination.

---

# Step 4 — Why Functional State Updates Matter

<pre class="overflow-visible! px-0!" data-start="4385" data-end="4456"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">setItems</span><span>((</span><span class="ͼm">prev</span><span>) => [...</span><span class="ͼm">prev</span><span>, ...</span><span class="ͼm">data</span><span class="ͼg">.</span><span>products]);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

This is VERY important.

Why?

Because state updates are async.

Using:

<pre class="overflow-visible! px-0!" data-start="4531" data-end="4593"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">setItems</span><span>([...</span><span class="ͼm">items</span><span>, ...</span><span class="ͼm">data</span><span class="ͼg">.</span><span>products]);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

can cause stale state bugs.

---

## Example of the Problem

Suppose:

- two API requests complete simultaneously

Both may reference old `items`.

Result:

- lost data
- overwritten list

Functional updates guarantee:

- latest state snapshot

This is a major senior-level discussion point.

---

# Step 5 — Understanding Scroll Detection

<pre class="overflow-visible! px-0!" data-start="4933" data-end="4989"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">scrollTop</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">window</span><span class="ͼg">.</span><span>scrollY;</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Current scroll position.

---

<pre class="overflow-visible! px-0!" data-start="5022" data-end="5085"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">windowHeight</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">window</span><span class="ͼg">.</span><span>innerHeight;</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Visible viewport height.

---

<pre class="overflow-visible! px-0!" data-start="5118" data-end="5198"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">fullHeight</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">document</span><span class="ͼg">.</span><span>documentElement</span><span class="ͼg">.</span><span>scrollHeight;</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Entire document height.

---

# Detection Logic

<pre class="overflow-visible! px-0!" data-start="5249" data-end="5321"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">if</span><span> (</span><span class="ͼm">scrollTop</span><span> </span><span class="ͼg">+</span><span> </span><span class="ͼm">windowHeight</span><span> </span><span class="ͼg">>=</span><span> </span><span class="ͼm">fullHeight</span><span> </span><span class="ͼg">-</span><span> </span><span class="ͼj">200</span><span>)</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Meaning:

<pre class="overflow-visible! px-0!" data-start="5333" data-end="5386"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>User is within 200px of bottom</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

We use buffer because:

- fetching takes time
- avoids visible loading gap

This improves UX.

---

# Step 6 — Why Cleanup Matters

<pre class="overflow-visible! px-0!" data-start="5519" data-end="5593"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">window</span><span class="ͼg">.</span><span>removeEventListener(</span><span class="ͼk">"scroll"</span><span>, </span><span class="ͼm">handleScroll</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Without cleanup:

- memory leaks happen
- duplicate listeners accumulate
- performance degrades

Senior engineers MUST think about cleanup.

---

# Step 7 — Why `useCallback` Matters

<pre class="overflow-visible! px-0!" data-start="5778" data-end="5844"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">fetchData</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">useCallback</span><span>(</span><span class="ͼg">async</span><span> () => {</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Without `useCallback`:

- function recreated every render
- scroll effect reruns repeatedly
- event listeners get reattached

This causes:

- performance problems
- unnecessary cleanup cycles

---

# Step 8 — Preventing Duplicate API Calls

Critical logic:

<pre class="overflow-visible! px-0!" data-start="6102" data-end="6157"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">if</span><span> (</span><span class="ͼm">loading</span><span> </span><span class="ͼg">||</span><span> </span><span class="ͼg">!</span><span class="ͼm">hasMore</span><span>) </span><span class="ͼg">return</span><span>;</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Without this:

- rapid scrolling triggers multiple requests
- duplicate pages load
- race conditions occur

This is one of the most important interview discussion points.

---

# Important Real-World Problems

---

# Problem 1 — Multiple Rapid Scroll Events

Scroll events fire VERY frequently.

Potential issue:

- too many executions

---

# Better Production Solution

Use:

- throttling
- debouncing

Example:

<pre class="overflow-visible! px-0!" data-start="6571" data-end="6646"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">throttledScroll</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">throttle</span><span>(</span><span class="ͼm">handleScroll</span><span>, </span><span class="ͼj">200</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# Problem 2 — Large DOM Rendering

If thousands of items render:

- browser becomes slow
- memory usage increases

---

# Real Production Solution

Use virtualization libraries:

- react-window
- react-virtualized

This is a strong architect-level answer.

---

# Problem 3 — Race Conditions

Older request may finish after newer request.

Can cause:

- duplicated pages
- incorrect order

---

# Better Solution

Use:

- AbortController
- request tracking

---

# Better Senior-Level Architecture

Strong candidates discuss separating:

<pre class="overflow-visible! px-0!" data-start="7187" data-end="7244"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>UI layer</span><br/><span>↓</span><br/><span>custom hook</span><br/><span>↓</span><br/><span>API layer</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# Example Architecture

---

## Custom Hook

<pre class="overflow-visible! px-0!" data-start="7296" data-end="7338"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">useInfiniteScroll</span><span>()</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Handles:

- pagination
- loading
- hasMore
- request lifecycle

---

## UI Component

Only responsible for:

- rendering
- layout

This separation is highly valued.

---

# Common Follow-Up Questions

---

# Q1: Why Not Use Intersection Observer?

Excellent discussion point.

Instead of scroll listeners:

<pre class="overflow-visible! px-0!" data-start="7645" data-end="7701"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>observe a bottom sentinel element</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Advantages:

- better performance
- browser optimized
- fewer event listeners

Modern preferred solution.

---

# Example

<pre class="overflow-visible! px-0!" data-start="7825" data-end="7894"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">observer</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼg">new</span><span> </span><span class="ͼm">IntersectionObserver</span><span>(...)</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Senior candidates should mention this.

---

# Q2: Infinite Scroll vs Pagination — Which Is Better?

Depends on product.

---

## Infinite Scroll Good For

- social feeds
- discovery apps
- engagement-heavy products

Examples:

- Instagram
- Twitter/X
- LinkedIn feed

---

## Pagination Better For

- enterprise dashboards
- search results
- admin panels

Because:

- easier navigation
- bookmarking
- jumping pages

This shows product thinking.

---

# Q3: How Would You Optimize Re-renders?

Possible answers:

- `React.memo`
- list virtualization
- stable keys
- memoized callbacks
- avoid inline objects/functions

---

# Senior-Level Improvements

A strong lead/frontend architect answer may discuss:

- caching pages
- optimistic loading
- retry strategies
- offline support
- React Query infinite queries
- Suspense integration
- skeleton loading
- accessibility for screen readers

---

# What Makes This a Strong Interview Answer

Strong candidates:

- discuss scalability
- explain event cleanup
- prevent duplicate requests
- understand async state issues
- mention virtualization
- discuss browser performance

Weak candidates:

- only detect scroll bottom
- ignore cleanup
- ignore duplicate requests
- ignore rendering performance

# React Hands-on Interview Question #3

# Build a Dynamic Form Builder in React

This is a very strong **Senior Frontend / Technical Lead** interview question because it tests:

- Dynamic rendering
- Component architecture
- State normalization
- Controlled components
- Reusability
- Scalability thinking
- Form handling complexity
- Performance optimization
- Clean abstractions

This problem is very close to real enterprise products like:

- Survey builders
- Admin dashboards
- CMS systems
- Workflow engines
- Internal tools
- No-code platforms

---

# Problem Statement

Create a dynamic form renderer where:

- Form fields come from API/config JSON
- Different field types should render dynamically
- Handle:
  - text input
  - select dropdown
  - checkbox
- Maintain form state
- Submit final form values

---

# Example Input Configuration

<pre class="overflow-visible! px-0!" data-start="851" data-end="1140"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>[</span><br/><span>  {</span><br/><span>    "id": </span><span class="ͼk">"name"</span><span>,</span><br/><span>    "label": </span><span class="ͼk">"Name"</span><span>,</span><br/><span>    "type": </span><span class="ͼk">"text"</span><br/><span>  },</span><br/><span>  {</span><br/><span>    "id": </span><span class="ͼk">"country"</span><span>,</span><br/><span>    "label": </span><span class="ͼk">"Country"</span><span>,</span><br/><span>    "type": </span><span class="ͼk">"select"</span><span>,</span><br/><span>    "options": [</span><span class="ͼk">"India"</span><span>, </span><span class="ͼk">"USA"</span><span>, </span><span class="ͼk">"Canada"</span><span>]</span><br/><span>  },</span><br/><span>  {</span><br/><span>    "id": </span><span class="ͼk">"isAdmin"</span><span>,</span><br/><span>    "label": </span><span class="ͼk">"Is Admin"</span><span>,</span><br/><span>    "type": </span><span class="ͼk">"checkbox"</span><br/><span>  }</span><br/><span>]</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# Expected Solution

<pre class="overflow-visible! px-0!" data-start="1168" data-end="3455"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative" data-custom-highlighting-behavior="boundary"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative [container-type:inline-size]"><div class="w-full overflow-x-hidden overflow-y-auto"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">import</span><span> </span><span class="ͼm">React</span><span>, { </span><span class="ͼm">useState</span><span> } </span><span class="ͼg">from</span><span> </span><span class="ͼk">"react"</span><span>;</span><br/><br/><span class="ͼg">const</span><span> </span><span class="ͼm">formConfig</span><span> </span><span class="ͼg">=</span><span> [</span><br/><span>  {</span><br/><span>    id: </span><span class="ͼk">"name"</span><span>,</span><br/><span>    label: </span><span class="ͼk">"Name"</span><span>,</span><br/><span>    type: </span><span class="ͼk">"text"</span><br/><span>  },</span><br/><span>  {</span><br/><span>    id: </span><span class="ͼk">"country"</span><span>,</span><br/><span>    label: </span><span class="ͼk">"Country"</span><span>,</span><br/><span>    type: </span><span class="ͼk">"select"</span><span>,</span><br/><span>    options: [</span><span class="ͼk">"India"</span><span>, </span><span class="ͼk">"USA"</span><span>, </span><span class="ͼk">"Canada"</span><span>]</span><br/><span>  },</span><br/><span>  {</span><br/><span>    id: </span><span class="ͼk">"isAdmin"</span><span>,</span><br/><span>    label: </span><span class="ͼk">"Is Admin"</span><span>,</span><br/><span>    type: </span><span class="ͼk">"checkbox"</span><br/><span>  }</span><br/><span>];</span><br/><br/><span class="ͼg">function</span><span> </span><span class="ͼm">DynamicForm</span><span>() {</span><br/><span>  </span><span class="ͼg">const</span><span> [</span><span class="ͼm">formData</span><span>, </span><span class="ͼm">setFormData</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>({});</span><br/><br/><span>  </span><span class="ͼg">const</span><span> </span><span class="ͼm">handleChange</span><span> </span><span class="ͼg">=</span><span> (</span><span class="ͼm">id</span><span>, </span><span class="ͼm">value</span><span>) => {</span><br/><span>    </span><span class="ͼm">setFormData</span><span>((</span><span class="ͼm">prev</span><span>) => ({</span><br/><span>      ...</span><span class="ͼm">prev</span><span>,</span><br/><span>      [</span><span class="ͼm">id</span><span>]: </span><span class="ͼm">value</span><br/><span>    }));</span><br/><span>  };</span><br/><br/><span>  </span><span class="ͼg">const</span><span> </span><span class="ͼm">handleSubmit</span><span> </span><span class="ͼg">=</span><span> (</span><span class="ͼm">e</span><span>) => {</span><br/><span>    </span><span class="ͼm">e</span><span class="ͼg">.</span><span>preventDefault();</span><br/><br/><span>    </span><span class="ͼm">console</span><span class="ͼg">.</span><span>log(</span><span class="ͼk">"Submitted Data:"</span><span>, </span><span class="ͼm">formData</span><span>);</span><br/><span>  };</span><br/><br/><span>  </span><span class="ͼg">const</span><span> </span><span class="ͼm">renderField</span><span> </span><span class="ͼg">=</span><span> (</span><span class="ͼm">field</span><span>) => {</span><br/><span>    </span><span class="ͼg">switch</span><span> (</span><span class="ͼm">field</span><span class="ͼg">.</span><span>type) {</span><br/><span>      </span><span class="ͼg">case</span><span> </span><span class="ͼk">"text"</span><span>:</span><br/><span>        </span><span class="ͼg">return</span><span> (</span><br/><span>          </span><span class="ͼo"><input</span><br/><span>            </span><span class="ͼn">type</span><span class="ͼg">=</span><span class="ͼk">"text"</span><br/><span>            </span><span class="ͼn">value</span><span class="ͼg">=</span><span>{</span><span class="ͼm">formData</span><span>[</span><span class="ͼm">field</span><span class="ͼg">.</span><span>id] </span><span class="ͼg">||</span><span> </span><span class="ͼk">""</span><span>}</span><br/><span>            </span><span class="ͼn">onChange</span><span class="ͼg">=</span><span>{(</span><span class="ͼm">e</span><span>) =></span><br/><span>              </span><span class="ͼm">handleChange</span><span>(</span><span class="ͼm">field</span><span class="ͼg">.</span><span>id, </span><span class="ͼm">e</span><span class="ͼg">.</span><span>target</span><span class="ͼg">.</span><span>value)</span><br/><span>            }</span><br/><span>          </span><span class="ͼo">/></span><br/><span>        );</span><br/><br/><span>      </span><span class="ͼg">case</span><span> </span><span class="ͼk">"select"</span><span>:</span><br/><span>        </span><span class="ͼg">return</span><span> (</span><br/><span>          </span><span class="ͼo"><select</span><br/><span>            </span><span class="ͼn">value</span><span class="ͼg">=</span><span>{</span><span class="ͼm">formData</span><span>[</span><span class="ͼm">field</span><span class="ͼg">.</span><span>id] </span><span class="ͼg">||</span><span> </span><span class="ͼk">""</span><span>}</span><br/><span>            </span><span class="ͼn">onChange</span><span class="ͼg">=</span><span>{(</span><span class="ͼm">e</span><span>) =></span><br/><span>              </span><span class="ͼm">handleChange</span><span>(</span><span class="ͼm">field</span><span class="ͼg">.</span><span>id, </span><span class="ͼm">e</span><span class="ͼg">.</span><span>target</span><span class="ͼg">.</span><span>value)</span><br/><span>            }</span><br/><span>          </span><span class="ͼo">></span><br/><span>            </span><span class="ͼo"><option</span><span> </span><span class="ͼn">value</span><span class="ͼg">=</span><span class="ͼk">""</span><span class="ͼo">></span><span>Select</span><span class="ͼo"></option></span><br/><br/><span>            {</span><span class="ͼm">field</span><span class="ͼg">.</span><span>options</span><span class="ͼg">.</span><span>map((</span><span class="ͼm">option</span><span>) => (</span><br/><span>              </span><span class="ͼo"><option</span><br/><span>                </span><span class="ͼn">key</span><span class="ͼg">=</span><span>{</span><span class="ͼm">option</span><span>}</span><br/><span>                </span><span class="ͼn">value</span><span class="ͼg">=</span><span>{</span><span class="ͼm">option</span><span>}</span><br/><span>              </span><span class="ͼo">></span><br/><span>                {</span><span class="ͼm">option</span><span>}</span><br/><span>              </span><span class="ͼo"></option></span><br/><span>            ))}</span><br/><span>          </span><span class="ͼo"></select></span><br/><span>        );</span><br/><br/><span>      </span><span class="ͼg">case</span><span> </span><span class="ͼk">"checkbox"</span><span>:</span><br/><span>        </span><span class="ͼg">return</span><span> (</span><br/><span>          </span><span class="ͼo"><input</span><br/><span>            </span><span class="ͼn">type</span><span class="ͼg">=</span><span class="ͼk">"checkbox"</span><br/><span>            </span><span class="ͼn">checked</span><span class="ͼg">=</span><span>{</span><span class="ͼm">formData</span><span>[</span><span class="ͼm">field</span><span class="ͼg">.</span><span>id] </span><span class="ͼg">||</span><span> </span><span class="ͼj">false</span><span>}</span><br/><span>            </span><span class="ͼn">onChange</span><span class="ͼg">=</span><span>{(</span><span class="ͼm">e</span><span>) =></span><br/><span>              </span><span class="ͼm">handleChange</span><span>(</span><span class="ͼm">field</span><span class="ͼg">.</span><span>id, </span><span class="ͼm">e</span><span class="ͼg">.</span><span>target</span><span class="ͼg">.</span><span>checked)</span><br/><span>            }</span><br/><span>          </span><span class="ͼo">/></span><br/><span>        );</span><br/><br/><span>      </span><span class="ͼg">default</span><span>:</span><br/><span>        </span><span class="ͼg">return</span><span> </span><span class="ͼj">null</span><span>;</span><br/><span>    }</span><br/><span>  };</span><br/><br/><span>  </span><span class="ͼg">return</span><span> (</span><br/><span>    </span><span class="ͼo"><form</span><span> </span><span class="ͼn">onSubmit</span><span class="ͼg">=</span><span>{</span><span class="ͼm">handleSubmit</span><span>}</span><span class="ͼo">></span><br/><span>      </span><span class="ͼo"><h2></span><span>Dynamic Form Builder</span><span class="ͼo"></h2></span><br/><br/><span>      {</span><span class="ͼm">formConfig</span><span class="ͼg">.</span><span>map((</span><span class="ͼm">field</span><span>) => (</span><br/><span>        </span><span class="ͼo"><div</span><br/><span>          </span><span class="ͼn">key</span><span class="ͼg">=</span><span>{</span><span class="ͼm">field</span><span class="ͼg">.</span><span>id}</span><br/><span>          </span><span class="ͼn">style</span><span class="ͼg">=</span><span>{{ marginBottom: </span><span class="ͼk">"20px"</span><span> }}</span><br/><span>        </span><span class="ͼo">></span><br/><span>          </span><span class="ͼo"><label</span><br/><span>            </span><span class="ͼn">style</span><span class="ͼg">=</span><span>{{</span><br/><span>              display: </span><span class="ͼk">"block"</span><span>,</span><br/><span>              marginBottom: </span><span class="ͼk">"5px"</span><br/><span>            }}</span><br/><span>          </span><span class="ͼo">></span><br/><span>            {</span><span class="ͼm">field</span><span class="ͼg">.</span><span>label}</span><br/><span>          </span><span class="ͼo"></label></span><br/><br/><span>          {</span><span class="ͼm">renderField</span><span>(</span><span class="ͼm">field</span><span>)}</span><br/><span>        </span><span class="ͼo"></div></span><br/><span>      ))}</span><br/><br/><span>      </span><span class="ͼo"><button</span><span> </span><span class="ͼn">type</span><span class="ͼg">=</span><span class="ͼk">"submit"</span><span class="ͼo">></span><br/><span>        Submit</span><br/><span>      </span><span class="ͼo"></button></span><br/><span>    </span><span class="ͼo"></form></span><br/><span>  );</span><br/><span>}</span><br/><br/><span class="ͼg">export</span><span> </span><span class="ͼg">default</span><span> </span><span class="ͼm">DynamicForm</span><span>;</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# Deep Interview-Level Explanation

---

# Step 1 — Understanding the Real Goal

This problem is NOT about rendering inputs only.

The actual challenge is:

<pre class="overflow-visible! px-0!" data-start="3619" data-end="3690"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>Can your UI be driven entirely by configuration?</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

This is foundational in scalable frontend architecture.

Large enterprise systems often:

- fetch form schema from backend
- dynamically render UI
- avoid hardcoded forms

---

# Step 2 — Why Dynamic Forms Matter

Hardcoded forms become difficult when:

- forms change frequently
- admin creates forms dynamically
- multiple products reuse same engine

Example products:

- Google Forms
- Typeform
- Jira workflows
- Internal enterprise dashboards

Interviewers want to see:

- abstraction thinking
- reusable architecture mindset

---

# Step 3 — Understanding State Structure

---

## State Design

<pre class="overflow-visible! px-0!" data-start="4289" data-end="4357"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> [</span><span class="ͼm">formData</span><span>, </span><span class="ͼm">setFormData</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>({});</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

We use object-based normalized state.

Example:

<pre class="overflow-visible! px-0!" data-start="4408" data-end="4493"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>{</span><br/><span>  "name": </span><span class="ͼk">"John"</span><span>,</span><br/><span>  "country": </span><span class="ͼk">"India"</span><span>,</span><br/><span>  "isAdmin": </span><span class="ͼj">true</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# Why Object-Based State Is Important

Because fields are dynamic.

You CANNOT do:

<pre class="overflow-visible! px-0!" data-start="4584" data-end="4688"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> [</span><span class="ͼm">name</span><span>, </span><span class="ͼm">setName</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼk">""</span><span>);</span><br/><span class="ͼg">const</span><span> [</span><span class="ͼm">country</span><span>, </span><span class="ͼm">setCountry</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼk">""</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Why?

Because:

- fields are unknown beforehand
- config comes dynamically

This is a very important architectural point.

---

# Step 4 — Generic Change Handler

<pre class="overflow-visible! px-0!" data-start="4852" data-end="4912"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">handleChange</span><span> </span><span class="ͼg">=</span><span> (</span><span class="ͼm">id</span><span>, </span><span class="ͼm">value</span><span>) => {</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

This creates:

- one reusable handler
- for ALL field types

---

# Why This Is Important

Without generic handling:

You’d end up with:

<pre class="overflow-visible! px-0!" data-start="5051" data-end="5137"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">handleNameChange</span><span>()</span><br/><span class="ͼm">handleCountryChange</span><span>()</span><br/><span class="ͼm">handleCheckboxChange</span><span>()</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

This becomes impossible to scale.

---

# Step 5 — Understanding Dynamic Keys

<pre class="overflow-visible! px-0!" data-start="5218" data-end="5252"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>[</span><span class="ͼm">id</span><span>]: </span><span class="ͼm">value</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

This is computed property syntax.

Example:

<pre class="overflow-visible! px-0!" data-start="5299" data-end="5340"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>{</span><br/><span>  </span><span class="ͼo">name</span><span>: </span><span class="ͼk">"John"</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

or

<pre class="overflow-visible! px-0!" data-start="5346" data-end="5391"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>{</span><br/><span>  </span><span class="ͼo">country</span><span>: </span><span class="ͼk">"India"</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

depending on field ID.

---

# Step 6 — Why Functional State Updates Matter

<pre class="overflow-visible! px-0!" data-start="5470" data-end="5547"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">setFormData</span><span>((</span><span class="ͼm">prev</span><span>) => ({</span><br/><span>  ...</span><span class="ͼm">prev</span><span>,</span><br/><span>  [</span><span class="ͼm">id</span><span>]: </span><span class="ͼm">value</span><br/><span>}));</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

This is VERY important.

Because React state updates are async.

Using functional updates guarantees:

- latest state snapshot
- avoids stale state bugs

Senior engineers are expected to know this deeply.

---

# Step 7 — Dynamic Rendering Logic

---

## Core Idea

<pre class="overflow-visible! px-0!" data-start="5814" data-end="5856"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">switch</span><span> (</span><span class="ͼm">field</span><span class="ͼg">.</span><span>type)</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

We map configuration → UI.

This is the heart of schema-driven UI systems.

---

# Text Field Rendering

<pre class="overflow-visible! px-0!" data-start="5963" data-end="6007"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼo"><input</span><span> </span><span class="ͼn">type</span><span class="ͼg">=</span><span class="ͼk">"text"</span><span> </span><span class="ͼo">/></span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Simple controlled input.

---

# Select Rendering

<pre class="overflow-visible! px-0!" data-start="6060" data-end="6091"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼo"><select></span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>
