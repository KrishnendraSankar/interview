# QUESTION 1

**"LLM APIs often take 5–15 seconds to return a complete response. If you are building a FastAPI backend for an AI chatbot, how do you architect the system to handle this latency without blocking the event loop?"**

- **Why ask this:** Tests deep understanding of Python's `asyncio`, concurrency constraints, and modern UX patterns for AI.
- **What to look for:**
  - Usage of asynchronous HTTP clients (e.g., `httpx`, `aiohttp`) instead of synchronous libraries like `requests`.
  - Implementing **Server-Sent Events (SSE)** or WebSockets via FastAPI's `StreamingResponse` to stream tokens back to the client instantly, drastically reducing perceived latency.
  - Offloading heavy CPU-bound tasks (like parsing large PDFs) to background task queues (Celery, RQ, or Temporal) rather than running them in the async event loop.

## **EXPLANATION**

# FastAPI + Async LLM APIs: Handling 5–15 Second Latency Without Blocking the Event Loop

This is a **very common senior-level Python backend interview question** because it tests whether you understand the difference between:

- asynchronous I/O
- concurrency
- CPU-bound work
- streaming
- background jobs
- event-loop blocking

The key idea is:

> **Don't make the FastAPI event loop wait synchronously for the LLM. Use non-blocking async I/O, and stream the LLM response to the client as it arrives. Move CPU-heavy work to workers.**

---

## 1. First understand the problem

Suppose your chatbot endpoint does this:

```
@app.post("/chat")
async def chat(request: ChatRequest):
    response = requests.post(
        "https://api.example.com/llm",
        json={"prompt": request.message}
    )

    return response.json()
```

It looks like the endpoint is `async`, but it is **not actually asynchronous**.

The problem is:

```
requests.post(...)
```

is synchronous.

While `requests.post()` waits for the LLM:

```
FastAPI Event Loop
       │
       ├── Request 1
       │     │
       │     └── requests.post()
       │            ↓
       │        WAIT 10 seconds
       │
       ├── Request 2  ← cannot be processed normally
       ├── Request 3  ← cannot be processed normally
       └── ...
```

The event loop is blocked.

---

# 2. What happens with `asyncio`?

FastAPI commonly runs on an asyncio event loop.

Think of the event loop as a coordinator:

```
                 Event Loop
                     │
        ┌────────────┼────────────┐
        ↓            ↓            ↓
    Request A    Request B    Request C
        │            │            │
     waiting      waiting      CPU work
     for I/O      for I/O
```

When an operation is waiting for network I/O, the event loop should be able to work on something else.

For example:

```
response = await client.post(...)
```

The important part is:

```
await
```

While the HTTP request is waiting for data:

```
Request A
   │
   ├── send HTTP request
   │
   ├── await response
   │
   │       Event loop is free
   │
   ├── receive response
   │
   └── continue
```

Meanwhile:

```
Request B → can execute
Request C → can execute
Request D → can execute
```

That's the fundamental reason asynchronous HTTP clients are important.

---

# 3. Use an asynchronous HTTP client

Instead of:

```
import requests

requests.post(...)
```

use something like:

```
import httpx

async with httpx.AsyncClient() as client:
    response = await client.post(...)
```

Now the network operation doesn't synchronously block the event loop.

---

# 4. Simple runnable FastAPI example

Let's build a small application that simulates a slow LLM.

Install:

```
pip install fastapi uvicorn httpx
```

Create:

```
app.py
```

```
import asyncio

from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()


class ChatRequest(BaseModel):
    message: str


@app.post("/chat")
async def chat(request: ChatRequest):
    print(f"Started: {request.message}")

    # Simulate a slow LLM API
    await asyncio.sleep(5)

    print(f"Finished: {request.message}")

    return {
        "response": f"Answer for: {request.message}"
    }
```

Run:

```
uvicorn app:app --reload
```

The important part is:

```
await asyncio.sleep(5)
```

This simulates:

```
LLM API
    ↓
5 second network latency
```

Although the request takes 5 seconds, the event loop isn't blocked.

---

# 5. Test concurrency

Open two terminals and send requests.

For example:

```
curl -X POST http://localhost:8000/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"Question 1"}'
```

and immediately:

```
curl -X POST http://localhost:8000/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"Question 2"}'
```

You should see something like:

```
Started: Question 1
Started: Question 2
Finished: Question 1
Finished: Question 2
```

Both requests can make progress concurrently.

This is the first thing you should understand for the interview:

> **Async doesn't make the LLM itself faster. It allows your server to handle other work while one request is waiting for network I/O.**

---

# 6. Why `async def` alone isn't enough

This is a very important interview trap.

Someone might write:

```
@app.post("/chat")
async def chat(request: ChatRequest):

    response = requests.post(
        "https://llm.example.com/chat",
        json={"message": request.message}
    )

    return response.json()
```

and claim:

> "It's asynchronous because I used `async def`."

That's incorrect.

The endpoint is asynchronous, but the operation inside it is synchronous.

```
async def
   │
   └── requests.post()
           │
           └── BLOCKING
```

A better implementation is:

```
@app.post("/chat")
async def chat(request: ChatRequest):

    async with httpx.AsyncClient() as client:

        response = await client.post(
            "https://llm.example.com/chat",
            json={"message": request.message}
        )

    return response.json()
```

Now:

```
async def
   │
   └── await client.post()
             │
             └── non-blocking I/O
```

---

# 7. But there is another problem: perceived latency

Suppose the LLM takes 10 seconds.

Without streaming:

```
User
 │
 │ "Explain RAG"
 ↓
FastAPI
 │
 ↓
LLM
 │
 │ 10 seconds
 │
 ↓
Complete response
 │
 ↓
User
```

The user sees:

```
Waiting...
Waiting...
Waiting...
Waiting...
Waiting...
```

Even though your server isn't blocking the event loop, the **user experience is poor**.

This is where streaming becomes important.

---

# 8. Streaming changes the architecture

Instead of waiting for the complete response:

```
LLM
 │
 └── "RAG is..."
       wait
       "a technique..."
       wait
       "that combines..."
       wait
       "retrieval..."
```

