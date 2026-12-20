**"You need to process 100,000 large documents, generate vector embeddings, and ingest them into a Vector Database. How do you design this Python script to optimize memory and throughput?"**

- **Why ask this:** Assesses Python memory management, batch processing, and rate-limit handling.
- **What to look for:**
  - Use of **generators/iterators** (`yield`) to process documents in small chunks rather than loading 100,000 files into RAM simultaneously.
  - Utilizing `asyncio.gather` with semaphores to batch async API requests to the embedding model without triggering HTTP 429 Too Many Requests errors.
  - Use of Python's `multiprocessing` module for the CPU-intensive text-chunking phase to bypass the Global Interpreter Lock (GIL).

# Processing 100,000 Large Documents for RAG: Memory Optimization, Batch Processing, and High Throughput

This is a **senior-level Python and RAG system design interview question**.

The interviewer wants to know whether you can design a large-scale document ingestion pipeline without:

- Loading all documents into RAM.
- Creating millions of text chunks in memory.
- Sending too many embedding requests simultaneously.
- Hitting embedding provider rate limits (HTTP 429).
- Overloading the Vector Database.
- Losing progress when a batch fails.
- Processing everything sequentially when parallel processing is possible.

The most important principle is:

> **Use streaming document processing, bounded batches, parallel CPU processing, controlled asynchronous embedding requests, and batched vector database insertion.**

Let's build this step by step using Python.

---

# 1. First understand the problem

Suppose you have:

```
Total documents = 100,000

Average document size = 10 MB

Total data = 1 TB (approximately)
```

Your RAG indexing pipeline looks like this:

```
              100,000 Documents
                      |
                      v
                Document Loader
                      |
                      v
                 PDF Parsing
                      |
                      v
                Text Chunking
                      |
                      v
                Embedding Model
                      |
                      v
                Vector Database
```

A naive implementation might look like this:

```
documents = load_all_documents()

chunks = []

for document in documents:
    chunks.extend(chunk_document(document))

embeddings = generate_embeddings(chunks)

vector_db.insert(embeddings)
```

This implementation has several problems.

### Problem 1: Memory consumption

You load all 100,000 documents into memory.

Then you create another list containing all the chunks.

Then you create another list containing all the embeddings.

For example:

```
RAM
 |
 ├── 100,000 Documents
 |
 ├── All Text Chunks
 |
 ├── All Embeddings
 |
 └── Metadata
```

Memory consumption can become enormous.

### Problem 2: Sequential processing

If you process documents one by one:

```
for document in documents:
    chunks = chunk_document(document)
    embeddings = generate_embeddings(chunks)
    vector_db.insert(embeddings)
```

Each operation waits for the previous operation.

You aren't utilizing available CPU and network capacity efficiently.

### Problem 3: API rate limits

Suppose you generate embeddings using an external API.

Sending thousands of requests simultaneously can result in:

```
HTTP 429 - Too Many Requests
```

You need controlled concurrency.

---

# 2. Solution 1: Use Generators to Optimize Memory

This is the first concept the interviewer expects you to understand.

Instead of loading all documents into memory, use Python generators.

A generator produces one item at a time.

Consider this example.

### Without generators

```
def load_documents():
    documents = []

    for i in range(100000):
        documents.append(f"Document {i}")

    return documents


documents = load_documents()
```

Here, all documents are stored in a list.

### With generators

```
def load_documents():

    for i in range(100000):
        yield f"Document {i}"


documents = load_documents()

for document in documents:
    print(document)
```

Notice:

```
yield f"Document {i}"
```

Unlike `return`, `yield` doesn't terminate the function. It produces a value and suspends execution until the next iteration.

The generator doesn't need to maintain all 100,000 documents in memory.

### How this helps RAG

Instead of:

```
Load 100,000 documents
         |
         v
Process everything
```

We do:

```
Load Document 1
       |
       v
Process Document 1
       |
       v
Load Document 2
       |
       v
Process Document 2
       |
       v
...
```

However, processing one document at a time isn't necessarily the most efficient approach.

We can introduce batching.

---

# 3. Solution 2: Process Documents in Batches

A batch means processing a limited number of documents together.

For example:

```
Total documents = 100,000

Batch size = 100

Total batches = 1,000
```

Instead of loading all documents, we load 100 at a time.

