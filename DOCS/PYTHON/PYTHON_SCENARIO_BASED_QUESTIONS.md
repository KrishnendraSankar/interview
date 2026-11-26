# Chapter 4: Python – Real-World Coding & Debugging Scenarios

These questions will follow the same approach as your React example. You'll be given code that looks reasonable at first glance but contains a subtle bug, design flaw, performance issue, or concurrency problem.

For each question, the expected analysis will cover:

1. **What is wrong with the code?**
2. **Why does the issue happen?**
3. **How can it be fixed?**
4. **What Python concept or backend principle is being tested?**

The scenarios will be oriented toward practical backend development, not LeetCode-style algorithms.

---

# Scenario 1: The API Is Returning Previously Added Data

## Problem

Analyze the following Python code and explain:

1. What is wrong with the code?
2. Why does the issue happen?
3. How can it be fixed?
4. What Python concept is being tested here?

```
def get_user_data(user_id, cache={}):
    if user_id not in cache:
        cache[user_id] = fetch_user_from_db(user_id)

    return cache[user_id]
```

Imagine this function is used in a backend application to fetch user data.

## Ideal Interview Answer

### 1. What is wrong with the code?

The function uses a mutable dictionary as a default argument. The dictionary is shared across all function calls, which means the function maintains state between invocations.

This can result in stale data, unexpected behavior, and potentially unbounded memory growth if the cache keeps storing new users.

Additionally, this cache has no expiration or invalidation mechanism, so updated database values may never be fetched again.

### 2. Why does the issue happen?

Python evaluates default argument values only once, when the function is defined, not every time the function is called.

Therefore, every invocation of `get_user_data()` uses the same dictionary instance unless a different cache is explicitly passed.

### 3. How can it be fixed?

If the intention is simply to use a cache, the cache should be managed explicitly rather than relying on a mutable default argument.

```
def get_user_data(user_id, cache=None):
    if cache is None:
        cache = {}

    if user_id not in cache:
        cache[user_id] = fetch_user_from_db(user_id)

    return cache[user_id]
```

However, this version doesn't retain the cache between calls unless the same dictionary is explicitly passed.

For a persistent application-level cache, I would use an explicitly managed cache, such as Redis or a bounded in-memory cache with an appropriate expiration strategy.

### 4. What Python concept is being tested?

- Mutable default arguments.
- Function argument evaluation.
- State management.
- Cache design.
- Cache invalidation.

---

# Scenario 2: The FastAPI Endpoint Is Slow Despite Using `async`

## Problem

Analyze the following FastAPI endpoint and explain:

1. What is wrong with the code?
2. Why does the issue happen?
3. How can it be fixed?
4. What Python and backend concepts are being tested here?

```
import time
from fastapi import FastAPI

app = FastAPI()


@app.get("/users")
async def get_users():
    time.sleep(5)

    return {"users": ["John", "Alice", "Bob"]}
```

Imagine this API is deployed and multiple users are accessing it simultaneously.

## Ideal Interview Answer

### 1. What is wrong with the code?

The endpoint is declared as `async`, but it uses `time.sleep()`, which is a blocking operation.

This blocks the event loop thread during the sleep. As a result, other coroutines running on that event loop cannot make progress while this operation is blocking.

Therefore, declaring a function as `async` doesn't automatically make it non-blocking.

### 2. Why does the issue happen?

FastAPI uses an asynchronous execution model when handling `async` endpoints.

The event loop is responsible for scheduling coroutines. When a coroutine reaches an awaitable operation that suspends execution, the event loop can execute other tasks.

However, `time.sleep()` doesn't yield control to the event loop. It blocks the thread itself.

If several requests are handled by the same event loop, their processing can be delayed.

### 3. How can it be fixed?

If the operation is simulated waiting or actual asynchronous I/O, use `asyncio.sleep()`.

```
import asyncio
from fastapi import FastAPI

app = FastAPI()


@app.get("/users")
async def get_users():
    await asyncio.sleep(5)

    return {"users": ["John", "Alice", "Bob"]}
```

Now, while one request is waiting, the event loop can process other requests.

If the operation involves a blocking library that cannot be converted to asynchronous execution, it may be appropriate to run it in a thread pool or use a synchronous endpoint, depending on the workload and design.

### 4. What Python and backend concepts are being tested?

- AsyncIO.
- Event loop.
- Blocking vs non-blocking operations.
- Coroutine scheduling.
- I/O-bound workloads.
- FastAPI concurrency.

---

# Scenario 3: The API Is Creating Duplicate Orders

## Problem

Analyze the following code and explain:

1. What is wrong with the code?
2. Why does the issue happen?
3. How can it be fixed?
4. What backend concept is being tested here?

```
orders = []


def create_order(user_id, product_id):
    order = {
        "user_id": user_id,
        "product_id": product_id
    }

    orders.append(order)

    return order
```

Imagine this function is called when a user submits an order. The frontend sometimes retries the request because of a timeout.

## Ideal Interview Answer

### 1. What is wrong with the code?

The function creates a new order every time it is invoked without checking whether the same logical request has already been processed.

If the client retries a request because it didn't receive a response, the backend may create duplicate orders.

This is especially problematic in payment processing and order creation workflows.

### 2. Why does the issue happen?

HTTP requests can be retried because of network failures, timeouts, client-side retry logic, or intermediary infrastructure.

The server may successfully process the original request, but the client may not receive the response.

If the client retries, the backend treats it as a completely new request.

The backend cannot assume that every request will arrive only once.

### 3. How can it be fixed?

A common solution is to implement **idempotency** using an idempotency key.

The client sends a unique key for a logical operation. The backend stores that key along with the operation's result.

If the same key is received again, the backend returns the previously stored result instead of creating a new order.

A simplified in-memory implementation:

```
orders = {}
processed_requests = {}


def create_order(user_id, product_id, idempotency_key):

    if idempotency_key in processed_requests:
        return processed_requests[idempotency_key]

    order = {
        "user_id": user_id,
        "product_id": product_id,
        "order_id": len(orders) + 1
    }

    orders[order["order_id"]] = order

    processed_requests[idempotency_key] = order

    return order
```

This demonstrates the basic idea, but it isn't production-safe.

In a production system, the idempotency key and order creation should be handled atomically using a database transaction and an appropriate unique constraint.

An in-memory dictionary cannot reliably handle concurrent requests across multiple processes or application instances.

### 4. What backend concept is being tested?

- Idempotency.
- HTTP request retries.
- Distributed systems.
- Database transactions.
- Race conditions.
- Duplicate request handling.

---

# Scenario 4: The Background Task Is Losing Data

## Problem

Analyze the following Python code and explain:

1. What is wrong with the code?
2. Why does the issue happen?
3. How can it be fixed?
4. What Python and backend concepts are being tested here?

```
import asyncio

async def process_order(order_id):
    await asyncio.sleep(2)
    print(f"Order {order_id} processed")


async def create_order(order_id):
    asyncio.create_task(process_order(order_id))

    return {"order_id": order_id, "status": "created"}
```

Imagine this function is called from a FastAPI endpoint.

## Ideal Interview Answer

### 1. What is wrong with the code?

The function launches a background coroutine using `asyncio.create_task()` but doesn't retain the task reference, monitor its execution, or handle failures.

The task is scheduled to run in the event loop, but the application has no mechanism to track its completion or guarantee that its execution will be managed properly.

If the application process shuts down, the task may be interrupted.

If the task raises an exception, the application may not handle it appropriately.

This approach is also unsuitable for critical business operations that must survive application restarts.

### 2. Why does the issue happen?

`asyncio.create_task()` schedules a coroutine to run concurrently within the current event loop.

However, it doesn't create a durable job or guarantee execution after the process terminates.

The task exists only within the application's runtime.

If the process crashes, restarts, or shuts down, the task is lost.

### 3. How can it be fixed?

For lightweight tasks that don't need durable execution, FastAPI provides `BackgroundTasks`.

```
from fastapi import FastAPI, BackgroundTasks
import asyncio

app = FastAPI()


async def process_order(order_id):
    await asyncio.sleep(2)
    print(f"Order {order_id} processed")


@app.post("/orders")
async def create_order(
    order_id: int,
    background_tasks: BackgroundTasks
):
    background_tasks.add_task(process_order, order_id)

    return {
        "order_id": order_id,
        "status": "created"
    }
```

FastAPI executes the background task after sending the response.

However, for critical or long-running operations, I would use a durable task queue such as Celery with a message broker.

This provides better reliability through persistent job handling, retries, worker management, and monitoring.

### 4. What Python and backend concepts are being tested?

- AsyncIO task management.
- `asyncio.create_task()`.
- Background execution.
- FastAPI BackgroundTasks.
- Process lifecycle.
- Durable job processing.
- Celery and message queues.

---

# Scenario 5: The API Is Returning an Incorrect Result During Concurrent Requests

## Problem

Analyze the following code and explain:

1. What is wrong with the code?
2. Why does the issue happen?
3. How can it be fixed?
4. What Python and backend concepts are being tested here?

```
import asyncio
from fastapi import FastAPI

app = FastAPI()

counter = 0


@app.get("/increment")
async def increment_counter():

    global counter

    current_value = counter

    await asyncio.sleep(0)

    counter = current_value + 1

    return {"counter": counter}
```

Imagine multiple requests are calling this endpoint concurrently.

## Ideal Interview Answer

### 1. What is wrong with the code?

The code contains a race condition.

Multiple requests can read the same value of `counter`, suspend execution, and then update the counter using that previously read value.

As a result, some increments may be lost.

### 2. Why does the issue happen?

Consider two concurrent requests:

```
Request A reads counter = 10

Request B reads counter = 10

Request A resumes and sets counter = 11

Request B resumes and sets counter = 11
```

The counter should have become `12`, but it becomes `11`.

The problem occurs because reading, waiting, and updating are not treated as one atomic operation.

In this example, `await asyncio.sleep(0)` explicitly allows other tasks to run, exposing the race condition.

### 3. How can it be fixed?

For shared state within a single event loop, an `asyncio.Lock` can protect the critical section.

```
import asyncio
from fastapi import FastAPI

app = FastAPI()

counter = 0
counter_lock = asyncio.Lock()


@app.get("/increment")
async def increment_counter():

    global counter

    async with counter_lock:
        counter += 1

        return {"counter": counter}
```

The lock ensures that only one coroutine at a time executes the protected section.

However, this lock only protects shared state within the relevant process/event loop. It does not coordinate across multiple worker processes or application instances.

For production applications, shared counters should generally be stored in a system that supports atomic operations, such as Redis or a database.

### 4. What Python and backend concepts are being tested?

- Race conditions.
- Shared mutable state.
- AsyncIO concurrency.
- Locks.
- Atomic operations.
- Multi-process deployment.
- Distributed synchronization.

---

# Scenario 6: The API Is Processing a Large File and Running Out of Memory

## Problem

Analyze the following code and explain:

1. What is wrong with the code?
2. Why does the issue happen?
3. How can it be fixed?
4. What Python and backend concepts are being tested here?

```
def process_file(file_path):

    with open(file_path, "r") as file:
        data = file.readlines()

    for line in data:
        process_line(line)
```

Imagine this function is used to process a file containing several gigabytes of data.

## Ideal Interview Answer

### 1. What is wrong with the code?

The function reads the entire file into memory using `readlines()` before processing it.

For very large files, this can consume a significant amount of memory and potentially cause the application to run out of memory.

### 2. Why does the issue happen?

`readlines()` creates a list containing all the lines from the file.

Therefore, the memory requirement increases with the size of the file.

If the file is several gigabytes, the application may require substantially more memory than the file's size because Python also stores the list and individual string objects.

### 3. How can it be fixed?

The file should be processed incrementally.

```
def process_file(file_path):

    with open(file_path, "r") as file:
        for line in file:
            process_line(line)
```

Files are iterable in Python. Iterating over the file reads lines incrementally rather than loading the entire file into memory.

For large backend file-processing workflows, I would also consider:

- Streaming uploads and downloads.
- Chunk-based processing.
- Background workers.
- Bounded queues when processing data concurrently.
- Appropriate error handling and retry mechanisms.

### 4. What Python and backend concepts are being tested?

- Iterators.
- Memory management.
- File handling.
- Streaming.
- Generators.
- Large-data processing.

---

# Scenario 7: The API Is Calling a Third-Party Service but Has No Timeout

## Problem

Analyze the following code and explain:

1. What is wrong with the code?
2. Why does the issue happen?
3. How can it be fixed?
4. What Python and backend concepts are being tested here?

```
import requests
from fastapi import FastAPI

app = FastAPI()


@app.get("/external-data")
async def get_external_data():

    response = requests.get(
        "https://external-service.com/api/data"
    )

    return response.json()
```

Imagine the third-party service occasionally takes 30 seconds or longer to respond.

## Ideal Interview Answer

### 1. What is wrong with the code?

There are two major issues.

First, `requests.get()` is a blocking operation being executed inside an asynchronous endpoint. It blocks the event loop while waiting for the external service.

Second, the request doesn't specify a timeout. If the external service becomes unresponsive, the application may wait much longer than expected.

This can negatively affect the responsiveness and throughput of the API.

### 2. Why does the issue happen?

The `requests` library is synchronous.

Even though the endpoint is declared as `async`, the HTTP request doesn't yield control to the event loop.

While the request is waiting for a response, the event loop thread is blocked.

Without a timeout, the operation may wait for an excessively long period depending on network behavior.

### 3. How can it be fixed?

Use an asynchronous HTTP client such as `httpx.AsyncClient` with appropriate timeouts.

```
import httpx
from fastapi import FastAPI

app = FastAPI()


@app.get("/external-data")
async def get_external_data():

    timeout = httpx.Timeout(10.0)

    async with httpx.AsyncClient(timeout=timeout) as client:
        response = await client.get(
            "https://external-service.com/api/data"
        )

        response.raise_for_status()

        return response.json()
```

In a production application, I would also consider:

- Retry policies with exponential backoff.
- Circuit breakers.
- Connection pooling.
- Structured logging.
- Error handling for network failures.
- Limiting retries to avoid overwhelming the external service.

Retries should be applied carefully, especially when the operation is not idempotent.

### 4. What Python and backend concepts are being tested?

- AsyncIO.
- Blocking vs non-blocking HTTP clients.
- HTTP timeouts.
- External service integration.
- Resilience patterns.
- Circuit breakers.
- Retry strategies.

---

# Scenario 8: The API Is Exposing Internal Exception Details

## Problem

Analyze the following code and explain:

1. What is wrong with the code?
2. Why does the issue happen?
3. How can it be fixed?
4. What Python and backend concepts are being tested here?

```
from fastapi import FastAPI

app = FastAPI()


@app.get("/users/{user_id}")
async def get_user(user_id: int):

    try:
        return fetch_user(user_id)

    except Exception as exc:
        return {
            "error": str(exc)
        }
```

Imagine `fetch_user()` interacts with a database.

## Ideal Interview Answer

### 1. What is wrong with the code?

The endpoint catches every exception and returns the exception message directly to the client.

This can expose internal information such as database errors, implementation details, file paths, or other sensitive information.

Additionally, the API returns an HTTP 200 status code by default even when an error occurs, which incorrectly indicates that the request was successful.

### 2. Why does the issue happen?

The code catches all exceptions, including unexpected programming errors, and converts them into normal response data.

FastAPI doesn't automatically treat a returned dictionary containing an `"error"` key as an error response.

Since no error status code is specified, the endpoint normally returns a successful HTTP response.

### 3. How can it be fixed?

Expected exceptions should be handled explicitly, while unexpected exceptions should be logged and converted into a generic server error response.

```
import logging

from fastapi import FastAPI, HTTPException

app = FastAPI()

logger = logging.getLogger(__name__)


@app.get("/users/{user_id}")
async def get_user(user_id: int):

    try:
        user = fetch_user(user_id)

        if user is None:
            raise HTTPException(
                status_code=404,
                detail="User not found"
            )

        return user

    except HTTPException:
        raise

    except Exception:
        logger.exception(
            "Unexpected error while fetching user"
        )

        raise HTTPException(
            status_code=500,
            detail="Internal server error"
        )
```

In production, I would also use centralized exception handlers to maintain consistent error responses across the application.

### 4. What Python and backend concepts are being tested?

- Exception handling.
- Exception propagation.
- FastAPI `HTTPException`.
- HTTP status codes.
- Centralized exception handling.
- Logging.
- Security.
- Error response design.

---

## Concepts Covered in This Coding Round

| Scenario                                    | Main Concepts                                         |
| ------------------------------------------- | ----------------------------------------------------- |
| API returning previously added data         | Mutable default arguments, caching, state management  |
| FastAPI endpoint is slow                    | AsyncIO, event loop, blocking operations              |
| Duplicate orders                            | Idempotency, retries, transactions                    |
| Background task losing data                 | Async task management, background workers, durability |
| Incorrect result during concurrent requests | Race conditions, locks, shared state                  |
| Large file causing memory issues            | Iterators, generators, streaming, memory management   |
| Third-party service without timeout         | Async HTTP, timeout, resilience                       |
| API exposing exception details              | Exception handling, logging, security                 |

---

This type of coding round is particularly valuable for a **Senior Python Backend Developer** interview because interviewers often give you existing code and ask you to debug, improve, or redesign it rather than asking you to write a solution from scratch.

# Chapter 5: Concurrency & Async Programming – Scenario-Based Interview Questions

This chapter focuses on real-world Python backend scenarios involving `asyncio`, concurrency, threading, multiprocessing, task management, race conditions, and performance issues commonly encountered in FastAPI-based applications.

---

## Question 1: Why is an Async FastAPI Endpoint Behaving Like a Synchronous Endpoint?

### Scenario

You are working on a FastAPI application. An endpoint is declared as `async`, but under load, requests are processed slowly.

```
from fastapi import FastAPI
import time

app = FastAPI()

@app.get("/report")
async def generate_report():
    time.sleep(5)
    return {"message": "Report generated"}
```

When multiple requests hit this endpoint simultaneously, the application becomes unresponsive.

### What is wrong?

- The endpoint is declared `async`, but `time.sleep()` is a blocking operation.
- `time.sleep()` blocks the event loop thread.
- While the event loop is blocked, it cannot execute other coroutines on that event loop.
- Consequently, even unrelated async endpoints may experience delays.

### Ideal Interview Answer

Declaring a function as `async` does not automatically make its execution non-blocking.

The problem is that `time.sleep()` is a synchronous blocking function. When it executes inside an async endpoint, it blocks the event loop.

I would replace it with `asyncio.sleep()` if the delay represents asynchronous waiting.

### Corrected Code

```
import asyncio
from fastapi import FastAPI

app = FastAPI()

@app.get("/report")
async def generate_report():
    await asyncio.sleep(5)
    return {"message": "Report generated"}
```

`asyncio.sleep()` suspends the current coroutine, allowing the event loop to process other tasks while waiting.

**Important:** If the blocking operation is a CPU-intensive calculation or a synchronous library call, simply replacing `time.sleep()` with `asyncio.sleep()` isn't the solution. The operation itself must be handled appropriately.

---

## Question 2: How Would You Handle a Blocking Third-Party Library in an Async Endpoint?

### Scenario

Your FastAPI application calls an external service using the `requests` library.

```
from fastapi import FastAPI
import requests

app = FastAPI()

@app.get("/user")
async def get_user():
    response = requests.get(
        "https://api.example.com/user"
    )
    return response.json()
```

The application receives many concurrent requests, but response times increase significantly.

### What is wrong?

- `requests.get()` is synchronous and blocking.
- It blocks the event loop while waiting for the external service.
- The `async` declaration does not make the `requests` library asynchronous.

### Ideal Interview Answer

I would first identify whether the external HTTP call is blocking the event loop.

Since `requests` is a synchronous HTTP client, it blocks execution while waiting for the response.

If the application is async-based, I would prefer an asynchronous HTTP client such as `httpx.AsyncClient`.

I would also configure connection pooling, timeouts, and appropriate exception handling.

### Corrected Code

```
from fastapi import FastAPI
import httpx

app = FastAPI()

@app.get("/user")
async def get_user():

    async with httpx.AsyncClient(
        timeout=10.0
    ) as client:

        response = await client.get(
            "https://api.example.com/user"
        )

        response.raise_for_status()

        return response.json()
```

### Production Improvement

Rather than creating a new HTTP client for every request, I would consider managing the HTTP client through application lifespan so that connections can be reused.

This helps reduce connection setup overhead and improves efficiency.

---

## Question 3: How Would You Handle CPU-Intensive Operations in FastAPI?

### Scenario

Your FastAPI application generates large reports involving complex calculations.

```
from fastapi import FastAPI

app = FastAPI()

def calculate_report():
    total = 0

    for i in range(10**8):
        total += i

    return total

@app.get("/report")
async def generate_report():
    result = calculate_report()
    return {"result": result}
```

The endpoint is async, but while the calculation is running, other requests handled by the same event loop become delayed.

### What is wrong?

- The calculation is CPU-intensive.
- It does not yield control to the event loop.
- The event loop cannot execute other coroutines until the calculation finishes.
- Async programming is primarily beneficial for concurrency involving waiting, such as I/O operations, rather than CPU-intensive computations.

### Ideal Interview Answer

I would not execute a long CPU-intensive computation directly inside an async endpoint because it blocks the event loop.

For CPU-intensive work, I would consider:

- `ProcessPoolExecutor` for CPU-bound computations that can run independently.
- Multiprocessing for parallel execution across CPU cores.
- A task queue such as Celery for long-running report generation.
- Separating the computation into another service if the workload is substantial.

