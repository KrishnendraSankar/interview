### Observability and Cost Management

**"GenAI applications can become incredibly expensive and difficult to debug. How do you implement observability and control token costs in a production Python backend?"**

- **Why ask this:** Production readiness requires strict financial and operational monitoring.
- **What to look for:**
  - Calculating token counts locally using `tiktoken` (or similar) and logging them per user/session for chargebacks.
  - Implementing **semantic caching** (e.g., RedisVL or GPTCache) to serve cached responses for frequently asked, semantically identical queries without hitting the LLM.
  - Utilizing GenAI-specific tracing tools (LangSmith, Phoenix, Datadog LLM Observability) to measure the latency and cost of the retrieval step separately from the generation step.

# Chapter: Observability and Cost Management in GenAI Applications

## 1. Interview Question

**"GenAI applications can become incredibly expensive and difficult to debug. How do you implement observability and control token costs in a production Python backend?"**

### What the interviewer expects

A senior-level answer should demonstrate that you can do more than log API errors. You should be able to:

1. Track token consumption and cost per request, user, session, model, and feature.
2. Measure latency across individual stages of a RAG pipeline.
3. Trace LLM calls, embedding calls, retrieval operations, and tool executions.
4. Implement semantic caching to avoid unnecessary LLM calls.
5. Control token usage through prompt optimization, context management, and model selection.
6. Set budgets, quotas, rate limits, and alerts.
7. Investigate expensive or slow requests using correlated traces.
8. Build dashboards that connect application performance with financial cost.

The central principle is:

**Every GenAI request should be traceable, measurable, and attributable to a cost center.**

---

# 2. Why GenAI Observability Is Different from Traditional Backend Monitoring

In a traditional FastAPI application, we generally monitor:

- Request count
- HTTP status codes
- API latency
- Database query latency
- CPU and memory usage
- Error rates

In a GenAI application, these metrics are not sufficient.

Consider a RAG-based endpoint:

```
POST /chat
    |
    v
Authenticate User
    |
    v
Load Conversation History
    |
    v
Generate Query Embedding
    |
    v
Vector Database Retrieval
    |
    v
Reranking
    |
    v
Build Prompt
    |
    v
LLM Generation
    |
    v
Save Conversation
    |
    v
Return Response
```

Suppose a request takes 8 seconds.

Without detailed instrumentation, you only know that the endpoint took 8 seconds.

But the actual breakdown might be:

| Operation                 |      Latency |
| ------------------------- | -----------: |
| Authentication            |        20 ms |
| Load conversation history |        30 ms |
| Generate embedding        |       150 ms |
| Vector retrieval          |       300 ms |
| Reranking                 |       700 ms |
| Prompt construction       |        20 ms |
| LLM generation            |     6,500 ms |
| Save conversation         |       100 ms |
| **Total**                 | **7,820 ms** |

This breakdown tells us that generation is the primary latency contributor.

Similarly, an LLM request might consume 12,000 input tokens and 1,500 output tokens. If we only monitor HTTP latency, we cannot understand why the request is expensive.

Therefore, GenAI observability should include four dimensions:

| Dimension   | What to Monitor                                               |
| ----------- | ------------------------------------------------------------- |
| Performance | Latency, throughput, timeouts                                 |
| Quality     | Retrieval relevance, answer quality, hallucination indicators |
| Usage       | Input tokens, output tokens, embedding tokens                 |
| Cost        | Cost per request, user, session, model, and feature           |

---

# 3. Token Tracking and Cost Calculation

This is one of the most important parts of production GenAI cost management.

Every LLM request should record:

- Model name
- Input tokens
- Output tokens
- Total tokens
- Input token cost
- Output token cost
- Total estimated cost
- User ID
- Session ID
- Request ID
- Feature or endpoint
- Timestamp

## 3.1 Understanding Input and Output Tokens

Suppose an application uses an LLM with the following hypothetical pricing:

| Token Type    | Price per 1 Million Tokens |
| ------------- | -------------------------: |
| Input tokens  |                      $2.00 |
| Output tokens |                      $8.00 |

A request consumes:

```
Input tokens  = 10,000
Output tokens = 2,000
```

The cost is:

```
Input cost =
10,000 / 1,000,000 * 2
= $0.02

Output cost =
2,000 / 1,000,000 * 8
= $0.016

Total cost = $0.036
```

This is only an illustrative pricing example. In production, pricing should be maintained in configuration and updated according to the provider's current model pricing.

## 3.2 Installing tiktoken

`tiktoken` is a tokenizer library commonly used to estimate token counts for OpenAI models.

```
pip install tiktoken
```

Example:

```
import tiktoken


def count_tokens(text: str, model: str = "gpt-4o") -> int:
    encoding = tiktoken.encoding_for_model(model)

    return len(encoding.encode(text))


text = """
Explain how semantic caching works in a RAG application.
"""

print(count_tokens(text))
```

### Important consideration

Local token counting is an estimate, not necessarily the exact billing count.

Actual provider usage may differ because of:

- Chat message formatting
- System instructions
- Tool/function definitions
- Structured output schemas
- Provider-specific tokenization
- Hidden or additional request metadata

Therefore, use local token counting for pre-request estimation and budget enforcement, but use the provider's returned usage metadata for actual usage accounting whenever available.

For example, a typical chat completion response may expose:

```
response.usage.prompt_tokens
response.usage.completion_tokens
response.usage.total_tokens
```

The exact fields depend on the provider and API.

---

# 4. Building a Centralized Token and Cost Tracker

Instead of calculating costs independently in every endpoint, create a centralized usage-tracking service.

This makes cost tracking consistent across:

- Chat completion
- RAG generation
- Query rewriting
- Reranking
- Summarization
- Agent tool orchestration
- Embedding generation

## 4.1 Define a Model Pricing Configuration

```
MODEL_PRICING = {
    "model-a": {
        "input_per_1m": 2.00,
        "output_per_1m": 8.00,
    },
    "model-b": {
        "input_per_1m": 0.50,
        "output_per_1m": 2.00,
    },
}
```

These values are illustrative, not current provider prices.

## 4.2 Cost Calculation Service

```
from dataclasses import dataclass


@dataclass
class TokenUsage:
    input_tokens: int
    output_tokens: int


def calculate_cost(
    model: str,
    usage: TokenUsage,
) -> float:

    pricing = MODEL_PRICING[model]

    input_cost = (
        usage.input_tokens
        / 1_000_000
        * pricing["input_per_1m"]
    )

    output_cost = (
        usage.output_tokens
        / 1_000_000
        * pricing["output_per_1m"]
    )

    return input_cost + output_cost
```

Usage:

```
usage = TokenUsage(
    input_tokens=10000,
    output_tokens=2000,
)

cost = calculate_cost("model-a", usage)

print(f"Estimated cost: ${cost:.6f}")
```

## 4.3 Record Usage Per Request

Create a usage event:

```
from datetime import datetime, timezone


def create_usage_event(
    user_id: str,
    session_id: str,
    request_id: str,
    model: str,
    input_tokens: int,
    output_tokens: int,
):
    usage = TokenUsage(
        input_tokens=input_tokens,
        output_tokens=output_tokens,
    )

    cost = calculate_cost(model, usage)

    return {
        "user_id": user_id,
        "session_id": session_id,
        "request_id": request_id,
        "model": model,
        "input_tokens": input_tokens,
        "output_tokens": output_tokens,
        "total_tokens": input_tokens + output_tokens,
        "cost_usd": cost,
        "timestamp": datetime.now(timezone.utc),
    }
```

Persist these events in a database or analytics pipeline.

A typical usage table could look like this:

| request_id | user_id | model   | input_tokens | output_tokens |     cost |
| ---------- | ------- | ------- | -----------: | ------------: | -------: |
| req-101    | user-1  | model-a |        2,000 |           500 |   $0.008 |
| req-102    | user-2  | model-a |        8,000 |         1,000 |   $0.024 |
| req-103    | user-1  | model-b |        1,500 |           300 | $0.00135 |

This enables:

- Cost per user
- Cost per session
- Cost per API endpoint
- Cost per model
- Cost per tenant
- Daily and monthly expenditure
- Chargeback and internal cost allocation

### Production recommendation

Don't rely exclusively on application logs for financial accounting.

Use a durable usage-event store with:

- Request-level identifiers
- Idempotent event writes
- Retry handling
- Provider-reported token usage
- Model-specific pricing versions
- Currency and pricing metadata

This avoids losing usage records when a worker or application instance crashes.

---

# 5. Semantic Caching to Reduce LLM Costs

One of the most effective ways to reduce LLM expenses is to avoid calling the LLM when an equivalent answer has already been generated.

Traditional caching works with exact keys.

For example:

```
cache["What is RAG?"] = "RAG stands for Retrieval-Augmented Generation."
```

If the next user asks:

```
Explain what RAG means.
```

An exact-match cache will miss because the wording is different.

**Semantic caching solves this problem by comparing the meaning of queries rather than only comparing their text.**

## 5.1 How Semantic Caching Works

Suppose users ask:

```
Question 1: What is retrieval augmented generation?

Question 2: Explain RAG.

Question 3: Can you describe retrieval-augmented generation?
```

These questions have different wording but similar meanings.

A semantic cache performs the following steps:

```
User Query
    |
    v
Generate Query Embedding
    |
    v
Search Semantic Cache
    |
    v
Is Similarity Above Threshold?
    |
    +------ YES ------> Return Cached Response
    |
    +------ NO -------> Call RAG / LLM Pipeline
                              |
                              v
                        Generate Response
                              |
                              v
                        Store in Cache
```

This can reduce:

- LLM generation calls
- Repeated RAG retrieval operations
- Response latency
- Embedding and generation costs, depending on cache design

**Important:** Semantic caching does not necessarily eliminate every LLM call. Some implementations still generate an embedding to search the cache. The embedding cost is usually much smaller than a full generation call, but it must still be measured.

## 5.2 Implementing Semantic Caching with Redis

Install the dependencies:

```
pip install redis redisvl openai
```

Start Redis locally, for example:

```
docker run -d \
  --name redis \
  -p 6379:6379 \
  redis/redis-stack:latest
```

RedisVL provides vector-search functionality on Redis. Its exact API and schema should be checked against the installed version.

A simplified RedisVL index definition looks like this:

```
from redisvl.index import SearchIndex

schema = {
    "index": {
        "name": "semantic_cache",
        "prefix": "cache",
        "storage_type": "json",
    },
    "fields": [
        {
            "name": "query",
            "type": "text",
        },
        {
            "name": "response",
            "type": "text",
        },
        {
            "name": "embedding",
            "type": "vector",
            "attrs": {
                "dims": 1536,
                "algorithm": "flat",
                "distance_metric": "cosine",
                "datatype": "float32",
            },
        },
    ],
}
```

The embedding dimension must match the embedding model being used.

Conceptually, the cache lookup works as follows:

```
async def get_cached_response(
    query: str,
):
    query_embedding = await generate_embedding(query)

    results = await search_cache(
        embedding=query_embedding,
        limit=1,
    )

    if not results:
        return None

    best_match = results[0]

    if best_match["similarity"] >= 0.95:
        return best_match["response"]

    return None
```

And storing a response:

```
async def store_cached_response(
    query: str,
    response: str,
):
    embedding = await generate_embedding(query)

    await save_to_cache(
        query=query,
        response=response,
        embedding=embedding,
        ttl=3600,
    )
```

The functions `generate_embedding`, `search_cache`, and `save_to_cache` represent application-specific wrappers around the chosen RedisVL/Redis client APIs. The important production design is the lookup, validation, and fallback behavior.

## 5.3 Integrating Semantic Cache into a RAG Pipeline

```
async def answer_question(query: str):

    # 1. Check semantic cache
    cached_response = await get_cached_response(query)

    if cached_response:
        return {
            "answer": cached_response,
            "cache_hit": True,
        }

    # 2. Retrieve relevant documents
    documents = await retrieve_documents(query)

    # 3. Build context
    context = "\n".join(documents)

    # 4. Generate response
    response = await generate_llm_response(
        query=query,
        context=context,
    )

    # 5. Store response
    await store_cached_response(
        query=query,
        response=response,
    )

    return {
        "answer": response,
        "cache_hit": False,
    }
```

This is a simplified example. In a production system, cache lookup and storage must include the appropriate tenant, permissions, model, prompt, and knowledge-base version.

## 5.4 Choosing a Similarity Threshold

A semantic cache uses a similarity threshold to decide whether two queries are sufficiently similar.

For example:

| Similarity | Interpretation     | Action                        |
| ---------: | ------------------ | ----------------------------- |
|       0.99 | Extremely similar  | Likely cache hit              |
|       0.96 | Very similar       | Potential cache hit           |
|       0.90 | Similar            | Requires careful evaluation   |
|       0.80 | Moderately similar | Usually avoid automatic reuse |

These values are illustrative. Similarity scores depend on the embedding model, distance metric, and dataset. A threshold should be selected using a representative evaluation set, not guessed.

A threshold that is too low can return an incorrect answer.

For example:

```
Question A:
What is the refund policy for electronics?

Question B:
What is the refund policy for medicines?
```