```
100,000 Documents
        |
        v
  ┌─────────────┐
  │ Batch 1     │ 100 documents
  └─────────────┘
        |
        v
  ┌─────────────┐
  │ Batch 2     │ 100 documents
  └─────────────┘
        |
        v
  ┌─────────────┐
  │ Batch 3     │ 100 documents
  └─────────────┘
        |
        v
       ...
```

Let's implement a reusable batch generator.

### Runnable Python example

Create `batching.py`:

```
from itertools import islice


def load_documents(total_documents):

    for i in range(total_documents):
        yield {
            "id": f"doc-{i}",
            "content": f"This is document number {i}"
        }


def batch_generator(iterable, batch_size):

    iterator = iter(iterable)

    while True:

        batch = list(islice(iterator, batch_size))

        if not batch:
            break

        yield batch


documents = load_documents(100000)

for batch_number, batch in enumerate(
    batch_generator(documents, 100),
    start=1
):

    print(
        f"Processing batch {batch_number}, "
        f"documents: {len(batch)}"
    )
```

Run:

```
python batching.py
```

Expected output:

```
Processing batch 1, documents: 100
Processing batch 2, documents: 100
Processing batch 3, documents: 100
...
Processing batch 1000, documents: 100
```

**Important:** Only the current batch is materialized as a list. The complete document collection isn't loaded into memory.

In production, you would replace the sample generator with a generator that reads document paths from storage or a database.

---

# 4. Solution 3: Parallelize CPU-intensive text chunking using Multiprocessing

Now let's discuss another important concept: **Python's Global Interpreter Lock (GIL).**

Suppose you have 100,000 documents and each document requires:

- Text cleaning.
- Removing unnecessary characters.
- Splitting text into chunks.
- Token counting.
- Metadata preparation.

These operations can consume significant CPU resources.

If you process everything sequentially:

```
for document in documents:

    text = clean_text(document)

    chunks = split_into_chunks(text)
```

You are using only one execution path.

### Why not simply use asyncio?

Because asyncio is primarily designed for I/O-bound operations.

Consider:

```
async def process_document(document):

    chunks = chunk_document(document)

    return chunks
```

Even though this function uses `async def`, the CPU-intensive function:

```
chunk_document(document)
```

still executes synchronously.

It can block the event loop.

### How multiprocessing helps

Python multiprocessing creates separate processes.

Each process has its own Python interpreter and GIL.

Therefore, CPU-intensive work can execute in parallel across multiple CPU cores.

Architecture:

```
                 Main Process
                      |
                      |
                Document Batch
                      |
          ┌───────────┼───────────┐
          |           |           |
          v           v           v
       Process 1   Process 2   Process 3
          |           |           |
          v           v           v
       Chunking    Chunking    Chunking
          |           |           |
          └───────────┼───────────┘
                      |
                      v
                Processed Chunks
```

### Runnable multiprocessing example

Create `parallel_chunking.py`:

```
import multiprocessing
import re


def chunk_document(document):

    text = document["content"]

    # Clean text
    text = re.sub(r"\s+", " ", text)

    # Split into chunks
    words = text.split()

    chunk_size = 100

    chunks = []

    for i in range(0, len(words), chunk_size):

        chunk = " ".join(
            words[i:i + chunk_size]
        )

        chunks.append({
            "document_id": document["id"],
            "content": chunk
        })

    return chunks


def load_documents(total):

    for i in range(total):

        yield {
            "id": f"doc-{i}",
            "content": "Python FastAPI RAG " * 1000
        }


if __name__ == "__main__":

    documents = load_documents(1000)

    with multiprocessing.Pool(
        processes=4
    ) as pool:

        results = pool.imap(
            chunk_document,
            documents,
            chunksize=10
        )

        for document_chunks in results:

            print(
                f"Generated {len(document_chunks)} chunks"
            )
```

Run:

```
python parallel_chunking.py
```

Here:

```
multiprocessing.Pool(processes=4)
```

creates four worker processes.

And:

```
pool.imap(...)
```

allows us to consume results iteratively instead of collecting all results immediately.

### Why use `imap()` instead of `map()`?

| Method             | Behavior                          |
| ------------------ | --------------------------------- |
| `map()`            | Collects all results into a list  |
| `imap()`           | Returns results iteratively       |
| `imap_unordered()` | Returns results as workers finish |

For large datasets, `imap()` or `imap_unordered()` is generally more memory-friendly.