For a relatively small computation that needs to run outside the event loop, I could use a process pool.

### Corrected Code

```
import asyncio
from concurrent.futures import ProcessPoolExecutor
from fastapi import FastAPI

app = FastAPI()

executor = ProcessPoolExecutor()

def calculate_report():
    total = 0

    for i in range(10**8):
        total += i

    return total

@app.get("/report")
async def generate_report():

    loop = asyncio.get_running_loop()

    result = await loop.run_in_executor(
        executor,
        calculate_report
    )

    return {"result": result}
```

### Important Consideration

For production applications, I would avoid treating an in-process executor as a solution for every long-running job.

If report generation is expensive, needs retries, must survive application restarts, or should not occupy API resources, I would move it to a dedicated background worker system.

---

## Question 4: Why Does `asyncio.gather()` Improve API Response Time?

### Scenario

An API needs to retrieve data from three independent external services.

```
import asyncio
import httpx

async def fetch_data(url):
    async with httpx.AsyncClient() as client:
        response = await client.get(url)
        return response.json()

async def get_dashboard():

    users = await fetch_data(
        "https://api.example.com/users"
    )

    orders = await fetch_data(
        "https://api.example.com/orders"
    )

    payments = await fetch_data(
        "https://api.example.com/payments"
    )

    return {
        "users": users,
        "orders": orders,
        "payments": payments
    }
```

Each external service takes approximately 2 seconds to respond.

The dashboard endpoint takes approximately 6 seconds to complete.

### What is wrong?

The three calls are independent, but they are executed sequentially.

The second call starts only after the first call completes, and the third starts only after the second call completes.

If each call takes approximately 2 seconds, the total waiting time is approximately:

\\[ 2 + 2 + 2 = 6\\text{ seconds} \\]

### Ideal Interview Answer

Since these external API calls are independent, I would execute them concurrently instead of sequentially.

I would use `asyncio.gather()` to schedule multiple coroutines and wait for their results.

This allows the event loop to switch between tasks while each external API call is waiting for its response.

### Corrected Code

```
import asyncio
import httpx

async def fetch_data(client, url):

    response = await client.get(url)

    response.raise_for_status()

    return response.json()

async def get_dashboard():

    async with httpx.AsyncClient(
        timeout=10.0
    ) as client:

        users, orders, payments = await asyncio.gather(
            fetch_data(
                client,
                "https://api.example.com/users"
            ),
            fetch_data(
                client,
                "https://api.example.com/orders"
            ),
            fetch_data(
                client,
                "https://api.example.com/payments"
            )
        )

    return {
        "users": users,
        "orders": orders,
        "payments": payments
    }
```

### Expected Improvement

Instead of waiting approximately 6 seconds, the endpoint may complete in approximately 2 seconds, assuming all services respond in roughly the same time and there are no additional bottlenecks.

The total time is now largely determined by the slowest call rather than the sum of all three calls.

**However:** `asyncio.gather()` does not guarantee that all calls will succeed. I would also consider how failures should be handled when one external service fails.

---

## Question 5: What Happens If One Coroutine Fails Inside `asyncio.gather()`?

### Scenario

Your API fetches data from three external services concurrently.

```
import asyncio

async def fetch_users():
    return {"users": 100}

async def fetch_orders():
    raise RuntimeError("Orders service unavailable")

async def fetch_payments():
    return {"payments": 50}

async def get_dashboard():

    results = await asyncio.gather(
        fetch_users(),
        fetch_orders(),
        fetch_payments()
    )

    return results
```

One service fails, and the dashboard endpoint returns an error.

### What is wrong?

The default behavior of `asyncio.gather()` is that an exception from one task is propagated to the caller.

When the exception is propagated, the caller receives the failure instead of the expected collection of results.

It does not automatically convert failed tasks into successful results.

### Ideal Interview Answer

By default, `asyncio.gather()` propagates an exception when one of the awaited tasks raises an exception.

If the business requirement is that the dashboard should still return partial data when one service fails, I can use `return_exceptions=True`.

This allows the results of successful tasks and exceptions from failed tasks to be returned together.

However, I would not blindly return exception objects to the client. I would process the results and apply the appropriate business logic.

### Corrected Code

```
import asyncio

async def fetch_users():
    return {"users": 100}

async def fetch_orders():
    raise RuntimeError("Orders service unavailable")

async def fetch_payments():
    return {"payments": 50}

async def get_dashboard():

    results = await asyncio.gather(
        fetch_users(),
        fetch_orders(),
        fetch_payments(),
        return_exceptions=True
    )

    users, orders, payments = results

    if isinstance(users, Exception):
        users = None

    if isinstance(orders, Exception):
        orders = None

    if isinstance(payments, Exception):
        payments = None

    return {
        "users": users,
        "orders": orders,
        "payments": payments
    }
```

### Production Consideration

I would decide whether partial results are acceptable based on business requirements.

For example:

- If the dashboard is allowed to display partial data, I would handle individual service failures.
- If all three services are mandatory, I would fail the request.
- I would log failures, apply timeouts, and consider circuit breakers or retry strategies for external services.

---

## Question 6: How Would You Prevent Too Many Concurrent API Calls?

### Scenario

Your API fetches information from 100 external services.

```
import asyncio

async def fetch_service(service_id):
    # Simulate external API call
    await asyncio.sleep(2)
    return service_id

async def fetch_all_services():

    tasks = [
        fetch_service(i)
        for i in range(100)
    ]

    results = await asyncio.gather(*tasks)

    return results
```

This implementation creates 100 concurrent tasks.

In production, the external service starts rejecting requests because of rate limits. Your application also consumes more resources than expected.

### What is wrong?

Although asynchronous execution allows concurrency, it does not mean that unlimited concurrency is desirable.

Creating too many concurrent tasks can result in:

- Excessive network connections.
- Increased memory consumption.
- External service rate-limit violations.
- Connection pool exhaustion.
- Increased pressure on downstream services.

### Ideal Interview Answer

I would introduce a concurrency limit using `asyncio.Semaphore`.

A semaphore restricts how many coroutines can execute a particular section of code concurrently.

For example, if I want a maximum of 10 concurrent requests, I would create a semaphore with a capacity of 10.

Each coroutine must acquire the semaphore before executing the protected operation.

### Corrected Code

```
import asyncio

semaphore = asyncio.Semaphore(10)

async def fetch_service(service_id):

    async with semaphore:

        await asyncio.sleep(2)

        return service_id

async def fetch_all_services():

    tasks = [
        fetch_service(i)
        for i in range(100)
    ]

    results = await asyncio.gather(*tasks)

    return results
```

### How It Works

- 100 tasks may be scheduled.
- Only 10 tasks can enter the semaphore-protected section simultaneously.
- When one task completes, another waiting task can enter.
- This limits concurrent execution without requiring the tasks to run sequentially.

### Production Consideration

I would also consider:

- Connection pool limits.
- External service rate limits.
- Timeouts.
- Retry behavior.
- Whether task creation itself should be bounded for extremely large workloads.

For very large workloads, I would avoid creating millions of tasks at once and would use a bounded producer-consumer pattern.

---

---

## Question 7: How Would You Handle a Race Condition in Async Code?

### Scenario

Your application maintains a shared in-memory counter.

```
import asyncio

counter = 0

async def increment_counter():

    global counter

    current_value = counter

    await asyncio.sleep(0)

    counter = current_value + 1

async def main():

    tasks = [
        increment_counter()
        for _ in range(100)
    ]

    await asyncio.gather(*tasks)

    print(counter)

asyncio.run(main())
```

You expect the counter to reach 100, but it may produce a much smaller value.

### What is wrong?

The increment operation is not atomic.

Each coroutine performs the following steps:

1. Reads the current counter.
2. Suspends execution.
3. Calculates the incremented value.
4. Writes the result back.

Multiple coroutines can read the same value before any of them writes the updated value.

Consequently, multiple increments may overwrite one another.

This is a race condition.

### Ideal Interview Answer

Even though asyncio executes coroutines on a single event loop thread in this scenario, race conditions can still occur when coroutines interleave execution at suspension points.

The increment operation consists of multiple steps, and another coroutine can execute between those steps.

I would protect the critical section using `asyncio.Lock`.

### Corrected Code

```
import asyncio

counter = 0

lock = asyncio.Lock()

async def increment_counter():

    global counter

    async with lock:

        current_value = counter

        await asyncio.sleep(0)

        counter = current_value + 1

async def main():

    tasks = [
        increment_counter()
        for _ in range(100)
    ]

    await asyncio.gather(*tasks)

    print(counter)

asyncio.run(main())
```

### Why Does `asyncio.Lock` Work?

The lock ensures that only one coroutine at a time executes the protected section.

Other coroutines must wait until the lock is released.

### Important Production Consideration

`asyncio.Lock` only protects access within the relevant process and event-loop context.

It does not protect shared state across multiple worker processes or multiple application instances.

If the counter represents business-critical data shared across instances, I would use a database transaction, atomic database operation, Redis atomic operation, or another distributed synchronization mechanism.

---

## Question 8: Why Shouldn't You Use `asyncio.Lock` to Protect Shared Data Across Multiple Processes?

### Scenario

Your FastAPI application runs with four worker processes.

Each process maintains an in-memory counter.

```
counter = 0
```

You use `asyncio.Lock` to protect increments within each worker.

However, the counter values across the workers are inconsistent.

### What is wrong?

Each worker process has its own memory space.

For example:

- Worker 1 has its own counter.
- Worker 2 has its own counter.
- Worker 3 has its own counter.
- Worker 4 has its own counter.

An `asyncio.Lock` created inside one worker is not shared with other worker processes.

Therefore, it cannot synchronize access to shared state across multiple processes.

### Ideal Interview Answer

An `asyncio.Lock` is designed to coordinate coroutines within an asyncio execution environment. It is not a distributed lock and does not synchronize independent worker processes.

In a multiprocess FastAPI deployment, in-memory variables are generally process-local.

If I need shared state across workers, I would move the state to an external shared system such as Redis or a database.

If the operation requires atomicity, I would use an atomic operation supported by that system.

For example, Redis provides atomic increment operations.

### Example Using Redis

```
from fastapi import FastAPI
import redis.asyncio as redis

app = FastAPI()

redis_client = redis.Redis(
    host="localhost",
    port=6379,
    decode_responses=True
)

@app.post("/increment")
async def increment_counter():

    value = await redis_client.incr("counter")

    return {"counter": value}
```

### Why Is This Better?

- The counter is stored outside the individual application processes.
- Multiple workers can access the same counter.
- Redis `INCR` is atomic.
- We don't need to coordinate access using Python locks.

This is an example of choosing synchronization based on the deployment architecture rather than only the Python code.

---

---

## Question 9: How Would You Run a Blocking Function Without Blocking the Event Loop?

### Scenario

You are integrating a legacy library into a FastAPI application.

The library performs synchronous operations, and you cannot replace it with an asynchronous library.