These queries may share many semantic elements, but their answers could be different.

A cache hit based only on embedding similarity could produce an incorrect answer.

## 5.5 When Should We Avoid Semantic Caching?

Semantic caching is not appropriate for every query.

| Query Type                               | Cache Strategy                                  |
| ---------------------------------------- | ----------------------------------------------- |
| General knowledge                        | Good candidate                                  |
| Frequently asked documentation questions | Good candidate                                  |
| Static company policies                  | Good candidate, with versioning                 |
| User-specific order status               | Avoid shared response caching                   |
| Account balance                          | Avoid                                           |
| Current stock or inventory               | Avoid unless freshness is guaranteed            |
| Real-time weather                        | Avoid unless freshness is explicitly controlled |
| Personalized recommendations             | Usually avoid shared caching                    |

For user-specific data, a cached response must never be reused across users merely because their questions are semantically similar.

### Important production safeguards

1. Include tenant and authorization scope in the cache key or search filter.
2. Include the knowledge-base version so updated documents invalidate old answers.
3. Include model and prompt versions when they materially affect the response.
4. Set TTL based on how frequently the underlying information changes.
5. Avoid caching responses containing private or sensitive information in shared cache namespaces.
6. Log cache hits and misses.
7. Evaluate incorrect cache hits, not just cache-hit rate.

### GPTCache vs RedisVL

Both can support semantic caching, but they serve somewhat different implementation needs.

| Feature           | RedisVL                                      | GPTCache                                           |
| ----------------- | -------------------------------------------- | -------------------------------------------------- |
| Primary role      | Redis vector search and retrieval utilities  | LLM caching framework                              |
| Storage           | Redis                                        | Supports configurable cache backends               |
| Semantic matching | Vector similarity                            | Similarity-based matching                          |
| Customization     | Strong control over Redis schema and filters | Provides caching abstractions                      |
| Best fit          | Applications already using Redis             | Applications wanting an LLM-oriented caching layer |

The choice depends on existing infrastructure, multi-tenant filtering requirements, operational familiarity, and the amount of control required.

---

# 6. GenAI-Specific Observability and Tracing

Traditional logs tell us what happened. Distributed tracing helps us understand **where and why it happened**.

In a RAG application, we should be able to inspect a single request and see:

```
Request: req-101
|
+-- Authentication
|     Duration: 15 ms
|
+-- Conversation History
|     Duration: 25 ms
|
+-- Query Embedding
|     Duration: 120 ms
|     Tokens: 25
|
+-- Vector Retrieval
|     Duration: 180 ms
|     Retrieved Documents: 8
|
+-- Reranking
|     Duration: 450 ms
|
+-- LLM Generation
|     Duration: 4,200 ms
|     Input Tokens: 6,000
|     Output Tokens: 800
|     Cost: $0.0184
|
+-- Save Conversation
      Duration: 40 ms
```

This is a trace with individual spans.

A **trace** represents the complete request. A **span** represents one operation within that request.

## 6.1 Tools for GenAI Observability

Three commonly used options are:

- **LangSmith:** LLM application tracing, debugging, evaluation, and monitoring.
- **Arize Phoenix:** Open-source observability and evaluation for LLM applications, including tracing and retrieval analysis.
- **Datadog LLM Observability:** GenAI monitoring integrated with broader infrastructure and application observability.

Other options include OpenTelemetry-based tracing and provider-specific usage dashboards.

### Comparison

| Capability                | LangSmith             | Arize Phoenix         | Datadog   |
| ------------------------- | --------------------- | --------------------- | --------- |
| LLM tracing               | Yes                   | Yes                   | Yes       |
| RAG tracing               | Yes                   | Yes                   | Yes       |
| Retrieval analysis        | Yes                   | Yes                   | Supported |
| Evaluation workflows      | Strong                | Strong                | Available |
| Infrastructure monitoring | Integration-dependent | Integration-dependent | Strong    |
| Open-source option        | No, hosted product    | Yes                   | No        |

Choose based on your existing monitoring stack, privacy requirements, integration needs, and operational budget.

## 6.2 What Should We Trace?

For a RAG application, instrument each important stage separately.

| Span                | Attributes to Capture                     |
| ------------------- | ----------------------------------------- |
| HTTP request        | Route, status, request ID                 |
| Query embedding     | Model, latency, token count               |
| Vector retrieval    | Index, top-k, latency, result count       |
| Reranking           | Model, latency, candidate count           |
| Prompt construction | Prompt version, estimated token count     |
| LLM generation      | Model, latency, input/output tokens, cost |
| Tool execution      | Tool name, latency, status                |
| Cache lookup        | Hit/miss, similarity score                |
| Response            | Output size, completion status            |

Avoid logging full prompts and responses indiscriminately. They may contain customer data, credentials, proprietary documents, or other sensitive information. Prefer metadata, redaction, and controlled sampling.

---

# 7. Implementing Observability with LangSmith

Install:

```
pip install langsmith langchain langchain-openai
```

Configure environment variables:

```
export LANGSMITH_TRACING=true
export LANGSMITH_API_KEY="your-api-key"
export LANGSMITH_PROJECT="production-rag"
```

For a LangChain-based application, LangSmith can automatically trace many supported model and chain operations.

Example:

```
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate

llm = ChatOpenAI(
    model="YOUR_MODEL",
    temperature=0,
)

prompt = ChatPromptTemplate.from_template(
    """
    Answer the question using the following context.

    Context:
    {context}

    Question:
    {question}
    """
)

chain = prompt | llm

result = chain.invoke({
    "context": "RAG combines retrieval with generation.",
    "question": "What is RAG?",
})

print(result.content)
```

The trace can show:

- Input prompt
- Model invocation
- Output
- Token usage when supplied by the integration
- Latency
- Errors

For custom operations, use LangSmith's tracing decorators or run-tree APIs to instrument your own retrieval and processing functions.

For example, the retrieval stage should have its own trace rather than being hidden inside a single large application span.

**Important:** A trace is only useful if the relevant stages are instrumented. A single span around the entire FastAPI endpoint will not tell you whether retrieval, reranking, or generation caused the delay.

---

# 8. Implementing Custom Tracing with OpenTelemetry

Framework-specific tracing is useful, but I would also consider OpenTelemetry for application-wide observability.

Why?

A production GenAI backend usually has several components:

```
FastAPI
  |
  +---- PostgreSQL
  |
  +---- Redis
  |
  +---- Vector Database
  |
  +---- Embedding Provider
  |
  +---- LLM Provider
  |
  +---- Background Workers
```

OpenTelemetry provides a common tracing approach across these components.

