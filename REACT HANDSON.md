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

Notice:

<pre class="overflow-visible! px-0!" data-start="6102" data-end="6147"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">field</span><span class="ͼg">.</span><span>options</span><span class="ͼg">.</span><span>map(...)</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Options are also config-driven.

---

# Checkbox Rendering

Checkboxes are tricky because:

<pre class="overflow-visible! px-0!" data-start="6241" data-end="6281"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">value</span><span> </span><span class="ͼg">!==</span><span> </span><span class="ͼm">checked</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Checkboxes use:

<pre class="overflow-visible! px-0!" data-start="6300" data-end="6339"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">e</span><span class="ͼg">.</span><span>target</span><span class="ͼg">.</span><span>checked</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

not:

<pre class="overflow-visible! px-0!" data-start="6347" data-end="6384"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">e</span><span class="ͼg">.</span><span>target</span><span class="ͼg">.</span><span>value</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Interviewers often check whether candidates know this.

---

# Step 8 — Controlled Components

All fields are controlled:

<pre class="overflow-visible! px-0!" data-start="6509" data-end="6558"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">value</span><span class="ͼg">=</span><span>{formData[</span><span class="ͼm">field</span><span class="ͼg">.</span><span>id]}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Meaning:

- React state is source of truth

---

# Why Controlled Components Matter

They allow:

- validation
- conditional rendering
- serialization
- centralized form state
- dynamic behavior

Critical for enterprise forms.

---

# Step 9 — Why `key` Matters

<pre class="overflow-visible! px-0!" data-start="6821" data-end="6858"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">key</span><span class="ͼg">=</span><span>{field.id}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

React uses keys for reconciliation.

Without stable keys:

- incorrect rerenders
- state mismatches
- performance problems

---

# Important Follow-Up Questions

---

# Q1: How Would You Add Validation?

Strong candidates discuss:

---

## Validation Schema

Example:

<pre class="overflow-visible! px-0!" data-start="7128" data-end="7192"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>{</span><br/><span>  "required": </span><span class="ͼj">true</span><span>,</span><br/><span>  "minLength": </span><span class="ͼj">3</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

## Better Architecture

Use validation libraries:

- Yup
- Zod

or:

- JSON-schema validation

---

# Q2: How Would You Support Nested Fields?

Example:

<pre class="overflow-visible! px-0!" data-start="7351" data-end="7441"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>{</span><br/><span>  "user": {</span><br/><span>    "address": {</span><br/><span>      "city": </span><span class="ͼk">"Kolkata"</span><br/><span>    }</span><br/><span>  }</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Now state handling becomes harder.

Senior-level discussion:

- deep updates
- immutable updates
- normalization strategies

---

# Q3: How Would You Optimize Performance?

Large forms can rerender excessively.

Strong answers:

- `React.memo`
- field-level memoization
- form libraries like React Hook Form
- uncontrolled input optimization

---

# Q4: Why React Hook Form Is Faster?

Excellent senior-level discussion.

Because:

- it uses uncontrolled components internally
- minimizes rerenders

Whereas naive controlled forms rerender entire tree frequently.

This is a major frontend architecture discussion point.

---

# Q5: How Would You Make This Extensible?

Strong answers include:

---

## Field Registry Pattern

Instead of switch:

<pre class="overflow-visible! px-0!" data-start="8187" data-end="8304"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">fieldRegistry</span><span> </span><span class="ͼg">=</span><span> {</span><br/><span>  text: </span><span class="ͼm">TextInput</span><span>,</span><br/><span>  select: </span><span class="ͼm">SelectInput</span><span>,</span><br/><span>  checkbox: </span><span class="ͼm">CheckboxInput</span><br/><span>};</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Then:

<pre class="overflow-visible! px-0!" data-start="8313" data-end="8380"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">Component</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">fieldRegistry</span><span>[</span><span class="ͼm">field</span><span class="ͼg">.</span><span>type];</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

This is MUCH more scalable.

Architect-level answer.

---

# Better Enterprise Architecture

---

# Separate Responsibilities

---

## Form Renderer

Responsible for:

- rendering layout

---

## Field Components

Responsible for:

- input behavior

---

## Validation Engine

Responsible for:

- validation rules

---

## State Engine

Responsible for:

- updates
- submission

This separation is critical at scale.

---

# Real Production Concerns

Senior candidates should discuss:

- dynamic dependencies between fields
- async validation
- conditional fields
- form persistence
- autosave
- dirty state tracking
- accessibility
- localization/i18n
- huge form performance
- schema versioning

---

# Common Mistakes Weak Candidates Make

---

## Mistake 1

Hardcoding fields.

---

## Mistake 2

Separate state for every input.

---

## Mistake 3

No abstraction.

---

## Mistake 4

Large switch-case everywhere.

---

## Mistake 5

Ignoring rerender performance.

---

# What Makes This a Strong Senior-Level Answer

Strong candidates:

- think schema-first
- discuss extensibility
- separate concerns
- mention performance
- discuss enterprise use cases
- understand controlled/uncontrolled tradeoffs

Weak candidates:

- only render inputs
- ignore scalability
- ignore abstraction
- ignore validation architecture

# React Hands-on Interview Question #4

# Build a Multi-Select Dropdown with Search and Outside Click Handling

This is a very common **Senior Frontend Engineer / Technical Lead** interview problem.

Interviewers ask this because it tests:

- React state management
- Component interaction
- Event handling
- DOM APIs
- `useRef`
- Performance optimization
- UX thinking
- Accessibility awareness
- Complex UI behavior management

This is close to real-world components used in:

- Admin dashboards
- Filters
- Enterprise data tables
- Search systems
- Analytics platforms

---

# Problem Statement

Build a reusable multi-select dropdown component where:

- Clicking input opens dropdown
- User can search options
- User can select multiple items
- Selected items appear as tags
- Clicking outside closes dropdown
- Already selected items should not duplicate

---

# Expected Solution

<pre class="overflow-visible! px-0!" data-start="887" data-end="4496"><div class="relative w-full mt-4 mb-1"><div class=""><div data-custom-highlighting-behavior="boundary" class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative [container-type:inline-size]"><div class="w-full overflow-x-hidden overflow-y-auto"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">import</span><span> </span><span class="ͼm">React</span><span>, {</span><br/><span>  </span><span class="ͼm">useEffect</span><span>,</span><br/><span>  </span><span class="ͼm">useMemo</span><span>,</span><br/><span>  </span><span class="ͼm">useRef</span><span>,</span><br/><span>  </span><span class="ͼm">useState</span><br/><span>} </span><span class="ͼg">from</span><span> </span><span class="ͼk">"react"</span><span>;</span><br/><br/><span class="ͼg">const</span><span> </span><span class="ͼm">optionsData</span><span> </span><span class="ͼg">=</span><span> [</span><br/><span>  </span><span class="ͼk">"React"</span><span>,</span><br/><span>  </span><span class="ͼk">"Angular"</span><span>,</span><br/><span>  </span><span class="ͼk">"Vue"</span><span>,</span><br/><span>  </span><span class="ͼk">"Svelte"</span><span>,</span><br/><span>  </span><span class="ͼk">"Next.js"</span><span>,</span><br/><span>  </span><span class="ͼk">"TypeScript"</span><span>,</span><br/><span>  </span><span class="ͼk">"JavaScript"</span><br/><span>];</span><br/><br/><span class="ͼg">function</span><span> </span><span class="ͼm">MultiSelectDropdown</span><span>() {</span><br/><span>  </span><span class="ͼg">const</span><span> [</span><span class="ͼm">search</span><span>, </span><span class="ͼm">setSearch</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼk">""</span><span>);</span><br/><span>  </span><span class="ͼg">const</span><span> [</span><span class="ͼm">selected</span><span>, </span><span class="ͼm">setSelected</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>([]);</span><br/><span>  </span><span class="ͼg">const</span><span> [</span><span class="ͼm">isOpen</span><span>, </span><span class="ͼm">setIsOpen</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼj">false</span><span>);</span><br/><br/><span>  </span><span class="ͼg">const</span><span> </span><span class="ͼm">dropdownRef</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">useRef</span><span>(</span><span class="ͼj">null</span><span>);</span><br/><br/><span>  </span><span class="ͼe">// Filtered options</span><br/><span>  </span><span class="ͼg">const</span><span> </span><span class="ͼm">filteredOptions</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">useMemo</span><span>(() => {</span><br/><span>    </span><span class="ͼg">return</span><span> </span><span class="ͼm">optionsData</span><span class="ͼg">.</span><span>filter(</span><br/><span>      (</span><span class="ͼm">item</span><span>) =></span><br/><span>        </span><span class="ͼm">item</span><span class="ͼg">.</span><span>toLowerCase()</span><span class="ͼg">.</span><span>includes(</span><span class="ͼm">search</span><span class="ͼg">.</span><span>toLowerCase()) </span><span class="ͼg">&&</span><br/><span>        </span><span class="ͼg">!</span><span class="ͼm">selected</span><span class="ͼg">.</span><span>includes(</span><span class="ͼm">item</span><span>)</span><br/><span>    );</span><br/><span>  }, [</span><span class="ͼm">search</span><span>, </span><span class="ͼm">selected</span><span>]);</span><br/><br/><span>  </span><span class="ͼe">// Handle outside click</span><br/><span>  </span><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>    </span><span class="ͼg">const</span><span> </span><span class="ͼm">handleOutsideClick</span><span> </span><span class="ͼg">=</span><span> (</span><span class="ͼm">event</span><span>) => {</span><br/><span>      </span><span class="ͼg">if</span><span> (</span><br/><span>        </span><span class="ͼm">dropdownRef</span><span class="ͼg">.</span><span>current </span><span class="ͼg">&&</span><br/><span>        </span><span class="ͼg">!</span><span class="ͼm">dropdownRef</span><span class="ͼg">.</span><span>current</span><span class="ͼg">.</span><span>contains(</span><span class="ͼm">event</span><span class="ͼg">.</span><span>target)</span><br/><span>      ) {</span><br/><span>        </span><span class="ͼm">setIsOpen</span><span>(</span><span class="ͼj">false</span><span>);</span><br/><span>      }</span><br/><span>    };</span><br/><br/><span>    </span><span class="ͼm">document</span><span class="ͼg">.</span><span>addEventListener(</span><br/><span>      </span><span class="ͼk">"mousedown"</span><span>,</span><br/><span>      </span><span class="ͼm">handleOutsideClick</span><br/><span>    );</span><br/><br/><span>    </span><span class="ͼg">return</span><span> () => {</span><br/><span>      </span><span class="ͼm">document</span><span class="ͼg">.</span><span>removeEventListener(</span><br/><span>        </span><span class="ͼk">"mousedown"</span><span>,</span><br/><span>        </span><span class="ͼm">handleOutsideClick</span><br/><span>      );</span><br/><span>    };</span><br/><span>  }, []);</span><br/><br/><span>  </span><span class="ͼg">const</span><span> </span><span class="ͼm">handleSelect</span><span> </span><span class="ͼg">=</span><span> (</span><span class="ͼm">item</span><span>) => {</span><br/><span>    </span><span class="ͼm">setSelected</span><span>((</span><span class="ͼm">prev</span><span>) => [...</span><span class="ͼm">prev</span><span>, </span><span class="ͼm">item</span><span>]);</span><br/><span>    </span><span class="ͼm">setSearch</span><span>(</span><span class="ͼk">""</span><span>);</span><br/><span>  };</span><br/><br/><span>  </span><span class="ͼg">const</span><span> </span><span class="ͼm">removeItem</span><span> </span><span class="ͼg">=</span><span> (</span><span class="ͼm">itemToRemove</span><span>) => {</span><br/><span>    </span><span class="ͼm">setSelected</span><span>((</span><span class="ͼm">prev</span><span>) =></span><br/><span>      </span><span class="ͼm">prev</span><span class="ͼg">.</span><span>filter((</span><span class="ͼm">item</span><span>) => </span><span class="ͼm">item</span><span> </span><span class="ͼg">!==</span><span> </span><span class="ͼm">itemToRemove</span><span>)</span><br/><span>    );</span><br/><span>  };</span><br/><br/><span>  </span><span class="ͼg">return</span><span> (</span><br/><span>    </span><span class="ͼo"><div</span><br/><span>      </span><span class="ͼn">ref</span><span class="ͼg">=</span><span>{</span><span class="ͼm">dropdownRef</span><span>}</span><br/><span>      </span><span class="ͼn">style</span><span class="ͼg">=</span><span>{{</span><br/><span>        width: </span><span class="ͼk">"300px"</span><span>,</span><br/><span>        position: </span><span class="ͼk">"relative"</span><br/><span>      }}</span><br/><span>    </span><span class="ͼo">></span><br/><span>      </span><span class="ͼo"><div</span><br/><span>        </span><span class="ͼn">style</span><span class="ͼg">=</span><span>{{</span><br/><span>          border: </span><span class="ͼk">"1px solid #ccc"</span><span>,</span><br/><span>          padding: </span><span class="ͼk">"10px"</span><span>,</span><br/><span>          minHeight: </span><span class="ͼk">"50px"</span><br/><span>        }}</span><br/><span>        </span><span class="ͼn">onClick</span><span class="ͼg">=</span><span>{() => </span><span class="ͼm">setIsOpen</span><span>(</span><span class="ͼj">true</span><span>)}</span><br/><span>      </span><span class="ͼo">></span><br/><span>        {</span><span class="ͼe">/* Selected Tags */</span><span>}</span><br/><span>        </span><span class="ͼo"><div</span><br/><span>          </span><span class="ͼn">style</span><span class="ͼg">=</span><span>{{</span><br/><span>            display: </span><span class="ͼk">"flex"</span><span>,</span><br/><span>            flexWrap: </span><span class="ͼk">"wrap"</span><span>,</span><br/><span>            gap: </span><span class="ͼk">"5px"</span><span>,</span><br/><span>            marginBottom: </span><span class="ͼk">"5px"</span><br/><span>          }}</span><br/><span>        </span><span class="ͼo">></span><br/><span>          {</span><span class="ͼm">selected</span><span class="ͼg">.</span><span>map((</span><span class="ͼm">item</span><span>) => (</span><br/><span>            </span><span class="ͼo"><div</span><br/><span>              </span><span class="ͼn">key</span><span class="ͼg">=</span><span>{</span><span class="ͼm">item</span><span>}</span><br/><span>              </span><span class="ͼn">style</span><span class="ͼg">=</span><span>{{</span><br/><span>                background: </span><span class="ͼk">"#eee"</span><span>,</span><br/><span>                padding: </span><span class="ͼk">"5px 10px"</span><span>,</span><br/><span>                borderRadius: </span><span class="ͼk">"5px"</span><br/><span>              }}</span><br/><span>            </span><span class="ͼo">></span><br/><span>              {</span><span class="ͼm">item</span><span>}</span><br/><br/><span>              </span><span class="ͼo"><button</span><br/><span>                </span><span class="ͼn">onClick</span><span class="ͼg">=</span><span>{() => </span><span class="ͼm">removeItem</span><span>(</span><span class="ͼm">item</span><span>)}</span><br/><span>                </span><span class="ͼn">style</span><span class="ͼg">=</span><span>{{</span><br/><span>                  marginLeft: </span><span class="ͼk">"5px"</span><br/><span>                }}</span><br/><span>              </span><span class="ͼo">></span><br/><span>                x</span><br/><span>              </span><span class="ͼo"></button></span><br/><span>            </span><span class="ͼo"></div></span><br/><span>          ))}</span><br/><span>        </span><span class="ͼo"></div></span><br/><br/><span>        {</span><span class="ͼe">/* Search Input */</span><span>}</span><br/><span>        </span><span class="ͼo"><input</span><br/><span>          </span><span class="ͼn">type</span><span class="ͼg">=</span><span class="ͼk">"text"</span><br/><span>          </span><span class="ͼn">placeholder</span><span class="ͼg">=</span><span class="ͼk">"Search..."</span><br/><span>          </span><span class="ͼn">value</span><span class="ͼg">=</span><span>{</span><span class="ͼm">search</span><span>}</span><br/><span>          </span><span class="ͼn">onChange</span><span class="ͼg">=</span><span>{(</span><span class="ͼm">e</span><span>) =></span><br/><span>            </span><span class="ͼm">setSearch</span><span>(</span><span class="ͼm">e</span><span class="ͼg">.</span><span>target</span><span class="ͼg">.</span><span>value)</span><br/><span>          }</span><br/><span>          </span><span class="ͼn">style</span><span class="ͼg">=</span><span>{{</span><br/><span>            width: </span><span class="ͼk">"100%"</span><span>,</span><br/><span>            border: </span><span class="ͼk">"none"</span><span>,</span><br/><span>            outline: </span><span class="ͼk">"none"</span><br/><span>          }}</span><br/><span>        </span><span class="ͼo">/></span><br/><span>      </span><span class="ͼo"></div></span><br/><br/><span>      {</span><span class="ͼe">/* Dropdown */</span><span>}</span><br/><span>      {</span><span class="ͼm">isOpen</span><span> </span><span class="ͼg">&&</span><span> (</span><br/><span>        </span><span class="ͼo"><div</span><br/><span>          </span><span class="ͼn">style</span><span class="ͼg">=</span><span>{{</span><br/><span>            border: </span><span class="ͼk">"1px solid #ccc"</span><span>,</span><br/><span>            position: </span><span class="ͼk">"absolute"</span><span>,</span><br/><span>            width: </span><span class="ͼk">"100%"</span><span>,</span><br/><span>            background: </span><span class="ͼk">"#fff"</span><span>,</span><br/><span>            maxHeight: </span><span class="ͼk">"200px"</span><span>,</span><br/><span>            overflowY: </span><span class="ͼk">"auto"</span><span>,</span><br/><span>            zIndex: </span><span class="ͼj">1000</span><br/><span>          }}</span><br/><span>        </span><span class="ͼo">></span><br/><span>          {</span><span class="ͼm">filteredOptions</span><span class="ͼg">.</span><span>length </span><span class="ͼg">></span><span> </span><span class="ͼj">0</span><span> </span><span class="ͼg">?</span><span> (</span><br/><span>            </span><span class="ͼm">filteredOptions</span><span class="ͼg">.</span><span>map((</span><span class="ͼm">item</span><span>) => (</span><br/><span>              </span><span class="ͼo"><div</span><br/><span>                </span><span class="ͼn">key</span><span class="ͼg">=</span><span>{</span><span class="ͼm">item</span><span>}</span><br/><span>                </span><span class="ͼn">onClick</span><span class="ͼg">=</span><span>{() => </span><span class="ͼm">handleSelect</span><span>(</span><span class="ͼm">item</span><span>)}</span><br/><span>                </span><span class="ͼn">style</span><span class="ͼg">=</span><span>{{</span><br/><span>                  padding: </span><span class="ͼk">"10px"</span><span>,</span><br/><span>                  cursor: </span><span class="ͼk">"pointer"</span><br/><span>                }}</span><br/><span>              </span><span class="ͼo">></span><br/><span>                {</span><span class="ͼm">item</span><span>}</span><br/><span>              </span><span class="ͼo"></div></span><br/><span>            ))</span><br/><span>          ) </span><span class="ͼg">:</span><span> (</span><br/><span>            </span><span class="ͼo"><div</span><span> </span><span class="ͼn">style</span><span class="ͼg">=</span><span>{{ padding: </span><span class="ͼk">"10px"</span><span> }}</span><span class="ͼo">></span><br/><span>              No results found</span><br/><span>            </span><span class="ͼo"></div></span><br/><span>          )}</span><br/><span>        </span><span class="ͼo"></div></span><br/><span>      )}</span><br/><span>    </span><span class="ͼo"></div></span><br/><span>  );</span><br/><span>}</span><br/><br/><span class="ͼg">export</span><span> </span><span class="ͼg">default</span><span> </span><span class="ͼm">MultiSelectDropdown</span><span>;</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# Deep Interview-Level Explanation

---

# Step 1 — Why This Is a Good Interview Problem

This problem combines multiple frontend concepts together:

<pre class="overflow-visible! px-0!" data-start="4653" data-end="4730"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>state + refs + DOM events + filtering + rendering + UX</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

It evaluates whether you can build:

- reusable UI primitives
- complex interactive components

This is very close to real production frontend work.

---

# Step 2 — Understanding Component State Design

---

# Search State

<pre class="overflow-visible! px-0!" data-start="4956" data-end="5020"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> [</span><span class="ͼm">search</span><span>, </span><span class="ͼm">setSearch</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼk">""</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Stores:

- current search input value

---

# Selected Items State

<pre class="overflow-visible! px-0!" data-start="5089" data-end="5157"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> [</span><span class="ͼm">selected</span><span>, </span><span class="ͼm">setSelected</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>([]);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Stores:

- all selected options

Example:

<pre class="overflow-visible! px-0!" data-start="5201" data-end="5248"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>[</span><span class="ͼk">"React"</span><span>, </span><span class="ͼk">"TypeScript"</span><span>]</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# Dropdown Visibility State

<pre class="overflow-visible! px-0!" data-start="5284" data-end="5351"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> [</span><span class="ͼm">isOpen</span><span>, </span><span class="ͼm">setIsOpen</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼj">false</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Controls:

- dropdown open/close behavior

Separating UI state from data state is important.

---

# Step 3 — Understanding `useRef`

<pre class="overflow-visible! px-0!" data-start="5486" data-end="5542"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">dropdownRef</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">useRef</span><span>(</span><span class="ͼj">null</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

This is one of the MOST important React interview topics.

---

# What `useRef` Does Here

It stores reference to DOM element:

<pre class="overflow-visible! px-0!" data-start="5672" data-end="5718"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span><div ref={dropdownRef}></span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Now:

<pre class="overflow-visible! px-0!" data-start="5726" data-end="5768"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">dropdownRef</span><span class="ͼg">.</span><span>current</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

points to actual DOM node.

---

# Why We Need DOM Access

Because React itself does NOT provide:

- outside click detection

We need browser DOM APIs.

This is a very common real-world scenario.

---

# Step 4 — Outside Click Handling

---

# Core Logic

<pre class="overflow-visible! px-0!" data-start="6025" data-end="6125"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">if</span><span> (</span><br/><span>  </span><span class="ͼm">dropdownRef</span><span class="ͼg">.</span><span>current </span><span class="ͼg">&&</span><br/><span>  </span><span class="ͼg">!</span><span class="ͼm">dropdownRef</span><span class="ͼg">.</span><span>current</span><span class="ͼg">.</span><span>contains(</span><span class="ͼm">event</span><span class="ͼg">.</span><span>target)</span><br/><span>)</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Meaning:

<pre class="overflow-visible! px-0!" data-start="6137" data-end="6201"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>If clicked element is NOT inside dropdown</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

then close dropdown.

---

# Why `contains()` Matters

<pre class="overflow-visible! px-0!" data-start="6258" data-end="6292"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>.</span><span class="ͼm">contains</span><span>()</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

is a DOM API.

It checks:

- whether clicked element exists inside another element

This is a critical frontend/browser concept.

---

# Step 5 — Why Event Cleanup Is Critical

<pre class="overflow-visible! px-0!" data-start="6470" data-end="6526"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">document</span><span class="ͼg">.</span><span>removeEventListener(...)</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Without cleanup:

- memory leaks happen
- duplicate listeners accumulate
- component behavior becomes buggy

Senior engineers are expected to ALWAYS think about cleanup.

---

# Step 6 — Understanding `useMemo`

---

# Problem Without Memoization

Filtering runs on EVERY render.

Potential issue:

- large datasets become expensive

---

# Solution

<pre class="overflow-visible! px-0!" data-start="6877" data-end="6939"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">filteredOptions</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">useMemo</span><span>(() => {</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Memoizes computed results.

Now recalculation happens ONLY when:

- `search` changes
- `selected` changes

---

# Why This Matters

For small arrays:

- no visible difference

For enterprise datasets:

- huge performance impact

Interviewers often check whether candidates understand:

- premature optimization vs necessary optimization

---

# Step 7 — Preventing Duplicate Selection

---

# Core Logic

<pre class="overflow-visible! px-0!" data-start="7342" data-end="7389"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">!</span><span class="ͼm">selected</span><span class="ͼg">.</span><span>includes(</span><span class="ͼm">item</span><span>)</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

We exclude already selected items.

Otherwise:

- duplicates appear
- inconsistent UI behavior happens

---

# Step 8 — Functional State Updates

<pre class="overflow-visible! px-0!" data-start="7536" data-end="7598"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">setSelected</span><span>((</span><span class="ͼm">prev</span><span>) => [...</span><span class="ͼm">prev</span><span>, </span><span class="ͼm">item</span><span>]);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Very important.

Why?

Because React state updates are async.

Using:

<pre class="overflow-visible! px-0!" data-start="7671" data-end="7727"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">setSelected</span><span>([...</span><span class="ͼm">selected</span><span>, </span><span class="ͼm">item</span><span>]);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

can create stale state bugs during rapid updates.

---

# Step 9 — Removing Selected Items

<pre class="overflow-visible! px-0!" data-start="7821" data-end="7883"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">filter</span><span>((</span><span class="ͼm">item</span><span>) => </span><span class="ͼm">item</span><span> </span><span class="ͼg">!==</span><span> </span><span class="ͼm">itemToRemove</span><span>)</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

This creates immutable update.

Important React principle:

<pre class="overflow-visible! px-0!" data-start="7945" data-end="7995"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>Never mutate state directly</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Bad:

<pre class="overflow-visible! px-0!" data-start="8003" data-end="8046"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">selected</span><span class="ͼg">.</span><span>splice(...)</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Good:

- create new array

---

# Step 10 — Controlled Input

<pre class="overflow-visible! px-0!" data-start="8109" data-end="8146"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">value</span><span class="ͼg">=</span><span>{search}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

React state controls input value.

This enables:

- dynamic filtering
- validation
- predictable UI behavior

---

# Important Follow-Up Questions

---

# Q1: Why Not Use `useRef` for State?

Excellent interview discussion.

`useRef`:

- does NOT trigger rerenders

`useState`:

- DOES trigger rerenders

We use:

- `useState` for UI updates
- `useRef` for mutable DOM references

This distinction is extremely important.

---

# Q2: Why Use `mousedown` Instead of `click`?

Subtle but important.

`mousedown` fires BEFORE `click`.

Using `click` can cause:

- dropdown closes after selection logic
- inconsistent timing bugs

Senior engineers often know these browser event nuances.

---

# Q3: How Would You Optimize for 10,000 Options?

Strong answers:

- virtualization
- debounced search
- async search
- pagination
- server-side filtering

Libraries:

- react-window
- react-virtualized

---

# Q4: How Would You Improve Accessibility?

Very important in product companies.

Expected answers:

- keyboard navigation
- arrow key support
- ARIA roles
- focus trapping
- screen reader support

---

# Q5: How Would You Make This Reusable?

Strong senior-level answer:

---

# Extract Generic Component

<pre class="overflow-visible! px-0!" data-start="9346" data-end="9448"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼo"><MultiSelect</span><br/><span>  </span><span class="ͼn">options</span><span class="ͼg">=</span><span>{</span><span class="ͼm">options</span><span>}</span><br/><span>  </span><span class="ͼn">value</span><span class="ͼg">=</span><span>{</span><span class="ͼm">selected</span><span>}</span><br/><span>  </span><span class="ͼn">onChange</span><span class="ͼg">=</span><span>{</span><span class="ͼm">setSelected</span><span>}</span><br/><span class="ͼo">/></span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Now component becomes reusable across app.

---

# Better Architecture

---

# Separate Responsibilities

---

## Dropdown Container

Handles:

- open/close state

---

## Search Input

Handles:

- search input

---

## Options List

Handles:

- rendering options

---

## Tag Renderer

Handles:

- selected items

---

## Hook

<pre class="overflow-visible! px-0!" data-start="9775" data-end="9815"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">useOutsideClick</span><span>()</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Reusable custom hook.

This is strong frontend architecture thinking.

---

# Production-Level Improvements

Strong candidates discuss:

- debounced searching
- async option loading
- keyboard support
- focus management
- virtualization
- mobile UX
- accessibility
- portal rendering
- positioning libraries (Popper.js)
- controlled vs uncontrolled APIs

---

# Common Mistakes Weak Candidates Make

---

# Mistake 1

Forget cleanup.

---

# Mistake 2

Mutate arrays directly.

---

# Mistake 3

Ignore outside click handling.

---

# Mistake 4

Ignore duplicate selections.

---

# Mistake 5

No accessibility consideration.

---

# What Makes This a Strong Senior-Level Answer

Strong candidates:

- explain`useRef` deeply
- understand DOM APIs
- think about accessibility
- discuss performance
- discuss architecture separation
- mention scalability improvements

Weak candidates:

- only render dropdown
- ignore cleanup
- ignore performance
- ignore browser behavior nuances

# React Hands-on Interview Question #5

# Build a File Upload Component with Preview, Validation, and Progress Tracking

This is a very strong **Senior Frontend / Frontend Architect** interview problem because it combines:

- React state management
- File handling APIs
- Async operations
- Browser APIs
- Validation
- UX considerations
- Performance thinking
- Cleanup handling
- Real-world product requirements

This is extremely close to real enterprise implementations:

- profile uploads
- document management systems
- media platforms
- CMS tools
- onboarding systems

---

# Problem Statement

Build a file upload component where:

- User can select image files
- Preview selected image
- Validate file size/type
- Show upload progress
- Allow removing selected file
- Prevent invalid uploads

---

# Expected Solution

<pre class="overflow-visible! px-0!" data-start="827" data-end="3729"><div class="relative w-full mt-4 mb-1"><div class=""><div data-custom-highlighting-behavior="boundary" class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative [container-type:inline-size]"><div class="w-full overflow-x-hidden overflow-y-auto"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">import</span><span> </span><span class="ͼm">React</span><span>, { </span><span class="ͼm">useEffect</span><span>, </span><span class="ͼm">useRef</span><span>, </span><span class="ͼm">useState</span><span> } </span><span class="ͼg">from</span><span> </span><span class="ͼk">"react"</span><span>;</span><br/><br/><span class="ͼg">const</span><span> </span><span class="ͼm">MAX_FILE_SIZE</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼj">2</span><span> </span><span class="ͼg">*</span><span> </span><span class="ͼj">1024</span><span> </span><span class="ͼg">*</span><span> </span><span class="ͼj">1024</span><span>; </span><span class="ͼe">// 2MB</span><br/><br/><span class="ͼg">function</span><span> </span><span class="ͼm">FileUpload</span><span>() {</span><br/><span>  </span><span class="ͼg">const</span><span> [</span><span class="ͼm">file</span><span>, </span><span class="ͼm">setFile</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼj">null</span><span>);</span><br/><span>  </span><span class="ͼg">const</span><span> [</span><span class="ͼm">previewUrl</span><span>, </span><span class="ͼm">setPreviewUrl</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼk">""</span><span>);</span><br/><span>  </span><span class="ͼg">const</span><span> [</span><span class="ͼm">error</span><span>, </span><span class="ͼm">setError</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼk">""</span><span>);</span><br/><span>  </span><span class="ͼg">const</span><span> [</span><span class="ͼm">uploadProgress</span><span>, </span><span class="ͼm">setUploadProgress</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼj">0</span><span>);</span><br/><span>  </span><span class="ͼg">const</span><span> [</span><span class="ͼm">uploading</span><span>, </span><span class="ͼm">setUploading</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼj">false</span><span>);</span><br/><br/><span>  </span><span class="ͼg">const</span><span> </span><span class="ͼm">intervalRef</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">useRef</span><span>(</span><span class="ͼj">null</span><span>);</span><br/><br/><span>  </span><span class="ͼg">const</span><span> </span><span class="ͼm">validateFile</span><span> </span><span class="ͼg">=</span><span> (</span><span class="ͼm">selectedFile</span><span>) => {</span><br/><span>    </span><span class="ͼg">if</span><span> (</span><span class="ͼg">!</span><span class="ͼm">selectedFile</span><span class="ͼg">.</span><span>type</span><span class="ͼg">.</span><span>startsWith(</span><span class="ͼk">"image/"</span><span>)) {</span><br/><span>      </span><span class="ͼm">r</span><span class="ͼg">eturn</span><span> </span><span class="ͼk">"Only image files are allowed"</span><span>;</span><br/><span>    }</span><br/><br/><span>    </span><span class="ͼg">if</span><span> (</span><span class="ͼm">selectedFile</span><span class="ͼg">.</span><span>size </span><span class="ͼg">></span><span> </span><span class="ͼm">MAX_FILE_SIZE</span><span>) {</span><br/><span>      </span><span class="ͼg">return</span><span> </span><span class="ͼk">"File size exceeds 2MB"</span><span>;</span><br/><span>    }</span><br/><br/><span>    </span><span class="ͼg">return</span><span> </span><span class="ͼk">""</span><span>;</span><br/><span>  };</span><br/><br/><span>  </span><span class="ͼg">const</span><span> </span><span class="ͼm">handleFileChange</span><span> </span><span class="ͼg">=</span><span> (</span><span class="ͼm">e</span><span>) => {</span><br/><span>    </span><span class="ͼg">const</span><span> </span><span class="ͼm">selectedFile</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">e</span><span class="ͼg">.</span><span>target</span><span class="ͼg">.</span><span>files[</span><span class="ͼj">0</span><span>];</span><br/><br/><span>    </span><span class="ͼg">if</span><span> (</span><span class="ͼg">!</span><span class="ͼm">selectedFile</span><span>) </span><span class="ͼg">return</span><span>;</span><br/><br/><span>    </span><span class="ͼg">const</span><span> </span><span class="ͼm">validationError</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">validateFile</span><span>(</span><span class="ͼm">selectedFile</span><span>);</span><br/><br/><span>    </span><span class="ͼg">if</span><span> (</span><span class="ͼm">validationError</span><span>) {</span><br/><span>      </span><span class="ͼm">setError</span><span>(</span><span class="ͼm">validationError</span><span>);</span><br/><span>      </span><span class="ͼm">setFile</span><span>(</span><span class="ͼj">null</span><span>);</span><br/><span>      </span><span class="ͼm">setPreviewUrl</span><span>(</span><span class="ͼk">""</span><span>);</span><br/><span>      </span><span class="ͼg">return</span><span>;</span><br/><span>    }</span><br/><br/><span>    </span><span class="ͼm">setError</span><span>(</span><span class="ͼk">""</span><span>);</span><br/><span>    </span><span class="ͼm">setFile</span><span>(</span><span class="ͼm">selectedFile</span><span>);</span><br/><br/><span>    </span><span class="ͼg">const</span><span> </span><span class="ͼm">objectUrl</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">URL</span><span class="ͼg">.</span><span>createObjectURL(</span><span class="ͼm">selectedFile</span><span>);</span><br/><br/><span>    </span><span class="ͼm">setPreviewUrl</span><span>(</span><span class="ͼm">objectUrl</span><span>);</span><br/><span>  };</span><br/><br/><span>  </span><span class="ͼg">const</span><span> </span><span class="ͼm">simulateUpload</span><span> </span><span class="ͼg">=</span><span> () => {</span><br/><span>    </span><span class="ͼg">if</span><span> (</span><span class="ͼg">!</span><span class="ͼm">file</span><span>) </span><span class="ͼg">return</span><span>;</span><br/><br/><span>    </span><span class="ͼm">setUploading</span><span>(</span><span class="ͼj">true</span><span>);</span><br/><span>    </span><span class="ͼm">setUploadProgress</span><span>(</span><span class="ͼj">0</span><span>);</span><br/><br/><span>    </span><span class="ͼm">intervalRef</span><span class="ͼg">.</span><span>current </span><span class="ͼg">=</span><span> </span><span class="ͼm">setInterval</span><span>(() => {</span><br/><span>      </span><span class="ͼm">setUploadProgress</span><span>((</span><span class="ͼm">prev</span><span>) => {</span><br/><span>        </span><span class="ͼg">if</span><span> (</span><span class="ͼm">prev</span><span> </span><span class="ͼg">>=</span><span> </span><span class="ͼj">100</span><span>) {</span><br/><span>          </span><span class="ͼm">clearInterval</span><span>(</span><span class="ͼm">intervalRef</span><span class="ͼg">.</span><span>current);</span><br/><span>          </span><span class="ͼm">setUploading</span><span>(</span><span class="ͼj">false</span><span>);</span><br/><span>          </span><span class="ͼg">return</span><span> </span><span class="ͼj">100</span><span>;</span><br/><span>        }</span><br/><br/><span>        </span><span class="ͼg">return</span><span> </span><span class="ͼm">prev</span><span> </span><span class="ͼg">+</span><span> </span><span class="ͼj">10</span><span>;</span><br/><span>      });</span><br/><span>    }, </span><span class="ͼj">300</span><span>);</span><br/><span>  };</span><br/><br/><span>  </span><span class="ͼg">const</span><span> </span><span class="ͼm">removeFile</span><span> </span><span class="ͼg">=</span><span> () => {</span><br/><span>    </span><span class="ͼm">setFile</span><span>(</span><span class="ͼj">null</span><span>);</span><br/><span>    </span><span class="ͼm">setPreviewUrl</span><span>(</span><span class="ͼk">""</span><span>);</span><br/><span>    </span><span class="ͼm">setError</span><span>(</span><span class="ͼk">""</span><span>);</span><br/><span>    </span><span class="ͼm">setUploadProgress</span><span>(</span><span class="ͼj">0</span><span>);</span><br/><span>  };</span><br/><br/><span>  </span><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>    </span><span class="ͼg">return</span><span> () => {</span><br/><span>      </span><span class="ͼg">if</span><span> (</span><span class="ͼm">previewUrl</span><span>) {</span><br/><span>        </span><span class="ͼm">URL</span><span class="ͼg">.</span><span>revokeObjectURL(</span><span class="ͼm">previewUrl</span><span>);</span><br/><span>      }</span><br/><br/><span>      </span><span class="ͼm">clearInterval</span><span>(</span><span class="ͼm">intervalRef</span><span class="ͼg">.</span><span>current);</span><br/><span>    };</span><br/><span>  }, [</span><span class="ͼm">previewUrl</span><span>]);</span><br/><br/><span>  </span><span class="ͼg">return</span><span> (</span><br/><span>    </span><span class="ͼo"><div</span><span> </span><span class="ͼn">style</span><span class="ͼg">=</span><span>{{ padding: </span><span class="ͼk">"20px"</span><span> }}</span><span class="ͼo">></span><br/><span>      </span><span class="ͼo"><h2></span><span>File Upload</span><span class="ͼo"></h2></span><br/><br/><span>      </span><span class="ͼo"><input</span><br/><span>        </span><span class="ͼn">type</span><span class="ͼg">=</span><span class="ͼk">"file"</span><br/><span>        </span><span class="ͼn">accept</span><span class="ͼg">=</span><span class="ͼk">"image/*"</span><br/><span>        </span><span class="ͼn">onChange</span><span class="ͼg">=</span><span>{</span><span class="ͼm">handleFileChange</span><span>}</span><br/><span>      </span><span class="ͼo">/></span><br/><br/><span>      {</span><span class="ͼm">error</span><span> </span><span class="ͼg">&&</span><span> (</span><br/><span>        </span><span class="ͼo"><p</span><span> </span><span class="ͼn">style</span><span class="ͼg">=</span><span>{{ color: </span><span class="ͼk">"red"</span><span> }}</span><span class="ͼo">></span><br/><span>          {</span><span class="ͼm">error</span><span>}</span><br/><span>        </span><span class="ͼo"></p></span><br/><span>      )}</span><br/><br/><span>      {</span><span class="ͼm">previewUrl</span><span> </span><span class="ͼg">&&</span><span> (</span><br/><span>        </span><span class="ͼo"><div</span><span> </span><span class="ͼn">style</span><span class="ͼg">=</span><span>{{ marginTop: </span><span class="ͼk">"20px"</span><span> }}</span><span class="ͼo">></span><br/><span>          </span><span class="ͼo"><img</span><br/><span>            </span><span class="ͼn">src</span><span class="ͼg">=</span><span>{</span><span class="ͼm">previewUrl</span><span>}</span><br/><span>            </span><span class="ͼn">alt</span><span class="ͼg">=</span><span class="ͼk">"Preview"</span><br/><span>            </span><span class="ͼn">width</span><span class="ͼg">=</span><span class="ͼk">"200"</span><br/><span>            </span><span class="ͼn">style</span><span class="ͼg">=</span><span>{{</span><br/><span>              display: </span><span class="ͼk">"block"</span><span>,</span><br/><span>              marginBottom: </span><span class="ͼk">"10px"</span><br/><span>            }}</span><br/><span>          </span><span class="ͼo">/></span><br/><br/><span>          </span><span class="ͼo"><button</span><span> </span><span class="ͼn">onClick</span><span class="ͼg">=</span><span>{</span><span class="ͼm">simulateUpload</span><span>}</span><span class="ͼo">></span><br/><span>            Upload</span><br/><span>          </span><span class="ͼo"></button></span><br/><br/><span>          </span><span class="ͼo"><button</span><br/><span>            </span><span class="ͼn">onClick</span><span class="ͼg">=</span><span>{</span><span class="ͼm">removeFile</span><span>}</span><br/><span>            </span><span class="ͼn">style</span><span class="ͼg">=</span><span>{{ marginLeft: </span><span class="ͼk">"10px"</span><span> }}</span><br/><span>          </span><span class="ͼo">></span><br/><span>            Remove</span><br/><span>          </span><span class="ͼo"></button></span><br/><span>        </span><span class="ͼo"></div></span><br/><span>      )}</span><br/><br/><span>      {</span><span class="ͼm">uploading</span><span> </span><span class="ͼg">&&</span><span> (</span><br/><span>        </span><span class="ͼo"><div</span><span> </span><span class="ͼn">style</span><span class="ͼg">=</span><span>{{ marginTop: </span><span class="ͼk">"20px"</span><span> }}</span><span class="ͼo">></span><br/><span>          </span><span class="ͼo"><p></span><span>Uploading: {</span><span class="ͼm">uploadProgress</span><span>}%</span><span class="ͼo"></p></span><br/><br/><span>          </span><span class="ͼo"><progress</span><br/><span>            </span><span class="ͼn">value</span><span class="ͼg">=</span><span>{</span><span class="ͼm">uploadProgress</span><span>}</span><br/><span>            </span><span class="ͼn">max</span><span class="ͼg">=</span><span class="ͼk">"100"</span><br/><span>          </span><span class="ͼo">/></span><br/><span>        </span><span class="ͼo"></div></span><br/><span>      )}</span><br/><span>    </span><span class="ͼo"></div></span><br/><span>  );</span><br/><span>}</span><br/><br/><span class="ͼg">export</span><span> </span><span class="ͼg">default</span><span> </span><span class="ͼm">FileUpload</span><span>;</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# Deep Interview-Level Explanation

---

# Step 1 — Why This Is a Strong Interview Problem

This problem tests real frontend engineering skills.

Because file uploads involve:

- browser APIs
- async behavior
- validation
- memory management
- user experience
- backend interaction

This is MUCH closer to real production work than simple counters/todos.

---

# Step 2 — Understanding File Input Behavior

---

# Important Concept

<pre class="overflow-visible! px-0!" data-start="4168" data-end="4212"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼo"><input</span><span> </span><span class="ͼn">type</span><span class="ͼg">=</span><span class="ͼk">"file"</span><span> </span><span class="ͼo">/></span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

is NOT a normal input.

Unlike text inputs:

- browser controls it heavily
- value cannot be manually set reliably
- file objects are special browser objects

Interviewers often check whether candidates understand browser limitations.

---

# Step 3 — Understanding File Object

When user selects file:

<pre class="overflow-visible! px-0!" data-start="4517" data-end="4557"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">e</span><span class="ͼg">.</span><span>target</span><span class="ͼg">.</span><span>files[</span><span class="ͼj">0</span><span>]</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

returns a `File` object.

Example structure:

<pre class="overflow-visible! px-0!" data-start="4605" data-end="4695"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>{</span><br/><span>  "name": </span><span class="ͼk">"photo.png"</span><span>,</span><br/><span>  "size": </span><span class="ͼj">120000</span><span>,</span><br/><span>  "type": </span><span class="ͼk">"image/png"</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# Why This Matters

Because validation depends on:

- MIME type
- size
- metadata

---

# Step 4 — File Validation

---

# Type Validation

<pre class="overflow-visible! px-0!" data-start="4841" data-end="4902"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">selectedFile</span><span class="ͼg">.</span><span>type</span><span class="ͼg">.</span><span>startsWith(</span><span class="ͼk">"image/"</span><span>)</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Ensures:

- only image uploads allowed

---

# Why MIME Type Validation Matters

Without validation:

- unsupported files upload
- backend errors happen
- security risks increase

---

# Size Validation

<pre class="overflow-visible! px-0!" data-start="5106" data-end="5162"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">selectedFile</span><span class="ͼg">.</span><span>size </span><span class="ͼg">></span><span> </span><span class="ͼm">MAX_FILE_SIZE</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Important because:

- huge files hurt performance
- bandwidth waste
- server cost increases

Senior engineers are expected to think beyond UI only.

---

# Step 5 — Why Separate Validation Function

<pre class="overflow-visible! px-0!" data-start="5362" data-end="5425"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">validateFile</span><span> </span><span class="ͼg">=</span><span> (</span><span class="ͼm">selectedFile</span><span>) => {</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Good architecture.

Because:

- reusable
- testable
- isolated responsibility

Instead of mixing validation directly inside UI handlers.

This is a strong senior-level practice.

---

# Step 6 — Image Preview Using Object URLs

---

# Core Logic

<pre class="overflow-visible! px-0!" data-start="5673" data-end="5729"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">URL</span><span class="ͼg">.</span><span>createObjectURL(</span><span class="ͼm">selectedFile</span><span>)</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Creates temporary local browser URL.

Example:

<pre class="overflow-visible! px-0!" data-start="5779" data-end="5830"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>blob:http://localhost/abc123</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

This allows image preview BEFORE upload.

---

# Why This Is Better Than Base64

Many candidates use:

<pre class="overflow-visible! px-0!" data-start="5935" data-end="5984"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">FileReader</span><span class="ͼg">.</span><span>readAsDataURL()</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

But Object URLs are:

- faster
- memory efficient
- better for large files

This is an excellent senior-level discussion point.

---

# Step 7 — Why Cleanup Is Extremely Important

---

# Core Cleanup

<pre class="overflow-visible! px-0!" data-start="6187" data-end="6241"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">URL</span><span class="ͼg">.</span><span>revokeObjectURL(</span><span class="ͼm">previewUrl</span><span>)</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Without cleanup:

- browser memory leaks happen
- blobs remain in memory

This is a VERY important real-world frontend issue.

Senior candidates should ALWAYS discuss cleanup.

---

# Step 8 — Understanding Upload Progress Simulation

---

# Core Logic

<pre class="overflow-visible! px-0!" data-start="6496" data-end="6535"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">setInterval</span><span>(...)</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Simulates incremental upload progress.

---

# Why Functional Updates Matter Again

<pre class="overflow-visible! px-0!" data-start="6621" data-end="6673"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">setUploadProgress</span><span>((</span><span class="ͼm">prev</span><span>) => {</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Prevents stale state issues.

Very important React principle.

---

# Step 9 — Why `useRef` Is Used Here

<pre class="overflow-visible! px-0!" data-start="6781" data-end="6837"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">intervalRef</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">useRef</span><span>(</span><span class="ͼj">null</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

We store interval ID in ref.

Why not state?

Because:

- interval ID does NOT affect UI
- rerender unnecessary

This is one of the MOST important distinctions between:

- `useState`
- `useRef`

---

# Key Principle

Use refs for:

- mutable non-UI values

Use state for:

- UI-driven values

---

# Step 10 — Why Interval Cleanup Matters

<pre class="overflow-visible! px-0!" data-start="7175" data-end="7233"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">clearInterval</span><span>(</span><span class="ͼm">intervalRef</span><span class="ͼg">.</span><span>current);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Without cleanup:

- intervals continue running
- memory leaks happen
- state updates on unmounted components occur

This is a very common real production bug.

---

# Step 11 — Remove File Logic

<pre class="overflow-visible! px-0!" data-start="7430" data-end="7467"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">setFile</span><span>(</span><span class="ͼj">null</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Resets component state cleanly.

Good UX requires:

- allowing corrections
- allowing re-selection

---

# Important Follow-Up Questions

---

# Q1: How Would You Upload Real Files to Backend?

Strong candidates discuss:

---

# Using FormData

<pre class="overflow-visible! px-0!" data-start="7713" data-end="7800"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> </span><span class="ͼm">formData</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼg">new</span><span> </span><span class="ͼm">FormData</span><span>();</span><br/><br/><span class="ͼm">formData</span><span class="ͼg">.</span><span>append(</span><span class="ͼk">"file"</span><span>, </span><span class="ͼm">file</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Then:

<pre class="overflow-visible! px-0!" data-start="7809" data-end="7889"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">fetch</span><span>(</span><span class="ͼk">"/upload"</span><span>, {</span><br/><span>  method: </span><span class="ͼk">"POST"</span><span>,</span><br/><span>  body: </span><span class="ͼm">formData</span><br/><span>});</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# Why FormData Matters

Because:

- files require multipart encoding
- JSON alone cannot upload binary properly

---

# Q2: How Would You Track Real Upload Progress?

`fetch()` alone does NOT support upload progress easily.

Strong answer:

- use Axios
- or XMLHttpRequest

Example:

<pre class="overflow-visible! px-0!" data-start="8178" data-end="8217"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">onUploadProgress</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

This is a strong practical discussion point.

---

# Q3: How Would You Support Multiple Files?

Strong answers:

- use arrays
- map through files
- track progress per file

State shape:

<pre class="overflow-visible! px-0!" data-start="8405" data-end="8475"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>[</span><br/><span>  {</span><br/><span>    "file": {},</span><br/><span>    "progress": </span><span class="ͼj">50</span><br/><span>  }</span><br/><span>]</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# Q4: How Would You Optimize Large File Uploads?

Architect-level answers:

- chunk uploads
- resumable uploads
- parallel chunking
- signed URLs (S3)
- background uploads

This is very strong system-design discussion.

---

# Q5: How Would You Improve UX?

Strong answers:

- drag-and-drop
- retry upload
- cancel upload
- upload queue
- optimistic preview
- image compression
- skeleton states

---

# Q6: What Security Concerns Exist?

Strong senior candidates discuss:

- MIME spoofing
- backend validation required
- virus scanning
- filename sanitization
- upload limits

This shows maturity beyond frontend-only thinking.

---

# Better Production Architecture

---

# Split Responsibilities

---

## Upload Hook

<pre class="overflow-visible! px-0!" data-start="9200" data-end="9238"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">useFileUpload</span><span>()</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Handles:

- upload lifecycle
- progress
- cancellation

---

## UI Component

Responsible for:

- rendering only

---

## Validation Layer

Handles:

- reusable validation rules

---

## Upload Service

Handles:

- backend communication

This separation is highly valued in architect interviews.

---

# Real Production Concerns

Senior candidates should discuss:

- upload cancellation
- retry logic
- chunk uploads
- cloud storage integration
- offline retry
- image optimization
- accessibility
- mobile uploads
- concurrent uploads
- file deduplication

---

# Common Mistakes Weak Candidates Make

---

# Mistake 1

No cleanup of object URLs.

---

# Mistake 2

No validation.

---

# Mistake 3

Using state unnecessarily for interval IDs.

---

# Mistake 4

Ignoring upload errors.

---

# Mistake 5

Ignoring backend/security concerns.

---

# What Makes This a Strong Senior-Level Answer

Strong candidates:

- understand browser file APIs deeply
- discuss cleanup
- separate concerns
- discuss backend integration
- think about scalability
- discuss UX and security

Weak candidates:

- only preview image
- ignore cleanup
- ignore validation
- ignore architecture
- ignore production concerns

# React Hands-on Interview Question #6

# Build a Reusable Modal System with Portals and Context API

This is an extremely important **Senior Frontend / Frontend Architect** interview problem.

Why?

Because it evaluates:

- React architecture skills
- Component composition
- Portals
- Context API
- State orchestration
- Reusability
- Accessibility thinking
- UI layering concepts
- Scalable design-system thinking

This is very close to real-world implementations used in:

- enterprise dashboards
- design systems
- component libraries
- SaaS products
- admin panels

---

# Problem Statement

Build a reusable modal system where:

- Any component can open a modal
- Modal renders above entire app
- Modal closes on overlay click
- Modal closes on ESC key
- Modal content should be dynamic
- Multiple components can trigger modals

---

# What Interviewer Is Actually Testing

This problem is NOT about showing a popup.

Interviewers want to evaluate:

- Do you understand React Portals?
- Can you avoid prop drilling?
- Can you build reusable UI infrastructure?
- Can you architect global UI systems?
- Do you understand DOM layering problems?

---

# Expected Solution

---

# Step 1 — Create Modal Context

<pre class="overflow-visible! px-0!" data-start="1214" data-end="1928"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">import</span><span> </span><span class="ͼm">React</span><span>, {</span><br/><span>  </span><span class="ͼm">createContext</span><span>,</span><br/><span>  </span><span class="ͼm">useContext</span><span>,</span><br/><span>  </span><span class="ͼm">useState</span><br/><span>} </span><span class="ͼg">from</span><span> </span><span class="ͼk">"react"</span><span>;</span><br/><br/><span class="ͼg">const</span><span> </span><span class="ͼm">ModalContext</span><span> </span><span class="ͼg">=</span><span> </span><span class="ͼm">createContext</span><span>();</span><br/><br/><span class="ͼg">export</span><span> </span><span class="ͼg">function</span><span> </span><span class="ͼm">ModalProvider</span><span>({ children }) {</span><br/><span>  </span><span class="ͼg">const</span><span> [</span><span class="ͼm">modalContent</span><span>, </span><span class="ͼm">setModalContent</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼj">null</span><span>);</span><br/><br/><span>  </span><span class="ͼg">const</span><span> </span><span class="ͼm">openModal</span><span> </span><span class="ͼg">=</span><span> (</span><span class="ͼm">content</span><span>) => {</span><br/><span>    </span><span class="ͼm">setModalContent</span><span>(</span><span class="ͼm">content</span><span>);</span><br/><span>  };</span><br/><br/><span>  </span><span class="ͼg">const</span><span> </span><span class="ͼm">closeModal</span><span> </span><span class="ͼg">=</span><span> () => {</span><br/><span>    </span><span class="ͼm">setModalContent</span><span>(</span><span class="ͼj">null</span><span>);</span><br/><span>  };</span><br/><br/><span>  </span><span class="ͼg">return</span><span> (</span><br/><span>    </span><span class="ͼo"><ModalContext</span><span class="ͼg">.</span><span class="ͼo">Provider</span><br/><span>      </span><span class="ͼn">value</span><span class="ͼg">=</span><span>{{</span><br/><span>        openModal,</span><br/><span>        closeModal</span><br/><span>      }}</span><br/><span>    </span><span class="ͼo">></span><br/><span>      {</span><span class="ͼm">children</span><span>}</span><br/><br/><span>      {</span><span class="ͼm">modalContent</span><span> </span><span class="ͼg">&&</span><span> (</span><br/><span>        </span><span class="ͼo"><Modal</span><span> </span><span class="ͼn">onClose</span><span class="ͼg">=</span><span>{</span><span class="ͼm">closeModal</span><span>}</span><span class="ͼo">></span><br/><span>          {</span><span class="ͼm">modalContent</span><span>}</span><br/><span>        </span><span class="ͼo"></Modal></span><br/><span>      )}</span><br/><span>    </span><span class="ͼo"></ModalContext</span><span class="ͼg">.</span><span class="ͼo">Provider></span><br/><span>  );</span><br/><span>}</span><br/><br/><span class="ͼg">export</span><span> </span><span class="ͼg">function</span><span> </span><span class="ͼm">useModal</span><span>() {</span><br/><span>  </span><span class="ͼg">return</span><span> </span><span class="ͼm">useContext</span><span>(</span><span class="ͼm">ModalContext</span><span>);</span><br/><span>}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# Step 2 — Create Modal Component Using Portal

<pre class="overflow-visible! px-0!" data-start="1983" data-end="3071"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative" data-custom-highlighting-behavior="boundary"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative [container-type:inline-size]"><div class="w-full overflow-x-hidden overflow-y-auto"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">import</span><span> </span><span class="ͼm">React</span><span>, { </span><span class="ͼm">useEffect</span><span> } </span><span class="ͼg">from</span><span> </span><span class="ͼk">"react"</span><span>;</span><br/><span class="ͼg">import</span><span> </span><span class="ͼm">ReactDOM</span><span> </span><span class="ͼg">from</span><span> </span><span class="ͼk">"react-dom"</span><span>;</span><br/><br/><span class="ͼg">function</span><span> </span><span class="ͼm">Modal</span><span>({ children, onClose }) {</span><br/><span>  </span><span class="ͼm">useEffect</span><span>(() => {</span><br/><span>    </span><span class="ͼg">const</span><span> </span><span class="ͼm">handleKeyDown</span><span> </span><span class="ͼg">=</span><span> (</span><span class="ͼm">e</span><span>) => {</span><br/><span>      </span><span class="ͼg">if</span><span> (</span><span class="ͼm">e</span><span class="ͼg">.</span><span>key </span><span class="ͼg">===</span><span> </span><span class="ͼk">"Escape"</span><span>) {</span><br/><span>        </span><span class="ͼm">onClose</span><span>();</span><br/><span>      }</span><br/><span>    };</span><br/><br/><span>    </span><span class="ͼm">document</span><span class="ͼg">.</span><span>addEventListener(</span><br/><span>      </span><span class="ͼk">"keydown"</span><span>,</span><br/><span>      </span><span class="ͼm">handleKeyDown</span><br/><span>    );</span><br/><br/><span>    </span><span class="ͼg">return</span><span> () => {</span><br/><span>      </span><span class="ͼm">document</span><span class="ͼg">.</span><span>removeEventListener(</span><br/><span>        </span><span class="ͼk">"keydown"</span><span>,</span><br/><span>        </span><span class="ͼm">handleKeyDown</span><br/><span>      );</span><br/><span>    };</span><br/><span>  }, [</span><span class="ͼm">onClose</span><span>]);</span><br/><br/><span>  </span><span class="ͼg">return</span><span> </span><span class="ͼm">ReactDOM</span><span class="ͼg">.</span><span>createPortal(</span><br/><span>    </span><span class="ͼo"><div</span><br/><span>      </span><span class="ͼn">style</span><span class="ͼg">=</span><span>{</span><span class="ͼm">overlayStyle</span><span>}</span><br/><span>      </span><span class="ͼn">onClick</span><span class="ͼg">=</span><span>{</span><span class="ͼm">onClose</span><span>}</span><br/><span>    </span><span class="ͼo">></span><br/><span>      </span><span class="ͼo"><div</span><br/><span>        </span><span class="ͼn">style</span><span class="ͼg">=</span><span>{</span><span class="ͼm">modalStyle</span><span>}</span><br/><span>        </span><span class="ͼn">onClick</span><span class="ͼg">=</span><span>{(</span><span class="ͼm">e</span><span>) => </span><span class="ͼm">e</span><span class="ͼg">.</span><span>stopPropagation()}</span><br/><span>      </span><span class="ͼo">></span><br/><span>        {</span><span class="ͼm">children</span><span>}</span><br/><span>      </span><span class="ͼo"></div></span><br/><span>    </span><span class="ͼo"></div></span><span>,</span><br/><span>    </span><span class="ͼm">document</span><span class="ͼg">.</span><span>getElementById(</span><span class="ͼk">"modal-root"</span><span>)</span><br/><span>  );</span><br/><span>}</span><br/><br/><span class="ͼg">const</span><span> </span><span class="ͼm">overlayStyle</span><span> </span><span class="ͼg">=</span><span> {</span><br/><span>  position: </span><span class="ͼk">"fixed"</span><span>,</span><br/><span>  top: </span><span class="ͼj">0</span><span>,</span><br/><span>  left: </span><span class="ͼj">0</span><span>,</span><br/><span>  width: </span><span class="ͼk">"100%"</span><span>,</span><br/><span>  height: </span><span class="ͼk">"100%"</span><span>,</span><br/><span>  background: </span><span class="ͼk">"rgba(0,0,0,0.5)"</span><span>,</span><br/><span>  display: </span><span class="ͼk">"flex"</span><span>,</span><br/><span>  justifyContent: </span><span class="ͼk">"center"</span><span>,</span><br/><span>  alignItems: </span><span class="ͼk">"center"</span><br/><span>};</span><br/><br/><span class="ͼg">const</span><span> </span><span class="ͼm">modalStyle</span><span> </span><span class="ͼg">=</span><span> {</span><br/><span>  background: </span><span class="ͼk">"#fff"</span><span>,</span><br/><span>  padding: </span><span class="ͼk">"20px"</span><span>,</span><br/><span>  borderRadius: </span><span class="ͼk">"8px"</span><span>,</span><br/><span>  minWidth: </span><span class="ͼk">"300px"</span><br/><span>};</span><br/><br/><span class="ͼg">export</span><span> </span><span class="ͼg">default</span><span> </span><span class="ͼm">Modal</span><span>;</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# Step 3 — Use the Modal System

<pre class="overflow-visible! px-0!" data-start="3111" data-end="3634"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative" data-custom-highlighting-behavior="boundary"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative [container-type:inline-size]"><div class="w-full overflow-x-hidden overflow-y-auto"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">import</span><span> </span><span class="ͼm">React</span><span> </span><span class="ͼg">from</span><span> </span><span class="ͼk">"react"</span><span>;</span><br/><span class="ͼg">import</span><span> {</span><br/><span>  </span><span class="ͼm">ModalProvider</span><span>,</span><br/><span>  </span><span class="ͼm">useModal</span><br/><span>} </span><span class="ͼg">from</span><span> </span><span class="ͼk">"./ModalContext"</span><span>;</span><br/><br/><span class="ͼg">function</span><span> </span><span class="ͼm">Dashboard</span><span>() {</span><br/><span>  </span><span class="ͼg">const</span><span> { openModal } </span><span class="ͼg">=</span><span> </span><span class="ͼm">useModal</span><span>();</span><br/><br/><span>  </span><span class="ͼg">return</span><span> (</span><br/><span>    </span><span class="ͼo"><button</span><br/><span>      </span><span class="ͼn">onClick</span><span class="ͼg">=</span><span>{() =></span><br/><span>        </span><span class="ͼm">openModal</span><span>(</span><br/><span>          </span><span class="ͼo"><div></span><br/><span>            </span><span class="ͼo"><h2></span><span>User Details</span><span class="ͼo"></h2></span><br/><span>            </span><span class="ͼo"><p></span><span>Welcome to the modal!</span><span class="ͼo"></p></span><br/><span>          </span><span class="ͼo"></div></span><br/><span>        )</span><br/><span>      }</span><br/><span>    </span><span class="ͼo">></span><br/><span>      Open Modal</span><br/><span>    </span><span class="ͼo"></button></span><br/><span>  );</span><br/><span>}</span><br/><br/><span class="ͼg">function</span><span> </span><span class="ͼm">App</span><span>() {</span><br/><span>  </span><span class="ͼg">return</span><span> (</span><br/><span>    </span><span class="ͼo"><ModalProvider></span><br/><span>      </span><span class="ͼo"><Dashboard</span><span> </span><span class="ͼo">/></span><br/><span>    </span><span class="ͼo"></ModalProvider></span><br/><span>  );</span><br/><span>}</span><br/><br/><span class="ͼg">export</span><span> </span><span class="ͼg">default</span><span> </span><span class="ͼm">App</span><span>;</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# Required HTML

<pre class="overflow-visible! px-0!" data-start="3658" data-end="3731"><div class="relative w-full mt-4 mb-1"><div class=""><div data-custom-highlighting-behavior="boundary" class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative [container-type:inline-size]"><div class="w-full overflow-x-hidden overflow-y-auto"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼo"><div</span><span> </span><span class="ͼn">id</span><span class="ͼg">=</span><span class="ͼk">"root"</span><span class="ͼo">></div></span><br/><span class="ͼo"><div</span><span> </span><span class="ͼn">id</span><span class="ͼg">=</span><span class="ͼk">"modal-root"</span><span class="ͼo">></div></span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# Deep Interview-Level Explanation

---

# Step 1 — Understanding the Real Problem

At small scale:

- local modal state works

Example:

<pre class="overflow-visible! px-0!" data-start="3875" data-end="3942"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> [</span><span class="ͼm">isOpen</span><span>, </span><span class="ͼm">setIsOpen</span><span>] </span><span class="ͼg">=</span><span> </span><span class="ͼm">useState</span><span>(</span><span class="ͼj">false</span><span>);</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

But at enterprise scale:

- many components need modals
- prop drilling becomes messy
- z-index issues appear
- layering becomes inconsistent

Interviewers want to see:

- scalable UI orchestration thinking

---

# Step 2 — Why Context API Is Used

---

# Problem Without Context

Suppose deeply nested component needs modal.

Without context:

<pre class="overflow-visible! px-0!" data-start="4287" data-end="4355"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute end-1.5 top-1 z-2 md:end-2 md:top-1"></div><div class="relative"><div class="pe-11 pt-3"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>App</span><br/><span> ↓</span><br/><span>Layout</span><br/><span> ↓</span><br/><span>Dashboard</span><br/><span> ↓</span><br/><span>Table</span><br/><span> ↓</span><br/><span>Button</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

You would pass:

<pre class="overflow-visible! px-0!" data-start="4374" data-end="4406"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">openModal</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

through multiple levels.

This is:

- prop drilling
- hard to maintain
- tightly coupled

---

# Solution

Context provides:

- global modal access

Now ANY component can:

<pre class="overflow-visible! px-0!" data-start="4579" data-end="4635"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">const</span><span> { openModal } </span><span class="ͼg">=</span><span> </span><span class="ͼm">useModal</span><span>();</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

This is much cleaner architecture.

---

# Step 3 — Understanding React Portal

This is one of the MOST important React interview concepts.

---

# Core Portal Logic

<pre class="overflow-visible! px-0!" data-start="4804" data-end="4853"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">ReactDOM</span><span class="ͼg">.</span><span>createPortal(...)</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# Why Portals Exist

Normally React renders inside:

<pre class="overflow-visible! px-0!" data-start="4913" data-end="4958"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative" data-custom-highlighting-behavior="boundary"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative [container-type:inline-size]"><div class="w-full overflow-x-hidden overflow-y-auto"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼo"><div</span><span> </span><span class="ͼn">id</span><span class="ͼg">=</span><span class="ͼk">"root"</span><span class="ͼo">></div></span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

But modals often need:

- escape parent overflow
- escape stacking contexts
- render above everything

Portals allow rendering OUTSIDE parent DOM hierarchy.

---

# Important Distinction

Portal changes:

- DOM placement

BUT NOT:

- React component hierarchy

This is a VERY important interview concept.

Context still works through portals.

Many candidates misunderstand this.

---

# Step 4 — Why Separate `modal-root`

<pre class="overflow-visible! px-0!" data-start="5381" data-end="5432"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative" data-custom-highlighting-behavior="boundary"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative [container-type:inline-size]"><div class="w-full overflow-x-hidden overflow-y-auto"><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼo"><div</span><span> </span><span class="ͼn">id</span><span class="ͼg">=</span><span class="ͼk">"modal-root"</span><span class="ͼo">></div></span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Creates dedicated overlay layer.

Advantages:

- cleaner layering
- predictable z-index
- separation of UI layers

This is common design-system architecture.

---

# Step 5 — Overlay Click Handling

---

# Core Logic

<pre class="overflow-visible! px-0!" data-start="5651" data-end="5691"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">onClick</span><span class="ͼg">=</span><span>{onClose}</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Clicking overlay closes modal.

---

# Problem

Without stopping propagation:

- clicking INSIDE modal also closes it

---

# Solution

<pre class="overflow-visible! px-0!" data-start="5828" data-end="5870"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">e</span><span class="ͼg">.</span><span>stopPropagation()</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

This prevents bubbling to overlay.

This tests understanding of:

- DOM event propagation
- bubbling

---

# Step 6 — ESC Key Handling

---

# Core Logic

<pre class="overflow-visible! px-0!" data-start="6026" data-end="6072"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼg">if</span><span> (</span><span class="ͼm">e</span><span class="ͼg">.</span><span>key </span><span class="ͼg">===</span><span> </span><span class="ͼk">"Escape"</span><span>)</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

This improves:

- usability
- accessibility
- keyboard support

Very important production consideration.

---

# Step 7 — Why Cleanup Matters Again

<pre class="overflow-visible! px-0!" data-start="6222" data-end="6269"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">removeEventListener</span><span>(...)</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Without cleanup:

- listeners accumulate
- duplicate events fire
- memory leaks happen

Senior engineers MUST always think about lifecycle cleanup.

---

# Step 8 — Dynamic Modal Content

---

# Core Idea

<pre class="overflow-visible! px-0!" data-start="6476" data-end="6527"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">openModal</span><span>(</span><span class="ͼo"><SomeComponent</span><span> </span><span class="ͼo">/></span><span>)</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

This makes modal system:

- generic
- reusable

Instead of hardcoding:

- specific modal types

This is powerful architectural abstraction.

---

# Important Follow-Up Questions

---

# Q1: Why Not Just Use Local State?

Excellent discussion point.

Local state works for:

- simple apps

But fails for:

- globally orchestrated UI
- deeply nested triggers
- design systems

---

# Q2: How Would You Support Multiple Modals?

Strong answers:

- modal stack
- queue system

State becomes:

<pre class="overflow-visible! px-0!" data-start="7013" data-end="7079"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span>[</span><br/><span>  {</span><br/><span>    "id": </span><span class="ͼj">1</span><span>,</span><br/><span>    "content": {}</span><br/><span>  }</span><br/><span>]</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

---

# Q3: How Would You Prevent Background Scroll?

Excellent real-world discussion.

Example:

<pre class="overflow-visible! px-0!" data-start="7178" data-end="7241"><div class="relative w-full mt-4 mb-1"><div class=""><div class="relative"><div class="h-full min-h-0 min-w-0"><div class="h-full min-h-0 min-w-0"><div class="border border-token-border-light border-radius-3xl corner-superellipse/1.1 rounded-3xl"><div class="h-full w-full border-radius-3xl bg-token-bg-elevated-secondary corner-superellipse/1.1 overflow-clip rounded-3xl lxnfua_clipPathFallback"><div class="pointer-events-none absolute inset-x-4 top-12 bottom-4"><div class="pointer-events-none sticky z-40 shrink-0 z-1!"><div class="sticky bg-token-border-light"></div></div></div><div class="relative"><div class=""><div class="relative z-0 flex max-w-full"><div id="code-block-viewer" dir="ltr" class="q9tKkq_viewer cm-editor z-10 light:cm-light dark:cm-light flex h-full w-full flex-col items-stretch ͼd ͼr"><div class="cm-scroller"><pre class="cm-content q9tKkq_readonly m-0"><code><span class="ͼm">document</span><span class="ͼg">.</span><span>body</span><span class="ͼg">.</span><span>style</span><span class="ͼg">.</span><span>overflow </span><span class="ͼg">=</span><span> </span><span class="ͼk">"hidden"</span><span>;</span></code></pre></div></div></div></div></div></div></div></div></div><div class=""><div class=""></div></div></div></div></div></pre>

Cleanup required on close.

This is very common production requirement.

---

# Q4: How Would You Improve Accessibility?

Strong candidates discuss:

- focus trapping
- returning focus on close
- ARIA roles
- keyboard navigation
- screen reader announcements

This is VERY important in product companies.

---

# Q5: Why Portals Instead of `position: fixed`?

Excellent senior-level discussion.

Because portals solve:

- stacking context issues
- overflow hidden issues
- nested layout clipping

Not just positioning.

---

# Better Enterprise Architecture

---

# Split Responsibilities

---

## Modal Provider

Handles:

- orchestration
- global state

---

## Modal Renderer

Handles:

- portal rendering

---

## Modal Component

Handles:

- UI structure

---

## Accessibility Layer

Handles:

- focus management
- keyboard handling

---

## Animation Layer

Handles:

- transitions
- enter/exit lifecycle

This separation is strong architect-level thinking.

---

# Real Production Concerns

Senior candidates should discuss:

- modal stacking
- focus management
- animation timing
- lazy-loaded modal content
- scroll locking
- mobile responsiveness
- SSR compatibility
- escape key conflicts
- analytics tracking
- memory cleanup

---

# Common Mistakes Weak Candidates Make

---

# Mistake 1

No portal usage.

---

# Mistake 2

No cleanup of listeners.

---

# Mistake 3

Modal closes on internal click.

---

# Mistake 4

No keyboard support.

---

# Mistake 5

Hardcoded modal implementation.

---

# What Makes This a Strong Senior-Level Answer

Strong candidates:

- deeply understand portals
- discuss layering problems
- discuss accessibility
- separate concerns properly
- think globally about UI systems
- discuss architecture scalability

Weak candidates:

- only show popup
- ignore cleanup
- ignore accessibility
- ignore prop drilling
- ignore DOM hierarchy issues