```
def legacy_operation():
    # Blocking operation
    import time
    time.sleep(5)
    return "Completed"
```

You need to call this function from an async endpoint without blocking the event loop.

### What is wrong?

Calling the blocking function directly from an async endpoint blocks the event loop.

The legacy function cannot be modified to become asynchronous.

### Ideal Interview Answer

If I have a blocking I/O operation that cannot be replaced with an asynchronous implementation, I would offload it to a thread.

Python provides `asyncio.to_thread()` to execute blocking functions in a separate thread while allowing the event loop to continue processing other tasks.

### Corrected Code

```
import asyncio
from fastapi import FastAPI

app = FastAPI()

def legacy_operation():

    import time

    time.sleep(5)

    return "Completed"

@app.get("/legacy")
async def execute_legacy_operation():

    result = await asyncio.to_thread(
        legacy_operation
    )

    return {"result": result}
```

### When Would I Use `asyncio.to_thread()`?

I would consider it for:

- Blocking I/O operations.
- Legacy synchronous libraries.
- File operations.
- Synchronous SDKs.
- Operations that cannot be rewritten using async APIs.

### When Would I Not Use It?

I would not primarily use `asyncio.to_thread()` for CPU-intensive Python calculations.

Because of the GIL in conventional CPython builds, threads generally don't provide true parallel execution for CPU-bound Python code.

For CPU-intensive tasks, I would consider multiprocessing or a process-based execution strategy.

---

## Question 10: What Happens When an Async Task Is Cancelled?

### Scenario

Your API calls an external service and performs additional processing.

```
import asyncio

async def process_data():

    print("Processing started")

    await asyncio.sleep(10)

    print("Processing completed")

async def main():

    task = asyncio.create_task(
        process_data()
    )

    await asyncio.sleep(2)

    task.cancel()

    await task

asyncio.run(main())
```

The application unexpectedly terminates with a cancellation-related exception.

### What is wrong?

The task is cancelled using `task.cancel()`.

Cancellation in asyncio is cooperative. The cancellation request is typically delivered to the coroutine at an await point through `asyncio.CancelledError`.

The coroutine may terminate due to cancellation unless it handles cancellation appropriately.

In this example, the cancellation exception propagates when the cancelled task is awaited.

### Ideal Interview Answer

In asyncio, cancellation is not equivalent to abruptly terminating a thread or process.

When `task.cancel()` is called, asyncio requests cancellation of the coroutine. The coroutine typically receives `CancelledError` at an await point.

I would handle cancellation carefully, especially when the coroutine manages resources, performs database operations, or interacts with external systems.

I would ensure cleanup is performed and generally re-raise the cancellation exception rather than swallowing it.

### Corrected Code

```
import asyncio

async def process_data():

    print("Processing started")

    try:

        await asyncio.sleep(10)

        print("Processing completed")

    except asyncio.CancelledError:

        print("Processing cancelled")

        # Perform cleanup if required.

        raise

async def main():

    task = asyncio.create_task(
        process_data()
    )

    await asyncio.sleep(2)

    task.cancel()

    try:

        await task

    except asyncio.CancelledError:

        print("Task cancellation handled")

asyncio.run(main())
```

### Why Re-Raise `CancelledError`?

Cancellation is an important control-flow mechanism in asyncio.

If I suppress cancellation without a valid reason, I can interfere with the cancellation behavior expected by the caller, timeout mechanisms, or application shutdown.

Therefore, I would:

- Perform necessary cleanup.
- Release resources.
- Roll back unfinished transactions where necessary.
- Re-raise cancellation.

---

# Key Concepts Covered in This Chapter

- Blocking versus non-blocking execution.
- Event-loop blocking.
- Async versus synchronous HTTP clients.
- CPU-bound versus I/O-bound operations.
- `asyncio.gather()`.
- Concurrent execution of coroutines.
- Exception handling with `gather()`.
- `return_exceptions=True`.
- `asyncio.Semaphore`.
- Race conditions in asyncio.
- `asyncio.Lock`.
- Process-local versus shared state.
- Redis atomic operations.
- `asyncio.to_thread()`.
- Task cancellation.
- `asyncio.CancelledError`.

**Next topic: Advanced Python Features – Scenario-Based Questions (Decorators, Generators, Context Managers, Closures, and related concepts).**

===================================================================================================================

===================================================================================================================

===================================================================================================================

# Chapter 6: Advanced Python Features – Scenario-Based Interview Questions

This chapter focuses on practical scenarios involving decorators, generators, context managers, closures, iterators, and other advanced Python features commonly used in backend development.

---

## Question 1: Why Is Your Decorator Breaking FastAPI Endpoint Metadata?

### Scenario

You have created a custom decorator to measure API execution time.

```
import time
from fastapi import FastAPI

app = FastAPI()

def measure_time(func):

    def wrapper(*args, **kwargs):

        start = time.time()

        result = func(*args, **kwargs)

        print(time.time() - start)

        return result

    return wrapper

@app.get("/users")
@measure_time
async def get_users():

    return {"users": []}
```

The application behaves unexpectedly, and FastAPI may not recognize the endpoint correctly.

### What is wrong?

- The decorator's `wrapper` function is synchronous, but the original endpoint is asynchronous.
- `wrapper()` calls the async function without awaiting it.
- Instead of returning the actual result, it returns a coroutine object.
- The decorator also replaces the original function's metadata unless metadata is preserved.

### Ideal Interview Answer

The problem is that the decorator does not correctly handle asynchronous functions.

Since the decorated function is an async function, calling it returns a coroutine. The wrapper needs to await that coroutine.

I would use an async wrapper and `functools.wraps` to preserve the original function's metadata.

However, an async wrapper is appropriate for async functions only. If I need a reusable decorator that supports both synchronous and asynchronous functions, I would handle both cases separately.

### Corrected Code – Async Function Decorator

```
import time
from functools import wraps
from fastapi import FastAPI

app = FastAPI()

def measure_time(func):

    @wraps(func)
    async def wrapper(*args, **kwargs):

        start = time.perf_counter()

        result = await func(*args, **kwargs)

        elapsed = time.perf_counter() - start

        print(f"Execution time: {elapsed:.4f} seconds")

        return result

    return wrapper

@app.get("/users")
@measure_time
async def get_users():

    return {"users": []}
```

### Why Use `functools.wraps`?

`functools.wraps` preserves metadata from the original function, including:

- Function name.
- Documentation.
- Annotations.
- Metadata used by introspection.

Without it, the decorated function may appear to be named `wrapper`, which can cause problems in frameworks that inspect function metadata.

---

---

## Question 2: How Would You Create a Decorator That Supports Both Sync and Async Functions?

### Scenario

You have developed a logging decorator that is used across your application.

Some functions are synchronous, while others are asynchronous.

```
def log_execution(func):

    def wrapper(*args, **kwargs):

        print("Executing function")

        return func(*args, **kwargs)

    return wrapper
```

When this decorator is applied to async functions, it does not behave correctly.

You want a single decorator that can be applied to both synchronous and asynchronous functions.

### What is wrong?

The decorator always creates a synchronous wrapper.

If the original function is async, calling it returns a coroutine, but the wrapper does not await it.

The decorator needs to identify whether the original function is asynchronous and create the appropriate wrapper.

### Ideal Interview Answer

I would use `inspect.iscoroutinefunction()` to determine whether the original function is asynchronous.

Based on that, I would create either an async wrapper or a synchronous wrapper.

This allows the same decorator to support both types of functions.

### Corrected Code

```
import inspect
from functools import wraps

def log_execution(func):

    if inspect.iscoroutinefunction(func):

        @wraps(func)
        async def async_wrapper(*args, **kwargs):

            print("Executing async function")

            return await func(*args, **kwargs)

        return async_wrapper

    @wraps(func)
    def sync_wrapper(*args, **kwargs):

        print("Executing sync function")

        return func(*args, **kwargs)

    return sync_wrapper
```

### Usage

```
@log_execution
def sync_function():
    return "Sync result"

@log_execution
async def async_function():
    return "Async result"
```

### Where Would This Be Useful?

This pattern is useful when building reusable functionality such as:

- Logging.
- Metrics collection.
- Tracing.
- Performance measurement.
- Function-level auditing.
- Common instrumentation.

It is especially useful in backend applications where the same infrastructure functionality needs to work with both synchronous and asynchronous code.

---

## Question 3: Why Is Your Generator Exhausted After the First Iteration?

### Scenario

You have implemented a generator to retrieve database records efficiently.

```
def get_records():

    for i in range(5):

        yield i

records = get_records()

for record in records:
    print(record)

for record in records:
    print(record)
```

The first loop prints the records, but the second loop prints nothing.

### What is wrong?

A generator is an iterator that produces values lazily.

Once its values have been consumed, it reaches its exhausted state.

The second loop attempts to iterate over the same exhausted generator.

### Ideal Interview Answer

Generators are single-pass iterators.

When I create a generator object, it maintains its execution state. Each iteration advances the generator until it reaches the next `yield`.

After all values have been consumed, the generator is exhausted and cannot be restarted.

If I need to iterate over the values multiple times, I would either recreate the generator or materialize the values into a collection, depending on the data size.

### Option 1: Recreate the Generator

```
def get_records():

    for i in range(5):

        yield i

for record in get_records():
    print(record)

for record in get_records():
    print(record)
```

Each call to `get_records()` creates a new generator object.

### Option 2: Convert to a List

```
records = list(get_records())

for record in records:
    print(record)

for record in records:
    print(record)
```

### When Would I Use Which Approach?

- If the data is small and repeated iteration is required, a list may be appropriate.
- If the data is large and memory efficiency is important, I would recreate the generator when possible.
- I would avoid converting large datasets into lists unnecessarily because it defeats the memory-efficiency benefit of generators.

---

---

## Question 4: How Would You Process a Large File Without Loading It Entirely Into Memory?

### Scenario

Your backend processes a large CSV file containing millions of records.

The current implementation is:

```
def process_file(file_path):

    with open(file_path, "r") as file:

        data = file.readlines()

    for line in data:

        process_record(line)
```

The application experiences high memory consumption when processing large files.

### What is wrong?

- `readlines()` loads all lines into memory.
- The entire file is stored in a list.
- Memory usage increases with file size.
- This can become problematic when processing very large files or multiple files concurrently.

### Ideal Interview Answer

I would process the file incrementally rather than loading the entire file into memory.

Python file objects are iterable, so I can iterate over the file directly.

If I need to expose processed records as a stream, I could also use a generator.

### Corrected Code

```
def process_file(file_path):

    with open(file_path, "r") as file:

        for line in file:

            process_record(line)
```

### Generator-Based Approach

```
def read_records(file_path):

    with open(file_path, "r") as file:

        for line in file:

            yield line
```

Then:

```
for record in read_records("data.csv"):

    process_record(record)
```

### Why Is This Memory Efficient?