Install:

```
pip install \
  opentelemetry-api \
  opentelemetry-sdk \
  opentelemetry-instrumentation-fastapi
```

## 8.1 Configure Tracing

```
from opentelemetry import trace

from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import (
    BatchSpanProcessor,
    ConsoleSpanExporter,
)

resource = Resource.create({
    "service.name": "genai-backend",
    "deployment.environment": "production",
})

provider = TracerProvider(resource=resource)

processor = BatchSpanProcessor(
    ConsoleSpanExporter()
)

provider.add_span_processor(processor)

trace.set_tracer_provider(provider)

tracer = trace.get_tracer(__name__)
```

The console exporter is useful for local development. In production, export traces to an OpenTelemetry Collector or a compatible observability backend.

## 8.2 Instrument the FastAPI Application

```
from fastapi import FastAPI

from opentelemetry.instrumentation.fastapi import (
    FastAPIInstrumentor,
)

app = FastAPI()

FastAPIInstrumentor.instrument_app(app)
```

This automatically instruments supported FastAPI request operations.

## 8.3 Create Custom Spans

We can instrument individual RAG stages.

```
from opentelemetry import trace

tracer = trace.get_tracer("rag-pipeline")


async def retrieve_documents(query: str):

    with tracer.start_as_current_span(
        "vector_retrieval"
    ) as span:

        span.set_attribute(
            "rag.query_length",
            len(query),
        )

        documents = await vector_db_search(query)

        span.set_attribute(
            "rag.retrieved_document_count",
            len(documents),
        )

        return documents
```

Instrument generation separately:

```
async def generate_answer(prompt: str):

    with tracer.start_as_current_span(
        "llm_generation"
    ) as span:

        response = await llm_client.generate(prompt)

        span.set_attribute(
            "llm.model",
            response.model,
        )

        span.set_attribute(
            "llm.input_tokens",
            response.usage.input_tokens,
        )

        span.set_attribute(
            "llm.output_tokens",
            response.usage.output_tokens,
        )

        return response
```

The exact usage fields depend on your LLM provider and client wrapper.

### Why is this useful?

Suppose a user reports that the application is slow.

You can inspect the trace and discover:

```
Request latency: 7.5 seconds

Embedding:       100 ms
Retrieval:       200 ms
Reranking:       300 ms
LLM generation:  6.7 seconds
Database save:   100 ms
```

This makes it clear that optimizing PostgreSQL or Redis will not meaningfully solve the problem. The generation stage is the bottleneck.

### Production consideration

Use a consistent correlation ID across:

- FastAPI requests
- LLM calls
- Retrieval operations
- Background jobs
- Usage events
- Logs

This makes it possible to connect a user's request with its traces, logs, and financial usage records.

---

# 9. Cost Optimization Strategies Beyond Caching

Caching is important, but it is only one part of cost optimization.

I would use multiple strategies together.

## 9.1 Model Routing

Not every task requires the most expensive model.

Consider these requests:

| Task                    | Suitable Model Strategy                      |
| ----------------------- | -------------------------------------------- |
| Query classification    | Small, inexpensive model                     |
| Query rewriting         | Small model                                  |
| Simple FAQ              | Small model or cache                         |
| Document summarization  | Cost-efficient model                         |
| Complex reasoning       | More capable model                           |
| Critical final response | Model selected based on quality requirements |

Example:

```
def select_model(task_type: str):

    routing = {
        "classification": "small-model",
        "query_rewriting": "small-model",
        "simple_qa": "small-model",
        "complex_reasoning": "advanced-model",
    }

    return routing.get(
        task_type,
        "small-model",
    )
```

Then:

```
async def generate_response(
    prompt: str,
    task_type: str,
):

    model = select_model(task_type)

    response = await call_llm(
        model=model,
        prompt=prompt,
    )

    return response
```

In production, model routing should be based on measured task quality, latency, and cost—not just model size.

A cheaper model that produces incorrect answers may create more expensive downstream work.

## 9.2 Reduce Prompt Size

A common problem in RAG applications is sending too much context to the LLM.

For example:

```
User question
+ System instructions
+ Entire conversation history
+ 20 retrieved documents
+ Tool definitions
+ Output schema
```

This can result in thousands of unnecessary input tokens.

Instead:

1. Retrieve only relevant documents.
2. Use reranking to select the strongest candidates.
3. Limit conversation history.
4. Summarize older conversation messages.
5. Remove duplicated context.
6. Use concise system instructions.
7. Set a maximum context budget.

Example:

```
def build_context(
    documents: list[str],
    max_documents: int = 5,
) -> str:

    selected_documents = documents[:max_documents]

    return "\n\n".join(selected_documents)
```

This is a simple document-count limit. A production implementation should enforce a token budget because document lengths vary.

## 9.3 Limit Maximum Output Tokens

Output tokens are often more expensive than input tokens, depending on the model.

If an application only needs a short answer, do not allow the model to generate a very long response.

```
response = await client.chat.completions.create(
    model="YOUR_MODEL",
    messages=messages,
    max_completion_tokens=500,
)
```

The supported parameter name depends on the API and model.

## 9.4 Avoid Unnecessary LLM Calls

Consider a RAG pipeline:

```
User Query
    |
    v
Query Classification
    |
    v
Query Rewriting
    |
    v
Embedding
    |
    v
Retrieval
    |
    v
Reranking
    |
    v
LLM Generation
```

Not every request needs every stage.

For example, if the query is a simple greeting, there may be no reason to perform vector retrieval and reranking.

Similarly, a query that can be answered by a deterministic database lookup may not require an LLM at all.

A good architecture routes requests to the least expensive component that can satisfy the requirement.

## 9.5 Use Provider-Supported Prompt Caching

Some LLM providers support caching repeated prompt prefixes.

This is different from semantic caching.

| Prompt Caching                             | Semantic Caching                                  |
| ------------------------------------------ | ------------------------------------------------- |
| Reuses repeated prompt content or prefixes | Reuses responses for semantically similar queries |
| Usually provider-managed                   | Usually application-managed                       |
| Does not necessarily eliminate generation  | Can avoid generation entirely                     |
| Depends on provider/model support          | Depends on embedding and cache infrastructure     |

For example, a large static system prompt may be reused across many requests. Provider-supported prompt caching can reduce the cost of processing repeated prompt content when the provider's conditions are satisfied.

---

# 10. Budget Management, Rate Limiting, and Cost Controls

Observability tells us how much we are spending. Cost controls prevent unexpected spending.

A production application should enforce budgets at different levels.