we stream tokens/chunks as they arrive:

```
LLM
 │
 ├── "RAG"
 │       ↓
 │    FastAPI
 │       ↓
 │     Client
 │
 ├── " is"
 │       ↓
 │    FastAPI
 │       ↓
 │     Client
 │
 ├── " a"
 │       ↓
 │    FastAPI
 │       ↓
 │     Client
 │
 └── ...
```

The user starts seeing the answer almost immediately.

---

# 9. FastAPI `StreamingResponse`

FastAPI provides:

```
StreamingResponse
```

for streaming data.

Here's a simple example:

```
import asyncio

from fastapi import FastAPI
from fastapi.responses import StreamingResponse

app = FastAPI()


async def generate_response():
    tokens = [
        "RAG ",
        "stands ",
        "for ",
        "Retrieval-Augmented ",
        "Generation."
    ]

    for token in tokens:
        await asyncio.sleep(0.5)
        yield token


@app.get("/chat")
async def chat():

    return StreamingResponse(
        generate_response(),
        media_type="text/plain"
    )
```

Run:

```
uvicorn app:app --reload
```

Then:

```
curl http://localhost:8000/chat
```

You'll see the response arrive progressively.

Conceptually:

```
0.5 sec → RAG
1.0 sec → stands
1.5 sec → for
2.0 sec → Retrieval-Augmented
2.5 sec → Generation.
```

The complete response takes 2.5 seconds, but the user doesn't wait 2.5 seconds before seeing anything.

---

# 10. SSE is particularly useful for chatbots

For AI chat applications, **Server-Sent Events (SSE)** are often a natural choice.

The architecture becomes:

```
                    ┌──────────────┐
                    │   Browser    │
                    │   Chat UI    │
                    └──────┬───────┘
                           │
                           │ HTTP
                           ↓
                    ┌──────────────┐
                    │   FastAPI    │
                    │              │
                    │ Streaming   │
                    │ Response     │
                    └──────┬───────┘
                           │
                           │ async HTTP
                           ↓
                    ┌──────────────┐
                    │ LLM Provider │
                    └──────────────┘
```

The LLM produces chunks:

```
chunk 1 → "Retrieval"
chunk 2 → " augmented"
chunk 3 → " generation"
chunk 4 → " is..."
```

FastAPI forwards them immediately.

---

# 11. Runnable SSE example

Install:

```
pip install fastapi uvicorn
```

Create:

```
import asyncio
import json

from fastapi import FastAPI
from fastapi.responses import StreamingResponse

app = FastAPI()


async def generate_tokens():
    tokens = [
        "Retrieval",
        " augmented",
        " generation",
        " combines",
        " search",
        " with",
        " language",
        " models."
    ]

    for token in tokens:
        await asyncio.sleep(0.5)

        data = {
            "token": token
        }

        yield f"data: {json.dumps(data)}\n\n"


@app.get("/chat")
async def chat():

    return StreamingResponse(
        generate_tokens(),
        media_type="text/event-stream"
    )
```

Run:

```
uvicorn app:app --reload
```

Then:

```
curl -N http://localhost:8000/chat
```

You'll get:

```
data: {"token": "Retrieval"}

data: {"token": " augmented"}

data: {"token": " generation"}

data: {"token": " combines"}
```

The important SSE format is:

```
data: <payload>
```

The blank line indicates the end of an SSE event.

---

# 12. Real LLM architecture

In a real application, the flow would be closer to:

```
                   User
                     │
                     │ POST /chat
                     ↓
              ┌───────────────┐
              │    FastAPI    │
              └───────┬───────┘
                      │
                      │ async
                      ↓
              ┌───────────────┐
              │   Retriever   │
              └───────┬───────┘
                      │
                      ↓
                Relevant Docs
                      │
                      ↓
              ┌───────────────┐
              │      LLM      │
              │   Streaming   │
              └───────┬───────┘
                      │
                 token chunks
                      │
                      ↓
              ┌───────────────┐
              │    FastAPI    │
              │      SSE      │
              └───────┬───────┘
                      │
                      ↓
                   Browser
```

Notice that several operations may be I/O-bound:

```
Vector DB ────────┐
                  │
LLM API ──────────┤── asynchronous I/O
                  │
Database ─────────┘
```

These should generally use asynchronous clients when the libraries support them.

---

# 13. What about CPU-heavy work?

This is where many candidates confuse **async** with **parallelism**.

Suppose you upload a 500 MB PDF.

You need to:

```
PDF
 ↓
Parse
 ↓
Extract text
 ↓
Clean text
 ↓
Chunk
 ↓
Generate embeddings
 ↓
Store vectors
```

Some of this can be CPU-intensive.

You should **not** do a huge CPU operation directly inside your async endpoint:

```
@app.post("/upload")
async def upload(file: UploadFile):

    text = parse_huge_pdf(file)

    return {"status": "done"}
```

If:

```
parse_huge_pdf(...)
```

consumes the CPU for several seconds, the event loop can be blocked.

Then:

```
Event Loop
    │
    ├── Chat Request
    │
    ├── PDF parsing ← CPU-heavy
    │       │
    │       └── blocks event loop
    │
    ├── Chat Request ← delayed
    └── Chat Request ← delayed
```

---

# 14. Move heavy work to a worker

A common architecture is:

```
                 FastAPI
                    │
                    │ enqueue job
                    ↓
              ┌─────────────┐
              │ Message     │
              │ Queue       │
              └──────┬──────┘
                     │
                     ↓
             ┌──────────────┐
             │ Worker       │
             │              │
             │ PDF parsing  │
             │ Chunking     │
             │ Embeddings   │
             └──────┬───────┘
                    │
                    ↓
                Vector DB
```

Technologies commonly used include:

- Celery
- RQ
- Temporal
- cloud-managed queues/workers

The FastAPI request can return quickly:

```
{
    "job_id": "abc123",
    "status": "processing"
}
```

The worker processes the document independently.

---

# 15. Important distinction: I/O-bound vs CPU-bound

This is an excellent interview topic.