Instead of storing the entire file in memory, Python reads and processes records incrementally.

This makes the implementation more suitable for large files.

### Backend Application

This approach is particularly useful for:

- CSV processing.
- Large log files.
- Batch processing.
- Data migration.
- File ingestion.
- Streaming pipelines.

---

## Question 5: What Is the Difference Between `yield` and `yield from`, and When Would You Use `yield from`?

### Scenario

You are implementing a generator that combines records from multiple sources.

Your current implementation is:

```
def get_all_records():

    for record in get_source_1():

        yield record

    for record in get_source_2():

        yield record

    for record in get_source_3():

        yield record
```

The code works, but you want to simplify generator delegation.

### Ideal Interview Answer

`yield` returns a value from the current generator.

`yield from` delegates iteration to another iterable or generator.

Instead of manually iterating through another generator and yielding each item, I can use `yield from`.

### Improved Code

```
def get_all_records():

    yield from get_source_1()

    yield from get_source_2()

    yield from get_source_3()
```

### What Does `yield from` Do?

It delegates iteration to the specified iterable.

It also supports generator delegation behavior beyond simply forwarding values, including handling the generator protocol and return values from subgenerators.

For simple iteration, it reduces boilerplate and makes the code easier to read.

### Where Would I Use It?

- Combining multiple generators.
- Delegating streaming operations.
- Building nested generator pipelines.
- Simplifying iteration over subgenerators.

---

## Question 6: How Would You Implement a Context Manager for Database or Resource Management?

### Scenario

Your application opens a resource and performs operations on it.

```
def process_file(file_path):

    file = open(file_path, "r")

    data = file.read()

    file.close()

    return data
```

If an exception occurs during `file.read()`, the file may not be closed properly.

### What is wrong?

The resource cleanup is not guaranteed if an exception occurs before `file.close()` executes.

This can lead to resource leaks.

### Ideal Interview Answer

I would use a context manager to manage the resource lifecycle.

Python's `with` statement ensures that the resource cleanup logic is executed when the context exits, including when an exception occurs.

For file handling, Python already provides a built-in context manager.

### Corrected Code

```
def process_file(file_path):

    with open(file_path, "r") as file:

        data = file.read()

    return data
```

The file is automatically closed when the `with` block exits.

### Custom Context Manager Using a Class

If I need custom resource-management logic, I can implement `__enter__()` and `__exit__()`.

```
class DatabaseConnection:

    def __init__(self, connection):
        self.connection = connection

    def __enter__(self):

        print("Opening connection")

        return self.connection

    def __exit__(
        self,
        exc_type,
        exc_value,
        traceback
    ):

        print("Closing connection")

        self.connection.close()

        return False
```

### Usage

```
with DatabaseConnection(connection) as conn:

    conn.execute("SELECT 1")
```

### What Does `__exit__()` Return?

- Returning `False` or `None` means the exception is not suppressed.
- Returning `True` suppresses the exception.

In most resource-management implementations, I would avoid suppressing exceptions unless there is a specific reason to do so.

---

---

## Question 7: How Would You Implement a Context Manager Without Creating a Class?

### Scenario

You need to implement a reusable context manager to measure execution time.

You don't want to create a class just to implement `__enter__()` and `__exit__()`.

### Ideal Interview Answer

Python provides `contextlib.contextmanager`, which allows us to create context managers using generator functions.

I can use `yield` to separate the setup logic from the cleanup logic.

### Corrected Code

```
from contextlib import contextmanager
import time

@contextmanager
def measure_time():

    start = time.perf_counter()

    try:

        yield

    finally:

        elapsed = time.perf_counter() - start

        print(f"Execution time: {elapsed:.4f} seconds")
```

### Usage

```
with measure_time():

    time.sleep(2)

    print("Executing operation")
```

### How Does It Work?

- Code before `yield` executes when entering the context.
- The code inside the `with` block executes after the `yield`.
- Code after `yield` executes when exiting the context.
- The `finally` block ensures cleanup even when an exception occurs inside the context.

### Where Would I Use It?

- Execution-time measurement.
- Database transaction handling.
- Temporary resource management.
- Lock acquisition and release.
- Temporary configuration changes.
- Logging and instrumentation.

---

## Question 8: Why Is Your Closure Returning the Wrong Values?

### Scenario

You are dynamically creating functions based on configuration values.

```
def create_handlers():

    handlers = []

    for i in range(3):

        handlers.append(
            lambda: print(i)
        )

    return handlers

handlers = create_handlers()

for handler in handlers:

    handler()
```

You expect:

```
0
1
2
```

But the output is:

```
2
2
2
```

### What is wrong?

The lambda functions capture the variable `i`, not the value of `i` at the time the lambda is created.

The functions are evaluated later, after the loop has completed.

At that point, `i` has the value `2`.

This is a closure-related late-binding behavior.

### Ideal Interview Answer

The lambda functions capture the variable from the surrounding scope.

They do not automatically capture its current value at the time of creation.

When the functions are called, they look up the variable's value, which is now `2`.

I would bind the current value as a default argument.

### Corrected Code

```
def create_handlers():

    handlers = []

    for i in range(3):

        handlers.append(
            lambda i=i: print(i)
        )

    return handlers

handlers = create_handlers()

for handler in handlers:

    handler()
```

### Output

```
0
1
2
```

### Why Does `i=i` Work?

Default argument values are evaluated when the function is defined.

Each lambda receives its own default value for `i`, effectively binding the current loop value.

### Alternative Using a Factory Function

```
def create_handler(value):

    def handler():

        print(value)

    return handler

def create_handlers():

    handlers = []

    for i in range(3):

        handlers.append(
            create_handler(i)
        )

    return handlers
```

This approach creates a separate closure for each value.

### Where Would This Issue Occur?

- Callback creation inside loops.
- Event-handler registration.
- Task scheduling.
- Dynamic function generation.
- Lambda expressions in comprehensions or loops.

---

## Question 9: Why Is Your Generator-Based API Streaming Response Not Working as Expected?

### Scenario

You are implementing an API that streams a large amount of data.

```
from fastapi import FastAPI

app = FastAPI()

def generate_data():

    for i in range(1000000):

        yield {"id": i}

@app.get("/data")
async def get_data():

    data = generate_data()

    return data
```

The API does not return the data in the format or manner you expected.

### What is wrong?

The generator itself is being returned from the endpoint.

A generator is not automatically converted into a streamed HTTP response merely because it is returned by a FastAPI endpoint.

The endpoint needs to return an appropriate response type that consumes the generator.

Additionally, yielding Python dictionaries directly does not automatically create a valid streaming JSON format.

### Ideal Interview Answer

A generator allows data to be produced incrementally, but the HTTP response must also be designed to support streaming.

I would use `StreamingResponse` and yield serialized data in a format appropriate for the client.

For example, newline-delimited JSON (NDJSON) is a convenient format for streaming records.

### Corrected Code

```
import json

from fastapi import FastAPI
from fastapi.responses import StreamingResponse

app = FastAPI()

def generate_data():

    for i in range(1000000):

        yield json.dumps(
            {"id": i}
        ) + "\n"

@app.get("/data")
async def get_data():

    return StreamingResponse(
        generate_data(),
        media_type="application/x-ndjson"
    )
```

### Why Is This Better?

- Data is produced incrementally.
- The entire dataset does not need to be assembled in memory.
- The client can consume records as they arrive.
- It is suitable for large exports and streaming use cases.

### Important Production Consideration

Streaming doesn't automatically guarantee that the underlying operations are non-blocking.

If the generator performs blocking operations, the streaming implementation may still impact application performance.

For asynchronous sources, I would consider an async generator and the appropriate asynchronous streaming implementation.

---

---

## Question 10: How Would You Use an Async Generator to Stream Data from an Asynchronous Source?

### Scenario

Your backend retrieves records from an asynchronous data source.

You want to process and return records incrementally instead of waiting for all records to be retrieved.

Your current implementation collects all records first:

```
async def fetch_records():

    records = []

    async for record in database_cursor:

        records.append(record)

    return records
```

This may consume significant memory when the dataset is large.

### What is wrong?

- All records are accumulated in memory.
- The caller must wait until the entire dataset has been retrieved.
- The implementation does not provide incremental consumption.

### Ideal Interview Answer

I would use an async generator.

An async generator uses `async def` together with `yield`.

It allows the function to produce values incrementally while supporting asynchronous operations.

The caller can consume it using `async for`.

### Corrected Code

```
async def fetch_records():

    async for record in database_cursor:

        yield record
```

### Consuming the Async Generator

```
async def process_records():

    async for record in fetch_records():

        process_record(record)
```

### Using It in a FastAPI Streaming Endpoint

```
import json

from fastapi import FastAPI
from fastapi.responses import StreamingResponse

app = FastAPI()

async def generate_records():

    async for record in fetch_records():

        yield json.dumps(record) + "\n"

@app.get("/records")
async def stream_records():

    return StreamingResponse(
        generate_records(),
        media_type="application/x-ndjson"
    )
```

### Why Use Async Generators?

- They support incremental processing.
- They can work with asynchronous data sources.
- They avoid loading entire datasets into memory.
- They allow asynchronous operations between yielded values.
- They are useful for streaming APIs, database cursor processing, and asynchronous pipelines.

---

# Chapter 6 – Concepts Covered

- Decorators.
- `functools.wraps`.
- Sync and async decorators.
- `inspect.iscoroutinefunction()`.
- Generators.
- Generator exhaustion.
- Lazy evaluation.
- Memory-efficient iteration.
- `yield` versus `yield from`.
- Context managers.
- `__enter__()` and `__exit__()`.
- `contextlib.contextmanager`.
- Closures.
- Late binding in closures.
- Default argument binding.
- Async generators.
- `async for`.
- Streaming responses.
- NDJSON streaming.

**Next chapter: Exception Handling & Logging – Scenario-Based Interview Questions.**

# Chapter 7: Exception Handling & Logging – Scenario-Based Interview Questions

This chapter focuses on real-world backend scenarios involving exception handling, custom exceptions, error propagation, logging, structured logs, debugging, and production error management in Python and FastAPI.

---

## Question 1: Why Shouldn't You Catch Every Exception and Return HTTP 200?

### Scenario

Your FastAPI application contains the following endpoint:

```
from fastapi import FastAPI

app = FastAPI()

@app.get("/users/{user_id}")
async def get_user(user_id: int):

    try:

        user = await fetch_user(user_id)

        return user

    except Exception as e:

        return {
            "error": str(e)
        }
```

When the database fails, the API returns:

```
{
  "error": "Database connection failed"
}
```

However, the HTTP status code is still `200 OK`.

### What is wrong?

- The endpoint catches every exception.
- The exception is converted into a normal return value.
- FastAPI treats the returned dictionary as a successful response.
- The HTTP status code remains 200 unless explicitly changed.
- Clients, monitoring systems, and API gateways may incorrectly interpret the request as successful.