| Level       | Example Control                 |
| ----------- | ------------------------------- |
| Request     | Maximum input/output tokens     |
| User        | Daily token quota               |
| Tenant      | Monthly spending budget         |
| Model       | Maximum allowed model cost      |
| Application | Global daily budget             |
| Provider    | Rate limits and spending limits |

## 10.1 Per-User Token Budget

Suppose a user has a daily limit of 100,000 tokens.

Before sending an expensive request, check the user's current consumption.

```
async def check_user_budget(
    user_id: str,
    estimated_tokens: int,
):

    used_tokens = await get_daily_token_usage(user_id)

    DAILY_LIMIT = 100_000

    if used_tokens + estimated_tokens > DAILY_LIMIT:
        raise Exception(
            "Daily token quota exceeded"
        )

    return True
```

Then:

```
async def process_query(
    user_id: str,
    prompt: str,
):

    estimated_tokens = count_tokens(prompt)

    await check_user_budget(
        user_id=user_id,
        estimated_tokens=estimated_tokens,
    )

    response = await call_llm(prompt)

    await record_actual_usage(
        user_id=user_id,
        usage=response.usage,
    )

    return response
```

This illustrates the control flow, but a production implementation must handle concurrent requests correctly.

For example, two simultaneous requests could both read that a user has 95,000 tokens remaining and each independently pass a 10,000-token check.

Use an atomic Redis operation, database transaction, or dedicated quota service to reserve budget before execution.

Also distinguish between:

- Estimated usage
- Reserved usage
- Actual provider-reported usage

Release unused reservation after the request completes.

## 10.2 Rate Limiting

Token quotas and request rate limits solve different problems.

- Request rate limit: limits the number of requests.
- Token rate limit: limits token consumption.
- Spending budget: limits financial expenditure.

For example:

```
Maximum requests: 20 per minute
Maximum input tokens: 50,000 per minute
Maximum daily usage: 100,000 tokens
Maximum monthly spending: $100
```

In a distributed FastAPI deployment, enforce these controls centrally rather than relying on an in-memory counter in each application worker.

## 10.3 Cost Alerts

Set alerts for:

- Daily cost exceeding a threshold
- Sudden increase in average tokens per request
- Unusual usage by a particular tenant
- Unexpected model selection
- Abnormal LLM retry volume
- High cache-miss rate
- Sudden increase in generation latency

For example:

```
Alert:
Daily LLM spending > $500

Alert:
Average input tokens per request
increased by 40% compared with baseline

Alert:
A single tenant consumes
more than 25% of monthly budget
```

Alerts should be based on business requirements and normal traffic patterns.

---

# 11. Complete FastAPI Integration: Observability + Token Usage

Now let's combine the concepts into a simplified FastAPI endpoint.

The example demonstrates:

- Request identification
- User/session attribution
- Token usage
- Cost calculation
- Latency measurement
- Structured logging

Install:

```
pip install fastapi uvicorn openai tiktoken
```

Example:

```
import time
import uuid
import logging

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from openai import AsyncOpenAI

app = FastAPI()

client = AsyncOpenAI()

logger = logging.getLogger("genai")

MODEL = "YOUR_MODEL"

MODEL_PRICING = {
    "YOUR_MODEL": {
        "input_per_1m": 2.00,
        "output_per_1m": 8.00,
    }
}


class ChatRequest(BaseModel):
    user_id: str
    session_id: str
    message: str


def calculate_cost(
    input_tokens: int,
    output_tokens: int,
) -> float:

    pricing = MODEL_PRICING[MODEL]

    input_cost = (
        input_tokens / 1_000_000
        * pricing["input_per_1m"]
    )

    output_cost = (
        output_tokens / 1_000_000
        * pricing["output_per_1m"]
    )

    return input_cost + output_cost


@app.post("/chat")
async def chat(request: ChatRequest):

    request_id = str(uuid.uuid4())

    start_time = time.perf_counter()

    try:

        response = await client.chat.completions.create(
            model=MODEL,
            messages=[
                {
                    "role": "user",
                    "content": request.message,
                }
            ],
            max_completion_tokens=500,
        )

        elapsed = time.perf_counter() - start_time

        usage = response.usage

        input_tokens = usage.prompt_tokens
        output_tokens = usage.completion_tokens

        cost = calculate_cost(
            input_tokens,
            output_tokens,
        )

        usage_event = {
            "request_id": request_id,
            "user_id": request.user_id,
            "session_id": request.session_id,
            "model": MODEL,
            "input_tokens": input_tokens,
            "output_tokens": output_tokens,
            "total_tokens": input_tokens + output_tokens,
            "cost_usd": cost,
            "latency_seconds": elapsed,
        }

        # Persist this event in a durable usage store.
        await save_usage_event(usage_event)

        logger.info(
            "GenAI request completed",
            extra=usage_event,
        )

        return {
            "request_id": request_id,
            "answer": response.choices[0].message.content,
            "usage": {
                "input_tokens": input_tokens,
                "output_tokens": output_tokens,
                "total_tokens": input_tokens + output_tokens,
                "cost_usd": round(cost, 6),
            },
            "latency_seconds": round(elapsed, 3),
        }

    except Exception:
        logger.exception(
            "GenAI request failed",
            extra={
                "request_id": request_id,
                "user_id": request.user_id,
            },
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to process request",
        )
```

### Important production improvements

This is a teaching example, not a complete production endpoint.

A real application should:

1. Derive `user_id` from authenticated identity rather than trusting a request-body value.
2. Validate that the session belongs to the authenticated user.
3. Add timeouts and controlled retry policies.
4. Use actual provider-reported usage and pricing for the selected model.
5. Record usage even when the provider returns a partial result or the client disconnects, where usage data is available.
6. Separate generation latency from total endpoint latency.
7. Add request tracing and distributed correlation IDs.
8. Avoid returning internal exception details.
9. Avoid blocking the event loop while persisting usage.
10. Ensure usage records are idempotent.

Notice that `save_usage_event()` is intentionally an application-specific persistence function. It should write to a durable store or an event pipeline, not simply print the event.

---

# 12. Designing a Production Observability Dashboard

A dashboard should connect operational performance, application quality, and financial cost.

I would organize it into four sections.

## Dashboard A: Cost Monitoring

| Metric                   | Purpose                           |
| ------------------------ | --------------------------------- |
| Total daily cost         | Track overall expenditure         |
| Cost per request         | Identify expensive requests       |
| Cost per user            | Identify high-consumption users   |
| Cost per tenant          | Support tenant-level budgeting    |
| Input/output token ratio | Understand token distribution     |
| Cost per model           | Compare model economics           |
| Cache savings            | Estimate avoided generation costs |

## Dashboard B: Performance Monitoring