| Work                               | Typical nature | Approach                    |
| ---------------------------------- | -------------- | --------------------------- |
| Calling LLM API                    | I/O-bound      | `async/await`               |
| Calling vector DB                  | I/O-bound      | Async client                |
| Calling database                   | I/O-bound      | Async client                |
| Calling another HTTP service       | I/O-bound      | `httpx.AsyncClient`         |
| Waiting for file storage           | I/O-bound      | Async I/O                   |
| Large PDF parsing                  | CPU-heavy      | Worker/process              |
| Image processing                   | CPU-heavy      | Worker/process              |
| Complex document processing        | CPU-heavy      | Worker/process              |
| Embedding many thousands of chunks | Mixed          | Batch + worker architecture |

The core rule:

> **Async is primarily for waiting efficiently; it doesn't make CPU-heavy code non-blocking.**

---

# 16. What if the library only provides a synchronous API?

This is another good interview follow-up.

Suppose you have:

```
result = some_sync_library.process(data)
```

and the operation is blocking.

For small blocking operations, you can sometimes move it away from the event loop using:

```
result = await asyncio.to_thread(
    some_sync_library.process,
    data
)
```

Example:

```
import asyncio


def blocking_operation():
    import time

    time.sleep(5)

    return "done"


async def main():
    result = await asyncio.to_thread(
        blocking_operation
    )

    print(result)


asyncio.run(main())
```

The blocking function runs in a worker thread instead of directly blocking the event loop.

But don't blindly use `asyncio.to_thread()` for every expensive operation.

For substantial CPU workloads, a dedicated worker/process architecture is usually more appropriate.

---

# 17. Connection pooling matters

You don't necessarily want to create a new HTTP client for every request.

This:

```
@app.post("/chat")
async def chat():

    async with httpx.AsyncClient() as client:
        response = await client.post(...)

    return response.json()
```

is easy to understand, but in a production service you generally want to reuse the HTTP client so connections can be pooled.

Conceptually:

```
FastAPI Application
       │
       ↓
Shared Async HTTP Client
       │
       ├── connection 1
       ├── connection 2
       ├── connection 3
       └── connection 4
              │
              ↓
          LLM API
```

This avoids unnecessary TCP/TLS connection setup.

---

# 18. Add timeouts

A senior-level implementation should not wait forever for an LLM.

For example:

```
import httpx

timeout = httpx.Timeout(
    connect=5.0,
    read=30.0,
    write=10.0,
    pool=5.0,
)

async with httpx.AsyncClient(timeout=timeout) as client:
    response = await client.post(
        "https://llm.example.com/chat",
        json={"message": "Explain RAG"}
    )
```

This protects your service from indefinitely hanging requests.

---

# 19. Handle cancellation

Suppose the user closes the chat window.

You ideally don't want to keep generating an expensive response indefinitely.

A streaming architecture can detect client disconnection and cancel downstream work where supported.

Conceptually:

```
User
 │
 │ disconnects
 ↓
FastAPI
 │
 ├── stop streaming
 │
 └── cancel/stop LLM request
```

This is particularly important because LLM generation can be expensive.

---

# 20. Production architecture

A more complete architecture might look like this:

```
                         ┌──────────────┐
                         │    Client    │
                         └──────┬───────┘
                                │
                                ↓
                         ┌──────────────┐
                         │ Load Balancer│
                         └──────┬───────┘
                                │
                 ┌──────────────┼──────────────┐
                 ↓              ↓              ↓
           ┌──────────┐   ┌──────────┐   ┌──────────┐
           │ FastAPI  │   │ FastAPI  │   │ FastAPI  │
           │ Worker 1 │   │ Worker 2 │   │ Worker 3 │
           └────┬─────┘   └────┬─────┘   └────┬─────┘
                │              │              │
                └──────────────┼──────────────┘
                               │
                       Async HTTP calls
                               │
                               ↓
                         ┌───────────┐
                         │ LLM API   │
                         └───────────┘

               Heavy processing
                       │
                       ↓
                ┌─────────────┐
                │ Queue       │
                └──────┬──────┘
                       ↓
                ┌─────────────┐
                │ Workers     │
                │ PDF/ETL/etc │
                └─────────────┘
```

---

# 21. What you should say in an interview

If the interviewer asks:

> **"LLM APIs take 5–15 seconds. How would you architect FastAPI to handle this?"**

A strong concise answer would be:

> "I'd treat the LLM call as an I/O-bound operation and use an asynchronous HTTP client such as `httpx.AsyncClient` rather than a blocking client like `requests`. I'd `await` the LLM request so the FastAPI event loop can process other requests while the LLM is generating the response. For the chatbot UX, I'd enable streaming from the LLM and expose the response through SSE using FastAPI's `StreamingResponse`, so tokens are sent to the client as they arrive instead of waiting for the complete response. For CPU-intensive operations such as large PDF parsing or document processing, I wouldn't run them directly in the event loop; I'd send them to a background worker system such as Celery, RQ, or Temporal. I'd also use connection pooling, timeouts, cancellation handling, and appropriate concurrency limits."

That's a good **senior backend interview answer** because it covers both the Python execution model and the actual system architecture.

---

# 22. Follow-up questions an interviewer may ask

### Q1. Does `async def` automatically make code non-blocking?

**Answer:** No.

This:

```
async def endpoint():
    requests.get(...)
```

still performs blocking I/O.

The operation itself needs to be asynchronous, for example:

```
await client.get(...)
```

---

### Q2. Does async make the LLM respond faster?

**Answer:** No.

The LLM still takes approximately the same amount of time. Async allows the server to handle other work while waiting for the LLM.

---

### Q3. Why use streaming?

**Answer:**

Streaming reduces **perceived latency**. The user receives partial output as soon as the LLM produces it instead of waiting for the entire response.

---

### Q4. SSE vs WebSocket?

**Answer:**

For a typical chatbot where the server continuously sends generated tokens to the client, SSE is often sufficient because it provides a simple server-to-client streaming channel over HTTP.

WebSockets are more appropriate when you need persistent **bidirectional** communication with frequent client-to-server messages.

For example:

```
SSE:

Client ──────────────→ HTTP request
Server ────────→ token
        ───────→ token
        ───────→ token
```

Whereas:

```
WebSocket:

Client ←────────────→ Server
       bidirectional
```

---

### Q5. Why shouldn't I parse a huge PDF inside an async endpoint?

**Answer:**

Because PDF parsing can be CPU-intensive. Asyncio is designed primarily around cooperative handling of I/O. CPU-heavy synchronous work can occupy the event-loop thread and prevent other requests from making progress.

---

### Q6. Would multiple Uvicorn workers solve everything?

**Answer:**

No.

Multiple workers provide multiple processes, which improves isolation and CPU utilization, but each worker still has its own event loop. Blocking operations inside a worker can still block requests handled by that worker.

You should still use asynchronous I/O for I/O-bound operations and appropriate worker infrastructure for heavy processing.

---

### Q7. What happens if 1,000 users call the chatbot simultaneously?

A good answer should mention **backpressure and concurrency control**, not simply "async handles it."

You need to consider:

```
1000 requests
      │
      ↓
FastAPI
      │
      ├── concurrency limits
      ├── rate limiting
      ├── connection pools
      ├── LLM provider limits
      ├── timeouts
      └── cancellation
```

You may also need queues or admission control depending on the workload.

---

# 23. The mental model to remember

For interviews, remember this:

```
                FastAPI
                   │
        ┌──────────┴──────────┐
        │                     │
     I/O-bound             CPU-bound
        │                     │
        ↓                     ↓
   async/await             Workers
        │                     │
        ↓                     ↓
   httpx / DB /          Celery / RQ /
   Vector DB / LLM       Temporal / processes
        │
        ↓
   Stream response
        │
        ↓
      SSE
        │
        ↓
      Client
```

And the one-line principle:

> **Use async concurrency for waiting, streaming for perceived latency, and background workers for heavy computation.**

That distinction is the core of this interview question.

## Questions:

1. In RAG indexing pipeline, until PDF parsing is complete, next stage can not start. So in this scenario, if message queues are used to queue the pdf parsing then how the next stage will be processed?
2. The scenario when 1,000 users call the chatbot simultaneously is not clear. Clear that properly

### ANSWER

Yes. These are two important points, and the distinction is especially important in a **RAG interview**. The first question is about **workflow orchestration/dependencies**, while the second is about **concurrency, capacity, and backpressure**.

## 1. If PDF parsing is queued, how does the next RAG stage know when parsing is complete?

You're correct that the indexing pipeline has dependencies:

```
PDF
 ↓
Parse
 ↓
Chunk
 ↓
Embed
 ↓
Store in Vector DB
```

You **cannot** simply put PDF parsing into a queue and then immediately start chunking.

For example, this would be wrong:

```
API
 │
 ├── Queue → Parse PDF
 │
 └── Queue → Chunk PDF   ❌
```

because the chunking worker may start before parsing has finished.

### The correct approach: each stage produces an event/job for the next stage

Think of each stage as a worker.

```
                    ┌──────────────┐
                    │   API        │
                    └──────┬───────┘
                           │
                           │ PDF uploaded
                           ↓
                    ┌──────────────┐
                    │ Parse Queue  │
                    └──────┬───────┘
                           │
                           ↓
                    ┌──────────────┐
                    │ Parse Worker │
                    └──────┬───────┘
                           │
                     parsing complete
                           │
                           ↓
                    ┌──────────────┐
                    │ Chunk Queue  │
                    └──────┬───────┘
                           │
                           ↓
                    ┌──────────────┐
                    │Chunk Worker  │
                    └──────┬───────┘
                           │
                     chunking done
                           │
                           ↓
                    ┌──────────────┐
                    │Embed Queue   │
                    └──────┬───────┘
                           │
                           ↓
                    ┌──────────────┐
                    │Embed Worker  │
                    └──────┬───────┘
                           │
                           ↓
                       Vector DB
```

The important concept is:

> **The worker that completes one stage is responsible for triggering the next stage.**

---

### Example

Suppose the user uploads:

```
company_handbook.pdf
```

FastAPI doesn't parse it.

It creates a job:

```
{
    "document_id": "doc-123",
    "file": "company_handbook.pdf",
    "status": "PENDING"
}
```

and puts:

```
ParseJob(doc-123)
```

into the parsing queue.

The API can immediately return:

```
{
    "document_id": "doc-123",
    "status": "PROCESSING"
}
```

The parsing worker picks it up.

```
def parse_document(document_id):

    text = parse_pdf(document_id)

    save_parsed_text(
        document_id=document_id,
        text=text
    )

    publish(
        "document.parsed",
        {"document_id": document_id}
    )
```

The critical line is:

```
publish("document.parsed", ...)
```

The parsing worker publishes an event **only after parsing has succeeded**.

The chunking worker listens for that event:

```
def handle_document_parsed(event):

    document_id = event["document_id"]

    publish(
        "chunk.document",
        {"document_id": document_id}
    )
```

Then the chunk worker runs.

---

## This is essentially a pipeline

You can think of it like an assembly line:

```
             Stage 1
             Parsing
                │
                │ completed
                ↓
             Stage 2
             Chunking
                │
                │ completed
                ↓
             Stage 3
             Embedding
                │
                │ completed
                ↓
             Stage 4
           Vector Storage
```

The queue isn't responsible for knowing the entire workflow.

The **workflow orchestration mechanism** is.

There are several ways to implement this.

### Option A — Chained queues

```
Parse Queue
    ↓
Parse Worker
    ↓
Chunk Queue
    ↓
Chunk Worker
    ↓
Embedding Queue
    ↓
Embedding Worker
```

This is straightforward and commonly used.

### Option B — Workflow orchestrator

For more complicated pipelines, you might use something like Temporal.

Then you can define:

```
parse_pdf()
      ↓
chunk_document()
      ↓
generate_embeddings()
      ↓
store_vectors()
```

The workflow engine maintains the dependency:

```
parse_pdf must succeed
       ↓
chunk_document can execute
       ↓
embedding can execute
       ↓
store_vectors can execute
```