**Important production consideration:** `imap()` can still accumulate work internally. For strict memory limits, use bounded task submission or a bounded producer-consumer pipeline. Also, avoid passing huge document contents repeatedly between processes because serialization and inter-process communication have costs.

---

# 5. Solution 4: Generate embeddings asynchronously

Now we reach one of the most important stages.

Suppose you have:

```
100,000 documents
       |
       v
Text chunking
       |
       v
1,000,000 text chunks
       |
       v
Embedding generation
```

Assume each embedding API request takes approximately 1 second.

If you process requests sequentially:

```
for chunk in chunks:

    embedding = generate_embedding(chunk)
```

One million requests could take an extremely long time.

We need concurrency.

### Use an asynchronous HTTP client

For example, `httpx.AsyncClient`.

```
async with httpx.AsyncClient() as client:

    response = await client.post(
        embedding_url,
        json={"input": text}
    )
```

While one request is waiting for a response, Python can process other coroutines.

But there is a problem.

### Why not use asyncio.gather() directly?

Consider:

```
embeddings = await asyncio.gather(
    *[
        generate_embedding(chunk)
        for chunk in chunks
    ]
)
```

If you have one million chunks, this creates a huge number of coroutine objects and schedules all of them.

Potential problems:

- High memory consumption.
- Too many simultaneous connections.
- API rate-limit errors.
- Provider overload.
- Increased timeout and retry pressure.

So we need controlled concurrency.

---

# 6. Use asyncio.Semaphore to control concurrency

A semaphore limits how many coroutines can execute a particular section simultaneously.

Example:

```
semaphore = asyncio.Semaphore(10)
```

This means a maximum of 10 coroutines can enter the protected section at once.

Consider:

```
1,000 Embedding Requests
          |
          v
    Semaphore (10)
          |
     ┌────┴────┐
     |         |
     v         v
 10 Running   990 Waiting
     |
     v
 Embedding API
```

When one request finishes, another waiting request gets an opportunity.

### Runnable example

Install:

```
pip install httpx
```

Create `async_embeddings.py`:

```
import asyncio
import httpx


API_URL = "https://example.com/embeddings"

MAX_CONCURRENT_REQUESTS = 10

semaphore = asyncio.Semaphore(
    MAX_CONCURRENT_REQUESTS
)


async def generate_embedding(client, text):

    async with semaphore:

        response = await client.post(
            API_URL,
            json={"input": text}
        )

        response.raise_for_status()

        return response.json()


async def main():

    texts = [
        f"Document chunk {i}"
        for i in range(1000)
    ]

    async with httpx.AsyncClient(
        timeout=30.0
    ) as client:

        tasks = [
            generate_embedding(client, text)
            for text in texts
        ]

        results = await asyncio.gather(
            *tasks
        )

        print("Total embeddings:", len(results))


if __name__ == "__main__":

    asyncio.run(main())
```

**Note:** `example.com` is a placeholder, not an embedding API. The example demonstrates concurrency structure; replace the URL and request format with your embedding provider's API.

Also, this example creates 1,000 tasks at once. The semaphore limits active requests, but it doesn't limit the number of waiting tasks.

For 100,000 or one million chunks, we should use bounded batches.

---

# 7. Better implementation: Batch embedding requests

Instead of creating all embedding tasks simultaneously, process chunks in smaller batches.

For example:

```
Total chunks = 1,000,000

Embedding batch size = 100

Total batches = 10,000
```

The process becomes:

```
                 All Chunks
                      |
                      v
                Batch Generator
                      |
          ┌───────────┼───────────┐
          v           v           v
        Batch 1     Batch 2     Batch 3
          |           |           |
          v           v           v
      Embedding   Embedding   Embedding
          |           |           |
          v           v           v
       Vector DB   Vector DB   Vector DB
```

Let's implement a more practical example.

### Improved runnable embedding implementation

Create `embedding_pipeline.py`:

```
import asyncio
import random
from itertools import islice

import httpx


BATCH_SIZE = 100
MAX_CONCURRENT_REQUESTS = 10
MAX_RETRIES = 3

API_URL = "https://example.com/embeddings"

semaphore = asyncio.Semaphore(
    MAX_CONCURRENT_REQUESTS
)


def load_chunks(total_chunks):

    for i in range(total_chunks):

        yield {
            "id": f"chunk-{i}",
            "text": f"This is sample text for chunk {i}"
        }


def batch_generator(iterable, batch_size):

    iterator = iter(iterable)

    while True:

        batch = list(
            islice(iterator, batch_size)
        )

        if not batch:
            break

        yield batch


async def generate_embedding(client, chunk):

    async with semaphore:

        for attempt in range(MAX_RETRIES):

            try:

                response = await client.post(
                    API_URL,
                    json={
                        "input": chunk["text"]
                    }
                )

                response.raise_for_status()

                return {
                    "id": chunk["id"],
                    "embedding": response.json()
                }

            except httpx.HTTPStatusError as error:

                if error.response.status_code == 429:

                    if attempt == MAX_RETRIES - 1:
                        raise

                    retry_after = error.response.headers.get(
                        "Retry-After"
                    )

                    delay = (
                        float(retry_after)
                        if retry_after
                        else min(2 ** attempt, 30)
                        + random.uniform(0, 1)
                    )

                    await asyncio.sleep(delay)

                else:
                    raise

    raise RuntimeError("Embedding generation failed")


async def process_batch(client, batch):

    tasks = [
        generate_embedding(client, chunk)
        for chunk in batch
    ]

    return await asyncio.gather(*tasks)


async def main():

    chunks = load_chunks(1000)

    async with httpx.AsyncClient(
        timeout=60.0
    ) as client:

        for batch_number, batch in enumerate(
            batch_generator(chunks, BATCH_SIZE),
            start=1
        ):

            embeddings = await process_batch(
                client,
                batch
            )

            print(
                f"Batch {batch_number} completed. "
                f"Embeddings: {len(embeddings)}"
            )

            # Insert embeddings into Vector DB here.
            # await vector_db.insert(embeddings)


if __name__ == "__main__":

    asyncio.run(main())
```

Again, replace the placeholder API endpoint and adapt the response parsing to your provider.

### Understand the concurrency

We configured:

```
BATCH_SIZE = 100

MAX_CONCURRENT_REQUESTS = 10
```

This means:

- We take 100 chunks.
- We create 100 embedding tasks.
- At most 10 requests execute simultaneously.
- The remaining tasks wait for a semaphore slot.
- We wait for the batch to complete.
- Then we move to the next batch.

Conceptually:

```
Batch 1: 100 chunks

Request 1-10    → Running
Request 11-20   → Waiting

Request 1 finishes
Request 11      → Starts

Request 2 finishes
Request 12      → Starts

...

All 100 complete
        |
        v
Batch 2 starts
```

**Important:** A semaphore controls concurrent requests, not requests per minute or tokens per minute. Real production systems should enforce both concurrency and provider-specific rate limits.

---

# 8. An even better optimization: Use the embedding API's native batch support

This is something worth mentioning in a senior-level interview.

Many embedding APIs allow multiple text inputs in a single HTTP request.

Instead of:

```
100 chunks
    |
    v
100 HTTP requests
```

You can potentially do:

```
100 chunks
    |
    v
1 HTTP request
    |
    v
100 embeddings
```

For example, conceptually:

```
response = await client.post(
    API_URL,
    json={
        "input": [
            chunk["text"]
            for chunk in batch
        ]
    }
)
```

The provider returns multiple embeddings.

### Benefits

1. Fewer HTTP requests.
2. Lower network overhead.
3. Better throughput.
4. Easier request-level rate-limit management.

However, batch sizes must respect the provider's maximum input count, token limits, payload size, and rate limits.

You should also understand that a batch containing 100 chunks may have very different token consumption from another batch containing 100 chunks.

Therefore, production batching should often consider **token count**, not just the number of chunks.

---

# 9. Solution 5: Batch insertion into the Vector Database

Generating embeddings isn't the final step.

Suppose you have:

```
1,000,000 embeddings
```

A naive implementation might insert them one by one:

```
for embedding in embeddings:

    vector_db.insert(
        embedding
    )
```

This creates unnecessary network overhead.

Instead, use batch insertion.

```
await vector_db.upsert(
    vectors=embedding_batch
)
```

The architecture:

```
             Embedding Generation
                      |
                      v
               100 Embeddings
                      |
                      v
                Vector DB
                  Upsert
                      |
                      v
               Next 100 Embeddings
                      |
                      v
                Vector DB
                  Upsert
```

The actual optimal batch size depends on:

- Vector dimensions.
- Metadata size.
- Database limits.
- Network payload limits.
- Database indexing performance.
- Available memory.

### Important: Don't accumulate all embeddings

Avoid:

```
all_embeddings = []

for batch in batches:

    embeddings = await generate(batch)

    all_embeddings.extend(embeddings)

await vector_db.insert(all_embeddings)
```

This defeats the purpose of memory optimization.

Instead:

```
for batch in batches:

    embeddings = await generate(batch)

    await vector_db.upsert(embeddings)

    del embeddings
```

This allows completed batches to be released for garbage collection when no references remain.

---

# 10. Put everything together: Complete RAG ingestion architecture

Now let's combine the concepts.

```
                    100,000 Documents
                           |
                           v
                    Document Generator
                           |
                           v
                    Batch Generator
                           |
                           v
                   Document Batch (100)
                           |
                           v
                   Multiprocessing Pool
                           |
                           v
                     Text Chunking
                           |
                           v
                     Chunk Batches
                           |
                           v
                   Async Embedding
                           |
                     Semaphore
                           |
                           v
                    Embedding API
                           |
                           v
                     Embeddings
                           |
                           v
                    Vector DB Batch
                           |
                           v
                       Upsert
                           |
                           v
                    Next Document Batch
```

Let's understand the responsibilities:

| Component              | Responsibility                                      |
| ---------------------- | --------------------------------------------------- |
| Generator              | Reads documents without loading everything into RAM |
| Batch generator        | Controls how many documents are processed together  |
| Multiprocessing        | Handles CPU-intensive text processing               |
| Async HTTP client      | Handles non-blocking embedding API requests         |
| Semaphore              | Limits simultaneous embedding requests              |
| Retry mechanism        | Handles temporary API failures and HTTP 429         |
| Vector DB batch upsert | Reduces insertion overhead                          |
| Checkpointing          | Prevents unnecessary reprocessing after failures    |

# 11. Important production consideration: Checkpointing

Imagine your script has processed:

```
Total documents = 100,000

Successfully processed = 75,000

Remaining = 25,000
```

Suddenly, your server crashes.

Without checkpointing, you might have to start from the beginning.

That's not acceptable for large-scale ingestion.

Maintain processing status in a database.

For example:

| Document ID | Parsing | Chunking | Embedding  | Vector DB |
| ----------- | ------- | -------- | ---------- | --------- |
| doc-001     | Done    | Done     | Done       | Done      |
| doc-002     | Done    | Done     | Done       | Done      |
| doc-003     | Done    | Done     | Processing | Pending   |
| doc-004     | Done    | Done     | Pending    | Pending   |
| doc-005     | Done    | Failed   | Pending    | Pending   |

You can maintain this information in PostgreSQL.

Example:

```
CREATE TABLE document_jobs (
    document_id VARCHAR(100) PRIMARY KEY,
    parsing_status VARCHAR(20),
    chunking_status VARCHAR(20),
    embedding_status VARCHAR(20),
    indexing_status VARCHAR(20),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

When restarting:

```
SELECT document_id
FROM document_jobs
WHERE indexing_status != 'COMPLETED';
```

You can resume incomplete work.

### Another important consideration: Idempotency

Suppose a document was successfully inserted into the Vector Database, but your application crashed before updating PostgreSQL.

When you restart, that document might be processed again.

To prevent duplicate vectors, use deterministic vector IDs.

For example:

```
vector_id = f"{document_id}_{chunk_index}"
```

Use an upsert operation instead of blindly inserting duplicate records.

---

# 12. How would I optimize the entire pipeline further?

There is another architectural improvement worth understanding.

So far, we've processed stages in batches:

```
Parse Batch 1
    ↓
Chunk Batch 1
    ↓
Embed Batch 1
    ↓
Store Batch 1
    ↓
Parse Batch 2
```

This means we wait for the entire batch to finish before starting the next stage.

We can improve throughput using a **producer-consumer architecture with bounded queues**.

### How it works

```
                Document Loader
                      |
                      v
                Parse Workers
                      |
                      v
                Parse Queue
                      |
                      v
                Chunk Workers
                      |
                      v
                Embedding Queue
                      |
                      v
               Embedding Workers
                      |
                      v
                Vector DB Queue
                      |
                      v
                Vector DB Workers
```

Now different stages can work simultaneously.

For example:

```
Time →