| Metric              | Purpose                     |
| ------------------- | --------------------------- |
| P50 latency         | Typical request performance |
| P95 latency         | Slow-request performance    |
| P99 latency         | Tail latency                |
| Embedding latency   | Embedding bottlenecks       |
| Retrieval latency   | Vector DB performance       |
| Reranking latency   | Reranking bottlenecks       |
| Generation latency  | LLM response performance    |
| Time to first token | Streaming responsiveness    |

## Dashboard C: RAG Quality Monitoring

| Metric                  | Purpose                                       |
| ----------------------- | --------------------------------------------- |
| Retrieval hit rate      | Whether relevant documents are found          |
| Retrieval relevance     | Whether retrieved chunks match the query      |
| Empty retrieval rate    | Queries with no useful results                |
| Context token count     | Context size and cost                         |
| Groundedness evaluation | Whether answers are supported by context      |
| Answer quality          | Whether generated answers satisfy the request |

## Dashboard D: Reliability Monitoring

| Metric                 | Purpose                               |
| ---------------------- | ------------------------------------- |
| LLM error rate         | Provider failures                     |
| Timeout rate           | Requests exceeding deadlines          |
| Retry rate             | Transient failures and retry overhead |
| Rate-limit errors      | Provider quota problems               |
| Cache hit rate         | Cache effectiveness                   |
| Tool failure rate      | Agent tool reliability                |
| Background queue depth | Pipeline backlog                      |

### An important distinction

A high cache-hit rate does not automatically mean the cache is working well.

For example, a cache might return outdated or irrelevant answers.

Therefore, monitor both:

- Cache hit rate
- Cache correctness or quality, measured through sampled evaluations and user feedback

Similarly, retrieval relevance and answer groundedness should be measured separately. A good answer can be generated from poor retrieval by chance, and good retrieval can still lead to a poor answer.

---

# 13. Scenario-Based Architect-Level Interview Questions

These are the kinds of follow-up questions I would expect for a senior Python backend or GenAI architect role.

## Q1. Your LLM bill suddenly increases by 300% overnight. How would you investigate?

**Answer:**

I would first identify whether the increase comes from traffic growth, token growth per request, model pricing, retries, or an unexpected feature.

My investigation would be:

1. Compare request volume against the previous baseline.
2. Compare average input and output tokens per request.
3. Group cost by model, user, tenant, and endpoint.
4. Identify unusually expensive sessions.
5. Check whether conversation history or retrieved context has grown.
6. Inspect retry rates and agent tool-call loops.
7. Check semantic-cache hit rate.
8. Inspect traces for expensive requests.

For example, I might discover that a recent prompt change increased retrieved context from 5,000 to 20,000 tokens per request.

I would then reduce context size, review reranking, and introduce a token budget.

I would also apply temporary spending limits or disable the expensive feature if necessary.

---

## Q2. Your application has a 70% semantic cache hit rate, but users complain about incorrect answers. What could be wrong?

**Answer:**

The similarity threshold may be too permissive, or the cache may not account for context that changes the correct answer.

For example:

```
Question 1:
What is the return policy for electronics?

Question 2:
What is the return policy for medicines?
```

The questions may have high semantic similarity, but their policies could differ.

I would:

- Increase or recalibrate the similarity threshold.
- Include tenant and authorization filters.
- Add domain-specific metadata filters.
- Version cached answers against the knowledge base.
- Reduce TTL for frequently changing information.
- Avoid caching user-specific and real-time data.
- Evaluate cache precision using representative query pairs.

My goal would be to optimize correct cache hits, not simply maximize cache-hit rate.

---

## Q3. How would you calculate the exact cost of a RAG request?

**Answer:**

I would account for all billable operations:

```
Total RAG Cost =
    Query Embedding Cost
  + Document Embedding Cost (if performed for this request)
  + Reranking Cost
  + LLM Input Cost
  + LLM Output Cost
  + Other Billable Model Operations
```

For a normal query against an already indexed vector database, document embedding cost is generally an ingestion cost rather than a per-query cost.

I would also distinguish between:

- Online query cost
- Document ingestion cost
- Shared infrastructure cost

For each operation, I would record model name, token usage, request ID, and provider-reported billing information where available.

---

## Q4. A single user is consuming 40% of your monthly LLM budget. How would you control it?

**Answer:**

I would implement per-user and per-tenant quotas.

I would also investigate whether the user has legitimate high-volume usage or whether there is an application issue such as repeated retries or an agent loop.

Possible controls include:

- Daily token quota
- Monthly spending limit
- Request rate limit
- Maximum tokens per request
- Maximum agent iterations
- Usage alerts
- Premium usage tiers

I would enforce these controls centrally using Redis or a transactional database mechanism so that multiple FastAPI workers cannot bypass the limit.

---

## Q5. How would you identify whether latency comes from retrieval or LLM generation?

**Answer:**

I would create separate tracing spans for:

- Embedding generation
- Vector retrieval
- Reranking
- Prompt construction
- LLM generation

I would then compare their latency distributions, especially P95 and P99.

For example:

```
Embedding:       100 ms
Retrieval:       200 ms
Reranking:       300 ms
LLM generation:  5,000 ms
```

Here, generation is the primary bottleneck.

If retrieval takes 4 seconds, I would instead investigate vector indexing, filters, database load, network latency, and query configuration.

I would avoid optimizing a component without evidence from traces.

---

## Q6. Your application uses multiple LLM providers. How would you track cost consistently?

**Answer:**

I would create a provider-independent usage schema.

For example:

```
{
    "request_id": "req-101",
    "provider": "provider-a",
    "model": "model-x",
    "operation": "chat_completion",
    "input_tokens": 5000,
    "output_tokens": 800,
    "cost": 0.02,
    "currency": "USD",
}
```

Each provider adapter would normalize its response into this common schema.

The cost service would use a versioned pricing configuration.

This allows us to compare model costs across providers and route tasks according to cost, quality, and latency.

---

## Q7. How do you handle token usage when an LLM request fails or times out?

**Answer:**

A timeout does not always mean the provider stopped processing the request.

The provider might have processed and billed the request even if the application did not receive the response.

I would:

1. Record the request as having an unknown or incomplete usage outcome.
2. Preserve the provider request ID if available.
3. Avoid blindly retrying expensive requests.
4. Use idempotency support where the provider offers it.
5. Reconcile usage with provider billing or usage reports.
6. Record actual usage when it becomes available.

I would distinguish between confirmed zero usage and unknown usage rather than treating every failed request as free.

---

## Q8. How would you reduce the cost of a long-running conversational agent?

**Answer:**

I would avoid sending the entire conversation history with every request.