This becomes useful when you have retries, failures, timeouts, partial completion, etc.

---

## What if parsing fails?

This is where queues become particularly useful.

Suppose:

```
PDF
 ↓
Parse
 ↓
❌ parsing failed
```

You don't send anything to the chunk queue.

Instead:

```
Parse Worker
     │
     ├── success → Chunk Queue
     │
     └── failure → Retry / Dead Letter Queue
```

For example:

```
                    Parse Worker
                         │
                 ┌───────┴────────┐
                 │                │
              Success           Failure
                 │                │
                 ↓                ↓
            Chunk Queue       Retry Queue
                                  │
                                  ↓
                           Dead Letter Queue
```

This is one of the reasons asynchronous job processing is valuable for document ingestion.

---

# 2. Now let's clarify the "1,000 users" scenario

This is easier to understand if we stop thinking about **1,000 users** and instead think about **1,000 simultaneous requests**.

Suppose your chatbot API is:

```
POST /chat
```

And suddenly:

```
1,000 users
     │
     ↓
POST /chat
```

Each request needs to call an LLM.

Assume:

```
LLM response time = 10 seconds
```

---

## What happens with a synchronous/blocking implementation?

Imagine your FastAPI application has one worker process and you use:

```
requests.post(...)
```

The first request enters:

```
Request 1
   ↓
requests.post()
   ↓
WAIT 10 seconds
```

Because the operation blocks the event loop/thread, other requests cannot make progress in that worker.

Conceptually:

```
Time →

Request 1: ████████████████████ 10 sec
Request 2:                    ████████████████████
Request 3:                                        ████████████████████
```

This is terrible for a chatbot.

---

# 3. Now use async I/O

Suppose we change the LLM call to:

```
response = await client.post(...)
```

Now the behavior is different.

Imagine requests arrive:

```
R1
R2
R3
...
R1000
```

The event loop starts them:

```
R1 → await LLM
R2 → await LLM
R3 → await LLM
R4 → await LLM
...
```

When R1 is waiting for the LLM:

```
R1
 │
 └── waiting for network response
```

the event loop can work on:

```
R2
R3
R4
R5
...
```

So you can have many requests **in flight**.

Conceptually:

```
                 FastAPI Event Loop

R1 ──────────────── waiting ────────────────→ response
R2 ───────── waiting ───────────────────────→ response
R3 ───────────────── waiting ────────────────→ response
R4 ─────── waiting ─────────────────────────→ response
R5 ───────────── waiting ───────────────────→ response
...
R1000 ───────── waiting ────────────────────→ response
```

This is where async gives you a huge advantage.

---

# 4. But does async magically allow 1,000 LLM requests?

**No.**

This is the most important part.

Your FastAPI server may be capable of maintaining many concurrent network requests, but your **LLM provider may not allow 1,000 concurrent requests**.

For example, suppose the provider permits:

```
Maximum concurrent LLM requests = 100
```

You should not blindly send all 1,000 requests to the provider.

Instead, introduce a concurrency limit.

```
                  1,000 requests
                        │
                        ↓
                ┌──────────────┐
                │ FastAPI      │
                │              │
                │ concurrency  │
                │ limiter =100 │
                └───────┬──────┘
                        │
                 max 100 in flight
                        │
                        ↓
                   LLM Provider
```

So:

```
Requests 1–100
     ↓
LLM

Requests 101–200
     ↓
wait

Requests 201–300
     ↓
wait
```

As an existing request completes:

```
R17 completes
     ↓
slot becomes available
     ↓
R101 starts
```

This is called **backpressure/concurrency control**.

---

# 5. Why do we need this?

Because there are multiple bottlenecks.

Imagine:

```
1,000 users
     ↓
FastAPI
     ↓
Network
     ↓
LLM Provider
```

Your FastAPI server might handle the network connections perfectly.

But the LLM provider could impose:

```
Rate limit
Token-per-minute limit
Concurrent request limit
Request-per-minute limit
```

And your own infrastructure could have:

```
CPU
Memory
Connection pool
File descriptors
Network bandwidth
```

Therefore, the real architecture must control the amount of work in flight.

---

# 6. A simple concurrency limiter

For example, Python's `asyncio.Semaphore` can limit concurrent operations.

```
import asyncio
import httpx

llm_semaphore = asyncio.Semaphore(100)


async def call_llm(prompt: str):

    async with llm_semaphore:

        async with httpx.AsyncClient() as client:

            response = await client.post(
                "https://example.com/llm",
                json={"prompt": prompt}
            )

            return response.json()
```

Now:

```
async with llm_semaphore:
```

means:

> At most 100 coroutines can be inside this section at once.

If 1,000 requests arrive:

```
                 1,000 requests
                       │
                       ↓
                ┌────────────┐
                │ Semaphore  │
                │ limit =100 │
                └─────┬──────┘
                      │
          ┌───────────┴───────────┐
          ↓                       ↓
     100 running             900 waiting
          │
          ↓
      LLM API
```

When one finishes:

```
100 running
900 waiting

R17 finishes

99 running
901 waiting

R101 gets slot

100 running
900 waiting
```

---

# 7. But there is another issue: waiting requests consume resources

Suppose the LLM takes:

```
10 seconds
```

and 1,000 users arrive.

If you allow all 1,000 requests to sit around waiting:

```
1,000 open requests
       │
       ↓
1,000 coroutines
       │
       ↓
waiting for LLM
```

This might be acceptable at some scale, but you shouldn't assume it will always be.

You need:

- request limits
- timeouts
- rate limiting
- connection limits
- concurrency limits
- cancellation
- sometimes a queue

---

# 8. When would I use a queue for chatbot requests?

This is different from the **RAG indexing pipeline**.

For interactive chat, you generally don't want:

```
User
 ↓
Queue
 ↓
wait 30 seconds
 ↓
LLM
```

because the user expects an immediate response.

Instead, for normal chat:

```
User
 ↓
FastAPI
 ↓
Concurrency control
 ↓
LLM streaming
 ↓
User
```

For long-running background tasks:

```
User
 ↓
FastAPI
 ↓
Queue
 ↓
Worker
 ↓
Result
```