Parsing:    Batch 1 | Batch 2 | Batch 3 | Batch 4

Chunking:          Batch 1 | Batch 2 | Batch 3

Embedding:                 Batch 1 | Batch 2

Storage:                           Batch 1 | Batch 2
```

While the embedding workers process Batch 1, the parsing workers can already process Batch 3.

### Why bounded queues?

Suppose parsing is much faster than embedding.

Without limits:

```
Parsing
   |
   v
Millions of chunks accumulated in memory
   |
   v
Embedding
```

With bounded queues:

```
parse_queue = asyncio.Queue(maxsize=100)

embedding_queue = asyncio.Queue(maxsize=200)
```

If the embedding queue becomes full, upstream producers must wait until consumers make space.

This is called **backpressure**.

It prevents one stage from overwhelming another.

---

# 13. How do I handle rate limits properly?

Let's say your embedding provider has these limits:

```
Requests per minute = 300

Tokens per minute = 100,000

Maximum concurrent requests = 20
```

Using only:

```
asyncio.Semaphore(20)
```

is insufficient.

Why?

Because you could send 20 requests every second.

That would be:

```
20 × 60 = 1,200 requests/minute
```

You would exceed the 300 requests-per-minute limit.

You need multiple controls:

| Control             | Purpose                                        |
| ------------------- | ---------------------------------------------- |
| Semaphore           | Limits concurrent requests                     |
| Rate limiter        | Limits requests per time interval              |
| Token limiter       | Limits tokens submitted per time interval      |
| Exponential backoff | Handles temporary failures                     |
| Retry-After         | Respects provider-specified retry delays       |
| Batch sizing        | Controls request payload and token consumption |

For production, libraries such as `aiolimiter` can help implement rate limiting.

You should also implement retries for transient failures such as:

- HTTP 429
- HTTP 500
- HTTP 502
- HTTP 503
- HTTP 504
- Network timeouts

Don't retry every exception indiscriminately. Authentication errors, invalid inputs, and other permanent failures need different handling.

---

# 14. What would the actual production architecture look like?

For 100,000 large documents, I'd consider the following:

```
                  DOCUMENT STORAGE
                   (S3 / Blob)
                        |
                        v
                 Document Metadata
                     (Postgres)
                        |
                        v
                 Document Iterator
                        |
                        v
                 Bounded Task Queue
                        |
                        v
              MULTIPROCESSING WORKERS
                        |
                        v
                  PDF PARSING
                        |
                        v
                  TEXT CHUNKING
                        |
                        v
                 Chunk Processing
                        |
                        v
                 EMBEDDING SERVICE
                        |
              ┌─────────┴─────────┐
              |                   |
              v                   v
         Semaphore            Rate Limiter
              |                   |
              └─────────┬─────────┘
                        |
                        v
                ASYNC EMBEDDING API
                        |
                        v
                   EMBEDDINGS
                        |
                        v
                 BATCH UPSERT
                        |
                        v
                  VECTOR DATABASE
                        |
                        v
                UPDATE CHECKPOINT