Instead, I would use:

- A sliding window of recent messages
- Periodic conversation summarization
- Structured storage of important facts
- Token-budget-based context construction
- Selective retrieval of relevant past messages
- Limits on agent iterations and tool calls

I would also avoid invoking tools or models unnecessarily.

For example, a simple clarification question should not trigger an entire multi-step RAG workflow.

---

## Q9. How would you prevent an agent from spending too much money in an infinite tool-calling loop?

**Answer:**

I would enforce a maximum number of iterations and a per-request cost budget.

Example:

```
MAX_ITERATIONS = 5

for iteration in range(MAX_ITERATIONS):

    response = await call_agent()

    if response.is_final:
        return response

    await execute_tool(response.tool_call)

raise RuntimeError(
    "Maximum agent iterations exceeded"
)
```

I would additionally track:

- Number of LLM calls
- Number of tool calls
- Total tokens
- Estimated request cost
- Time spent

If the agent exceeds its budget, I would stop execution and return a controlled response.

---

## Q10. How would you measure the financial benefit of semantic caching?

**Answer:**

I would compare the estimated cost of requests that would otherwise have called the LLM against the actual cost of cache hits.

A simplified calculation is:

```
Estimated Savings =
    Avoided LLM Generation Cost
  - Cache Lookup Cost
  - Cache Embedding Cost
```

I would also measure:

- Cache hit rate
- Correct cache-hit rate
- Average latency reduction
- Cache storage cost
- Cache invalidation frequency

The cache should be evaluated using both financial savings and answer correctness.

---

# 14. More Advanced Follow-Up Questions

## Q11. Should we store token usage in Redis or PostgreSQL?

**Answer:**

I would use Redis for temporary counters, quota reservations, and rate limiting. I would use PostgreSQL or a dedicated analytics/event store for durable usage records.

Redis is useful for fast enforcement, but it should not be the only source of financial accounting because counters can expire or be lost depending on configuration.

## Q12. How do you handle cost attribution when one request makes multiple LLM calls?

**Answer:**

I would assign one parent request ID and create a separate usage event for every model operation.

For example:

```
Request: req-101
    |
    +-- Query rewriting:  500 tokens
    |
    +-- Query expansion:  800 tokens
    |
    +-- Final generation: 6,000 tokens
```

The total request cost is the sum of all operations. I would retain the individual operation records so that expensive stages can be identified.

## Q13. Would you log complete prompts and LLM responses?

**Answer:**

Not by default.

Prompts and responses can contain personal information, confidential business data, and proprietary documents.

I would log metadata such as:

- Request ID
- Model
- Token counts
- Prompt version
- Latency
- Error status
- Retrieval document IDs

If full prompt logging is necessary for debugging, I would use redaction, restricted access, retention policies, and appropriate encryption.

## Q14. How do you estimate token usage before making an LLM request?

**Answer:**

I would use a tokenizer such as `tiktoken` where applicable.

Before sending a request, I would count or estimate:

- System prompt
- Conversation history
- Retrieved context
- User message
- Tool definitions
- Output allowance

I would then compare the estimated total against the model's context window and the application's request budget.

The final accounting would use provider-reported usage because local estimates may differ.

## Q15. How would you optimize a RAG application where input tokens are much higher than output tokens?

**Answer:**

I would investigate context construction first.

Possible improvements:

1. Reduce the number of retrieved chunks.
2. Use reranking.
3. Remove duplicated content.
4. Use smaller, more relevant chunks.
5. Summarize long documents.
6. Limit conversation history.
7. Remove unnecessary prompt instructions.
8. Use metadata filters to narrow retrieval.

I would compare answer quality before and after optimization to ensure that reduced context does not damage retrieval quality or groundedness.

## Q16. How do you distinguish between an LLM quality issue and a retrieval issue?

**Answer:**

I would inspect retrieval and generation separately.

First, evaluate whether the retrieved documents contain the information required to answer the query.

Then evaluate whether the generated response correctly uses those documents.

If relevant information is missing from retrieval, it is likely a retrieval or indexing issue.

If the correct information is present but the model ignores or misinterprets it, the problem may be prompt design, model behavior, or generation configuration.

## Q17. What is the difference between cost per request and cost per successful request?

**Answer:**

Cost per request measures the average expenditure for all requests, including failures.

Cost per successful request measures the total expenditure divided by successfully completed requests.

For example:

```
Total cost: $100
Total requests: 1,000
Successful requests: 800

Cost per request = $0.10

Cost per successful request = $0.125
```

The second metric is useful because a system with frequent failed retries can appear inexpensive per request while delivering poor business value.

## Q18. How would you monitor a streaming LLM response?

**Answer:**

I would measure:

- Time to first token
- Total generation duration
- Stream duration
- Tokens generated
- Tokens per second
- Client disconnects
- Provider errors
- Cost

I would also distinguish between the time the provider generates a token and the time the application delivers it to the client.

For streaming requests, usage metadata may arrive only at the end of the stream, depending on the provider and API configuration.

## Q19. How would you prevent a semantic cache from returning stale policy information?

**Answer:**

I would associate cached responses with a knowledge-base version or document revision.

When a policy changes, I would invalidate cache entries associated with the old version.

I would also use TTLs and avoid caching answers for information that changes frequently.

## Q20. What would you do if observability itself becomes expensive?

**Answer:**

I would use appropriate sampling and retention policies.

For example:

- Trace all errors.
- Retain detailed traces for expensive requests.
- Sample a percentage of successful low-cost requests.
- Retain aggregated metrics for longer periods.
- Avoid storing large prompts and responses by default.
- Separate high-cardinality data from metric labels.

I would not remove critical cost-accounting events merely to reduce observability costs.

---

# 15. Practical Architecture: Production GenAI Observability

Putting everything together, I would design the system like this:

```
                    Client
                      |
                      v
                FastAPI Backend
                      |
             Authentication Layer
                      |
                      v
               Request Context
          (Request ID, User, Tenant)
                      |
                      v
              Cost/Budget Check
                      |
                      v
                Semantic Cache
                 /         \
             HIT           MISS
              |              |
              |              v
              |         RAG Pipeline
              |              |
              |       Query Embedding
              |              |
              |       Vector Retrieval
              |              |
              |          Reranking
              |              |
              |       Prompt Construction
              |              |
              |       LLM Model Routing
              |              |
              |        LLM Generation
              |              |
              |       Usage Extraction
              |              |
              |       Cache Insertion
              |              |
              +--------------+
                      |
                      v
                API Response
                      |
                      v
              Usage Event Pipeline
                      |
            +---------+----------+
            |                    |
            v                    v
       PostgreSQL           Analytics Store
       Usage Records        Cost Aggregation
            |                    |
            +---------+----------+
                      |
                      v
               Observability
          (Traces, Metrics, Logs)
                      |
                      v
             Monitoring Dashboard
                      |
                      v
               Alerts & Budgets
```