For example:

### Interactive chatbot

```
POST /chat
    ↓
FastAPI
    ↓
async LLM call
    ↓
SSE streaming
    ↓
Browser
```

### Document ingestion

```
POST /documents
    ↓
FastAPI
    ↓
Queue
    ↓
PDF Worker
    ↓
Queue
    ↓
Chunk Worker
    ↓
Queue
    ↓
Embedding Worker
    ↓
Vector DB
```

That's an important distinction.

---

# 9. What if 10,000 users arrive?

Now the architecture needs another layer.

You might have:

```
                    10,000 requests
                          │
                          ↓
                    Load Balancer
                          │
             ┌────────────┼────────────┐
             ↓            ↓            ↓
         FastAPI-1    FastAPI-2    FastAPI-3
             │            │            │
             └────────────┼────────────┘
                          ↓
                  Concurrency Control
                          │
                          ↓
                     LLM Provider
```

Each FastAPI instance can handle many asynchronous connections.

But the overall system still respects the LLM provider's capacity.

---

# 10. The key concept: concurrency ≠ throughput

This is a very important interview distinction.

Suppose:

```
LLM latency = 10 seconds
LLM concurrency limit = 100
```

You can have:

```
100 requests in flight
```

But you cannot magically complete:

```
1,000 requests in 1 second
```

The LLM remains the bottleneck.

Async allows you to **efficiently wait for many requests concurrently**.

It does not increase the provider's capacity.

---

# 11. Add streaming to the 1,000-user scenario

Now let's make it realistic.

Suppose each LLM response takes 10 seconds.

Without streaming:

```
User
 │
 ├── request
 │
 │    10 seconds
 │
 └── complete response
```

With streaming:

```
User
 │
 ├── request
 │
 ├── token 1        ← quickly
 │
 ├── token 2
 │
 ├── token 3
 │
 ├── token 4
 │
 └── final token    ← 10 sec
```

So even though the total generation still takes 10 seconds, the user sees:

```
"RAG..."
"RAG is..."
"RAG is a..."
"RAG is a technique..."
```

instead of a blank screen for 10 seconds.

This is why **streaming addresses perceived latency**, while **async addresses server-side concurrency**.

They solve different problems.

---

# 12. Put everything together

For an AI chatbot:

```
                         Users
                    1,000 simultaneous
                           │
                           ↓
                    Load Balancer
                           │
             ┌─────────────┼─────────────┐
             ↓             ↓             ↓
         FastAPI-1     FastAPI-2     FastAPI-3
             │             │             │
             └─────────────┼─────────────┘
                           │
                    async/await
                           │
                    concurrency
                       limiter
                           │
                    ┌──────┴──────┐
                    │             │
                    ↓             ↓
               Retriever       LLM API
                    │             │
                    │        streaming
                    │             │
                    └──────┬──────┘
                           ↓
                         SSE
                           ↓
                         User
```

And for document ingestion:

```
Upload PDF
    │
    ↓
FastAPI
    │
    ↓
Parse Queue
    │
    ↓
Parse Worker
    │
    │ success
    ↓
Chunk Queue
    │
    ↓
Chunk Worker
    │
    │ success
    ↓
Embedding Queue
    │
    ↓
Embedding Worker
    │
    ↓
Vector DB
```

---

## The interview answer I'd remember

If the interviewer asks:

> **"What happens if 1,000 users call your chatbot simultaneously?"**

Say:

> "I would not assume that async means I can send all 1,000 requests directly to the LLM. FastAPI would use asynchronous I/O so requests waiting on the LLM don't block the event loop. I'd put a concurrency limit around outbound LLM calls based on the provider's rate and concurrency limits. Excess requests would wait for an available slot, and I'd use timeouts, rate limiting and cancellation to prevent resource exhaustion. I'd also stream LLM output through SSE so users receive tokens immediately. If demand exceeds what the system can reasonably hold, I'd apply backpressure or reject requests rather than allowing unbounded work to accumulate."

And for your first question:

> **"How does the next RAG indexing stage start after PDF parsing?"**

Say:

> "The queue doesn't mean all pipeline stages run simultaneously. Each stage is dependent on the previous stage. The PDF parser worker publishes or enqueues a chunking job only after parsing succeeds. The chunk worker then does the same for embedding. For complex workflows with retries and dependencies, I'd use a workflow orchestrator such as Temporal rather than manually chaining queues."

### The three concepts to keep separate

```
ASYNC I/O
    ↓
Don't block the event loop while waiting


CONCURRENCY CONTROL
    ↓
Don't overwhelm the LLM/provider/system


STREAMING
    ↓
Don't make the user wait for the complete response
```

And for RAG ingestion:

```
QUEUE
    ↓
Decouple stages

WORKFLOW / CHAIN
    ↓
Enforce stage dependencies

WORKER
    ↓
Execute heavy processing outside FastAPI
```

That's the distinction interviewers are usually looking for.

## QUESTION

Question:
If "The worker that completes one stage is responsible for triggering the next stage.", then it will become synchronous. So what will be the advantage of using worker queue if the flow become synchronous?
What are the other ways to make it correct?

No — **triggering the next stage does not make the pipeline synchronous**. The confusion comes from mixing up **sequential dependency** with **synchronous execution**.

This is an important distinction for RAG interviews.

## 1. Sequential dependency ≠ synchronous execution

Your RAG pipeline has a dependency:

```
Parse
  ↓
Chunk
  ↓
Embed
  ↓
Store
```

Chunking cannot happen until parsing has produced the text.

But that doesn't mean the **worker thread/process waits synchronously** for the next stage.

Consider:

```
Parse Worker
     │
     │ parse PDF
     │
     │ 30 seconds
     ↓
Parsing complete
     │
     └──────→ put ChunkJob into queue
                    │
                    ↓
              Parse Worker is DONE
```

The parser doesn't do this:

```
text = parse_pdf()

chunk_document(text)   # ❌ parser worker waits
```

Instead:

```
text = parse_pdf()

save_parsed_text(text)

queue.publish(
    ChunkJob(document_id)
)

return                     # parser worker is DONE
```