### Ideal Interview Answer

I would avoid catching all exceptions and returning an error dictionary as a normal response.

Returning a dictionary from a FastAPI endpoint is interpreted as a successful response by default.

For expected application errors, I would raise an appropriate `HTTPException` or a custom exception that is handled centrally.

For unexpected exceptions, I would log the exception with its traceback and return a generic internal server error rather than exposing internal details.

### Corrected Code

```
from fastapi import FastAPI, HTTPException

app = FastAPI()

@app.get("/users/{user_id}")
async def get_user(user_id: int):

    try:

        user = await fetch_user(user_id)

        return user

    except UserNotFoundError:

        raise HTTPException(
            status_code=404,
            detail="User not found"
        )
```

### Why Is This Better?

- The API returns an appropriate HTTP status code.
- Clients can distinguish successful and unsuccessful requests.
- The application does not expose internal exception details.
- Error handling is aligned with HTTP semantics.

For unexpected exceptions, I would generally let them propagate to centralized exception handling rather than handling them individually in every endpoint.

---

---

## Question 2: How Would You Avoid Exposing Internal Exception Details to Clients?

### Scenario

Your application contains the following code:

```
from fastapi import FastAPI

app = FastAPI()

@app.get("/orders")
async def get_orders():

    try:

        return await fetch_orders()

    except Exception as e:

        return {
            "error": str(e)
        }
```

During a database failure, the client receives a response such as:

```
{
  "error": "password authentication failed for user admin"
}
```

### What is wrong?

The application is exposing internal error details to the client.

These details may contain:

- Database information.
- Internal service names.
- SQL details.
- File paths.
- Credentials or sensitive configuration.
- Internal implementation details.

### Ideal Interview Answer

I would not expose raw exception messages to clients.

I would log the original exception internally with its traceback so that developers can investigate the issue.

The client should receive a generic error message along with a request identifier or correlation ID, where appropriate.

I would centralize this behavior using FastAPI exception handlers.

### Corrected Code

```
import logging

from fastapi import FastAPI
from fastapi.responses import JSONResponse

app = FastAPI()

logger = logging.getLogger(__name__)

@app.exception_handler(Exception)
async def global_exception_handler(request, exc):

    logger.exception(
        "Unhandled application exception"
    )

    return JSONResponse(
        status_code=500,
        content={
            "detail": "Internal server error"
        }
    )
```

### Why Use `logger.exception()`?

`logger.exception()` logs the message along with the exception traceback when called inside an exception-handling context.

It helps developers identify:

- Where the exception occurred.
- The exception type.
- The execution path.
- The stack trace.

### Production Consideration

I would ensure that the error response does not expose sensitive information and that the logs themselves are protected from unauthorized access.

---

## Question 3: Why Is Your Exception Handler Not Handling Validation Errors?

### Scenario

You have implemented a global exception handler:

```
from fastapi import FastAPI

app = FastAPI()

@app.exception_handler(Exception)
async def global_exception_handler(request, exc):

    return {
        "error": "Something went wrong"
    }
```

However, when a request contains invalid input, FastAPI returns its default validation error response rather than your custom response.

### What is wrong?

FastAPI handles certain exceptions through specific exception handlers.

Request validation errors are represented by `RequestValidationError`.

They are not necessarily handled by the generic exception handler in the manner you expect.

### Ideal Interview Answer

I would implement a specific exception handler for `RequestValidationError` if I want to customize validation error responses.

FastAPI already has a default handler for validation errors, but I can override it.

I would distinguish validation errors from unexpected application exceptions because they represent different types of failures.

### Corrected Code

```
from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

app = FastAPI()

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(
    request,
    exc
):

    return JSONResponse(
        status_code=422,
        content={
            "detail": "Invalid request data"
        }
    )
```

### Why Separate Validation and Application Errors?

Validation errors usually indicate that the request input does not meet the API contract.

Unexpected application errors may indicate:

- Database failures.
- Bugs.
- External service failures.
- Infrastructure issues.

Separating these error categories allows us to provide consistent responses and appropriate logging.

---

---

## Question 4: How Would You Create and Handle Custom Application Exceptions?

### Scenario

Your application contains business logic for creating orders.

```
async def create_order(order_data):

    if order_data.quantity <= 0:

        raise ValueError(
            "Quantity must be greater than zero"
        )
```

Your API needs to distinguish business validation failures from unexpected exceptions.

You don't want to use generic Python exceptions for every business error.

### What is wrong?

Using generic exceptions such as `ValueError` for business-specific failures can make error handling less explicit as the application grows.

The API layer may need to distinguish:

- Invalid order quantity.
- Insufficient inventory.
- User not found.
- Duplicate order.
- Payment failure.

### Ideal Interview Answer

I would define custom exceptions representing business-level errors.

These exceptions make the application logic more explicit and allow the API layer to handle different business failures consistently.

I would avoid coupling the core business logic directly to FastAPI's `HTTPException` when the logic may also be used outside the API layer.

### Corrected Code

```
class ApplicationError(Exception):
    pass

class InvalidOrderError(ApplicationError):
    pass

class InsufficientInventoryError(ApplicationError):
    pass

class OrderNotFoundError(ApplicationError):
    pass
```

### Business Logic

```
async def create_order(order_data):

    if order_data.quantity <= 0:

        raise InvalidOrderError(
            "Quantity must be greater than zero"
        )

    return {
        "status": "created"
    }
```

### Handling the Exception in FastAPI

```
from fastapi import FastAPI
from fastapi.responses import JSONResponse

app = FastAPI()

@app.exception_handler(InvalidOrderError)
async def invalid_order_handler(
    request,
    exc
):

    return JSONResponse(
        status_code=400,
        content={
            "detail": str(exc)
        }
    )
```

### Why Is This Design Useful?

- Business logic is not tightly coupled to HTTP.
- Errors have meaningful names.
- Exception handling can be centralized.
- The same business logic can be reused by APIs, background tasks, CLI tools, or other components.

---

---

## Question 5: Why Is Your Logging Missing the Original Exception Traceback?

### Scenario

Your application catches an exception and logs it using:

```
try:

    await process_order()

except Exception as e:

    logger.error(
        f"Order processing failed: {e}"
    )
```

In production, the logs show:

```
Order processing failed: Database connection failed
```

But the logs don't show where the exception occurred.

### What is wrong?

The code logs the exception message but not the traceback.

`logger.error()` with a formatted exception message does not automatically include the exception traceback.

### Ideal Interview Answer

I would use `logger.exception()` when logging an exception inside an exception handler because it automatically includes the traceback.

Alternatively, I could use `logger.error()` with `exc_info=True`.

The traceback is important for debugging because it identifies where the exception occurred and how execution reached that point.

### Corrected Code

```
try:

    await process_order()

except Exception:

    logger.exception(
        "Order processing failed"
    )

    raise
```

### Alternative

```
try:

    await process_order()

except Exception as e:

    logger.error(
        "Order processing failed: %s",
        e,
        exc_info=True
    )

    raise
```

### Why Re-Raise the Exception?

Logging an exception doesn't mean the exception has been handled successfully.

If the current layer cannot recover from the failure, I would re-raise it so that the appropriate higher-level component can handle it.

Otherwise, the application may silently continue in an incorrect state.

---

## Question 6: Why Is Your Application Logging Duplicate Error Messages?

### Scenario

Your application has multiple layers of exception handling.

```
async def repository():

    try:

        await database_operation()

    except Exception:

        logger.exception(
            "Repository failure"
        )

        raise


async def service():

    try:

        await repository()

    except Exception:

        logger.exception(
            "Service failure"
        )

        raise


async def endpoint():

    try:

        return await service()

    except Exception:

        logger.exception(
            "Endpoint failure"
        )

        raise
```

When a database operation fails, the same traceback appears multiple times.

### What is wrong?

The same exception is logged at multiple layers while being propagated upward.

Each layer logs the exception and re-raises it, resulting in duplicate log entries.

### Ideal Interview Answer

I would distinguish between handling an exception and propagating an exception.

If a layer is not handling or recovering from the exception, it generally should not log the same exception repeatedly.

I would log the exception at the layer where it is meaningfully handled or where sufficient context is available.

For example:

- A repository layer may translate a database-specific exception into an application-specific exception.
- A service layer may recover from an exception or apply business logic.
- The API-level handler may log an unhandled failure and generate the response.

I would avoid logging the same exception at every layer without adding meaningful context.

### Improved Design

```
async def repository():

    try:

        await database_operation()

    except DatabaseError as e:

        raise DatabaseOperationError(
            "Unable to execute database operation"
        ) from e
```

```
async def service():

    return await repository()
```

```
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):

    logger.exception(
        "Unhandled request failure"
    )

    return JSONResponse(
        status_code=500,
        content={
            "detail": "Internal server error"
        }
    )
```

### Important Consideration

Logging at multiple layers can be appropriate when each layer adds distinct and useful context.

The problem is redundant logging, not logging at multiple layers in itself.

---

## Question 7: How Would You Preserve the Original Exception When Raising a Custom Exception?

### Scenario

Your repository layer catches a database exception and raises a custom application exception.

```
async def get_user(user_id):

    try:

        return await database.get_user(user_id)

    except Exception:

        raise UserRepositoryError(
            "Unable to retrieve user"
        )
```

During debugging, you cannot easily identify the original database exception.

### What is wrong?

The code raises a new exception but does not explicitly preserve the exception relationship.

Python supports exception chaining, which allows the new exception to retain the context of the original exception.

### Ideal Interview Answer

I would use `raise ... from e` to explicitly chain the original exception.

This preserves the relationship between the original exception and the new exception.

The repository can translate infrastructure-specific exceptions into application-specific exceptions without losing the original cause.

### Corrected Code

```
async def get_user(user_id):

    try:

        return await database.get_user(user_id)

    except DatabaseError as e:

        raise UserRepositoryError(
            "Unable to retrieve user"
        ) from e
```

### What Does `raise from` Do?

It explicitly establishes the original exception as the cause of the new exception.

The traceback shows both exceptions and their relationship.

This is particularly useful when:

- Translating database exceptions.
- Wrapping third-party library exceptions.
- Converting infrastructure exceptions into application exceptions.
- Maintaining meaningful error information across layers.

---

---

## Question 8: How Would You Implement Structured Logging for a Production Backend?

### Scenario

Your application currently logs messages like:

```
2026-11-26 10:20:30 INFO User 123 created order 456
2026-11-26 10:20:31 ERROR Order 456 failed
```

As the application grows, developers need to search logs by:

- Request ID.
- User ID.
- Order ID.
- Log level.
- Endpoint.
- Exception type.

The existing logs are difficult to query and analyze.

### What is wrong?

The logs are primarily free-form text.

Although they contain useful information, the values are embedded in text strings rather than consistently represented as structured fields.

This makes automated log filtering and analysis more difficult.

### Ideal Interview Answer

I would use structured logging in a production application.