```

I'd also consider these improvements:

1. Store intermediate parsed text or chunks in object storage rather than keeping everything in RAM.
2. Use a dedicated embedding service or provider batch API for large-scale workloads.
3. Use bounded queues to apply backpressure.
4. Use deterministic vector IDs to make retries safe.
5. Track document and chunk processing status.
6. Monitor processing throughput, memory, CPU, API latency, token consumption, and failure rates.

---

# 15. Common interview follow-up questions

### Q1. Why use generators instead of lists?

**Answer:** Generators produce elements lazily, avoiding the need to load the entire dataset into memory. This is particularly useful when processing hundreds of thousands or millions of documents.

### Q2. Why use multiprocessing instead of multithreading for chunking?

**Answer:** Text chunking and complex text processing can be CPU-intensive. Multiprocessing allows execution across multiple CPU cores because each process has its own Python interpreter and GIL.

### Q3. Why use asyncio for embedding generation?

**Answer:** Embedding generation through an external API is I/O-bound. Async HTTP requests allow multiple embedding requests to remain in flight without blocking the event loop.

### Q4. Why use asyncio.Semaphore?

**Answer:** It limits the number of concurrent embedding requests and prevents overwhelming the external API or exhausting local resources.

### Q5. Does Semaphore prevent HTTP 429?

**Answer:** Not necessarily. Semaphore controls concurrency, whereas HTTP 429 can be caused by request-per-minute or token-per-minute limits. We need rate limiting and token-based throttling as well.

### Q6. Why not use asyncio.gather() for one million chunks?

**Answer:** Creating one million tasks simultaneously can consume substantial memory and scheduling resources. I would process chunks in bounded batches or use a bounded producer-consumer architecture.

### Q7. What happens if embedding generation fails for 100 chunks?

**Answer:** I would retry transient failures with exponential backoff, respect the provider's Retry-After header, and persist processing status. Successfully processed chunks shouldn't need to be regenerated.

### Q8. How do you prevent duplicate vectors?

**Answer:** I use deterministic vector IDs based on document ID and chunk index, along with upsert operations.

### Q9. How do you identify the bottleneck?

**Answer:** I monitor throughput and processing latency at every stage. If parsing produces 1,000 chunks per minute but embedding processes only 200, embedding is the bottleneck. I would investigate provider limits, batch sizing, concurrency, and network latency before increasing workers.

### Q10. Would you use Celery or asyncio?

**Answer:** They solve different problems. Celery distributes background jobs across worker processes or machines. Asyncio efficiently handles concurrent I/O within an application or worker. They can also be used together.

---

# 16. Important comparison: Which Python feature should I use?

| Requirement                     | Recommended approach       |
| ------------------------------- | -------------------------- |
| Read 100,000 documents          | Generators / Iterators     |
| Process documents in groups     | Batch processing           |
| CPU-intensive PDF processing    | Multiprocessing            |
| CPU-intensive text chunking     | Multiprocessing            |
| Call embedding API              | Async HTTP (`httpx`)       |
| Limit simultaneous API requests | `asyncio.Semaphore`        |
| Limit requests per minute       | Rate limiter               |
| Handle HTTP 429                 | Exponential backoff        |
| Insert vectors efficiently      | Batch upsert               |
| Prevent memory accumulation     | Bounded queues             |
| Resume after failure            | Checkpointing              |
| Prevent duplicate vectors       | Deterministic IDs + upsert |
| Scale across machines           | Distributed workers        |

---

# 17. Interview-ready answer

If the interviewer asks:

**"You need to process 100,000 large documents, generate vector embeddings, and ingest them into a Vector Database. How do you design this Python script to optimize memory and throughput?"**

I'd answer:

> "I would design it as a streaming, batch-oriented ingestion pipeline rather than loading all documents into memory.
>
> First, I'd use generators or iterators to read documents incrementally from object storage. I'd process them in configurable batches to control memory consumption.
>
> For CPU-intensive operations such as PDF parsing, text cleaning, and chunking, I'd use multiprocessing to take advantage of multiple CPU cores and avoid GIL limitations.
>
> For embedding generation, I'd use an asynchronous HTTP client such as httpx. I'd process embedding requests concurrently using asyncio, but control concurrency through semaphores. I'd also implement request-per-minute and token-per-minute rate limiting, with exponential backoff for HTTP 429 and transient failures.
>
> I'd generate embeddings in batches and use batch upsert operations to insert them into the Vector Database instead of inserting vectors individually.
>
> Finally, I'd implement checkpointing, retries, idempotent vector IDs, and bounded producer-consumer queues to prevent memory accumulation and allow the pipeline to resume after failures.
>
> If throughput requirements are very high, I'd separate parsing, embedding, and vector insertion into independently scalable worker services."

---

## 18. Final mental model

Remember these five concepts:

```
1. MEMORY OPTIMIZATION
   Generators + Iterators + Batching

2. CPU OPTIMIZATION
   Multiprocessing

3. NETWORK OPTIMIZATION
   Asyncio + httpx + Semaphore

4. API RATE-LIMIT MANAGEMENT
   Rate Limiter + Retry + Backoff

5. DATABASE OPTIMIZATION
   Batch Upsert + Checkpointing
```

**One important senior-level insight:**

Don't try to maximize concurrency everywhere.

For example:

- Too many parsing processes can exhaust RAM.
- Too many embedding requests can trigger HTTP 429.
- Too many vector insertions can overload the database.
- Too many queued chunks can consume memory.

The goal is to **balance the throughput of every pipeline stage while maintaining bounded memory consumption**.

That's what makes a large-scale RAG ingestion pipeline production-ready.