The chunk worker independently picks up the job:

```
Chunk Queue
     │
     ↓
Chunk Worker
```

So the **workflow is sequential**, but the **execution is asynchronous and decoupled**.

---

# 2. Why use a queue if stages still have to wait for each other?

Because the benefit isn't necessarily making **one document** finish faster.

The benefit is that you can process **many documents concurrently**, and each stage can scale independently.

Imagine 1,000 PDFs.

Without queues:

```
PDF 1
  ↓
Parse
  ↓
Chunk
  ↓
Embed
  ↓
Store

PDF 2
  ↓
Parse
  ↓
Chunk
  ↓
Embed
  ↓
Store

PDF 3
  ...
```

You could potentially end up tying the entire pipeline together.

With queues:

```
                   Parse Workers
                ┌──────┬──────┬──────┐
                ↓      ↓      ↓      ↓
              PDF1   PDF2   PDF3   PDF4
                │      │      │      │
                └──────┴──────┴──────┘
                       │
                       ↓
                  Chunk Queue
                       │
                ┌──────┼──────┐
                ↓      ↓      ↓
             Worker  Worker  Worker
                │      │      │
                └──────┴──────┘
                       │
                       ↓
                 Embed Queue
                       │
                ┌──────┼──────┐
                ↓      ↓      ↓
             Worker  Worker  Worker
```

Now each stage can have its own capacity.

---

# 3. This is the real advantage: independent scaling

Suppose you have:

```
100 PDFs
```

and parsing is expensive:

```
Parse = 10 seconds
Chunk = 1 second
Embedding = 5 seconds
```

You might configure:

```
Parsing:      10 workers
Chunking:      3 workers
Embedding:     5 workers
```

Why?

Because the workloads have different characteristics.

You don't need to scale the entire application equally.

```
              Queue
                │
      ┌─────────┼─────────┐
      ↓         ↓         ↓
   Parser    Parser    Parser
   Worker    Worker    Worker
      │         │         │
      └─────────┬─────────┘
                ↓
          Chunk Queue
                ↓
        Chunk Workers
                ↓
         Embed Queue
                ↓
       Embedding Workers
```

This is a **pipeline architecture**.

---

# 4. The important difference: one document vs many documents

For **one document**, yes:

```
Parse
  ↓
Chunk
  ↓
Embed
```

must happen sequentially.

There is no way around that dependency unless you change the processing strategy.

But for **many documents**, you can have:

```
Time →

PDF1: Parse ──→ Chunk ──→ Embed
PDF2:     Parse ──→ Chunk ──→ Embed
PDF3:          Parse ──→ Chunk ──→ Embed
PDF4:               Parse ──→ Chunk ──→ Embed
```

The pipeline is sequential **per document**, but concurrent **across documents**.

This is exactly where queues provide value.

---

# 5. Another huge advantage: buffering

Imagine your embedding provider suddenly slows down.

Normally:

```
Parsing
   ↓
Chunking
   ↓
Embedding
```

Suppose parsing can process:

```
100 documents/minute
```

but embedding can process only:

```
20 documents/minute
```

Without a queue, you have a bottleneck.

With a queue:

```
                 100 docs/min
                      ↓
                Parse Workers
                      ↓
                Chunk Workers
                      ↓
                ┌───────────┐
                │ Embed     │
                │ Queue     │
                │           │
                │  80 docs  │
                │  waiting  │
                └─────┬─────┘
                      ↓
                 20 docs/min
                Embed Workers
```

The queue acts as a **buffer**.

This is one of the biggest reasons queues exist in distributed systems.

---

# 6. What happens if embedding goes down?

Suppose:

```
Parse → Chunk → Embedding
                  ❌ DOWN
```

Without durable queues, you risk losing work or forcing the entire ingestion process to fail.

With a durable queue:

```
Chunk Worker
     │
     ↓
Embedding Queue
     │
     │
     ├── Embedding service DOWN
     │
     ├── Job remains queued
     │
     └── Embedding service recovers
                │
                ↓
           Job processed
```

You can also have retries:

```
Embedding
   ↓
Failure
   ↓
Retry
   ↓
Failure
   ↓
Retry
   ↓
Success
```

and eventually:

```
Dead Letter Queue
```

for permanently failed jobs.

---

# 7. So is the pipeline synchronous or asynchronous?

The best answer is:

> **The dependency is sequential, but execution is asynchronous and decoupled.**

That's the phrase I'd use in an interview.

For one document:

```
Parse
  ↓
Chunk
  ↓
Embed
```

**Sequential dependency.**

Across many documents:

```
PDF1 → Parse ──→ Chunk ──→ Embed
PDF2 → Parse ──→ Chunk ──→ Embed
PDF3 → Parse ──→ Chunk ──→ Embed
```

**Concurrent execution.**

---

# 8. But there are other ways to implement this

Yes. You don't necessarily need **one queue per stage**.

There are several valid architectures.

---

## Approach 1 — Single background job containing the entire pipeline

For a relatively simple system:

```
FastAPI
   │
   ↓
Job Queue
   │
   ↓
Worker
   │
   ├── Parse
   ├── Chunk
   ├── Embed
   └── Store
```

The worker executes:

```
def process_document(document_id):

    text = parse_pdf(document_id)

    chunks = chunk(text)

    embeddings = embed(chunks)

    store(embeddings)
```

This is actually a perfectly reasonable architecture for many applications.

### Advantages

Simple:

```
1 job
1 worker
1 workflow
```

You don't have to manage:

```
Parse Queue
Chunk Queue
Embedding Queue
```

### Disadvantage

You can't independently scale each stage.

If embedding is the bottleneck, you can't easily say:

```
10 parsing workers
2 chunk workers
20 embedding workers
```

because everything runs inside the same worker.

---

# 9. Approach 2 — Queue + chained stages

This is the architecture we discussed:

```
Parse Queue
    ↓
Parse Worker
    ↓
Chunk Queue
    ↓
Chunk Worker
    ↓
Embedding Queue
    ↓
Embedding Worker
    ↓
Vector DB
```