Instead of logging only free-form messages, I would include structured fields such as request ID, user ID, operation name, and relevant business identifiers.

Structured logs can be emitted in JSON format and easily consumed by log aggregation systems.

### Example Using Standard Logging

```
import logging

logger = logging.getLogger(__name__)

logger.info(
    "Order created",
    extra={
        "order_id": 456,
        "user_id": 123,
        "operation": "create_order"
    }
)
```

The `extra` argument adds fields to the `LogRecord`, but **the default formatter does not automatically output these fields**. A formatter or structured logging handler must be configured to serialize them.

### Production Consideration

I would consider a JSON logging configuration or a structured logging library such as `structlog`.

I would also ensure that sensitive data such as passwords, access tokens, API keys, and payment information are never included in logs.

---

## Question 9: How Would You Add a Request ID to Logs Across Multiple Layers?

### Scenario

A request enters your FastAPI application.

The request is processed through:

- Middleware.
- API endpoint.
- Service.
- Repository.
- Database.

When an error occurs, logs from different layers are difficult to correlate.

You want every log entry associated with the request to contain the same request ID.

### What is wrong?

The application doesn't have a consistent mechanism for propagating request-level context across its execution flow.

Without a correlation identifier, it becomes difficult to connect logs belonging to the same request.

### Ideal Interview Answer

I would generate or obtain a request ID at the beginning of the request lifecycle.

I would propagate it through the application using a suitable request-context mechanism.

In Python, `contextvars` is useful for maintaining context across asynchronous execution.

I would also expose the request ID in the response headers so that clients can provide it when reporting issues.

### Corrected Code

```
import logging
import uuid

from contextvars import ContextVar
from fastapi import FastAPI, Request

app = FastAPI()

request_id_var = ContextVar(
    "request_id",
    default=None
)

logger = logging.getLogger(__name__)

@app.middleware("http")
async def request_id_middleware(
    request: Request,
    call_next
):

    request_id = str(uuid.uuid4())

    token = request_id_var.set(request_id)

    try:

        response = await call_next(request)

        response.headers["X-Request-ID"] = request_id

        return response

    finally:

        request_id_var.reset(token)
```

### Accessing the Request ID

```
def log_operation():

    request_id = request_id_var.get()

    logger.info(
        "Operation started",
        extra={
            "request_id": request_id
        }
    )
```

### Production Consideration

The request ID needs to be included in the actual log output through a formatter, filter, or structured logging mechanism.

I would also ensure that context is correctly managed and reset to avoid context leakage.

For distributed systems, I would propagate the appropriate correlation or tracing context to downstream services as well.

---

---

## Question 10: How Would You Handle Exceptions Differently for Retryable and Non-Retryable Failures?

### Scenario

Your backend calls an external payment service.

```
async def process_payment():

    try:

        return await payment_client.process()

    except Exception:

        logger.exception(
            "Payment processing failed"
        )

        raise
```

The payment service occasionally fails due to temporary network issues, but sometimes returns permanent errors such as invalid payment details.

You want to implement retries without retrying every failure.

### What is wrong?

The current implementation treats every exception identically.

However, not all failures should be retried.

For example:

**Potentially retryable failures:**

- Temporary network failures.
- Connection timeouts.
- Temporary service unavailability.
- Certain rate-limit responses.

**Generally non-retryable failures:**

- Invalid payment details.
- Invalid request data.
- Authentication failures.
- Business rule violations.

Retrying permanent failures wastes resources and may create unnecessary load.

### Ideal Interview Answer

I would classify exceptions based on whether they represent transient or permanent failures.

I would retry only failures that are likely to succeed when the operation is attempted again.

For retryable failures, I would use a bounded retry strategy with exponential backoff and jitter.

I would also configure timeouts and ensure that the operation is safe to retry. For payment processing, I would use an idempotency mechanism to prevent duplicate payments.

I would avoid retrying indefinitely because it could increase system load and delay failure handling.

### Example Implementation

```
import asyncio
import random

async def process_payment_with_retry():

    max_attempts = 3

    for attempt in range(max_attempts):

        try:

            return await payment_client.process()

        except TemporaryPaymentError:

            if attempt == max_attempts - 1:

                raise

            delay = (
                2 ** attempt
                + random.uniform(0, 0.5)
            )

            await asyncio.sleep(delay)
```

### How Does Exponential Backoff Work?

The delay increases with each retry.

For example:

| Attempt   | Approximate Delay |
| --------- | ----------------: |
| 1st retry |     1–1.5 seconds |
| 2nd retry |     2–2.5 seconds |
| 3rd retry |     4–4.5 seconds |

Jitter adds randomness to the delay so that multiple clients do not retry simultaneously.

### Production Considerations

For production systems, I would also consider:

- Maximum retry attempts.
- Total retry duration.
- Request timeouts.
- Idempotency keys.
- Circuit breakers.
- Retry budgets.
- Logging retry attempts.
- Monitoring retry rates.
- Avoiding retries at multiple layers simultaneously.

---

# Chapter 7 – Concepts Covered

- Exception handling strategies.
- HTTP error responses.
- Generic exception handling.
- FastAPI exception handlers.
- Validation error handling.
- Custom exceptions.
- Exception propagation.
- `logger.exception()`.
- `exc_info=True`.
- Exception chaining with `raise from`.
- Avoiding duplicate logging.
- Structured logging.
- Request IDs and correlation IDs.
- `contextvars`.
- Retryable versus non-retryable exceptions.
- Exponential backoff.
- Jitter.
- Idempotency considerations.

**Next chapter: Typing & Pydantic – Scenario-Based Interview Questions.**

# Chapter 8: Typing & Pydantic – Scenario-Based Interview Questions

This chapter focuses on practical backend scenarios involving Python type hints, Pydantic models, validation, serialization, model design, data transformation, and validation behavior in FastAPI applications.

---

## Question 1: Why Is Your Pydantic Model Accepting Unexpected Input?

### Scenario

You have created a request model for a user registration endpoint.

```
from pydantic import BaseModel

class UserCreate(BaseModel):

    name: str

    age: int

    email: str
```

The client sends:

```
{
  "name": "John",
  "age": "25",
  "email": "john@example.com"
}
```

The request is accepted even though `age` is provided as a string rather than an integer.

### What is wrong?

Pydantic performs type conversion and validation by default.

Depending on the model configuration and the type involved, Pydantic may convert compatible input values into the expected types rather than rejecting them.

For example, a string containing a numeric value may be converted to an integer.

### Ideal Interview Answer

Pydantic is not simply checking whether the input types exactly match the declared Python types.

It also performs validation and, in many cases, coercion.

If the application requires stricter validation, I would use strict types or configure strict validation.

For example, I could use `StrictInt` or configure strict behavior on the model.

### Strict Validation Using Pydantic 2

```
from pydantic import BaseModel, ConfigDict

class UserCreate(BaseModel):

    model_config = ConfigDict(
        strict=True
    )

    name: str

    age: int

    email: str
```

With strict validation, the model will reject an input where `age` is provided as a string instead of an integer.

### Why Would I Use Strict Validation?

Strict validation is useful when:

- Type coercion is undesirable.
- Input data must follow a precise contract.
- Data integrity is important.
- Unexpected conversions could lead to business logic errors.

However, I would apply strict validation based on the API requirements rather than enabling it blindly for every field.

---

---

## Question 2: Why Is Your Pydantic Model Allowing Fields That Should Not Be Accepted?

### Scenario

Your API accepts user registration data.

```
from pydantic import BaseModel

class UserCreate(BaseModel):

    name: str

    email: str
```

The client sends:

```
{
  "name": "John",
  "email": "john@example.com",
  "is_admin": true
}
```

You expect the API to reject `is_admin`, but the request is accepted.

### What is wrong?

By default, Pydantic models generally ignore extra fields rather than rejecting them.

This means that fields not defined in the model may not trigger a validation error.

### Ideal Interview Answer

I would configure the Pydantic model to reject extra fields when the API contract requires strict input validation.

In Pydantic v2, I can use `ConfigDict` with `extra="forbid"`.

This prevents clients from sending unexpected fields.

### Corrected Code

```
from pydantic import BaseModel, ConfigDict

class UserCreate(BaseModel):

    model_config = ConfigDict(
        extra="forbid"
    )

    name: str

    email: str
```

Now, if the client sends `is_admin`, Pydantic will raise a validation error.

### Why Is This Important?

- Prevents unexpected input from being silently ignored.
- Makes API contracts explicit.
- Helps detect client-side mistakes.
- Reduces ambiguity in data processing.

**Important:** This alone is not an authorization mechanism. Authorization must still be enforced independently.

---

## Question 3: Why Are You Using the Same Pydantic Model for Request and Response?

### Scenario

Your application has a database model containing:

```
class User:

    id: int

    name: str

    email: str

    password_hash: str

    is_admin: bool
```

You created a Pydantic model using the same fields and returned the object directly from your endpoint.

```
@app.get("/users/{user_id}")
async def get_user(user_id: int):

    user = await repository.get_user(user_id)

    return user
```

The API accidentally exposes fields that should not be visible to the client.

### What is wrong?

The internal representation of a user contains fields that should not be exposed through the API.

Using the same model for database entities, API input, and API output can create unwanted coupling and increase the risk of exposing internal data.

### Ideal Interview Answer

I would separate the models based on their responsibilities.

For example:

- `UserCreate` for incoming registration data.
- `UserUpdate` for updates.
- `UserResponse` for API responses.
- Database models for persistence.

The response model would contain only the fields that the client is allowed to see.

FastAPI can use `response_model` to validate and serialize the response according to the defined model.

### Corrected Code

```
from pydantic import BaseModel

class UserResponse(BaseModel):

    id: int

    name: str

    email: str
```

```
@app.get(
    "/users/{user_id}",
    response_model=UserResponse
)
async def get_user(user_id: int):

    user = await repository.get_user(user_id)

    return user
```

### Why Is `response_model` Useful?

- Defines the API response contract.
- Validates response data.
- Filters fields not included in the response model in typical response serialization.
- Provides API documentation.
- Separates API representation from persistence representation.

### Production Consideration

I would still verify the response model and serialization behavior carefully. I would not rely on response filtering as my only security control for sensitive data.

---

---

## Question 4: Why Is Your Pydantic Model Failing When You Return a SQLAlchemy Object?

### Scenario

Your FastAPI endpoint retrieves a SQLAlchemy object.

```
@app.get("/users/{user_id}")
async def get_user(user_id: int):

    user = await session.get(User, user_id)

    return UserResponse(
        id=user.id,
        name=user.name,
        email=user.email
    )
```

You want to avoid manually mapping every attribute from the ORM object into the Pydantic model.

### What is wrong?

Pydantic models traditionally expect data in a form they can validate, such as dictionaries.

ORM objects may expose attributes rather than dictionary keys.

Pydantic v2 supports validating objects using their attributes through `from_attributes=True`.