### Responsibilities of each component

| Component            | Responsibility                               |
| -------------------- | -------------------------------------------- |
| FastAPI              | Request handling and orchestration           |
| Request context      | Correlate user, tenant, session, and request |
| Budget service       | Enforce token and spending limits            |
| Semantic cache       | Avoid unnecessary generation                 |
| RAG pipeline         | Retrieve and prepare relevant context        |
| Model router         | Select a suitable model                      |
| Usage event pipeline | Capture token and cost information           |
| PostgreSQL           | Durable usage and billing records            |
| Analytics store      | Aggregation and reporting                    |
| Tracing platform     | Debug latency and failures                   |
| Dashboard            | Monitor application health and spending      |
| Alerting             | Notify teams about abnormal usage            |

### Important architecture decision

I would not put all observability work directly in the HTTP request's critical path.

For example, writing usage records, exporting traces, and aggregating cost metrics should use reliable asynchronous or buffered mechanisms where appropriate.

However, budget enforcement must happen before the expensive operation. We cannot asynchronously enforce a spending limit after the LLM has already consumed the tokens.

---

# 16. Rapid-Fire Interview Revision

| Interview Question                         | Short Answer                                                                    |
| ------------------------------------------ | ------------------------------------------------------------------------------- |
| What is GenAI observability?               | Monitoring LLM usage, latency, cost, quality, and failures.                     |
| What is`tiktoken`?                         | A tokenizer used to estimate token counts for supported models.                 |
| Is local token counting always exact?      | No. Provider-reported usage is preferred for actual accounting.                 |
| What is semantic caching?                  | Reusing responses for semantically similar queries.                             |
| What is the advantage of semantic caching? | It can avoid repeated LLM generation and reduce latency and cost.               |
| What is a cache similarity threshold?      | The minimum similarity required to accept a cached match.                       |
| Why can semantic caching be dangerous?     | Similar queries can require different answers or permissions.                   |
| What is LangSmith?                         | A platform for tracing, debugging, evaluating, and monitoring LLM applications. |
| What is Arize Phoenix?                     | An observability and evaluation platform for LLM applications.                  |
| What is OpenTelemetry?                     | A standard framework for collecting traces, metrics, and logs.                  |
| What is a trace?                           | A representation of an entire operation across services.                        |
| What is a span?                            | An individual operation within a trace.                                         |
| What is cost attribution?                  | Assigning usage costs to users, sessions, tenants, or features.                 |
| What is model routing?                     | Selecting a model based on task requirements.                                   |
| How can prompt size be reduced?            | Use reranking, context limits, summarization, and deduplication.                |
| What is a token budget?                    | A maximum permitted token consumption for a defined scope.                      |
| What is P95 latency?                       | The latency below which 95% of measured requests complete.                      |
| What is time to first token?               | The time between request initiation and the first streamed output token.        |
| What is prompt caching?                    | Reusing provider-supported repeated prompt content.                             |
| What is cost per successful request?       | Total cost divided by successful requests.                                      |

---

# 17. Interview-Ready Answer

If the interviewer asks the original question, I would structure the answer around observability, cost attribution, caching, and budget enforcement.

In a production GenAI application, I implement observability at both the application and LLM levels because traditional API monitoring alone is not sufficient.

I divide the implementation into four major areas.

**1. Token and Cost Tracking**

I track input tokens, output tokens, model name, latency, and estimated cost for every LLM request.

I use a tokenizer such as `tiktoken` to estimate token consumption before making a request. However, for actual usage accounting, I prefer the token usage metadata returned by the LLM provider.

I store usage events with request ID, user ID, session ID, tenant ID, model, input tokens, output tokens, and cost. This allows us to calculate cost per request, user, tenant, and feature.

I also maintain model-specific pricing configurations so that cost calculations remain consistent across different models and providers.

**2. Distributed Tracing and Monitoring**

For observability, I use tools such as LangSmith, Arize Phoenix, Datadog LLM Observability, or OpenTelemetry-based tracing.

In a RAG application, I create separate spans for query embedding, vector retrieval, reranking, prompt construction, LLM generation, and database operations.

This allows us to identify exactly where latency occurs.

For example, if a request takes six seconds and five seconds are spent in LLM generation, we know that optimizing vector database retrieval will not significantly improve overall latency.

I also monitor token consumption, P95 latency, time to first token, error rates, retrieval quality, and cache performance.

**3. Semantic Caching**

To reduce repeated LLM calls, I implement semantic caching using RedisVL or GPTCache.

Unlike traditional caching, semantic caching compares query embeddings to identify semantically similar questions.

If a sufficiently similar and valid cached response exists, we return it without invoking the complete LLM generation pipeline.

However, I use similarity thresholds, tenant isolation, cache expiration, and knowledge-base versioning to prevent incorrect or stale responses.

I generally avoid shared semantic caching for user-specific information such as order status, account balances, or confidential customer data.

**4. Cost Optimization and Budget Enforcement**

I use several strategies to control token costs:

- Route simple tasks to smaller, less expensive models.
- Limit retrieved context using reranking and token budgets.
- Summarize older conversation history instead of sending the entire conversation.
- Set maximum output tokens.
- Avoid unnecessary LLM calls.
- Use provider-supported prompt caching where appropriate.
- Enforce per-user and per-tenant token and spending limits.
- Set alerts for unusual cost increases, retry volume, and token consumption.

I use Redis or another centralized mechanism for fast quota enforcement, while storing durable usage records in PostgreSQL or an analytics system.

**Overall**, my goal is to make every GenAI request observable and financially accountable. I want to know which component is consuming time, which operation is consuming tokens, which users or tenants are driving costs, and how much money caching and optimization are saving.

This helps maintain application performance, answer quality, reliability, and predictable operating costs as the system scales.

**Senior-level takeaway:** Don't optimize only for fewer tokens or lower LLM bills. Optimize for the cost of delivering a correct, reliable answer. A cheaper model or aggressive cache that increases incorrect answers can make the overall system more expensive.

**Key point to remember for architect-level interviews:** A production GenAI system needs three interconnected capabilities:

1. **Observability:** Understand what happened and where time or tokens were consumed.
2. **Cost management:** Understand who consumed resources and how much it cost.
3. **Optimization:** Reduce unnecessary computation without sacrificing answer quality.

These three capabilities should be designed into the backend from the beginning, not added after the application starts becoming expensive.