Best when:

- stages have different resource requirements
- stages need independent scaling
- processing is long-running
- failures/retries need to be isolated
- throughput is high

---

# 10. Approach 3 — Workflow orchestrator

For complex RAG pipelines, I'd strongly consider a workflow engine.

For example:

```
Workflow
   │
   ├── Parse
   │
   ├── Chunk
   │
   ├── Embed
   │
   └── Store
```

The workflow engine maintains the state.

Conceptually:

```
async def indexing_workflow(document_id):

    text = await parse_pdf(document_id)

    chunks = await chunk_document(text)

    embeddings = await generate_embeddings(chunks)

    await store_vectors(embeddings)
```

But this doesn't mean everything is executing inside one Python process.

A workflow engine such as Temporal can coordinate activities that execute in workers.

The important distinction is:

```
Workflow
    │
    │ coordinates
    ↓
Activities
    │
    ├── Worker A
    ├── Worker B
    └── Worker C
```

This becomes very useful when you need:

- retries
- timeouts
- state persistence
- failure recovery
- long-running workflows
- compensation
- observability

---

# 11. Approach 4 — Event-driven architecture

Another possibility is an event-driven design.

Instead of saying:

```
"Run chunking now"
```

the parser emits:

```
DocumentParsed
```

Then whoever cares about that event can react.

```
                 DocumentParsed
                       │
              ┌────────┼────────┐
              ↓        ↓        ↓
           Chunking  Metadata  Audit
```

For example:

```
{
    "event": "DocumentParsed",
    "document_id": "doc-123",
    "location": "s3://bucket/doc-123.txt"
}
```

The chunking service subscribes to:

```
DocumentParsed
```

and starts processing.

This gives you very loose coupling between services.

---

# 12. Approach 5 — Parallelize independent parts

Here's something even more important.

Not every RAG operation is dependent on the previous operation.

Suppose after parsing you need:

```
Parsed Document
      │
      ├────────→ Chunking
      │
      ├────────→ Metadata extraction
      │
      └────────→ Document classification
```

These three operations don't necessarily depend on each other.

So you can execute them concurrently:

```
                  Parse
                    │
          ┌─────────┼─────────┐
          ↓         ↓         ↓
       Chunking  Metadata  Classification
          │         │         │
          └─────────┼─────────┘
                    ↓
                 Continue
```

This is where a workflow engine can express:

```
           Parse
             ↓
      ┌──────┼──────┐
      ↓      ↓      ↓
    Task A Task B Task C
      └──────┼──────┘
             ↓
          Task D
```

This is called **fan-out/fan-in**.

---

# 13. What if we want to make one PDF itself parallel?

This is another interesting possibility.

Suppose the PDF contains 1,000 pages.

Instead of:

```
Parse entire PDF
      ↓
Chunk entire PDF
```

you could potentially divide work:

```
                   PDF
                    │
          ┌─────────┼─────────┐
          ↓         ↓         ↓
       Pages      Pages      Pages
       1-100     101-200    201-300
          │         │         │
          ↓         ↓         ↓
       Workers   Workers   Workers
          │         │         │
          └─────────┼─────────┘
                    ↓
                 Combine
```

But this depends heavily on the PDF format and parser.

Some PDFs have dependencies that make arbitrary parallelization difficult.

So you should not claim:

> "PDF parsing can always be parallelized."

Instead:

> "If the parsing/chunking algorithm allows independent partitions, we can partition the document and process those partitions concurrently."

That's a much better interview answer.

---

# 14. The architecture I would recommend in an interview

If the interviewer asks:

> "How would you design a production RAG indexing pipeline?"

I'd start simple:

```
                FastAPI
                   │
                   ↓
              Job Queue
                   │
                   ↓
             Index Worker
                   │
          ┌────────┴────────┐
          ↓                 ↓
       Parse              Other
          │
          ↓
       Chunk
          │
          ↓
      Embedding
          │
          ↓
      Vector DB
```

Then explain:

> "I wouldn't automatically create a separate queue for every stage. For a straightforward pipeline, I'd probably use one durable job queue and let a worker execute the stages sequentially. If individual stages have different scaling, failure, or resource requirements, I'd split them into independent workers and queues. For more complex dependency management, retries, long-running workflows, and fan-out/fan-in, I'd use a workflow orchestrator."

That answer shows much more architectural maturity than saying:

> "I'll use Celery for every step."

---

# 15. The key thing you were questioning

Your intuition was correct about one thing:

> **If the worker performs Parse → Chunk → Embed itself, then those operations are sequential within that worker.**

But that doesn't make the **system synchronous** in the sense of blocking FastAPI.

For example:

```
                    FastAPI
                       │
                       │ enqueue
                       ↓
                ┌────────────┐
                │ Job Queue  │
                └─────┬──────┘
                      ↓
                 Worker #1
                 Document A
                      │
                 Parse → Chunk
                      │
                      ↓
                 Embedding


FastAPI continues accepting:

Document B ──→ Queue
Document C ──→ Queue
Document D ──→ Queue
```

FastAPI doesn't wait for A.

That's the key benefit.

---

## The four concepts to keep separate

| Concept                   | Purpose                                                        |
| ------------------------- | -------------------------------------------------------------- |
| **Sequential dependency** | Chunk can't start until parsing produces its input             |
| **Async execution**       | FastAPI doesn't block while work is happening                  |
| **Queue**                 | Decouples producer and consumer, buffers work, enables retries |
| **Worker**                | Executes heavy/long-running work outside the API process       |

And when the pipeline becomes more complex:

```
Simple pipeline
      ↓
Queue + Worker

Different scaling requirements
      ↓
Multiple queues/workers

Complex dependencies/retries
      ↓
Workflow orchestrator

Event-driven ecosystem
      ↓
Events + subscribers
```

**One final interview insight:** don't say _"queues make the pipeline asynchronous"_ without qualification. A better statement is:

> **"Queues make the stages decoupled and asynchronously scheduled; the logical dependency between stages can still remain sequential."**

That distinction is exactly what separates understanding the architecture from simply knowing the names of Celery, RQ, or Temporal.