### Ideal Interview Answer

In Pydantic v2, I would configure the response model with `from_attributes=True`.

This allows Pydantic to read attributes from objects, including ORM objects, rather than requiring a dictionary.

This is useful when integrating Pydantic response models with SQLAlchemy.

### Corrected Code

```
from pydantic import BaseModel, ConfigDict

class UserResponse(BaseModel):

    model_config = ConfigDict(
        from_attributes=True
    )

    id: int

    name: str

    email: str
```

### Usage

```
@app.get(
    "/users/{user_id}",
    response_model=UserResponse
)
async def get_user(user_id: int):

    user = await session.get(User, user_id)

    return UserResponse.model_validate(user)
```

### Why Use `model_validate()`?

`model_validate()` is the Pydantic v2 method used to validate input data and construct a model.

With `from_attributes=True`, it can validate an object by reading its attributes.

### Important SQLAlchemy Consideration

When working with SQLAlchemy ORM objects, accessing attributes may trigger database operations, particularly with relationships or deferred attributes.

In async SQLAlchemy applications, unexpected lazy loading can lead to problems.

I would ensure the necessary data is loaded explicitly before constructing the response.

---

## Question 5: Why Is Your Update API Unable to Distinguish Between Missing Fields and `None`?

### Scenario

You have an update endpoint.

```
from pydantic import BaseModel

class UserUpdate(BaseModel):

    name: str | None = None

    email: str | None = None
```

A client sends:

```
{
  "name": "John"
}
```

You want to update only the `name` field.

However, your implementation updates both `name` and `email`, setting the email to `None`.

### What is wrong?

The model defines default values of `None` for fields that were not supplied.

If you use the entire model directly to update the database, you may unintentionally overwrite existing values with `None`.

### Ideal Interview Answer

For partial updates, I would distinguish between fields that were explicitly provided and fields that were not provided.

In Pydantic v2, I can use `model_dump(exclude_unset=True)` to extract only fields supplied by the client.

This is particularly useful for PATCH-style APIs.

### Corrected Code

```
from pydantic import BaseModel

class UserUpdate(BaseModel):

    name: str | None = None

    email: str | None = None
```

```
@app.patch("/users/{user_id}")
async def update_user(
    user_id: int,
    payload: UserUpdate
):

    update_data = payload.model_dump(
        exclude_unset=True
    )

    user = await repository.update_user(
        user_id,
        update_data
    )

    return user
```

### Example

Input:

```
{
  "name": "John"
}
```

Result of:

```
payload.model_dump(exclude_unset=True)
```

```
{
    "name": "John"
}
```

### Important Distinction

- `exclude_unset=True`: Excludes fields not explicitly supplied.
- `exclude_none=True`: Excludes fields whose values are `None`.
- `exclude_defaults=True`: Excludes fields equal to their default values.

For PATCH operations, `exclude_unset=True` is often the most appropriate starting point because an explicitly supplied `null` may have different semantics from an omitted field.

---

---

## Question 6: How Would You Validate a Field Based on a Business Rule?

### Scenario

Your application accepts a registration request.

```
from pydantic import BaseModel

class UserCreate(BaseModel):

    username: str

    age: int
```

The application must enforce the following rules:

- Username must not be empty.
- Age must be at least 18.
- Username must be normalized before processing.

You want these validations to happen automatically when the request is parsed.

### Ideal Interview Answer

I would use Pydantic validators to enforce business-related input validation at the model level, provided these rules are appropriate for request validation.

In Pydantic v2, I can use `field_validator` to validate or transform individual fields.

### Corrected Code

```
from pydantic import BaseModel, field_validator

class UserCreate(BaseModel):

    username: str

    age: int

    @field_validator("username")
    @classmethod
    def validate_username(cls, value):

        value = value.strip()

        if not value:

            raise ValueError(
                "Username cannot be empty"
            )

        return value

    @field_validator("age")
    @classmethod
    def validate_age(cls, value):

        if value < 18:

            raise ValueError(
                "User must be at least 18 years old"
            )

        return value
```

### Why Use Validators?

- Validation logic is centralized.
- Invalid input is rejected during model creation.
- The same model validation can be reused outside FastAPI.
- Normalization can be performed consistently.

### Production Consideration

I would avoid placing complex business workflows inside Pydantic validators.

For example, checking whether a username is already registered requires database access and is better handled by a service layer.

Pydantic validators should generally handle validation and transformation of the data being processed, rather than orchestrating business operations.

---

## Question 7: Why Is Your Pydantic Model Rejecting a Valid Nested Object?

### Scenario

Your API receives an order containing multiple items.

```
{
  "customer_id": 10,
  "items": [
    {
      "product_id": 100,
      "quantity": 2
    },
    {
      "product_id": 200,
      "quantity": 1
    }
  ]
}
```

Your current model is:

```
from pydantic import BaseModel

class OrderCreate(BaseModel):

    customer_id: int

    items: list
```

You want to validate each order item rather than accepting arbitrary objects.

### What is wrong?

The `items` field is declared as a generic list.

The model does not define the expected structure of each item.

Consequently, the model does not provide the desired field-level validation and structure for the individual order items.

### Ideal Interview Answer

I would create a separate Pydantic model for the nested object and use it as the element type of the list.

Pydantic will validate each item against the nested model.

This provides a clear API contract and validates nested data recursively.

### Corrected Code

```
from pydantic import BaseModel

class OrderItem(BaseModel):

    product_id: int

    quantity: int

class OrderCreate(BaseModel):

    customer_id: int

    items: list[OrderItem]
```

### Additional Validation

```
from pydantic import Field

class OrderItem(BaseModel):

    product_id: int

    quantity: int = Field(
        gt=0
    )
```

Now, quantities must be greater than zero.

### Why Is This Better?

- Each nested object has a defined structure.
- Validation is recursive.
- API documentation becomes more descriptive.
- Data handling becomes more predictable.
- Nested validation errors can identify specific fields.

---

---

## Question 8: How Would You Validate Multiple Fields Together?

### Scenario

Your API accepts a password and password confirmation.

```
{
  "password": "StrongPassword123",
  "confirm_password": "StrongPassword123"
}
```

You need to ensure both fields match.

You cannot validate this rule by validating either field independently.

### Ideal Interview Answer

I would use a model-level validator because the validation depends on multiple fields.

In Pydantic v2, `model_validator` can validate the entire model.

I would use `mode="after"` when the validation should operate on the fully constructed model.

### Corrected Code

```
from pydantic import BaseModel, model_validator

class UserRegistration(BaseModel):

    password: str

    confirm_password: str

    @model_validator(mode="after")
    def validate_passwords(self):

        if (
            self.password
            != self.confirm_password
        ):

            raise ValueError(
                "Passwords do not match"
            )

        return self
```

### Why Use a Model Validator?

A field validator is suitable when the validation depends primarily on one field.

A model validator is suitable when validation depends on multiple fields or the model as a whole.

### Production Consideration

I would ensure that password confirmation is not unnecessarily retained or exposed in logs or response models.

---

## Question 9: Why Is Your Pydantic Serialization Producing Unexpected Fields?

### Scenario

Your API returns a Pydantic model.

```
from pydantic import BaseModel

class UserResponse(BaseModel):

    id: int

    name: str

    email: str
```

You want to convert it into a dictionary before passing it to another component.

Your implementation uses:

```
user.dict()
```

However, your project uses Pydantic v2.

### What is wrong?

In Pydantic v2, `.dict()` is deprecated in favor of `model_dump()`.

Although `.dict()` may still work for compatibility, the newer API should be used in new Pydantic v2 code.

### Ideal Interview Answer

I would use `model_dump()` to serialize a Pydantic model into a Python dictionary.

It provides several options to control serialization, including excluding fields, excluding unset fields, and excluding `None` values.

### Corrected Code

```
from pydantic import BaseModel

class UserResponse(BaseModel):

    id: int

    name: str

    email: str

user = UserResponse(
    id=1,
    name="John",
    email="john@example.com"
)

data = user.model_dump()
```

### Example With Exclusion

```
data = user.model_dump(
    exclude={"email"}
)
```

### JSON Serialization

If I need a JSON string rather than a Python dictionary, I would use:

```
json_data = user.model_dump_json()
```

### Important Distinction

- `model_dump()` returns a Python dictionary.
- `model_dump_json()` returns a JSON string.

I would use the method appropriate to the receiving component rather than converting everything to JSON unnecessarily.

---

## Question 10: How Would You Avoid Repeating Validation Logic Across Multiple Pydantic Models?

### Scenario

Your application has several models that require email validation.

```
class UserCreate(BaseModel):

    email: str

class UserUpdate(BaseModel):

    email: str | None = None

class AdminCreate(BaseModel):

    email: str
```

You want to apply the same email normalization and validation behavior across these models.

### What is wrong?

If each model implements its own email validation logic, the application may develop inconsistent validation behavior.

Duplicated logic also increases maintenance effort.

### Ideal Interview Answer

I would reuse validation logic where appropriate.

Pydantic v2 supports reusable validators, and I could also use a common type or shared helper function.

For simple email validation, I would consider Pydantic's `EmailStr` type, which uses an additional dependency for email validation.

For more complex normalization requirements, I would define reusable validation logic.

### Option 1: Using `EmailStr`

```
from pydantic import BaseModel, EmailStr

class UserCreate(BaseModel):

    email: EmailStr

class UserUpdate(BaseModel):

    email: EmailStr | None = None
```

`EmailStr` validates email-like input using its validation library, rather than merely checking that the value is a string.

### Option 2: Reusable Validator

```
from pydantic import BaseModel, field_validator

def normalize_email(value):

    value = value.strip().lower()

    if "@" not in value:

        raise ValueError(
            "Invalid email"
        )

    return value

class UserCreate(BaseModel):

    email: str

    _normalize_email = field_validator(
        "email"
    )(normalize_email)

class UserUpdate(BaseModel):

    email: str | None = None

    _normalize_email = field_validator(
        "email"
    )(normalize_email)
```

### Production Consideration

The second example illustrates reusable normalization logic, but checking for `@` is not comprehensive email validation.

For actual email validation, I would use an appropriate validation type or library and keep normalization requirements separate from validation requirements.

---

# Chapter 8 – Concepts Covered

- Pydantic validation and type coercion.
- Strict validation.
- `ConfigDict`.
- `extra="forbid"`.
- Request models versus response models.
- FastAPI `response_model`.
- SQLAlchemy ORM integration.
- `from_attributes=True`.
- `model_validate()`.
- PATCH and partial updates.
- `model_dump(exclude_unset=True)`.
- `exclude_none` versus `exclude_unset`.
- `field_validator`.
- `model_validator`.
- Nested Pydantic models.
- Field constraints.
- Reusable validation.
- `EmailStr`.
- `model_dump()`.
- `model_dump_json()`.

**Next chapter: FastAPI Fundamentals (Advanced) – Scenario-Based Interview Questions.**
