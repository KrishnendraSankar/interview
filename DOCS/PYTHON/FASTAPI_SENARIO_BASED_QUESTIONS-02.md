# Chapter 18: Performance Optimization – Scenario-Based Interview Questions

This chapter focuses on identifying and resolving performance bottlenecks in Python backend applications using FastAPI, SQLAlchemy, PostgreSQL, MongoDB and asynchronous programming.

## Q1. API Response Time Increases Significantly Under Concurrent Requests

Your FastAPI application performs well when tested with 5 concurrent users.

However, when 500 concurrent requests arrive, response times increase significantly and some requests time out.

### How would you investigate and optimize the application?

### Ideal Interview Answer

I would first identify where the bottleneck exists instead of immediately increasing server resources.

I would investigate the following areas:

**1. Event loop blocking**

Check whether asynchronous endpoints are executing blocking operations such as:

- Synchronous database queries.
- `requests` HTTP calls.
- `time.sleep()`.
- CPU-intensive processing.

I would replace blocking operations with asynchronous alternatives or offload them to threads or processes where appropriate.

**2. Database performance**

Check:

- Slow queries.
- Missing indexes.
- N+1 queries.
- Connection pool exhaustion.
- Long-running transactions.

**3. External API latency**

Check whether external services are responding slowly or causing request timeouts.

**4. Resource utilization**

Monitor:

- CPU usage.
- Memory usage.
- Network utilization.
- Database connections.
- Thread pool utilization.

**5. Application concurrency**

Review Uvicorn worker configuration, database connection pools and concurrency limits.

I would use load testing and profiling tools to reproduce the problem.

My approach would be to identify the bottleneck first and optimize that component rather than blindly increasing the number of workers.

---

## Q2. An Async Endpoint Performs CPU-Intensive Operations

Consider:

```
@app.post("/generate-report")
async def generate_report(request: ReportRequest):

    result = perform_large_calculation(request.data)

    return {"result": result}
```

`perform_large_calculation()` performs complex calculations and takes 5 seconds.

During this time, other API requests become slow.

### Why does this happen, and how would you fix it?

### Ideal Interview Answer

The problem is that CPU-intensive work is running directly on the event loop.

Python's async programming is particularly useful for I/O-bound operations. It does not automatically make CPU-intensive operations execute in parallel.

While the calculation is running, the event loop cannot efficiently process other coroutines.

I would consider different approaches.

**Approach 1: ProcessPoolExecutor**

For CPU-intensive Python operations, I would use a process pool.

```
import asyncio
from concurrent.futures import ProcessPoolExecutor

executor = ProcessPoolExecutor(max_workers=4)


@app.post("/generate-report")
async def generate_report(request: ReportRequest):

    loop = asyncio.get_running_loop()

    result = await loop.run_in_executor(
        executor,
        perform_large_calculation,
        request.data
    )

    return {"result": result}
```

**Approach 2: Background job processing**

If the operation takes several seconds or minutes, I would consider moving it to Celery.

The API can return a job ID immediately while a worker processes the report.

**Approach 3: Optimize the computation**

If the calculation is inefficient, I would profile it and consider optimized libraries such as NumPy where appropriate.

I would choose the approach based on processing duration, workload and whether the operation must complete within the HTTP request.

---

## Q3. An API Executes Multiple Independent External API Calls Sequentially

Consider:

```
@app.get("/dashboard")
async def dashboard():

    users = await get_users()
    orders = await get_orders()
    payments = await get_payments()

    return {
        "users": users,
        "orders": orders,
        "payments": payments
    }
```

Each external API takes approximately 2 seconds.

The dashboard endpoint takes around 6 seconds to respond.

### How would you optimize it?

### Ideal Interview Answer

The problem is that the external API calls are independent but executed sequentially.

I would execute them concurrently using `asyncio.gather()`.

```
import asyncio


@app.get("/dashboard")
async def dashboard():

    users, orders, payments = await asyncio.gather(
        get_users(),
        get_orders(),
        get_payments()
    )

    return {
        "users": users,
        "orders": orders,
        "payments": payments
    }
```

Instead of waiting for each operation to complete before starting the next, the event loop can manage all three operations concurrently.

If each operation takes approximately 2 seconds, total execution time can approach 2 seconds rather than 6 seconds, excluding overhead.

However, I would also consider:

- Individual request timeouts.
- Partial failure handling.
- Concurrency limits.
- External service rate limits.

If one service is allowed to fail without failing the entire dashboard, I would handle exceptions individually or use `return_exceptions=True` and inspect each result.

---

## Q4. An API Is Slow Because of Repeated Database Queries

Consider:

```
@app.get("/orders")
async def get_orders(db: AsyncSession = Depends(get_db)):

    result = await db.execute(select(Order))

    orders = result.scalars().all()

    response = []

    for order in orders:

        user = await db.get(User, order.user_id)

        response.append({
            "order_id": order.id,
            "user_name": user.name
        })

    return response
```

The endpoint retrieves 1,000 orders and performs an additional database lookup for every order.

### How would you optimize it?

### Ideal Interview Answer

This is another example of the N+1 query problem.

The application executes:

- One query to retrieve orders.
- Up to 1,000 additional queries to retrieve users.

I would use a SQL JOIN to retrieve the required data in one query.

```
from sqlalchemy import select

stmt = (
    select(Order, User)
    .join(User, Order.user_id == User.id)
)

result = await db.execute(stmt)

rows = result.all()

response = [
    {
        "order_id": order.id,
        "user_name": user.name
    }
    for order, user in rows
]
```

Alternatively, if the ORM relationship is configured, I could use eager loading.

```
stmt = select(Order).options(
    joinedload(Order.user)
)
```

I would also ensure that the join columns are appropriately indexed.

The objective is to minimize unnecessary database round trips.

---

## Q5. An API Returns a Very Large JSON Response

Consider:

```
@app.get("/products")
async def get_products():

    products = await product_repository.get_all()

    return products
```

The endpoint returns 100,000 products.

The API consumes high memory, response serialization takes time and network transfer becomes expensive.

### How would you optimize it?

### Ideal Interview Answer

I would first question whether the client actually needs all 100,000 records in one response.

I would consider the following optimizations.

**1. Pagination**

Return a limited number of records per request.

**2. Field projection**

Return only the fields required by the client.

**3. Streaming**

If the client genuinely needs a large export, I would consider streaming the response.

```
from fastapi.responses import StreamingResponse
import json


@app.get("/export")
async def export_products():

    async def generate():

        cursor = product_collection.find({})

        async for product in cursor:
            yield json.dumps(product, default=str) + "\n"

    return StreamingResponse(
        generate(),
        media_type="application/x-ndjson"
    )
```

**4. Background processing**

For very large exports, I would generate the file through a background worker and allow the client to retrieve it when ready.

**5. Compression**

I would consider response compression for large payloads where the additional CPU cost is justified.

My preferred solution depends on whether the endpoint is intended for normal API consumption or bulk data export.

---

## Q6. An API Makes the Same Database Query Repeatedly

Consider:

```
@app.get("/categories")
async def get_categories(db: AsyncSession = Depends(get_db)):

    result = await db.execute(
        select(Category)
    )

    return result.scalars().all()
```

The categories rarely change, but thousands of requests execute the same query.

### How would you optimize this?

### Ideal Interview Answer

I would introduce caching because the data changes infrequently.

Redis can be used as a distributed cache shared across multiple application workers.

```
import json

@app.get("/categories")
async def get_categories(db: AsyncSession = Depends(get_db)):

    cached = await redis.get("categories")

    if cached:
        return json.loads(cached)

    result = await db.execute(
        select(Category)
    )

    categories = [
        {
            "id": category.id,
            "name": category.name
        }
        for category in result.scalars().all()
    ]

    await redis.set(
        "categories",
        json.dumps(categories),
        ex=300
    )

    return categories
```

This is a cache-aside approach.

The flow is:

```
Request
   |
   v
Check Redis
   |
   +---- Cache Hit ----> Return Cached Data
   |
   +---- Cache Miss
             |
             v
        Query Database
             |
             v
        Store in Redis
             |
             v
        Return Response
```

I would also implement cache invalidation when categories are updated.

For frequently accessed data, I would consider cache stampede protection so that many simultaneous cache misses do not trigger the same expensive database query.

---

## Q7. An API Has High Memory Consumption Even Though the Request Volume Is Low

Your FastAPI application runs for several hours.

Memory usage gradually increases from 300 MB to 2 GB, even when traffic remains relatively stable.

### How would you investigate this?

### Ideal Interview Answer

I would investigate whether the application has a memory leak or simply retains memory due to caching, object allocation or workload patterns.

I would use profiling tools such as:

- `tracemalloc`
- `memory_profiler`
- Python garbage collection diagnostics.

Example using `tracemalloc`:

```
import tracemalloc

tracemalloc.start()

# Execute application workload

snapshot = tracemalloc.take_snapshot()

top_stats = snapshot.statistics("lineno")

for stat in top_stats[:10]:
    print(stat)
```

I would investigate common causes:

1. Global lists or dictionaries that grow continuously.
2. Unbounded in-memory caches.
3. Background tasks that retain references.
4. Large query results stored in memory.
5. Unclosed resources.
6. Objects retained by circular references.
7. Large response payloads.

I would also compare memory snapshots over time.

For production, I would monitor memory usage per worker and investigate whether the increase is gradual or associated with specific endpoints.

I would not immediately assume that Python's garbage collector is malfunctioning.

---

## Q8. An API Becomes Slow Because Too Many Requests Hit an External Service

Consider:

```
@app.get("/external-data")
async def external_data():

    return await external_service.fetch()
```

During a traffic spike, thousands of requests reach the external service simultaneously.

The external provider starts returning HTTP 429 responses.

### How would you control concurrency?

### Ideal Interview Answer

I would introduce concurrency limiting using `asyncio.Semaphore`.

```
import asyncio

external_api_semaphore = asyncio.Semaphore(20)


async def fetch_external_data():

    async with external_api_semaphore:
        return await external_service.fetch()
```

Endpoint:

```
@app.get("/external-data")
async def external_data():

    return await fetch_external_data()
```

This limits the number of concurrent external API calls within one application process.

However, there is an important production consideration.

If the application runs with four worker processes and each process allows 20 concurrent requests, the total possible concurrency is approximately 80.

If I need a global limit across all workers or multiple application instances, I would use distributed rate limiting or concurrency coordination through Redis or another shared system.

I would also implement:

- Request timeouts.
- Retry policies with exponential backoff and jitter.
- Circuit breakers.
- Provider rate-limit awareness.
- Monitoring of 429 responses.

I would avoid retrying immediately in a tight loop because that can increase pressure on an already overloaded service.

---

## Q9. An API Is Slow Because of Excessive Logging

Consider:

```
@app.get("/users")
async def get_users():

    users = await user_service.get_users()

    logger.info("Users: %s", users)

    return users
```

The endpoint returns thousands of records, and logging the entire response significantly increases processing time and log storage.

### How would you optimize logging?

### Ideal Interview Answer

The problem is logging large objects and unnecessary data.

Logging can introduce overhead because the application must format messages, serialize objects and write data to logging handlers.

I would log useful metadata instead of complete response payloads.

```
logger.info(
    "Users retrieved successfully",
    extra={
        "user_count": len(users),
        "operation": "get_users"
    }
)
```

I would also consider:

- Appropriate log levels.
- Structured logging.
- Asynchronous log shipping.
- Log sampling for high-volume events.
- Avoiding sensitive information.
- Avoiding expensive serialization when debug logging is disabled.

I would retain detailed error logging while keeping routine success logs concise.

---

## Q10. An API Is Slow Because of Too Many Concurrent Database Requests

Your FastAPI application runs with four Uvicorn workers.

The SQLAlchemy connection pool is configured as follows:

```
engine = create_async_engine(
    DATABASE_URL,
    pool_size=20,
    max_overflow=10
)
```

The PostgreSQL server has a maximum connection capacity of 100.

During traffic spikes, the database becomes overloaded.

### How would you analyze and optimize this configuration?

### Ideal Interview Answer

The important point is that every worker process maintains its own SQLAlchemy connection pool.

With four workers:

```
Maximum connections per worker = 20 + 10 = 30

Total possible connections = 4 × 30 = 120
```

This exceeds the database's maximum connection capacity of 100, even before considering other applications or administrative connections.

I would first calculate the total possible database connections across all workers and application instances.

Then I would:

1. Reduce the pool size based on actual database capacity.
2. Set an appropriate `max_overflow`.
3. Reserve connections for other services and administrative operations.
4. Investigate slow queries and long-running transactions.
5. Use connection pooling infrastructure such as PgBouncer when appropriate.
6. Limit application concurrency if database capacity is the bottleneck.

I would also monitor connection usage, pool wait times and query execution time.

Increasing the number of workers or connection pool size does not always improve performance. If PostgreSQL is already saturated, it can make the situation worse.

The goal is to balance application concurrency with the actual capacity of the database.

---

**Chapter 18 completed.**

Next chapter: **Chapter 19 – Caching with Redis (Scenario-Based Interview Questions)**.

# Chapter 18 (Additional): Performance Optimization – Advanced Scenario-Based Interview Questions

These additional scenarios focus on real-world performance problems encountered in production Python and FastAPI applications. They cover bottleneck identification, database optimization, concurrency, memory management, caching, resource utilization, and performance troubleshooting.

---

## Q11. API Response Time Increases Under Concurrent Load

A FastAPI endpoint performs three independent operations:

```
@app.get("/dashboard")
async def get_dashboard():
    profile = await get_profile()
    orders = await get_orders()
    notifications = await get_notifications()

    return {
        "profile": profile,
        "orders": orders,
        "notifications": notifications
    }
```

Each operation takes approximately 300 ms.

### What is wrong?

The endpoint executes independent I/O operations sequentially. Its total execution time is approximately 900 ms, even though the operations do not depend on each other.

### Ideal Interview Answer

I would first identify whether these operations are independent. If they are, I would execute them concurrently using `asyncio.gather()`.

```
import asyncio

@app.get("/dashboard")
async def get_dashboard():
    profile, orders, notifications = await asyncio.gather(
        get_profile(),
        get_orders(),
        get_notifications()
    )

    return {
        "profile": profile,
        "orders": orders,
        "notifications": notifications
    }
```

Now, the endpoint's execution time can approach the duration of the slowest operation rather than the sum of all three.

However, I would also consider:

- Whether the downstream services support concurrent requests.
- Whether concurrency needs to be limited using a semaphore.
- How partial failures should be handled.
- Whether all operations have appropriate timeouts.

**Important:** `asyncio.gather()` improves latency for independent I/O-bound operations. It does not make CPU-bound operations execute in parallel.

---

## Q12. Database Connection Pool Exhaustion During Peak Traffic

A FastAPI application works correctly during normal traffic but starts returning database connection timeout errors during peak traffic.

The application uses:

```
engine = create_async_engine(
    DATABASE_URL,
    pool_size=20,
    max_overflow=10
)
```

The application runs with four worker processes.

### What is wrong?

The developer is considering the connection pool size for only one worker.

SQLAlchemy connection pools are generally maintained per process. Therefore, with four workers:

- Pool size: 20 × 4 = 80 connections.
- Maximum overflow: 10 × 4 = 40 connections.
- Maximum potential connections: 120.

If the database supports fewer connections than this, the application can exhaust the database's connection capacity.

### Ideal Interview Answer

I would calculate the total possible database connections across all application workers and other services.

The connection requirement is:

```
Total connections =
    Number of workers × (pool_size + max_overflow)
```

I would then configure the pool based on the database's available connection capacity.

For example:

```
engine = create_async_engine(
    DATABASE_URL,
    pool_size=10,
    max_overflow=5,
    pool_timeout=30,
    pool_recycle=1800,
)
```

With four workers:

```
4 × (10 + 5) = 60 maximum connections
```

I would also investigate:

1. Whether database sessions are being closed properly.
2. Whether long-running transactions are holding connections.
3. Whether application code is waiting on external APIs while holding database connections.
4. Whether queries are unnecessarily slow.
5. Whether connection pool metrics indicate exhaustion.

If the application genuinely needs more connections than the database can efficiently handle, I would evaluate connection pooling infrastructure such as PgBouncer.

**Important:** Increasing the connection pool size without understanding database capacity can make the problem worse.

---

## Q13. API Becomes Slow Because of Excessive Pydantic Serialization

An endpoint retrieves thousands of database records and returns them directly.

```
@app.get("/products")
async def get_products(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Product)
    )

    products = result.scalars().all()

    return products
```

The database query completes quickly, but the overall API response is slow.

### What is wrong?

The problem may not be the database query itself.

Potential bottlenecks include:

- Loading too many records.
- ORM object-to-Pydantic conversion.
- Serialization of large nested objects.
- Large JSON response generation.
- Network transfer time.

### Ideal Interview Answer

I would measure the execution time of individual stages instead of assuming the database is responsible.

I would first introduce pagination:

```
@app.get("/products")
async def get_products(
    page: int = 1,
    page_size: int = 50,
    db: AsyncSession = Depends(get_db),
):
    offset = (page - 1) * page_size

    result = await db.execute(
        select(Product)
        .offset(offset)
        .limit(page_size)
    )

    return result.scalars().all()
```

I would also avoid loading unnecessary columns:

```
stmt = select(
    Product.id,
    Product.name,
    Product.price
).limit(50)

result = await db.execute(stmt)

products = result.mappings().all()
```

For large datasets, I would consider:

- Cursor-based pagination.
- Returning only required fields.
- Avoiding unnecessarily deep nested response models.
- Streaming or asynchronous export jobs for large downloads.
- Measuring serialization time separately from database execution time.

**Important:** A fast SQL query does not necessarily mean a fast API response.

---

## Q14. Application Memory Continuously Increases

A FastAPI application initially consumes 200 MB of memory. After running for several hours, memory usage reaches 2 GB and continues increasing.

The application contains:

```
CACHE = {}

@app.get("/users/{user_id}")
async def get_user(user_id: int):
    user = await fetch_user(user_id)

    CACHE[user_id] = user

    return user
```

### What is wrong?

The global dictionary continuously stores user objects without any expiration or eviction mechanism.

As new users are requested, the dictionary grows indefinitely.

This can cause:

- Increasing memory consumption.
- Garbage collection overhead.
- Container memory exhaustion.
- Application crashes due to out-of-memory errors.

### Ideal Interview Answer

I would first investigate whether the memory increase is caused by an actual memory leak or intentionally retained objects.

I could use `tracemalloc` to identify memory allocation sources:

```
import tracemalloc

tracemalloc.start()

# Application operations

snapshot = tracemalloc.take_snapshot()

for stat in snapshot.statistics("lineno")[:10]:
    print(stat)
```

For caching, I would avoid an unbounded global dictionary.

For a small process-local cache, I could use a bounded cache:

```
from functools import lru_cache

@lru_cache(maxsize=1000)
def get_cached_configuration(key: str):
    return load_configuration(key)
```

For application data that requires expiration, distributed access, or shared state across workers, I would consider Redis with an appropriate TTL and eviction policy.

I would also check:

- Whether background tasks retain references.
- Whether database sessions or results remain alive.
- Whether large objects are unnecessarily stored in memory.
- Whether queues are growing faster than workers can process them.

**Important:** Garbage collection cannot reclaim objects that are still referenced by application code.

---

## Q15. High CPU Usage Despite Low API Traffic

A FastAPI application shows high CPU usage even though incoming traffic is relatively low.

The endpoint contains:

```
@app.get("/report")
async def generate_report():
    result = []

    for i in range(10_000_000):
        result.append(i * i)

    return {"count": len(result)}
```

### What is wrong?

The endpoint performs CPU-intensive work directly inside the async event loop.

An `async def` function does not automatically execute CPU-intensive code in parallel.

While this loop runs, the event loop cannot efficiently process other asynchronous requests handled by that worker.

### Ideal Interview Answer

I would first determine whether the operation is CPU-bound or I/O-bound.

For CPU-intensive work, I would avoid executing it directly inside the event loop.

For an isolated CPU-bound function, I could use a process pool:

```
import asyncio
from concurrent.futures import ProcessPoolExecutor

executor = ProcessPoolExecutor()

def calculate_report():
    return sum(i * i for i in range(10_000_000))

@app.get("/report")
async def generate_report():
    loop = asyncio.get_running_loop()

    result = await loop.run_in_executor(
        executor,
        calculate_report
    )

    return {"result": result}
```

For large or long-running reports, I would consider moving the operation to a background worker such as Celery.

I would also investigate whether the calculation can be optimized algorithmically or performed incrementally.

**Important:** Threads are generally useful for blocking I/O-bound operations. Processes are often more suitable for CPU-bound Python work because of the GIL.

---

## Q16. Slow API Due to N+1 Queries

An endpoint returns a list of orders with customer information.

```
@app.get("/orders")
async def get_orders(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Order))
    orders = result.scalars().all()

    response = []

    for order in orders:
        response.append({
            "id": order.id,
            "amount": order.amount,
            "customer": order.customer.name
        })

    return response
```

The endpoint becomes increasingly slow as the number of orders increases.

### What is wrong?

Accessing `order.customer` inside the loop may trigger an additional query for every order if the relationship is not eagerly loaded.

For 100 orders, the application may execute:

```
1 query  → Fetch orders
100 queries → Fetch customers
```

This is the N+1 query problem.

### Ideal Interview Answer

I would inspect the generated SQL queries and use eager loading to fetch related data efficiently.

For an async SQLAlchemy application:

```
from sqlalchemy import select
from sqlalchemy.orm import selectinload

stmt = (
    select(Order)
    .options(selectinload(Order.customer))
)

result = await db.execute(stmt)

orders = result.scalars().all()
```

Now SQLAlchemy fetches orders and their related customers using a small number of queries instead of one query per order.

I would also consider:

- `joinedload()` when a join is appropriate.
- `selectinload()` for collections or relationships where separate batched queries are suitable.
- Selecting only the required columns.
- Adding indexes to frequently filtered or joined columns.

**Important:** I would verify the actual SQL query count rather than assuming that ORM relationship access is always efficient.

---

## Q17. Cache Improves Database Performance but API Still Becomes Slow

A FastAPI application uses Redis to cache frequently accessed product information.

```
@app.get("/products/{product_id}")
async def get_product(product_id: int):
    cached = await redis.get(f"product:{product_id}")

    if cached:
        return json.loads(cached)

    product = await fetch_product_from_db(product_id)

    await redis.set(
        f"product:{product_id}",
        json.dumps(product)
    )

    return product
```

Despite caching, the application becomes slow during traffic spikes.

### What could be wrong?

There are several possible problems:

1. Redis requests themselves may be slow.
2. Cache misses may cause many simultaneous database queries.
3. Redis connections may be exhausted.
4. Serialization and deserialization may be expensive.
5. The cache may be too large or poorly configured.
6. Redis may be running on a resource-constrained instance.

A particularly important issue is the cache stampede.

When a popular cache key expires, many requests may simultaneously miss the cache and query the database.

### Ideal Interview Answer

I would first measure:

- Redis latency.
- Cache hit ratio.
- Cache miss ratio.
- Database query count.
- Redis connection utilization.
- Serialization time.

To prevent multiple requests from rebuilding the same cache entry simultaneously, I could use a distributed lock or another single-flight mechanism.

A simplified Redis lock example:

```
import asyncio
import json
import uuid

async def get_product(product_id: int):
    key = f"product:{product_id}"

    cached = await redis.get(key)

    if cached:
        return json.loads(cached)

    lock_key = f"lock:{key}"
    lock_value = str(uuid.uuid4())

    acquired = await redis.set(
        lock_key,
        lock_value,
        nx=True,
        ex=10
    )

    if acquired:
        try:
            # Double-check after acquiring the lock.
            cached = await redis.get(key)

            if cached:
                return json.loads(cached)

            product = await fetch_product_from_db(product_id)

            await redis.set(
                key,
                json.dumps(product),
                ex=300
            )

            return product

        finally:
            # Production implementation must release the lock
            # only if the stored value matches lock_value.
            await release_lock_if_owner(lock_key, lock_value)

    # Another request is rebuilding the cache.
    for _ in range(20):
        await asyncio.sleep(0.05)

        cached = await redis.get(key)

        if cached:
            return json.loads(cached)

    return await fetch_product_from_db(product_id)
```

The `release_lock_if_owner()` operation should use an atomic Redis Lua script to verify ownership before deleting the lock. A simple `GET` followed by `DELETE` is not safe because another request could acquire the lock between those operations.

For high-traffic systems, I would also consider:

- TTL jitter to avoid many keys expiring together.
- Stale-while-revalidate caching.
- Limiting concurrent database requests.
- Monitoring cache hit ratio.

**Important:** Redis caching does not automatically guarantee better performance. Cache behavior and downstream load must also be monitored.

---

## Q18. API Latency Increases Because of External API Calls

A FastAPI endpoint calls an external payment service.

```
@app.post("/payments")
async def create_payment(request: PaymentRequest):
    response = requests.post(
        "https://payment-service.example.com/pay",
        json=request.model_dump()
    )

    return response.json()
```

The endpoint becomes slow under concurrent traffic.

### What is wrong?

The endpoint is asynchronous, but it uses the synchronous `requests` library.

The blocking HTTP call prevents the event loop from processing other requests efficiently.

There is also no explicit timeout.

### Ideal Interview Answer

I would replace the synchronous HTTP client with an asynchronous client such as `httpx.AsyncClient`.

I would also configure timeouts and handle downstream failures.

```
import httpx

@app.post("/payments")
async def create_payment(request: PaymentRequest):
    timeout = httpx.Timeout(10.0)

    async with httpx.AsyncClient(timeout=timeout) as client:
        response = await client.post(
            "https://payment-service.example.com/pay",
            json=request.model_dump()
        )

    response.raise_for_status()

    return response.json()
```

For a production application, I would generally create a shared `AsyncClient` during application lifespan rather than creating a new client for every request. This allows connection pooling and reuse.

I would also consider:

- Connection timeouts and read timeouts.
- Retry policies for transient failures.
- Circuit breakers.
- Concurrency limits.
- Idempotency for payment operations.
- Monitoring external service latency.

**Important:** Retries on payment operations must be designed carefully. A retry without idempotency protection can result in duplicate payments.

---

## Q19. Application Becomes Slow Due to Excessive Logging

A FastAPI application logs every request and response body.

```
@app.middleware("http")
async def logging_middleware(request, call_next):
    body = await request.body()

    response = await call_next(request)

    print(body)
    print(response)

    return response
```

The application becomes slower under high traffic.

### What is wrong?

Excessive logging can introduce significant overhead.

Potential problems include:

- Large request and response body processing.
- Expensive serialization.
- Synchronous console or file output.
- Excessive disk I/O.
- Sensitive information being logged.
- Increased memory usage.

### Ideal Interview Answer

I would avoid logging complete request and response bodies by default.

Instead, I would log structured metadata:

```
import logging
import time
import uuid

logger = logging.getLogger(__name__)

@app.middleware("http")
async def logging_middleware(request, call_next):
    request_id = str(uuid.uuid4())
    start_time = time.perf_counter()

    response = await call_next(request)

    duration = time.perf_counter() - start_time

    logger.info(
        "Request completed",
        extra={
            "request_id": request_id,
            "method": request.method,
            "path": request.url.path,
            "status_code": response.status_code,
            "duration_ms": round(duration * 1000, 2),
        }
    )

    response.headers["X-Request-ID"] = request_id

    return response
```

I would also:

- Use appropriate log levels.
- Avoid logging sensitive information.
- Use asynchronous or non-blocking log shipping where appropriate.
- Configure log rotation and retention.
- Sample high-volume access logs if necessary.
- Keep detailed debugging logs disabled in normal production operation.

**Important:** Logging is essential for observability, but excessive logging can itself become a performance bottleneck.

---

## Q20. API Performance Degrades Because of Too Many Concurrent Requests

An endpoint calls a third-party service for every incoming request.

```
@app.get("/external-data")
async def get_external_data():
    async with httpx.AsyncClient() as client:
        response = await client.get(EXTERNAL_API_URL)

    return response.json()
```

During peak traffic, the external service starts returning rate-limit errors and the application becomes unstable.

### What is wrong?

The application allows an uncontrolled number of concurrent outbound requests.

Even though the endpoint is asynchronous, excessive concurrency can overwhelm:

- The external service.
- Local connection resources.
- The application's memory.
- The network.
- The application's own worker capacity.

### Ideal Interview Answer

I would introduce concurrency limits and reuse an HTTP client.

For example:

```
import asyncio
import httpx
from contextlib import asynccontextmanager
from fastapi import FastAPI

external_api_semaphore = asyncio.Semaphore(20)

@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.http_client = httpx.AsyncClient(
        timeout=10.0
    )
    yield
    await app.state.http_client.aclose()

app = FastAPI(lifespan=lifespan)

@app.get("/external-data")
async def get_external_data():
    async with external_api_semaphore:
        response = await app.state.http_client.get(
            EXTERNAL_API_URL
        )

    response.raise_for_status()

    return response.json()
```

The semaphore limits the number of concurrent requests handled by that application process.

However, I would remember that an in-memory semaphore is process-local. If the application runs with multiple workers or multiple instances, the total concurrency limit will be multiplied.

For a global limit across instances, I would consider distributed rate limiting or concurrency control using Redis.

I would also consider:

- Respecting the external service's rate limits.
- Implementing exponential backoff with jitter.
- Using a circuit breaker.
- Caching frequently requested responses.
- Returning controlled errors when the downstream service is unavailable.

**Important:** Increasing concurrency does not always improve throughput. Beyond a certain point, it can reduce overall system stability.

---

## Q21. API Response Time Is High Due to Offset Pagination

An endpoint uses offset pagination:

```
@app.get("/orders")
async def get_orders(
    page: int = 1,
    page_size: int = 50,
    db: AsyncSession = Depends(get_db)
):
    offset = (page - 1) * page_size

    result = await db.execute(
        select(Order)
        .order_by(Order.id)
        .offset(offset)
        .limit(page_size)
    )

    return result.scalars().all()
```

The first few pages load quickly, but page numbers near the end become increasingly slow.

### What is wrong?

With large offsets, the database may need to scan or skip many rows before returning the requested records.

For example, fetching page 10,000 with 50 records requires skipping approximately 499,950 rows.

### Ideal Interview Answer

For large datasets, I would consider cursor-based pagination.

Instead of specifying how many rows to skip, the client provides the last seen record ID.

```
@app.get("/orders")
async def get_orders(
    last_id: int | None = None,
    page_size: int = 50,
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Order).order_by(Order.id)

    if last_id is not None:
        stmt = stmt.where(Order.id > last_id)

    stmt = stmt.limit(page_size)

    result = await db.execute(stmt)

    orders = result.scalars().all()

    next_cursor = orders[-1].id if orders else None

    return {
        "items": orders,
        "next_cursor": next_cursor
    }
```

I would ensure that the cursor column is indexed and that the ordering is deterministic.

For non-unique sorting columns, I would use a composite cursor, such as `(created_at, id)`, to avoid missing or duplicating records.

**Important:** Offset pagination is convenient for small datasets and page-number navigation. Cursor pagination is generally more efficient for large datasets and frequently changing records.

---

## Q22. Background Tasks Cause API Performance Degradation

A FastAPI endpoint performs a database operation and then sends an email.

```
@app.post("/register")
async def register_user(user: UserCreate):
    new_user = await create_user(user)

    await send_welcome_email(new_user.email)

    return {"message": "User registered"}
```

The email service is slow, so the registration API takes several seconds to respond.

### What is wrong?

The API waits for an operation that does not necessarily need to complete before returning the registration response.

This increases response latency and ties up request-processing resources.

### Ideal Interview Answer

If the email is a non-critical operation that can happen after registration, I would move it to background processing.

For a simple, short-lived task, FastAPI's `BackgroundTasks` may be sufficient:

```
from fastapi import BackgroundTasks

@app.post("/register")
async def register_user(
    user: UserCreate,
    background_tasks: BackgroundTasks
):
    new_user = await create_user(user)

    background_tasks.add_task(
        send_welcome_email,
        new_user.email
    )

    return {"message": "User registered"}
```

However, FastAPI background tasks are not a durable distributed job-processing system.

For critical tasks that must survive application restarts, I would use a durable queue and a worker system such as Celery.

I would also consider the transactional outbox pattern if the database update and task publication must be coordinated reliably.

**Important:** Moving work to the background improves response latency, but it does not eliminate the work. Background workers still need sufficient capacity.

---

## Q23. High API Latency Despite Fast Database Queries

The database query takes 20 ms, but the API response takes 2 seconds.

The endpoint contains:

```
@app.get("/users")
async def get_users(db: AsyncSession = Depends(get_db)):
    start = time.perf_counter()

    result = await db.execute(select(User))
    users = result.scalars().all()

    db_time = time.perf_counter() - start

    return {
        "users": users,
        "db_time": db_time
    }
```

### What could be wrong?

The developer measures only database execution time and assumes the entire API should be fast.

However, total request latency includes multiple stages:

```
Total API latency =
    Request processing
    + Dependency execution
    + Database connection acquisition
    + Database query
    + ORM processing
    + Response serialization
    + Network transfer
```

The bottleneck could be anywhere outside the measured database query.

### Ideal Interview Answer

I would introduce stage-level instrumentation to identify where the time is being spent.

For example:

```
import time
import logging

logger = logging.getLogger(__name__)

@app.get("/users")
async def get_users(db: AsyncSession = Depends(get_db)):
    start = time.perf_counter()

    result = await db.execute(select(User))
    users = result.scalars().all()

    db_duration = time.perf_counter() - start

    logger.info(
        "Database query completed",
        extra={
            "duration_ms": round(db_duration * 1000, 2)
        }
    )

    return users
```

I would complement this with application-level tracing and metrics to measure:

- Request processing time.
- Dependency execution time.
- Database connection pool wait time.
- Query execution time.
- External API latency.
- Serialization time.
- Response size.

I would also check whether the endpoint loads too many records or triggers lazy-loaded relationships during serialization.

**Important:** I would optimize based on measured bottlenecks, not assumptions.

---

## Q24. Redis Cache Is Fast but Frequently Returns Stale Data

A product API caches product information in Redis.

```
await redis.set(
    f"product:{product_id}",
    json.dumps(product_data),
    ex=3600
)
```

An administrator updates the product price in PostgreSQL, but users continue seeing the old price for up to one hour.

### What is wrong?

The application uses a long TTL but does not invalidate or update the cache when the underlying data changes.

This creates a cache consistency problem.

### Ideal Interview Answer

I would define a cache invalidation strategy based on how frequently the data changes and how much staleness is acceptable.

For example, after successfully updating a product in the database, I could invalidate the corresponding Redis key:

```
async def update_product(product_id: int, update_data):
    async with db.begin():
        await update_product_in_db(
            product_id,
            update_data
        )

    await redis.delete(f"product:{product_id}")
```

The next request will fetch the latest data from the database and repopulate the cache.

For more complex applications, I would consider:

- Cache-aside invalidation.
- Updating the cache after database commits.
- Shorter TTLs for frequently changing data.
- Version-based cache keys.
- Event-driven cache invalidation.
- Transactional outbox patterns when cache invalidation must be reliably propagated.

I would avoid updating the cache before the database transaction commits, because the database operation might fail and leave the cache inconsistent.

**Important:** Cache invalidation should be coordinated with successful database updates, and the system should define an acceptable staleness window.

---

## Q25. Application Throughput Drops After Increasing Uvicorn Workers

An application originally runs with two workers. The team increases it to eight workers, expecting better performance.

Instead, the application starts experiencing more database timeouts and memory pressure.

### What could be wrong?

Increasing the worker count increases the number of application processes, but it also increases resource consumption.

Each worker may have its own:

- Database connection pool.
- Redis connection pool.
- HTTP client connection pool.
- In-memory cache.
- Background resources.

This can result in:

- Database connection exhaustion.
- Higher memory consumption.
- Increased context switching.
- CPU oversubscription.
- More contention for shared resources.

### Ideal Interview Answer

I would not assume that more workers always mean better performance.

I would first identify the application's workload characteristics.

For I/O-bound applications, asynchronous endpoints can handle many concurrent operations without requiring a large number of worker processes.

I would benchmark different worker counts while monitoring:

- CPU utilization.
- Memory utilization.
- Request throughput.
- P95 and P99 latency.
- Database connection usage.
- Event loop delays.
- Error rates.

I would also calculate the total database connection capacity:

```
Maximum DB connections =
    Number of workers ×
    (pool_size + max_overflow)
```

Then I would choose a worker count based on CPU resources, memory, downstream capacity, and measured performance.

**Important:** Worker count is a capacity-planning decision, not simply a number to increase whenever the API becomes slow.

---

**Chapter 18 – Additional Questions completed (Q11–Q25).**

Next chapter: **Chapter 19 – Caching with Redis (Scenario-Based Interview Questions).**

# Chapter 19: Caching with Redis – Scenario-Based Interview Questions

This chapter covers practical Redis scenarios commonly encountered in Python backend applications. The focus is on cache design, cache invalidation, cache stampede, distributed locking, rate limiting, atomic operations, Redis failures, and production performance.

---

## Q1. Cache-Aside Pattern – Database Is Queried on Every Request

You have a FastAPI endpoint that frequently retrieves product information.

```
@app.get("/products/{product_id}")
async def get_product(product_id: int):
    cached = await redis.get(f"product:{product_id}")

    if cached:
        return json.loads(cached)

    product = await fetch_product_from_db(product_id)

    await redis.set(
        f"product:{product_id}",
        json.dumps(product),
        ex=300
    )

    return product
```

Despite implementing Redis caching, the database is still receiving too many queries.

### What could be wrong?

Possible reasons include:

1. Cache keys are inconsistent between reads and writes.
2. The TTL is too short.
3. The application is caching the wrong data.
4. Different application instances are using different Redis configurations.
5. The cache is frequently evicted due to memory pressure.
6. Cache misses are happening because the application never populates the cache correctly.

### Ideal Interview Answer

I would first measure the cache hit ratio and miss ratio.

```
Cache hit ratio =
    Cache hits / Total cache requests × 100
```

I would also verify that the same cache key is used consistently.

A clean cache-aside implementation could look like this:

```
import json

async def get_product(product_id: int):
    cache_key = f"product:{product_id}"

    cached_data = await redis.get(cache_key)

    if cached_data is not None:
        return json.loads(cached_data)

    product = await fetch_product_from_db(product_id)

    if product is None:
        return None

    await redis.set(
        cache_key,
        json.dumps(product),
        ex=300
    )

    return product
```

In the cache-aside pattern:

1. Application checks Redis.
2. If data exists, return it.
3. If data does not exist, fetch it from the database.
4. Store the result in Redis.
5. Return the result.

I would also monitor Redis eviction statistics, TTL expiration, and application cache metrics.

**Important:** A cache implementation should be evaluated using hit ratio, latency, memory usage, and database load—not merely by confirming that Redis is being called.

---

## Q2. Cache Stampede – Thousands of Requests Hit the Database

A popular product is cached in Redis with a TTL of 5 minutes.

When the key expires, thousands of requests arrive simultaneously.

```
async def get_product(product_id: int):
    key = f"product:{product_id}"

    cached = await redis.get(key)

    if cached:
        return json.loads(cached)

    product = await fetch_product_from_db(product_id)

    await redis.set(
        key,
        json.dumps(product),
        ex=300
    )

    return product
```

### What is wrong?

When the cache expires, all concurrent requests may observe a cache miss.

They all query PostgreSQL and attempt to populate the same cache key.

This is known as a cache stampede or thundering herd problem.

It can overload the database even though the application has caching.

### Ideal Interview Answer

I would prevent multiple requests from rebuilding the same cache entry simultaneously.

One approach is to use a distributed lock.

```
import json
import uuid
import asyncio

async def get_product(product_id: int):
    key = f"product:{product_id}"
    lock_key = f"lock:{key}"

    cached = await redis.get(key)

    if cached:
        return json.loads(cached)

    lock_value = str(uuid.uuid4())

    acquired = await redis.set(
        lock_key,
        lock_value,
        nx=True,
        ex=10
    )

    if acquired:
        try:
            # Double-check after acquiring the lock.
            cached = await redis.get(key)

            if cached:
                return json.loads(cached)

            product = await fetch_product_from_db(product_id)

            await redis.set(
                key,
                json.dumps(product),
                ex=300
            )

            return product

        finally:
            await release_lock_if_owner(
                lock_key,
                lock_value
            )

    # Another request is rebuilding the cache.
    for _ in range(20):
        await asyncio.sleep(0.05)

        cached = await redis.get(key)

        if cached:
            return json.loads(cached)

    # Fallback if the cache is still unavailable.
    return await fetch_product_from_db(product_id)
```

The lock must be released atomically only when its stored value matches the owner's token. This should be implemented using a Redis Lua script rather than a separate `GET` and `DELETE`.

Other approaches include:

- TTL jitter to avoid simultaneous expiration.
- Stale-while-revalidate caching.
- Background cache refresh.
- Limiting concurrent database requests.

**Important:** A distributed lock reduces duplicate cache rebuilding, but it must have safe ownership checks and appropriate expiration.

---

## Q3. Cache Invalidation – Database Updated but Redis Contains Old Data

An application caches product information.

```
async def get_product(product_id: int):
    key = f"product:{product_id}"

    cached = await redis.get(key)

    if cached:
        return json.loads(cached)

    product = await fetch_product_from_db(product_id)

    await redis.set(key, json.dumps(product), ex=3600)

    return product
```

An administrator updates the product price in PostgreSQL, but users continue receiving the old price.

### What is wrong?

The application updates the database but does not invalidate or refresh the corresponding Redis cache key.

The old value remains available until its TTL expires.

### Ideal Interview Answer

I would implement cache invalidation after a successful database update.

```
async def update_product(product_id: int, update_data):
    async with db.begin():
        await update_product_in_db(
            product_id,
            update_data
        )

    # Invalidate only after the DB transaction commits.
    await redis.delete(f"product:{product_id}")
```

The next read will fetch the updated record from PostgreSQL and repopulate Redis.

For a more reliable production implementation, I would consider the following:

1. Update the database.
2. Commit the transaction.
3. Publish a cache invalidation event.
4. Invalidate the corresponding Redis key.

If cache invalidation must survive application crashes between the database commit and event publication, I would consider the transactional outbox pattern.

I would also consider versioned cache keys for complex caching scenarios.

**Important:** Cache invalidation should happen after the database transaction commits. Otherwise, a failed database transaction could leave the cache inconsistent.

---

## Q4. Redis Cache Is Unavailable – Should the API Fail?

Your FastAPI application uses Redis for caching.

Suddenly, Redis becomes unavailable.

All API requests start returning HTTP 500 errors because the application cannot access the cache.

```
async def get_user(user_id: int):
    cached = await redis.get(f"user:{user_id}")

    if cached:
        return json.loads(cached)

    return await fetch_user_from_db(user_id)
```

### What is wrong?

The application treats Redis as a mandatory dependency even though it is being used only as a cache.

If Redis is unavailable, the application should ideally continue serving requests using the database, provided the database is healthy and can handle the additional load.

### Ideal Interview Answer

I would implement a cache fallback strategy.

```
import json
import logging

logger = logging.getLogger(__name__)

async def get_user(user_id: int):
    cache_key = f"user:{user_id}"

    try:
        cached = await redis.get(cache_key)

        if cached:
            return json.loads(cached)

    except RedisError:
        logger.exception("Redis cache read failed")

    user = await fetch_user_from_db(user_id)

    if user is None:
        return None

    try:
        await redis.set(
            cache_key,
            json.dumps(user),
            ex=300
        )

    except RedisError:
        logger.exception("Redis cache write failed")

    return user
```

The application treats Redis failures as cache misses and continues using the database.

However, I would not blindly send unlimited traffic to PostgreSQL during a Redis outage.

I would also implement:

- Database connection limits.
- Circuit breakers where appropriate.
- Short timeouts for Redis operations.
- Alerts for Redis availability and latency.
- Fallback capacity planning.
- Controlled degradation if the database cannot handle the additional load.

**Important:** Cache failure should not automatically become application failure. However, the fallback strategy must protect the database from overload.

---

## Q5. Redis Rate Limiting – Prevent Excessive API Requests

A login endpoint is receiving thousands of requests from the same client.

You want to limit each client to 10 login attempts per minute.

The initial implementation uses an in-memory dictionary:

```
request_counts = {}

@app.post("/login")
async def login(request: Request):
    ip = request.client.host

    request_counts[ip] = request_counts.get(ip, 0) + 1

    if request_counts[ip] > 10:
        raise HTTPException(
            status_code=429,
            detail="Too many requests"
        )

    return await authenticate_user()
```

### What is wrong?

The implementation has several problems:

1. Each worker process maintains its own dictionary.
2. The counter is never reset.
3. Memory usage grows as new IP addresses appear.
4. Multiple workers do not share the same rate-limit state.
5. Concurrent requests can create race conditions.

### Ideal Interview Answer

I would use Redis to maintain shared rate-limit counters across application workers.

A simple fixed-window rate limiter can use Redis `INCR` and `EXPIRE`.

```
from fastapi import HTTPException

async def check_rate_limit(client_id: str):
    key = f"rate_limit:{client_id}"

    count = await redis.incr(key)

    if count == 1:
        await redis.expire(key, 60)

    if count > 10:
        raise HTTPException(
            status_code=429,
            detail="Too many requests"
        )
```

Redis `INCR` is atomic, so concurrent requests do not overwrite each other's counter updates.

However, there is a small implementation consideration: if the application crashes between `INCR` and `EXPIRE`, the key may not receive an expiration.

For production, I would execute the increment and expiration logic atomically using a Redis Lua script or another atomic Redis operation.

I would also consider:

- Fixed-window limitations.
- Sliding-window rate limiting.
- Token bucket algorithms.
- Separate limits for users, IP addresses, and API keys.
- Returning a `Retry-After` header.
- Trusted proxy configuration when determining client IP addresses.

**Important:** Rate limiting should be distributed when the application runs across multiple workers or instances.

---

## Q6. Redis GET Followed by SET Causes Race Conditions

An application maintains inventory in Redis.

```
async def decrease_inventory(product_id: int):
    key = f"inventory:{product_id}"

    stock = int(await redis.get(key))

    if stock > 0:
        stock -= 1

        await redis.set(key, stock)

        return True

    return False
```

During high traffic, multiple users purchase the last available item.

### What is wrong?

The implementation uses a read-modify-write sequence.

Two requests can read the same stock value before either updates it.

For example:

```
Initial stock = 1

Request A reads 1
Request B reads 1

Request A updates stock to 0
Request B updates stock to 0

Both requests report success.
```

The operation is not atomic.

### Ideal Interview Answer

I would use an atomic Redis operation instead of separate GET and SET commands.

For a simple inventory decrement, I could use a Lua script:

```
DECREASE_STOCK_SCRIPT = """
local stock = tonumber(redis.call('GET', KEYS[1]))

if not stock or stock <= 0 then
    return 0
end

redis.call('DECR', KEYS[1])

return 1
"""

async def decrease_inventory(product_id: int):
    key = f"inventory:{product_id}"

    result = await redis.eval(
        DECREASE_STOCK_SCRIPT,
        1,
        key
    )

    return result == 1
```

The Lua script executes atomically within Redis.

For a production ordering system, I would also consider where the source of truth resides.

If PostgreSQL is the authoritative inventory store, I would use an atomic database update:

```
UPDATE products
SET stock = stock - 1
WHERE id = :product_id
  AND stock > 0;
```

Then I would check the affected row count.

Redis can be used for fast inventory coordination or temporary reservation logic, but the design must ensure that Redis and the database cannot silently diverge.

**Important:** Atomic Redis operations prevent race conditions within Redis, but they do not automatically provide transactional consistency between Redis and PostgreSQL.

---

## Q7. Redis Distributed Lock – Multiple Workers Execute the Same Job

Your application has multiple workers processing a scheduled task.

Only one worker should execute the task at a time.

The initial implementation uses:

```
if not await redis.get("job_lock"):
    await redis.set("job_lock", "locked")

    await process_job()

    await redis.delete("job_lock")
```

### What is wrong?

The implementation is not atomic.

Two workers can execute the following sequence:

```
Worker A checks lock → Not found
Worker B checks lock → Not found

Worker A sets lock
Worker B sets lock

Both execute the job.
```

There is also no lock expiration. If a worker crashes, the lock may remain forever.

### Ideal Interview Answer

I would acquire the lock atomically using Redis `SET` with `NX` and an expiration.

```
import uuid

async def process_scheduled_job():
    lock_key = "job_lock"
    lock_value = str(uuid.uuid4())

    acquired = await redis.set(
        lock_key,
        lock_value,
        nx=True,
        ex=60
    )

    if not acquired:
        return "Another worker is processing the job"

    try:
        await process_job()

    finally:
        await release_lock_if_owner(
            lock_key,
            lock_value
        )
```

The lock acquisition is atomic:

- `NX` ensures the key is created only if it does not already exist.
- `EX` sets the expiration.
- A unique token identifies the lock owner.

The release operation must atomically verify that the stored token matches the owner's token before deleting the key.

I would also consider:

- Choosing an appropriate lock duration.
- Extending the lock safely for long-running operations.
- Handling worker crashes.
- Making the job idempotent.
- Using fencing tokens when stale lock holders could still perform harmful operations.

**Important:** A Redis lock is not a substitute for idempotency. For critical jobs, I would design the job so duplicate execution cannot corrupt data.

---

## Q8. Redis Cache Uses Too Much Memory

Your application caches millions of product records in Redis.

After some time, Redis memory usage reaches its configured limit.

New cache entries fail or existing entries start getting evicted.

### What could be wrong?

The application may be caching too much data without a proper memory management strategy.

Potential problems include:

- No TTL on cache keys.
- Large serialized objects.
- Duplicate or unnecessary cache entries.
- Poor key design.
- Incorrect eviction policy.
- Memory limits that are too small.

### Ideal Interview Answer

I would first inspect Redis memory usage and key statistics.

Useful Redis commands include:

```
INFO memory
INFO stats
INFO keyspace
```

I would check:

- Current memory consumption.
- Number of keys.
- Eviction count.
- Expired key count.
- Memory fragmentation.
- Cache hit and miss ratios.

I would ensure that cache keys have appropriate TTLs:

```
await redis.set(
    "product:101",
    serialized_product,
    ex=600
)
```

I would also configure an appropriate Redis eviction policy.

For a cache-only Redis instance, policies such as `allkeys-lru` or `allkeys-lfu` may be appropriate depending on access patterns.

- LRU evicts keys that have not been used recently.
- LFU evicts keys that are used least frequently.

I would also avoid caching large objects unnecessarily and separate cache workloads from critical Redis data where appropriate.

**Important:** Redis eviction policy should be selected based on workload characteristics. It should not be configured blindly, especially if the same Redis instance stores non-cache data.

---

## Q9. Redis Pub/Sub Messages Are Lost When a Worker Is Down

Your application uses Redis Pub/Sub to notify workers when a product is updated.

```
await redis.publish(
    "product_updates",
    json.dumps({
        "product_id": 101,
        "event": "updated"
    })
)
```

Sometimes workers do not process the event.

### What is wrong?

Redis Pub/Sub provides transient message delivery.

If a subscriber is disconnected when a message is published, it generally does not receive that message later.

Pub/Sub does not provide durable message storage or consumer acknowledgments.

### Ideal Interview Answer

I would first decide whether the event is a real-time notification or a business-critical background job.

For non-critical real-time notifications, Pub/Sub may be sufficient.

For durable background processing, I would use a durable queue.

Redis Streams can provide:

- Persistent messages.
- Consumer groups.
- Message acknowledgment.
- Pending message tracking.
- Message recovery.

Example producer:

```
await redis.xadd(
    "product_updates",
    {
        "product_id": "101",
        "event": "updated"
    }
)
```

A consumer group can process messages:

```
await redis.xgroup_create(
    "product_updates",
    "product_workers",
    id="0",
    mkstream=True
)
```

Then a worker can read messages:

```
messages = await redis.xreadgroup(
    groupname="product_workers",
    consumername="worker-1",
    streams={"product_updates": ">"},
    count=10,
    block=5000
)
```

After successful processing:

```
await redis.xack(
    "product_updates",
    "product_workers",
    message_id
)
```

In production, I would also handle pending messages, retries, poison messages, and stream retention.

If the application already uses a mature message broker such as RabbitMQ or Kafka, I would evaluate whether it is a better fit.

**Important:** Pub/Sub is for transient communication. Redis Streams or a dedicated message broker is more suitable when message durability and recovery matter.

---

## Q10. Redis Connection Is Created for Every Request

A FastAPI application creates a new Redis connection for every incoming request.

```
@app.get("/products/{product_id}")
async def get_product(product_id: int):
    redis = Redis.from_url(REDIS_URL)

    cached = await redis.get(f"product:{product_id}")

    await redis.aclose()

    return cached
```

The application experiences high connection overhead and increased latency.

### What is wrong?

The application repeatedly creates and closes Redis clients.

This prevents efficient connection reuse and increases connection-management overhead.

### Ideal Interview Answer

I would create a shared asynchronous Redis client during the FastAPI application lifespan.

The Redis client manages a connection pool and can be reused across requests.

```
from contextlib import asynccontextmanager
from fastapi import FastAPI
from redis.asyncio import Redis

@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.redis = Redis.from_url(
        REDIS_URL,
        decode_responses=True,
        max_connections=50
    )

    yield

    await app.state.redis.aclose()


app = FastAPI(lifespan=lifespan)
```

A dependency can provide access to the shared client:

```
from fastapi import Request

def get_redis(request: Request) -> Redis:
    return request.app.state.redis
```

Endpoint:

```
@app.get("/products/{product_id}")
async def get_product(
    product_id: int,
    redis: Redis = Depends(get_redis)
):
    cached = await redis.get(f"product:{product_id}")

    return cached
```

I would also consider:

- Connection pool sizing.
- Redis operation timeouts.
- Connection error handling.
- Application shutdown cleanup.
- Total connections across all workers and instances.

**Important:** A shared Redis client with a connection pool is generally preferable to creating a new client for every request. The client should be shared within its application process, not treated as a single global connection shared across unrelated processes.

---

## Q11. Redis Cache Key Collision Between Different Tenants

A multi-tenant application caches user information.

```
async def get_user(user_id: int):
    key = f"user:{user_id}"

    cached = await redis.get(key)

    if cached:
        return json.loads(cached)

    user = await fetch_user_from_db(user_id)

    await redis.set(key, json.dumps(user), ex=300)

    return user
```

Two tenants can have users with the same user ID.

A user from one tenant sometimes receives cached information belonging to another tenant.

### What is wrong?

The cache key does not include the tenant identifier.

The same user ID can exist in multiple tenants, causing different users to share the same Redis key.

This is not just a performance bug; it can become a data-isolation and security vulnerability.

### Ideal Interview Answer

I would include the tenant identifier in the cache key.

```
async def get_user(tenant_id: int, user_id: int):
    key = f"tenant:{tenant_id}:user:{user_id}"

    cached = await redis.get(key)

    if cached:
        return json.loads(cached)

    user = await fetch_user_from_db(
        tenant_id=tenant_id,
        user_id=user_id
    )

    if user is None:
        return None

    await redis.set(
        key,
        json.dumps(user),
        ex=300
    )

    return user
```

I would also ensure that:

- Tenant identity comes from trusted authentication context.
- Database queries enforce tenant filtering.
- Cache invalidation uses the same tenant-aware key.
- Authorization is still checked independently.
- Sensitive data is not exposed merely because a cache key was guessed.

**Important:** Redis cache keys must preserve the same tenant and authorization boundaries as the underlying data-access layer.

---

## Q12. Cache Negative Results to Avoid Repeated Database Queries

An endpoint frequently receives requests for product IDs that do not exist.

Each request queries PostgreSQL because the application only caches existing products.

```
async def get_product(product_id: int):
    key = f"product:{product_id}"

    cached = await redis.get(key)

    if cached:
        return json.loads(cached)

    product = await fetch_product_from_db(product_id)

    if product is not None:
        await redis.set(
            key,
            json.dumps(product),
            ex=300
        )

    return product
```

### What is wrong?

Non-existent products are never cached.

Repeated requests for the same invalid product ID continue querying PostgreSQL.

This can be exploited through random ID requests and can increase database load.

### Ideal Interview Answer

I would consider negative caching, where the application temporarily caches the fact that a record does not exist.

However, I would use a distinct representation for a cached negative result.

```
import json

async def get_product(product_id: int):
    key = f"product:{product_id}"

    cached = await redis.get(key)

    if cached is not None:
        data = json.loads(cached)

        if data["found"] is False:
            return None

        return data["data"]

    product = await fetch_product_from_db(product_id)

    if product is None:
        await redis.set(
            key,
            json.dumps({"found": False}),
            ex=30
        )

        return None

    await redis.set(
        key,
        json.dumps({
            "found": True,
            "data": product
        }),
        ex=300
    )

    return product
```

I would use a shorter TTL for negative results because a product might be created shortly afterward.

I would also consider:

- Preventing arbitrary high-cardinality cache keys.
- Rate limiting suspicious requests.
- Invalidating the negative cache when a product is created.
- Avoiding negative caching for highly dynamic data.

**Important:** Negative caching can reduce unnecessary database queries, but its TTL must reflect how quickly missing records can become available.

---

## Q13. Redis Cache Serialization Becomes a Performance Bottleneck

An application caches large nested product objects.

```
await redis.set(
    key,
    json.dumps(product)
)
```

Although Redis operations are fast, the API response is still slow.

### What could be wrong?

Serialization and deserialization may consume significant CPU time, especially when the application repeatedly processes large nested objects.

Other possible problems include:

- Large payload sizes.
- Unnecessary fields being serialized.
- Expensive custom serialization.
- Repeated conversion between ORM objects and dictionaries.

### Ideal Interview Answer

I would measure serialization time separately from Redis network latency.

I would first reduce the cached object to only the fields required by the endpoint.

For example:

```
product_data = {
    "id": product.id,
    "name": product.name,
    "price": product.price
}

serialized = json.dumps(product_data)

await redis.set(
    f"product:{product.id}",
    serialized,
    ex=300
)
```

I would also evaluate alternative serialization formats if profiling shows JSON to be a bottleneck.

For example, MessagePack can provide compact binary serialization.

However, I would not switch serialization formats without benchmarking because the performance improvement depends on payload structure and application workload.

I would also consider:

- Avoiding repeated serialization.
- Caching precomputed response representations.
- Compressing very large payloads when network or memory savings justify the CPU cost.
- Versioning serialized cache formats when schemas change.

**Important:** Redis latency and serialization latency are separate performance dimensions. Both should be measured.

---

## Q14. Redis Operations Are Sequential and Increase API Latency

An endpoint needs to retrieve three independent values from Redis.

```
@app.get("/dashboard")
async def get_dashboard():
    profile = await redis.get("profile:101")
    orders = await redis.get("orders:101")
    notifications = await redis.get("notifications:101")

    return {
        "profile": profile,
        "orders": orders,
        "notifications": notifications
    }
```

Each Redis operation takes approximately 10 ms.

### What is wrong?

The operations are independent but executed sequentially.

The total Redis waiting time is approximately 30 ms, excluding other processing overhead.

### Ideal Interview Answer

I would use Redis pipelining when the operations are independent and can be sent together.

```
async def get_dashboard():
    async with redis.pipeline(transaction=False) as pipe:
        pipe.get("profile:101")
        pipe.get("orders:101")
        pipe.get("notifications:101")

        profile, orders, notifications = await pipe.execute()

    return {
        "profile": profile,
        "orders": orders,
        "notifications": notifications
    }
```

Pipelining reduces network round trips by sending multiple commands together.

Alternatively, `asyncio.gather()` can execute independent Redis calls concurrently:

```
profile, orders, notifications = await asyncio.gather(
    redis.get("profile:101"),
    redis.get("orders:101"),
    redis.get("notifications:101")
)
```

For a large number of Redis operations, I would generally prefer batching or pipelining where appropriate to reduce network overhead.

**Important:** Redis pipelining reduces round trips, but it does not automatically make commands transactional. Use a transaction or Lua script when atomicity is required.

---

## Q15. Redis Cache Is Used for Data That Must Never Be Lost

An application stores payment transaction status in Redis.

```
await redis.set(
    f"payment:{payment_id}",
    "SUCCESS"
)
```

The team assumes that Redis will permanently retain the payment status.

After a Redis restart, some payment records are missing.

### What is wrong?

Redis is being treated as the permanent source of truth for critical business data without an appropriate durability strategy.

Redis is primarily used for caching and fast data access, although it also supports persistence mechanisms.

Data loss can occur depending on:

- Persistence configuration.
- AOF or RDB settings.
- Replication and failover behavior.
- Acknowledgment and write durability requirements.
- Memory eviction policies.

### Ideal Interview Answer

I would store critical payment records in PostgreSQL or another durable transactional database.

Redis can be used as a cache or temporary coordination layer, but it should not be the only source of truth for payment status.

A possible architecture:

```
Payment request
      |
      v
Payment service
      |
      v
PostgreSQL transaction
      |
      +----> Store payment status
      |
      v
Redis cache update
```

If Redis is unavailable, the application should still be able to retrieve the authoritative payment status from PostgreSQL.

If Redis is intentionally used as a primary data store for a particular workload, I would explicitly configure and test its persistence, replication, backup, recovery, and eviction behavior according to the required durability guarantees.

**Important:** A successful Redis write does not automatically mean the data has been durably persisted. Critical business records should have an appropriate source of truth.

---

**Chapter 19 completed.**

**Next chapter: Chapter 20 – Background Tasks & Celery (Scenario-Based Interview Questions).**

# Chapter 20: Background Tasks & Celery – Scenario-Based Interview Questions

This chapter covers practical background-processing scenarios in Python and FastAPI, including task execution, Celery workers, message brokers, retries, task idempotency, scheduling, concurrency, task failures, and production reliability.

---

## Q1. API Response Is Slow Because of Long-Running Background Work

A FastAPI endpoint creates a user account and sends a welcome email.

```
@app.post("/register")
async def register_user(user: UserCreate):
    new_user = await create_user(user)

    await send_welcome_email(new_user.email)

    return {"message": "User registered"}
```

Sending the email takes approximately 5 seconds.

### What is wrong?

The API waits for the email operation to complete before returning the response.

This increases API latency even though sending the email does not necessarily need to happen before responding to the client.

### Ideal Interview Answer

I would separate the immediate business operation from the background operation.

For short, non-critical tasks, FastAPI provides `BackgroundTasks`.

```
from fastapi import BackgroundTasks

@app.post("/register")
async def register_user(
    user: UserCreate,
    background_tasks: BackgroundTasks
):
    new_user = await create_user(user)

    background_tasks.add_task(
        send_welcome_email,
        new_user.email
    )

    return {
        "message": "User registered",
        "user_id": new_user.id
    }
```

The API can return after registering the task, while FastAPI executes the background task afterward.

However, FastAPI `BackgroundTasks` has limitations:

- Tasks execute within the application process.
- Tasks are not persisted in a durable queue.
- Tasks can be lost if the process crashes.
- They are not suitable for heavy CPU-intensive workloads.
- They do not provide distributed worker management.

For critical or long-running background operations, I would use Celery with a message broker such as Redis or RabbitMQ.

**Important:** Background processing improves API response time, but the work still needs execution capacity and failure handling.

---

## Q2. Background Task Is Lost When FastAPI Restarts

An application uses FastAPI `BackgroundTasks` to process uploaded documents.

```
@app.post("/upload")
async def upload_document(
    file: UploadFile,
    background_tasks: BackgroundTasks
):
    file_path = await save_file(file)

    background_tasks.add_task(
        process_document,
        file_path
    )

    return {"message": "Upload successful"}
```

Sometimes documents remain unprocessed after application deployments or unexpected restarts.

### What is wrong?

FastAPI background tasks are in-process tasks. They are not stored in a durable external queue.

If the application process terminates before the task completes, the task can be lost.

### Ideal Interview Answer

I would use a distributed task queue for operations that must survive application restarts.

A typical architecture would be:

```
                FastAPI
                   |
                   v
          Save uploaded document
                   |
                   v
           Publish task message
                   |
                   v
             Message Broker
             (Redis/RabbitMQ)
                   |
          +--------+--------+
          |                 |
          v                 v
       Worker 1          Worker 2
          |                 |
          v                 v
      Process file      Process file
```

FastAPI publishes a task instead of executing the processing logic itself.

Example using Celery:

```
# tasks.py

from celery import Celery

celery_app = Celery(
    "document_worker",
    broker="redis://localhost:6379/0",
    backend="redis://localhost:6379/1"
)

@celery_app.task
def process_document(file_path: str):
    # Perform document processing.
    return {"status": "completed"}
```

FastAPI endpoint:

```
@app.post("/upload")
async def upload_document(file: UploadFile):
    file_path = await save_file(file)

    task = process_document.delay(file_path)

    return {
        "message": "Processing started",
        "task_id": task.id
    }
```

The task is published to the broker, and an independent Celery worker consumes it.

I would also ensure that uploaded files are stored in shared or durable storage accessible to the workers. Passing a local file path is only safe when the worker can access the same filesystem.

**Important:** A durable task queue decouples task execution from the API process. It does not automatically guarantee exactly-once processing.

---

## Q3. Worker Executes the Same Task Multiple Times

A Celery worker processes an order-processing task.

```
@celery_app.task
def process_order(order_id: int):
    order = get_order(order_id)

    charge_payment(order)
    mark_order_completed(order_id)
```

Sometimes the same order is charged twice.

### What is wrong?

The task is not idempotent.

A task may be executed more than once because of:

- Worker crashes.
- Message redelivery.
- Retry behavior.
- Network failures.
- Visibility timeout expiration.
- Duplicate task publication.

If the payment operation succeeds but the worker crashes before acknowledging the task, the broker may deliver it again.

### Ideal Interview Answer

I would design the task to be idempotent.

An idempotent operation produces the same intended business result even if it is executed multiple times.

For payment processing, I would use a unique business identifier or idempotency key.

```
@celery_app.task
def process_order(order_id: int):
    with db.begin():
        order = get_order_for_update(order_id)

        if order.status == "COMPLETED":
            return "Already processed"

        payment = get_payment_by_order_id(order_id)

        if payment is not None:
            return "Payment already exists"

        payment = create_payment_record(order_id)

        charge_payment(
            order,
            idempotency_key=f"order:{order_id}"
        )

        mark_order_completed(order_id)

    return "Order processed"
```

The example illustrates the idea, but I would not hold a database transaction open during a slow external payment call.

In production, I would separate payment initiation, payment confirmation, and order-state transitions. I would use database constraints and the payment provider's idempotency mechanism to protect against duplicate charges.

**Important:** Celery task execution is generally designed around at-least-once delivery semantics. Application-level idempotency is essential for business-critical operations.

---

## Q4. Celery Task Fails Because an External API Is Temporarily Unavailable

A Celery task calls an external service to generate an invoice.

```
@celery_app.task
def generate_invoice(order_id: int):
    response = requests.post(
        INVOICE_API,
        json={"order_id": order_id}
    )

    response.raise_for_status()

    return response.json()
```

The external service occasionally returns HTTP 503.

Currently, failed tasks are marked as failed and are never retried.

### What is wrong?

The task does not distinguish between temporary failures and permanent failures.

HTTP 503 usually indicates temporary service unavailability, so retrying may be appropriate.

However, validation errors or invalid business data should generally not be retried.

### Ideal Interview Answer

I would implement controlled retries with exponential backoff and a maximum retry count.

Celery supports automatic retries:

```
@celery_app.task(
    bind=True,
    autoretry_for=(requests.RequestException,),
    retry_kwargs={"max_retries": 5},
    retry_backoff=True,
    retry_backoff_max=300,
    retry_jitter=True
)
def generate_invoice(self, order_id: int):
    response = requests.post(
        INVOICE_API,
        json={"order_id": order_id},
        timeout=10
    )

    response.raise_for_status()

    return response.json()
```

The configuration provides:

- Automatic retry for selected exceptions.
- Exponential backoff.
- Maximum retry count.
- Randomized retry delay through jitter.

I would also:

1. Configure connection and read timeouts.
2. Retry only transient failures.
3. Avoid retrying permanent validation errors.
4. Ensure the operation is idempotent.
5. Monitor retry counts and failed tasks.
6. Route permanently failing tasks to an appropriate failure-handling workflow.

**Important:** Retrying without idempotency can create duplicate side effects.

---

## Q5. Celery Worker Is Blocked by CPU-Intensive Tasks

A Celery worker handles email delivery and report generation.

Report generation performs large calculations and takes several minutes.

Email tasks start getting delayed even though the email service is working normally.

### What is wrong?

CPU-intensive report-generation tasks are consuming worker execution capacity.

If both workloads share the same worker pool, long-running reports can delay short-running email tasks.

### Ideal Interview Answer

I would separate workloads into different task queues and configure dedicated workers.

For example:

```
from celery import Celery

celery_app = Celery(
    "backend",
    broker="redis://localhost:6379/0"
)

@celery_app.task
def send_email(user_id: int):
    # Email delivery
    pass

@celery_app.task
def generate_report(report_id: int):
    # CPU-intensive report generation
    pass
```

Route tasks to separate queues:

```
celery_app.conf.task_routes = {
    "tasks.send_email": {
        "queue": "emails"
    },
    "tasks.generate_report": {
        "queue": "reports"
    }
}
```

Run separate workers:

```
celery -A tasks worker -Q emails --concurrency=4
```

```
celery -A tasks worker -Q reports --concurrency=2
```

This allows independent scaling and resource allocation.

I would also consider:

- CPU utilization.
- Memory consumption.
- Task execution duration.
- Queue length.
- Worker concurrency.
- Prefetch behavior.

For CPU-heavy Python tasks, I would generally use process-based execution rather than relying on threads to achieve CPU parallelism.

**Important:** Separating queues prevents one workload from starving another and allows independent capacity planning.

---

## Q6. Celery Queue Keeps Growing Despite Workers Running

Your application publishes thousands of background tasks per minute.

Celery workers are running, but the queue length continuously increases.

### What could be wrong?

The task production rate is higher than the task consumption rate.

For example:

```
Tasks published: 1,000 per minute
Tasks processed:   600 per minute

Backlog growth:    400 per minute
```

Possible causes include:

- Too few workers.
- Slow task execution.
- External API latency.
- Database bottlenecks.
- Worker concurrency being too low.
- Tasks being blocked by long-running operations.

### Ideal Interview Answer

I would inspect queue metrics and task execution metrics.

I would measure:

- Queue length.
- Task arrival rate.
- Task completion rate.
- Average task duration.
- Worker utilization.
- Failure and retry rates.
- Downstream dependency latency.

I would then scale workers based on the actual bottleneck.

For example, if tasks are I/O-bound and spend most of their time waiting for external services, increasing suitable worker concurrency may improve throughput.

If tasks are CPU-bound, I would consider additional worker processes or dedicated worker instances.

I would also separate different task types into queues so that slow tasks do not block high-priority tasks.

**Important:** Adding workers without checking database and external-service capacity can move the bottleneck downstream and make the system less stable.

---

## Q7. Celery Task Is Retried but Fails Again Because of Duplicate Side Effects

An application sends an invoice to an external service.

```
@celery_app.task(bind=True, max_retries=3)
def send_invoice(self, order_id: int):
    try:
        send_invoice_to_external_service(order_id)

    except Exception as exc:
        raise self.retry(exc=exc, countdown=10)
```

The external service successfully receives the invoice, but the network connection fails before the application receives the response.

Celery retries the task and the external service receives the invoice again.

### What is wrong?

The application cannot determine whether the first operation succeeded.

This is an ambiguous failure.

A network timeout does not necessarily mean that the external operation failed. It may have succeeded while the response was lost.

### Ideal Interview Answer

I would use an idempotency key that remains the same across all retries.

```
@celery_app.task(bind=True, max_retries=3)
def send_invoice(self, order_id: int):
    try:
        send_invoice_to_external_service(
            order_id=order_id,
            idempotency_key=f"invoice:{order_id}"
        )

    except TemporaryExternalServiceError as exc:
        raise self.retry(
            exc=exc,
            countdown=10
        )
```

The external service should recognize repeated requests with the same idempotency key and return the previous result instead of creating another invoice.

If the external service does not support idempotency, I would maintain an operation record in the database and reconcile ambiguous outcomes before retrying.

I would also distinguish between:

- Operation definitely failed.
- Operation definitely succeeded.
- Operation outcome unknown.

**Important:** A retry mechanism alone cannot guarantee exactly-once business execution. Idempotency and reconciliation are needed to handle ambiguous outcomes.

---

## Q8. Celery Task Needs to Execute Only After Another Task Completes

A document-processing pipeline contains four stages:

```
PDF Upload
    |
    v
PDF Parsing
    |
    v
Text Extraction
    |
    v
Data Transformation
    |
    v
Database Storage
```

Currently, the application starts all tasks independently.

Sometimes text extraction starts before PDF parsing completes.

### What is wrong?

The pipeline has task dependencies, but the application does not coordinate task execution.

Publishing all tasks independently does not guarantee their execution order.

### Ideal Interview Answer

I would model the workflow explicitly using Celery's workflow primitives.

For sequential dependent tasks, Celery provides chains.

```
from celery import chain

workflow = chain(
    parse_pdf.s(file_id),
    extract_text.s(),
    transform_data.s(),
    store_data.s()
)

workflow.apply_async()
```

Each task receives the previous task's result as an argument.

Example:

```
@celery_app.task
def parse_pdf(file_id: int):
    return {
        "file_id": file_id,
        "parsed_path": "/tmp/parsed.json"
    }

@celery_app.task
def extract_text(parsed_data: dict):
    return {
        **parsed_data,
        "text_path": "/tmp/text.txt"
    }

@celery_app.task
def transform_data(extracted_data: dict):
    return {
        **extracted_data,
        "transformed": True
    }

@celery_app.task
def store_data(transformed_data: dict):
    save_to_database(transformed_data)

    return "Completed"
```

The next task becomes eligible for execution only after the previous task succeeds.

However, the workflow is still asynchronous from the API's perspective. The API publishes the workflow and returns without waiting for all stages.

For independent tasks, I would consider Celery groups. For tasks that depend on multiple parallel results, I would consider chords.

I would also consider workflow failure handling, retries, task state persistence, and idempotency.

**Important:** A dependent workflow does not become synchronous merely because stages execute in sequence. The broker and workers still process tasks asynchronously.

---

## Q9. Multiple Independent Tasks Must Complete Before the Next Task Starts

A user uploads a document. The system needs to:

1. Extract metadata.
2. Generate a thumbnail.
3. Run document validation.

All three operations are independent. After all three complete, the document should be marked as processed.

### What is the best approach?

Executing these operations sequentially would unnecessarily increase processing time.

A Celery group can execute independent tasks in parallel, while a chord can trigger a callback after all group tasks complete.

### Ideal Interview Answer

I would use Celery groups and chords.

```
from celery import chord

workflow = chord(
    [
        extract_metadata.s(file_id),
        generate_thumbnail.s(file_id),
        validate_document.s(file_id)
    ],
    finalize_document.s(file_id)
)

workflow.apply_async()
```

The callback executes after all header tasks complete successfully.

Example callback:

```
@celery_app.task
def finalize_document(results, file_id: int):
    mark_document_as_processed(file_id)

    return {
        "file_id": file_id,
        "status": "completed"
    }
```

The workflow looks like this:

```
                 Document Uploaded
                         |
             +-----------+-----------+
             |           |           |
             v           v           v
          Metadata    Thumbnail   Validation
          Extraction  Generation
             |           |           |
             +-----------+-----------+
                         |
                         v
                 Finalize Document
                         |
                         v
                    Completed
```

I would also ensure that the Celery result backend is configured appropriately because chords rely on task result tracking.

I would handle failures in the group and define what should happen if one stage fails.

**Important:** Use chains for sequential dependencies, groups for independent parallel tasks, and chords when a callback must wait for a group to complete.

---

## Q10. Celery Worker Executes Tasks in an Unexpected Order

A worker receives 100 tasks from the queue.

The team expects tasks to execute strictly in the same order in which they were published.

However, tasks complete in a different order.

### What is wrong?

The application assumes that queue order guarantees task completion order.

This assumption is incorrect.

Even if messages are received in a particular order, multiple workers or concurrent execution slots can process tasks simultaneously.

Long-running tasks may complete after tasks published later.

### Ideal Interview Answer

I would first determine whether the business process actually requires ordering.

If tasks are independent, out-of-order completion is usually acceptable.

If tasks for the same entity must execute sequentially, I would implement an ordering strategy.

Possible approaches include:

1. Partitioning tasks by entity or customer.
2. Routing related tasks to the same queue.
3. Using a single worker execution slot for a strictly sequential workload.
4. Implementing sequence numbers and validating task order.
5. Using database state transitions to prevent invalid operations.

For example:

```
@celery_app.task
def process_order_event(order_id: int, sequence: int):
    with db.begin():
        order = get_order_for_update(order_id)

        if sequence != order.last_processed_sequence + 1:
            raise RetryableOrderingError()

        apply_order_event(order_id)

        order.last_processed_sequence = sequence
```

The database transaction and row lock help prevent concurrent updates from violating the sequence requirement.

I would also consider whether tasks can be safely retried and whether duplicate events are possible.

**Important:** Queue ordering and business-level ordering are different concerns. Critical ordering should be enforced by the application or data model.

---

## Q11. Celery Task Runs Successfully but Task Status Is Not Available

A FastAPI endpoint publishes a Celery task.

```
task = generate_report.delay(report_id)

return {
    "task_id": task.id
}
```

The frontend later calls another endpoint to check the task status.

```
@app.get("/tasks/{task_id}")
async def get_task_status(task_id: str):
    result = AsyncResult(task_id)

    return {
        "status": result.status,
        "result": result.result
    }
```

The task executes successfully, but the frontend sometimes receives `PENDING` indefinitely.

### What could be wrong?

Possible reasons include:

- No result backend is configured.
- The result backend is unavailable.
- The frontend is querying the wrong Celery application.
- Task results are being ignored.
- Result expiration is too short.
- The task has not yet been received by a worker.

An important detail is that Celery's `PENDING` state does not necessarily mean the task is waiting in the queue. It can also mean the result backend has no recorded state for that task ID.

### Ideal Interview Answer

I would configure a result backend if task-state tracking is required.

```
celery_app = Celery(
    "backend",
    broker="redis://localhost:6379/0",
    backend="redis://localhost:6379/1"
)
```

Then I would query the result using the same Celery application:

```
from celery.result import AsyncResult

@app.get("/tasks/{task_id}")
async def get_task_status(task_id: str):
    result = AsyncResult(
        task_id,
        app=celery_app
    )

    return {
        "task_id": task_id,
        "status": result.status
    }
```

I would avoid returning arbitrary exception details or internal task results directly to clients.

For long-running business workflows, I would often maintain a separate task-status record in PostgreSQL.

For example:

```
Task ID
Business ID
Status
Created At
Started At
Completed At
Error Code
```

This provides better control over task history, authorization, and business-level status.

**Important:** A Celery result backend is useful for execution tracking, but it should not automatically become the source of truth for important business workflow state.

---

## Q12. Worker Processes Tasks but Never Acknowledges Them

A Celery worker processes a task, but sometimes the same task gets delivered again after the worker crashes.

### What could be wrong?

This behavior can be related to Celery acknowledgment settings.

By default, Celery acknowledges tasks before execution in common configurations. If the worker crashes after acknowledging a task, the broker may not redeliver it.

With `acks_late=True`, acknowledgment is deferred until after execution, allowing certain failures to result in redelivery.

### Ideal Interview Answer

For tasks that need redelivery when a worker fails during execution, I would evaluate late acknowledgment.

```
@celery_app.task(
    acks_late=True
)
def process_order(order_id: int):
    process_order_logic(order_id)
```

I would also understand the worker-loss behavior and broker-specific delivery semantics.

Late acknowledgment increases the importance of idempotency because a task may execute more than once.

I would also consider:

- Worker shutdown behavior.
- Broker visibility timeout where applicable.
- Task time limits.
- Worker prefetch settings.
- Retry configuration.
- Duplicate task protection.

For Redis as a broker, I would carefully configure visibility timeout so that long-running tasks are not redelivered prematurely.

**Important:** Late acknowledgment improves recovery behavior in certain failure scenarios, but it does not guarantee exactly-once execution.

---

## Q13. Celery Worker Executes Too Many Tasks Before Finishing Existing Tasks

A worker has several long-running tasks and several short-running tasks.

The worker reserves many messages in advance.

Short-running tasks remain in the queue or wait longer than expected.

### What could be wrong?

Celery worker prefetching may cause one worker to reserve more tasks than it can immediately execute.

This can create uneven task distribution, especially when task durations vary significantly.

### Ideal Interview Answer

I would evaluate the worker's prefetch configuration.

Celery's `worker_prefetch_multiplier` controls how many tasks a worker process can reserve relative to its concurrency.

For workloads with long-running tasks, a lower prefetch multiplier may improve fairness.

For example:

```
celery_app.conf.update(
    worker_prefetch_multiplier=1
)
```

I would also consider:

- Separate queues for short and long tasks.
- Independent worker pools.
- Task duration metrics.
- Worker concurrency.
- Broker behavior.

For example, I might use:

```
emails queue   → Workers optimized for short tasks
reports queue  → Workers optimized for long tasks
```

This avoids long-running tasks occupying capacity needed by short-running operations.

**Important:** Prefetch tuning improves task distribution, but it should be based on task duration and workload characteristics.

---

## Q14. Scheduled Celery Task Executes Multiple Times

A Celery Beat scheduler publishes a daily report-generation task.

Sometimes the report is generated more than once for the same date.

### What could be wrong?

Possible causes include:

- Multiple Celery Beat instances running simultaneously.
- Scheduler state issues.
- Duplicate task publication.
- Worker retries.
- The task itself being non-idempotent.

Celery Beat is generally intended to have one active scheduler for a given schedule unless coordination is explicitly implemented.

### Ideal Interview Answer

I would first verify that only one scheduler instance is publishing the scheduled task.

Then I would make the scheduled operation idempotent.

For example, I could maintain a unique database record for each report date:

```
@celery_app.task
def generate_daily_report(report_date: str):
    with db.begin():
        existing = get_report_by_date(report_date)

        if existing:
            return "Report already generated"

        create_report_record(report_date)

    generate_report_file(report_date)

    return "Report generated"
```

For stronger protection, I would add a database unique constraint:

```
CREATE UNIQUE INDEX uq_daily_report_date
ON daily_reports(report_date);
```

The database constraint protects against concurrent workers attempting to create the same report.

I would also consider a distributed lock if the report generation itself must be coordinated, but I would not rely on a lock alone for business correctness.

**Important:** Scheduled execution is not a guarantee of exactly-once business processing. Use idempotency and database constraints to prevent duplicate outcomes.

---

## Q15. Celery Task Is Too Large and Difficult to Retry

A single Celery task performs all of the following:

```
@celery_app.task
def process_order(order_id: int):
    validate_order(order_id)
    reserve_inventory(order_id)
    charge_payment(order_id)
    generate_invoice(order_id)
    send_email(order_id)
    update_analytics(order_id)
```

If email delivery fails, the entire task is retried.

This can cause inventory reservation and payment operations to execute again.

### What is wrong?

The task combines several operations with different failure characteristics.

A failure in a non-critical step can cause previously successful operations to execute again.

This increases duplicate side-effect risk and makes retries difficult to manage.

### Ideal Interview Answer

I would break the workflow into smaller tasks based on business boundaries and failure characteristics.

For example:

```
Order Created
     |
     v
Validate Order
     |
     v
Reserve Inventory
     |
     v
Process Payment
     |
     v
Generate Invoice
     |
     +------> Send Email
     |
     +------> Update Analytics
```

I could use a Celery chain for dependent operations and groups for independent operations.

I would also define separate retry policies:

| Operation             | Retry Strategy                                      |
| --------------------- | --------------------------------------------------- |
| Order validation      | Usually no retry for invalid input                  |
| Inventory reservation | Retry only transient failures                       |
| Payment               | Idempotency required                                |
| Invoice generation    | Retry with controlled backoff                       |
| Email delivery        | Retry with backoff                                  |
| Analytics update      | Can often be asynchronous and eventually consistent |

I would persist important workflow states in the database so that a failed stage can resume without repeating completed business operations.

For complex workflows, I would consider the saga pattern, where each step has a defined success transition and, where necessary, a compensating action.

**Important:** Task decomposition should follow business consistency requirements, not simply create one task for every function.

---

## Q16. FastAPI Endpoint Waits for Celery Task Completion

A developer writes:

```
@app.post("/generate-report")
async def generate_report(report_id: int):
    result = generate_report_task.delay(report_id)

    return result.get()
```

The API becomes slow and sometimes blocks other requests.

### What is wrong?

The endpoint publishes the task asynchronously but then immediately waits for its result.

This defeats the purpose of background processing.

Additionally, calling Celery's synchronous result-waiting method inside an async endpoint can block the event loop.

### Ideal Interview Answer

I would return the task ID immediately and let the client check the status separately.

```
@app.post("/generate-report")
async def generate_report(report_id: int):
    task = generate_report_task.delay(report_id)

    return {
        "task_id": task.id,
        "status": "PENDING"
    }
```

A separate status endpoint can expose progress:

```
@app.get("/tasks/{task_id}")
async def get_task_status(task_id: str):
    result = AsyncResult(
        task_id,
        app=celery_app
    )

    return {
        "task_id": task_id,
        "status": result.status
    }
```

For a better production design, I would persist task status in the application's database and provide a stable business-level status API.

The frontend can poll the status endpoint or receive updates through WebSockets or server-sent events.

**Important:** The API should not synchronously wait for long-running background jobs unless the operation is intentionally designed as a synchronous request-response workflow.

---

## Q17. Database Update Succeeds but Celery Task Is Never Published

An application creates an order and publishes an email notification task.

```
async def create_order(order_data):
    order = await save_order_to_db(order_data)

    send_order_email.delay(order.id)

    return order
```

Sometimes the order exists in PostgreSQL, but the email task is missing.

### What is wrong?

There is a failure window between committing the database transaction and successfully publishing the task.

For example:

```
1. Order saved in PostgreSQL.
2. Database transaction committed.
3. Application crashes.
4. Celery task was never published.
```

The order exists, but the notification event is lost.

### Ideal Interview Answer

For business-critical event publication, I would consider the transactional outbox pattern.

Instead of publishing directly to Celery during the request, I would save the order and an outbox event in the same database transaction.

```
async def create_order(order_data):
    async with db.begin():
        order = await save_order_to_db(order_data)

        await save_outbox_event(
            event_type="ORDER_CREATED",
            aggregate_id=order.id,
            payload={
                "order_id": order.id
            }
        )

    return order
```

A separate publisher process periodically reads unpublished outbox records and publishes them to Celery.

After successful publication, it marks the outbox event as published.

```
             PostgreSQL Transaction
                       |
             +---------+---------+
             |                   |
             v                   v
         Save Order          Save Outbox Event
             |                   |
             +---------+---------+
                       |
                       v
                 Transaction Commit
                       |
                       v
                Outbox Publisher
                       |
                       v
                 Celery Broker
                       |
                       v
                   Worker
```

The publisher must also be idempotent because it may publish an event and crash before marking it as published.

Therefore, consumers should handle duplicate events safely.

**Important:** The transactional outbox pattern prevents the database-update/message-publication gap from silently losing events. It typically provides at-least-once publication, so consumers still need idempotency.

---

## Q18. Celery Task Needs Progress Tracking

A report-generation task takes several minutes.

The frontend currently knows only whether the task is pending or completed.

The product team wants to display progress such as:

```
Validating data: 20%
Generating report: 60%
Uploading report: 90%
Completed: 100%
```

### What is the appropriate approach?

I would implement task progress reporting.

Celery supports custom task states through `update_state()`.

### Ideal Interview Answer

I would define a bound task and update its progress during execution.

```
@celery_app.task(bind=True)
def generate_report(self, report_id: int):
    self.update_state(
        state="PROGRESS",
        meta={
            "progress": 20,
            "stage": "Validating data"
        }
    )

    validate_report_data(report_id)

    self.update_state(
        state="PROGRESS",
        meta={
            "progress": 60,
            "stage": "Generating report"
        }
    )

    generate_report_file(report_id)

    self.update_state(
        state="PROGRESS",
        meta={
            "progress": 90,
            "stage": "Uploading report"
        }
    )

    upload_report(report_id)

    return {
        "progress": 100,
        "stage": "Completed"
    }
```

The status endpoint can read the state:

```
@app.get("/tasks/{task_id}")
async def get_task_status(task_id: str):
    result = AsyncResult(
        task_id,
        app=celery_app
    )

    return {
        "task_id": task_id,
        "status": result.status,
        "details": (
            result.info
            if isinstance(result.info, dict)
            else None
        )
    }
```

I would remember that progress information is stored in the result backend and may expire.

For business-critical progress tracking, I would consider storing progress in PostgreSQL as well.

**Important:** Progress updates should be meaningful and not excessively frequent, otherwise they can create unnecessary load on the result backend.

---

## Q19. Celery Tasks Fail Silently and Nobody Notices

A production application has hundreds of failed background tasks, but the development team notices them only when customers report missing emails or reports.

### What is wrong?

The application lacks sufficient background-job observability.

A task queue can continue accepting messages while workers experience repeated failures.

Simply running Celery workers does not guarantee successful task processing.

### Ideal Interview Answer

I would introduce monitoring at both the worker and task levels.

I would track:

- Queue length.
- Task execution duration.
- Task success and failure counts.
- Retry counts.
- Task age.
- Worker availability.
- Worker memory and CPU usage.
- Broker connection failures.
- Tasks that remain pending too long.

I would also use Celery task signals for centralized logging.

For example:

```
from celery.signals import task_failure
import logging

logger = logging.getLogger(__name__)

@task_failure.connect
def handle_task_failure(
    sender=None,
    task_id=None,
    exception=None,
    args=None,
    kwargs=None,
    **extra
):
    logger.error(
        "Celery task failed",
        extra={
            "task_name": sender.name if sender else None,
            "task_id": task_id,
            "exception_type": type(exception).__name__
            if exception else None
        }
    )
```

I would avoid logging sensitive task arguments.

I would also configure alerts for:

- High queue backlog.
- Repeated task failures.
- Workers going offline.
- Excessive retry rates.
- Tasks exceeding expected execution time.

For operational visibility, I could use Flower or an appropriate metrics and monitoring platform.

**Important:** Background task observability should be treated as part of production application monitoring, not as an optional feature.

---

## Q20. Redis Broker Becomes Unavailable While Celery Is Processing Tasks

Your application uses Redis as the Celery broker.

During a Redis outage:

- FastAPI cannot publish new tasks.
- Workers cannot reliably communicate with the broker.
- Some tasks may be delayed or redelivered after recovery.

### What is wrong?

The application depends on Redis for task communication but has not defined how to handle broker unavailability.

A Redis broker failure affects background task submission and worker coordination.

### Ideal Interview Answer

I would define an explicit failure-handling strategy.

For task publication, I would:

1. Configure connection timeouts.
2. Handle broker connection failures.
3. Avoid reporting that a task was successfully queued when publication failed.
4. Persist important business events in an outbox table.
5. Retry publication safely.
6. Monitor broker availability and queue health.

For example:

```
from celery.exceptions import OperationalError

@app.post("/generate-report")
async def generate_report(report_id: int):
    try:
        task = generate_report_task.apply_async(
            args=[report_id],
            retry=True,
            retry_policy={
                "max_retries": 3,
                "interval_start": 0,
                "interval_step": 1,
                "interval_max": 5
            }
        )

        return {
            "task_id": task.id,
            "status": "QUEUED"
        }

    except OperationalError:
        logger.exception("Unable to publish Celery task")

        raise HTTPException(
            status_code=503,
            detail="Background processing is temporarily unavailable"
        )
```

The transactional outbox pattern is particularly useful when the business operation must not be lost just because the broker is unavailable.

I would also evaluate whether Redis is appropriate for the required durability and throughput characteristics. RabbitMQ or Kafka may be more suitable for certain messaging workloads.

**Important:** Broker availability is part of the application's reliability design. A successful database transaction and successful task publication are separate operations unless coordinated through a pattern such as the transactional outbox.

---

**Chapter 20 completed.**

**Next chapter: Chapter 21 – WebSockets & Streaming APIs (Scenario-Based Interview Questions).**

# Chapter 21: WebSockets & Streaming APIs – Scenario-Based Interview Questions

This chapter covers practical real-time communication and streaming scenarios in FastAPI. It focuses on WebSocket connection management, authentication, broadcasting, disconnections, concurrency, scaling across workers, Server-Sent Events (SSE), HTTP streaming, backpressure, and production reliability.

---

## Q1. WebSocket Connection Is Established but Client Does Not Receive Messages

A FastAPI application has the following WebSocket endpoint:

```
@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()

    while True:
        data = await websocket.receive_text()

        await websocket.send_text(
            f"Received: {data}"
        )
```

The client successfully connects, but sometimes messages are not received as expected.

### What could be wrong?

The server only sends a response after receiving a message from the client.

If the client expects the server to push notifications independently, this implementation does not support that communication pattern.

WebSockets support bidirectional communication, meaning both the client and server can send messages independently.

### Ideal Interview Answer

I would maintain active WebSocket connections and provide a mechanism for the server to push messages.

For example:

```
from fastapi import WebSocket, WebSocketDisconnect

active_connections: list[WebSocket] = []

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()

    active_connections.append(websocket)

    try:
        while True:
            data = await websocket.receive_text()

            await websocket.send_json({
                "type": "message",
                "data": data
            })

    except WebSocketDisconnect:
        active_connections.remove(websocket)
```

Now the server can also send messages through the stored connection.

However, for a production implementation, I would encapsulate connection management in a dedicated connection manager and handle cleanup safely.

**Important:** WebSockets are useful when continuous, bidirectional communication is required. For simple server-to-client updates, SSE may be a simpler alternative.

---

## Q2. WebSocket Connection Remains in Memory After Client Disconnects

A FastAPI application stores WebSocket connections in a global list.

```
active_connections = []

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()

    active_connections.append(websocket)

    while True:
        message = await websocket.receive_text()
        await websocket.send_text(message)
```

After clients disconnect unexpectedly, the list continues growing.

### What is wrong?

The implementation does not handle client disconnections.

Disconnected WebSocket objects remain in the list, potentially causing:

- Memory leaks.
- Failed broadcast operations.
- Increasing memory consumption.
- Unnecessary iteration over dead connections.

### Ideal Interview Answer

I would handle `WebSocketDisconnect` and remove connections in a `finally` block.

```
from fastapi import WebSocket, WebSocketDisconnect

active_connections = set()

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()

    active_connections.add(websocket)

    try:
        while True:
            message = await websocket.receive_text()

            await websocket.send_text(message)

    except WebSocketDisconnect:
        pass

    finally:
        active_connections.discard(websocket)
```

Using a set avoids accidental duplicate entries.

I would also consider:

- Connection cleanup on application shutdown.
- Heartbeat or ping/pong behavior.
- Idle connection timeouts.
- Handling failed sends.
- Per-user connection limits.

**Important:** WebSocket connections consume server resources and must be explicitly managed throughout their lifecycle.

---

## Q3. Broadcasting a Message to All Connected WebSocket Clients

An application provides real-time notifications.

Whenever a new order is created, all connected clients should receive an update.

The current implementation is:

```
active_connections = []

async def broadcast(message: str):
    for connection in active_connections:
        await connection.send_text(message)
```

When many clients are connected, broadcasting becomes slow.

### What is wrong?

The implementation sends messages sequentially.

If there are 1,000 clients and some connections are slow, broadcasting to all clients can take considerable time.

It also does not handle disconnected or failed connections during broadcasting.

### Ideal Interview Answer

I would send messages concurrently and handle failures independently.

```
import asyncio

async def send_message(
    websocket: WebSocket,
    message: str
):
    try:
        await websocket.send_text(message)
        return websocket

    except Exception:
        return None


async def broadcast(message: str):
    connections = list(active_connections)

    results = await asyncio.gather(
        *[
            send_message(connection, message)
            for connection in connections
        ],
        return_exceptions=True
    )

    for connection, result in zip(connections, results):
        if result is None or isinstance(result, Exception):
            active_connections.discard(connection)
```

For a production application, I would also consider:

- Limiting concurrent sends.
- Avoiding unbounded message queues.
- Handling slow consumers.
- Implementing per-user or per-room broadcasting.
- Using a distributed messaging mechanism for multiple application instances.

**Important:** Concurrent broadcasting improves latency, but sending to thousands of clients still requires resource management and backpressure handling.

---

## Q4. WebSocket Authentication Is Not Working Like Normal FastAPI Authentication

A REST endpoint uses JWT authentication through an HTTP bearer dependency.

The developer tries to reuse the same dependency in a WebSocket endpoint.

```
@app.websocket("/ws")
async def websocket_endpoint(
    websocket: WebSocket,
    user=Depends(get_current_user)
):
    await websocket.accept()
```

Authentication fails unexpectedly.

### What is wrong?

WebSocket communication has a different connection lifecycle from normal HTTP requests.

The initial WebSocket handshake is an HTTP request, but after the connection is upgraded, communication happens through WebSocket frames.

A typical HTTP bearer dependency that expects an `Authorization` header may not work as expected, particularly when browser WebSocket APIs are used because they do not allow arbitrary custom headers.

### Ideal Interview Answer

I would implement WebSocket-specific authentication.

Possible approaches include:

1. Secure cookies.
2. Short-lived connection tickets.
3. Query parameters containing a short-lived token, with careful log redaction.
4. Protocol-specific authentication messages after connection establishment.

For example, using a secure cookie or a token supplied through the WebSocket query string:

```
from fastapi import WebSocket, WebSocketException, status

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    token = websocket.cookies.get("access_token")

    if not token:
        raise WebSocketException(
            code=status.WS_1008_POLICY_VIOLATION
        )

    user = await validate_token(token)

    if not user:
        raise WebSocketException(
            code=status.WS_1008_POLICY_VIOLATION
        )

    await websocket.accept()

    try:
        while True:
            message = await websocket.receive_text()
            await websocket.send_text(message)

    except WebSocketDisconnect:
        pass
```

I would also verify authorization for each sensitive operation, not merely authenticate the connection once.

**Important:** Authentication establishes identity; authorization determines what the connected user is allowed to do.

---

## Q5. One User Can Access Another User's WebSocket Notifications

An application uses a shared WebSocket endpoint.

```
@app.websocket("/ws/{user_id}")
async def websocket_endpoint(
    websocket: WebSocket,
    user_id: int
):
    await websocket.accept()

    user_connections[user_id] = websocket
```

A client can connect using another user's ID and receive that user's notifications.

### What is wrong?

The application trusts the user ID provided in the URL without verifying the authenticated identity.

This creates an authorization vulnerability.

### Ideal Interview Answer

I would derive the user identity from a validated authentication credential rather than trusting a client-supplied user ID.

```
@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    token = websocket.cookies.get("access_token")

    user = await validate_token(token)

    if not user:
        await websocket.close(code=1008)
        return

    user_id = user.id

    await websocket.accept()

    user_connections[user_id] = websocket

    try:
        while True:
            message = await websocket.receive_text()

            await process_user_message(
                user_id,
                message
            )

    except WebSocketDisconnect:
        user_connections.pop(user_id, None)
```

I would also validate permissions for individual operations and ensure that one user cannot subscribe to another user's channels.

**Important:** Never use client-provided identifiers as proof of identity or authorization.

---

## Q6. WebSocket Connections Work with One Worker but Fail with Multiple Workers

A FastAPI application works correctly with one Uvicorn worker.

After increasing the worker count to four, users connected to different workers stop receiving each other's notifications.

The application uses:

```
active_connections = []

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    active_connections.append(websocket)
```

### What is wrong?

Each worker is a separate process with its own memory.

Therefore:

```
Worker 1 → Connection A, Connection B
Worker 2 → Connection C
Worker 3 → Connection D
Worker 4 → Connection E
```

A broadcast executed in Worker 1 can access only the connections stored in Worker 1's memory.

Global variables are not shared across processes.

### Ideal Interview Answer

I would introduce a shared messaging mechanism between workers.

Redis Pub/Sub is one possible solution.

Architecture:

```
              FastAPI Workers
          +---------+---------+
          |         |         |
          v         v         v
       Worker 1  Worker 2  Worker 3
          |         |         |
          +---------+---------+
                    |
                    v
                Redis Pub/Sub
                    |
                    v
              Message Distribution
```

Each worker subscribes to a Redis channel.

When one worker receives a notification, it publishes the message to Redis.

All subscribed workers receive it and broadcast to their local WebSocket connections.

Example:

```
async def publish_notification(message: str):
    await redis.publish(
        "notifications",
        message
    )
```

Each worker runs a subscriber:

```
async def listen_for_notifications():
    pubsub = redis.pubsub()

    await pubsub.subscribe("notifications")

    async for message in pubsub.listen():
        if message["type"] == "message":
            await broadcast(
                message["data"].decode()
                if isinstance(message["data"], bytes)
                else message["data"]
            )
```

I would run the subscriber as a managed application-lifespan task and ensure it is cancelled and cleaned up during shutdown.

For important notifications that must not be lost, I would use a durable messaging mechanism rather than relying solely on Pub/Sub.

**Important:** In-memory WebSocket connection managers work only within one process. Multi-worker broadcasting requires cross-process communication.

---

## Q7. WebSocket Server Becomes Slow Because One Client Is Not Reading Messages

A server broadcasts real-time stock updates to thousands of clients.

Some clients have slow network connections and cannot consume messages quickly enough.

The application starts experiencing increasing memory usage.

### What is wrong?

Slow clients can create backpressure.

If the application continues producing messages faster than a client can consume them, pending data can accumulate in application or transport buffers.

This may result in:

- Increased memory usage.
- Delayed message delivery.
- Slow broadcasts.
- Resource exhaustion.

### Ideal Interview Answer

I would introduce backpressure management.

Instead of allowing unlimited messages to accumulate for every client, I would maintain bounded per-client queues.

```
import asyncio

class ClientConnection:
    def __init__(self, websocket: WebSocket):
        self.websocket = websocket
        self.queue = asyncio.Queue(maxsize=100)

    async def enqueue(self, message: str):
        try:
            self.queue.put_nowait(message)
        except asyncio.QueueFull:
            # Disconnect or apply a defined drop policy.
            await self.websocket.close(code=1013)

    async def sender(self):
        while True:
            message = await self.queue.get()

            try:
                await self.websocket.send_text(message)
            finally:
                self.queue.task_done()
```

Each connection would have a dedicated sender task.

I would also define a policy for slow consumers:

- Drop non-critical intermediate updates.
- Send only the latest state.
- Disconnect clients whose queues remain full.
- Apply message-rate limits.
- Use batching where appropriate.

For example, for stock prices, it may be more useful to send the latest price every 500 ms rather than queue every intermediate update.

**Important:** Backpressure prevents slow consumers from exhausting server resources.

---

## Q8. WebSocket Client Disconnects Without Proper Notification

A client loses network connectivity without sending a normal WebSocket close frame.

The server continues treating the connection as active.

### What is wrong?

The server cannot always detect a disconnected client immediately.

A network failure may leave a connection appearing open until the next read or write operation detects the failure.

### Ideal Interview Answer

I would implement heartbeat and connection-health monitoring.

WebSocket protocols support ping and pong control frames.

The server or WebSocket implementation can use them to detect unresponsive connections.

I would also configure:

- Ping intervals.
- Ping timeouts.
- Idle connection timeouts.
- Connection cleanup.
- Reconnection behavior on the client.

For example, with Uvicorn's WebSocket settings, ping behavior can be configured through server options depending on the selected WebSocket implementation.

I would also ensure that a failed send or receive results in connection cleanup.

**Important:** A WebSocket connection appearing open does not guarantee that the client is still reachable.

---

## Q9. Server-Sent Events (SSE) or WebSockets – Which Should Be Used?

A requirement says:

> The server should send live order-status updates to the browser. The browser does not need to send messages through the same connection.

A developer implements WebSockets for everything.

### What could be wrong?

WebSockets may be unnecessarily complex if communication is only from server to client.

SSE provides a simpler one-way streaming mechanism over HTTP.

### Ideal Interview Answer

I would select the communication mechanism based on the direction of communication.

| Requirement                    | Suitable Technology                                       |
| ------------------------------ | --------------------------------------------------------- |
| Server-to-client updates only  | SSE                                                       |
| Bidirectional communication    | WebSockets                                                |
| Simple request-response        | HTTP                                                      |
| Large file transfer            | HTTP streaming                                            |
| Continuous AI-generated output | SSE or HTTP streaming, depending on protocol requirements |

For order-status updates, SSE would be a reasonable choice.

FastAPI example:

```
import asyncio
import json

from fastapi.responses import StreamingResponse

@app.get("/orders/{order_id}/events")
async def order_events(order_id: int):

    async def event_generator():
        while True:
            status = await get_order_status(order_id)

            yield (
                f"data: {json.dumps(status)}\n\n"
            )

            if status["status"] in {
                "COMPLETED",
                "FAILED"
            }:
                break

            await asyncio.sleep(2)

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no"
        }
    )
```

The browser can consume SSE using `EventSource`.

I would also consider heartbeat comments, reconnection behavior, authentication, and proxy buffering.

**Important:** SSE is unidirectional and uses HTTP. WebSockets support bidirectional communication.

---

## Q10. Streaming API Returns the Entire Response Instead of Streaming It

A FastAPI endpoint reads a large file and returns it.

```
@app.get("/download")
async def download_file():
    with open("large_file.csv", "r") as file:
        content = file.read()

    return content
```

The application experiences high memory usage when multiple clients download large files.

### What is wrong?

The entire file is loaded into application memory before the response is returned.

For large files and concurrent downloads, this can consume substantial memory.

### Ideal Interview Answer

I would stream the file in chunks instead of loading the entire file into memory.

FastAPI provides `StreamingResponse`.

```
from fastapi.responses import StreamingResponse

@app.get("/download")
async def download_file():

    def file_iterator():
        with open("large_file.csv", "rb") as file:
            while chunk := file.read(1024 * 1024):
                yield chunk

    return StreamingResponse(
        file_iterator(),
        media_type="text/csv",
        headers={
            "Content-Disposition":
                'attachment; filename="report.csv"'
        }
    )
```

For asynchronous file operations, I could use an appropriate async file library or offload blocking file reads to a thread.

I would also consider:

- Chunk size.
- Client disconnection.
- File lifecycle.
- Response buffering.
- Reverse proxy configuration.

For files already stored on disk, `FileResponse` may be simpler and can take advantage of optimized file-serving behavior.

**Important:** Streaming reduces the need to hold the complete response in application memory.

---

## Q11. Streaming Generator Uses Blocking Operations

An endpoint streams events to clients.

```
import time

@app.get("/stream")
async def stream_data():

    async def generator():
        for i in range(100):
            time.sleep(1)

            yield f"data: {i}\n\n"

    return StreamingResponse(
        generator(),
        media_type="text/event-stream"
    )
```

When several clients connect, other API requests become slow.

### What is wrong?

The async generator uses `time.sleep()`, which blocks the event loop.

Every blocking sleep prevents the event loop from efficiently processing other asynchronous operations handled by that worker.

### Ideal Interview Answer

I would replace blocking operations with asynchronous alternatives.

```
import asyncio

@app.get("/stream")
async def stream_data():

    async def generator():
        for i in range(100):
            await asyncio.sleep(1)

            yield f"data: {i}\n\n"

    return StreamingResponse(
        generator(),
        media_type="text/event-stream"
    )
```

If the generator calls a blocking third-party function, I would offload that operation using `asyncio.to_thread()` or use an asynchronous client.

I would also ensure that the generator handles cancellation and client disconnection correctly.

**Important:** An async generator does not guarantee non-blocking execution. Blocking operations inside it can still block the event loop.

---

## Q12. Streaming Response Stops Unexpectedly When Client Disconnects

A streaming endpoint continuously generates data.

```
@app.get("/stream")
async def stream_data():

    async def generator():
        while True:
            data = await fetch_next_data()

            yield f"data: {data}\n\n"

    return StreamingResponse(
        generator(),
        media_type="text/event-stream"
    )
```

Clients sometimes disconnect, but the server continues performing expensive data-fetching operations.

### What is wrong?

The streaming generator does not explicitly handle cancellation or cleanup.

When a client disconnects, the streaming operation should stop unnecessary work and release resources.

### Ideal Interview Answer

I would ensure that the generator responds correctly to cancellation and executes cleanup logic.

```
import asyncio

@app.get("/stream")
async def stream_data():

    async def generator():
        try:
            while True:
                data = await fetch_next_data()

                yield f"data: {data}\n\n"

                await asyncio.sleep(1)

        except asyncio.CancelledError:
            logger.info("Streaming client disconnected")
            raise

        finally:
            await cleanup_stream_resources()

    return StreamingResponse(
        generator(),
        media_type="text/event-stream"
    )
```

I would also consider:

- Whether the underlying data source supports cancellation.
- Whether database cursors or subscriptions need cleanup.
- Whether long-running queries can be interrupted.
- Whether resources are released in `finally`.

**Important:** Client disconnection should not leave expensive background operations running unnecessarily.

---

## Q13. Streaming API Sends Messages but Browser Does Not Display Them Immediately

A FastAPI application streams events using SSE.

```
@app.get("/events")
async def events():

    async def generator():
        for i in range(10):
            yield f"data: {i}\n\n"
            await asyncio.sleep(1)

    return StreamingResponse(
        generator(),
        media_type="text/event-stream"
    )
```

The server logs show that events are generated every second, but the browser receives them in batches.

### What could be wrong?

The response may be buffered by:

- Reverse proxies.
- Load balancers.
- Middleware.
- Compression layers.
- The client itself.

Even if the application yields data frequently, intermediate infrastructure may buffer it before forwarding.

### Ideal Interview Answer

I would first inspect the complete request path, not just the FastAPI generator.

For SSE, I would configure appropriate response headers:

```
return StreamingResponse(
    generator(),
    media_type="text/event-stream",
    headers={
        "Cache-Control": "no-cache",
        "Connection": "keep-alive",
        "X-Accel-Buffering": "no"
    }
)
```

I would also check reverse proxy settings to disable buffering for the streaming route.

For example, with Nginx:

```
location /events {
    proxy_buffering off;
    proxy_cache off;
    proxy_pass http://backend;
}
```

I would verify that compression middleware is not buffering the stream and test the behavior using an actual streaming client.

**Important:** Streaming is an end-to-end property. Yielding chunks from Python does not guarantee immediate delivery to the browser.

---

## Q14. Database Session Remains Open During a Long Streaming Response

A FastAPI endpoint streams a large report from the database.

```
@app.get("/report")
async def download_report(
    db: AsyncSession = Depends(get_db)
):
    async def generator():
        result = await db.stream(
            select(ReportRecord)
        )

        async for row in result:
            yield serialize_row(row)

    return StreamingResponse(
        generator(),
        media_type="text/csv"
    )
```

During peak traffic, database connection pool exhaustion occurs.

### What is wrong?

The streaming generator may keep the database session and connection open for the entire duration of the download.

If clients download slowly, database connections can remain occupied for a long time.

### Ideal Interview Answer

I would avoid holding database connections longer than necessary.

Possible approaches include:

1. Fetching data in bounded batches.
2. Using pagination or keyset pagination.
3. Releasing the database session between batches.
4. Generating the report asynchronously and storing it as a file.
5. Streaming from object or file storage instead of directly from the database.

For very large reports, I would prefer background generation:

```
Client requests report
        |
        v
FastAPI creates report job
        |
        v
Celery worker queries database
        |
        v
Generate report file
        |
        v
Store completed file
        |
        v
Client downloads file
```

This separates report generation from client download speed.

If direct database streaming is necessary, I would carefully manage session lifecycle, cursor behavior, query cancellation, and connection pool capacity.

**Important:** Streaming can reduce application memory usage but may increase resource holding time. A slow client should not unnecessarily occupy a database connection.

---

## Q15. WebSocket Messages Are Processed Concurrently and Arrive Out of Order

A client sends three messages:

```
Message 1: Update profile
Message 2: Change password
Message 3: Logout
```

The server creates separate tasks to process each message:

```
@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()

    while True:
        message = await websocket.receive_text()

        asyncio.create_task(
            process_message(message)
        )
```

Sometimes logout executes before the profile update completes.

### What is wrong?

`asyncio.create_task()` schedules each message-processing operation independently.

There is no guarantee that the tasks complete in the order they were received.

Additionally, fire-and-forget tasks can:

- Raise unobserved exceptions.
- Continue after the WebSocket disconnects.
- Consume unbounded resources.
- Execute concurrently against shared state.

### Ideal Interview Answer

If message ordering matters, I would process messages sequentially:

```
@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()

    try:
        while True:
            message = await websocket.receive_text()

            await process_message(message)

    except WebSocketDisconnect:
        pass
```

If processing needs to happen independently, I would use a bounded queue and a dedicated consumer task.

```
async def message_consumer(queue: asyncio.Queue):
    while True:
        message = await queue.get()

        try:
            await process_message(message)
        finally:
            queue.task_done()
```

The WebSocket handler can place incoming messages into the queue:

```
queue = asyncio.Queue(maxsize=100)

consumer_task = asyncio.create_task(
    message_consumer(queue)
)

try:
    while True:
        message = await websocket.receive_text()
        await queue.put(message)

finally:
    consumer_task.cancel()

    try:
        await consumer_task
    except asyncio.CancelledError:
        pass
```

For production, I would also handle queue overflow, cancellation, and task exceptions.

**Important:** Concurrency should be introduced only when message ordering and shared-state consistency allow it.

---

## Q16. WebSocket Connection Drops During Server Deployment

A FastAPI application has thousands of active WebSocket connections.

During deployment, the application is restarted and all clients disconnect.

### What is wrong?

WebSocket connections are long-lived connections tied to individual application processes.

Restarting or terminating a worker closes its active connections.

Unlike ordinary HTTP requests, clients cannot simply continue using the same WebSocket connection after the server process terminates.

### Ideal Interview Answer

I would design both server-side graceful shutdown and client-side reconnection.

On the server side, I would:

- Stop accepting new connections during shutdown.
- Notify existing clients that the server is shutting down.
- Close connections gracefully where possible.
- Allow sufficient termination time.
- Avoid terminating workers abruptly.

On the client side, I would implement reconnection with exponential backoff and jitter.

Example JavaScript:

```
function connectWebSocket() {
    const ws = new WebSocket("wss://example.com/ws");

    ws.onopen = () => {
        console.log("Connected");
    };

    ws.onclose = () => {
        setTimeout(connectWebSocket, 2000);
    };

    ws.onerror = () => {
        ws.close();
    };

    return ws;
}
```

For production, I would also implement:

- Increasing reconnection delays.
- Random jitter to prevent reconnection storms.
- Authentication renewal.
- Subscription restoration.
- Message sequence numbers or resume tokens.
- Handling duplicate messages after reconnection.

**Important:** Reconnection restores communication, but it does not automatically recover messages missed during disconnection. If message recovery matters, the system needs a replay or durable event mechanism.

---

## Q17. WebSocket Application Needs Room-Based Broadcasting

A chat application has multiple rooms.

Users connected to room A should receive messages only from room A.

The current implementation broadcasts every message to all connections.

```
active_connections = []

async def broadcast(message: str):
    for connection in active_connections:
        await connection.send_text(message)
```

### What is wrong?

The implementation has no concept of room membership.

All connected users receive all messages, which is incorrect for a room-based chat application and may expose private messages.

### Ideal Interview Answer

I would maintain connections grouped by room.

```
from collections import defaultdict

class ConnectionManager:

    def __init__(self):
        self.rooms = defaultdict(set)

    async def connect(
        self,
        room_id: str,
        websocket: WebSocket
    ):
        await websocket.accept()
        self.rooms[room_id].add(websocket)

    def disconnect(
        self,
        room_id: str,
        websocket: WebSocket
    ):
        self.rooms[room_id].discard(websocket)

        if not self.rooms[room_id]:
            self.rooms.pop(room_id, None)

    async def broadcast(
        self,
        room_id: str,
        message: str
    ):
        connections = list(
            self.rooms.get(room_id, set())
        )

        for connection in connections:
            try:
                await connection.send_text(message)
            except Exception:
                self.disconnect(room_id, connection)
```

The endpoint can use the manager:

```
manager = ConnectionManager()

@app.websocket("/ws/{room_id}")
async def chat_endpoint(
    websocket: WebSocket,
    room_id: str
):
    await manager.connect(room_id, websocket)

    try:
        while True:
            message = await websocket.receive_text()

            await manager.broadcast(
                room_id,
                message
            )

    except WebSocketDisconnect:
        manager.disconnect(room_id, websocket)
```

In production, I would also validate that the user is authorized to join the requested room.

For multiple workers, I would use Redis Pub/Sub or another messaging mechanism to distribute room events across processes.

**Important:** Room membership must be combined with authorization checks. Knowing a room ID should not automatically grant access.

---

## Q18. Client Receives Duplicate Messages After Reconnecting

A real-time notification system reconnects clients after temporary network failures.

After reconnection, some users see the same notification multiple times.

### What could be wrong?

The application may be resending messages without tracking which messages the client has already processed.

This is common when the server retries delivery or replays events after reconnection.

### Ideal Interview Answer

I would introduce unique event identifiers and make message processing idempotent.

Example event:

```
{
  "event_id": "evt-1001",
  "type": "ORDER_UPDATED",
  "order_id": 501,
  "status": "SHIPPED"
}
```

The client can maintain a set of processed event IDs and ignore duplicates.

For durable notifications, I would persist events and provide a replay mechanism.

The client can send its last processed event ID during reconnection.

The server can then send events after that point.

For example:

```
Client disconnects after event 100
       |
       v
New events: 101, 102, 103
       |
       v
Client reconnects with last_event_id=100
       |
       v
Server replays 101, 102, 103
```

I would also make server-side event handlers idempotent.

**Important:** Real-time transports should not be assumed to provide exactly-once business processing. Event identifiers, persistence, replay, and idempotency are needed when duplicates matter.

---

## Q19. Streaming API Consumes Too Much Memory Under High Traffic

An endpoint generates a large CSV response.

```
@app.get("/export")
async def export_data():
    rows = await fetch_all_records()

    csv_content = convert_to_csv(rows)

    return StreamingResponse(
        iter([csv_content]),
        media_type="text/csv"
    )
```

The endpoint uses `StreamingResponse`, but memory consumption is still high.

### What is wrong?

Although the response uses `StreamingResponse`, the entire dataset and CSV content are already loaded into memory.

Wrapping a complete string in an iterator does not make the generation process memory-efficient.

### Ideal Interview Answer

I would stream records incrementally rather than fetching and serializing the complete dataset.

```
import csv
import io

@app.get("/export")
async def export_data():

    async def generate_csv():
        yield "id,name,email\n"

        async for row in fetch_records_in_batches():
            buffer = io.StringIO()

            writer = csv.writer(buffer)

            writer.writerow([
                row.id,
                row.name,
                row.email
            ])

            yield buffer.getvalue()

    return StreamingResponse(
        generate_csv(),
        media_type="text/csv",
        headers={
            "Content-Disposition":
                'attachment; filename="users.csv"'
        }
    )
```

The `fetch_records_in_batches()` function should retrieve records incrementally using pagination or another bounded retrieval strategy.

I would also consider moving very large exports to Celery and generating downloadable files asynchronously.

**Important:** Streaming the response is not enough. Data retrieval and transformation must also be incremental to achieve meaningful memory savings.

---

## Q20. WebSocket Server Needs to Support Thousands of Concurrent Connections

A FastAPI application handles a few hundred WebSocket connections successfully.

After increasing the number to several thousand, the application becomes unstable.

### What could be wrong?

Each WebSocket connection consumes resources.

Potential bottlenecks include:

- File descriptor limits.
- Memory per connection.
- Too many concurrent tasks.
- Excessive heartbeat traffic.
- Slow consumers.
- Large message payloads.
- Unbounded queues.
- CPU-intensive message processing.
- Proxy or load balancer connection limits.

### Ideal Interview Answer

I would investigate connection capacity systematically rather than simply increasing worker count.

I would monitor:

1. Active connection count.
2. Memory usage per worker.
3. CPU utilization.
4. File descriptor usage.
5. Event loop latency.
6. Message throughput.
7. Failed connection count.
8. Outbound queue sizes.

I would also optimize the connection architecture.

For example:

- Use asynchronous WebSocket handlers.
- Avoid blocking operations.
- Limit message sizes.
- Apply per-client rate limits.
- Use bounded outbound queues.
- Implement heartbeat intervals appropriately.
- Separate CPU-intensive processing into background workers.
- Use Redis Pub/Sub or another messaging layer across workers.
- Configure reverse proxies and load balancers for long-lived connections.

I would benchmark with realistic traffic patterns, including slow clients and frequent reconnects.

**Important:** WebSocket scalability depends not only on the number of connections but also on message frequency, payload size, processing cost, and connection lifetime.

---

**Chapter 21 completed.**

**Next chapter: Chapter 22 – Testing: Python & FastAPI (Scenario-Based Interview Questions).**

# Chapter 22: Testing – Python & FastAPI (Scenario-Based Interview Questions)

This chapter focuses on practical testing scenarios commonly encountered in Python backend development. It covers Pytest, FastAPI TestClient, asynchronous testing, dependency overrides, database testing, mocking, fixtures, integration testing, API security testing, and production-quality test strategies.

---

## Q1. FastAPI Endpoint Test Fails Because It Connects to the Real Database

You have the following endpoint:

```
@app.get("/users/{user_id}")
async def get_user(
    user_id: int,
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(User).where(User.id == user_id)
    )

    return result.scalar_one_or_none()
```

Your test is:

```
def test_get_user():
    response = client.get("/users/1")

    assert response.status_code == 200
```

The test unexpectedly connects to the development database.

### What is wrong?

The test uses the application's actual dependency configuration.

FastAPI resolves `get_db` normally, so the test accesses the real database.

This creates several problems:

- Tests depend on external infrastructure.
- Test data may affect development data.
- Tests become slower.
- Results may differ between environments.
- Tests are harder to run independently.

### Ideal Interview Answer

I would use FastAPI's dependency override mechanism to replace the production database dependency with a test database dependency.

```
from fastapi.testclient import TestClient

def override_get_db():
    db = TestingSessionLocal()

    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db

client = TestClient(app)

def test_get_user():
    response = client.get("/users/1")

    assert response.status_code == 200
```

For an asynchronous application, I would configure an appropriate async test database and session.

I would also clear dependency overrides after tests:

```
def teardown_function():
    app.dependency_overrides.clear()
```

For larger test suites, I would manage dependency overrides through Pytest fixtures.

**Important:** Tests should not accidentally depend on production or development infrastructure. External dependencies should be isolated or explicitly configured for testing.

---

## Q2. Async FastAPI Test Fails with Event Loop Errors

An application uses async endpoints and `AsyncSession`.

The developer writes:

```
def test_get_users():
    response = client.get("/users")

    assert response.status_code == 200
```

Some asynchronous tests fail with event-loop-related errors, especially when using async database fixtures.

### What could be wrong?

The test mixes synchronous testing utilities with asynchronous resources.

FastAPI's `TestClient` provides a synchronous interface and manages the application event loop internally.

When tests need to directly interact with asynchronous resources or call async application operations, using an async test setup is often more appropriate.

### Ideal Interview Answer

I would use `httpx.AsyncClient` with `ASGITransport` and Pytest's async support.

Example:

```
import pytest

from httpx import ASGITransport, AsyncClient

@pytest.mark.asyncio
async def test_get_users():
    transport = ASGITransport(app=app)

    async with AsyncClient(
        transport=transport,
        base_url="http://test"
    ) as client:

        response = await client.get("/users")

    assert response.status_code == 200
```

For application startup and shutdown behavior, I would ensure the test environment manages the ASGI lifespan explicitly when required. `ASGITransport` does not automatically run lifespan events in every configuration.

I would also use consistent event-loop and async-fixture configuration.

**Important:** Use `TestClient` for convenient synchronous tests. Use an async HTTP client when the test itself needs asynchronous operations.

---

## Q3. Unit Test Is Slow Because It Calls an External API

A service calls an external payment provider.

```
async def process_payment(order_id: int):
    async with httpx.AsyncClient() as client:
        response = await client.post(
            PAYMENT_URL,
            json={"order_id": order_id}
        )

    response.raise_for_status()

    return response.json()
```

Your unit test calls the actual payment API.

```
@pytest.mark.asyncio
async def test_process_payment():
    result = await process_payment(101)

    assert result["status"] == "SUCCESS"
```

The test is slow and sometimes fails because of network issues.

### What is wrong?

A unit test should not depend on a real external service.

The test is effectively an integration test with an external dependency.

This makes it:

- Slow.
- Unreliable.
- Expensive.
- Dependent on external availability.
- Difficult to reproduce.

### Ideal Interview Answer

I would mock the external dependency for unit tests.

A better design is to inject the HTTP client or payment service instead of creating it directly inside the business function.

For example:

```
async def process_payment(
    order_id: int,
    payment_client
):
    response = await payment_client.post(
        PAYMENT_URL,
        json={"order_id": order_id}
    )

    response.raise_for_status()

    return response.json()
```

A test can use a mock:

```
from unittest.mock import AsyncMock
import pytest

@pytest.mark.asyncio
async def test_process_payment():
    mock_client = AsyncMock()

    mock_response = AsyncMock()
    mock_response.json.return_value = {
        "status": "SUCCESS"
    }

    mock_client.post.return_value = mock_response

    result = await process_payment(
        101,
        mock_client
    )

    assert result["status"] == "SUCCESS"

    mock_client.post.assert_awaited_once()
```

I would also test error scenarios such as timeouts, HTTP 500, and invalid responses.

For integration tests, I would use a controlled test environment or a mock HTTP server.

**Important:** Unit tests should isolate the component being tested. Integration tests should verify communication with actual dependencies.

---

## Q4. Test Passes Individually but Fails When the Entire Test Suite Runs

A test passes when executed alone:

```
pytest tests/test_users.py
```

But it fails when the entire test suite runs:

```
pytest
```

### What could be wrong?

The test may depend on shared mutable state.

Possible causes include:

- Global variables modified by another test.
- Database records not cleaned up.
- Redis keys left behind.
- Dependency overrides not cleared.
- Shared mocks.
- Application state modified between tests.
- Tests depending on execution order.

### Ideal Interview Answer

I would investigate test isolation.

Each test should establish its own required state and clean up afterward.

I would use Pytest fixtures to manage setup and teardown.

```
import pytest

@pytest.fixture
def user_data():
    return {
        "name": "Test User",
        "email": "test@example.com"
    }


def test_create_user(user_data):
    assert user_data["email"] == "test@example.com"
```

For database tests, I would use transaction rollback or isolated test databases.

For Redis, I would use a test-specific key namespace and delete test keys after execution.

I would also avoid sharing mutable global objects between tests.

To investigate order-dependent failures, I could use:

```
pytest --randomly-seed=123
```

This requires the `pytest-randomly` plugin.

**Important:** Tests should be independently executable and should not depend on the order in which other tests run.

---

## Q5. Need to Test Authentication Without Generating Real JWT Tokens

A protected endpoint uses a dependency:

```
@app.get("/admin")
async def admin_dashboard(
    user=Depends(get_current_user)
):
    return {"message": "Welcome admin"}
```

The test currently generates a real JWT token for every test.

### What could be improved?

Generating real tokens in every unit test introduces unnecessary complexity.

It also makes it harder to isolate the endpoint's business behavior from authentication implementation.

### Ideal Interview Answer

I would override the authentication dependency when testing endpoint behavior.

```
def override_get_current_user():
    return {
        "id": 1,
        "role": "admin"
    }


app.dependency_overrides[get_current_user] = (
    override_get_current_user
)
```

Then:

```
def test_admin_dashboard():
    response = client.get("/admin")

    assert response.status_code == 200

    assert response.json() == {
        "message": "Welcome admin"
    }
```

However, I would not completely skip authentication testing.

I would create separate tests for:

1. Missing token.
2. Invalid token.
3. Expired token.
4. Valid user token.
5. Admin authorization.
6. Non-admin access denial.

For token-validation tests, I would generate actual test JWTs using a test secret and controlled expiration times.

**Important:** Dependency overrides are useful for isolating business logic, but authentication and authorization must also be tested independently.

---

## Q6. Need to Test a Background Task Without Actually Executing It

A FastAPI endpoint schedules an email task.

```
@app.post("/register")
async def register_user(
    user: UserCreate,
    background_tasks: BackgroundTasks
):
    new_user = await create_user(user)

    background_tasks.add_task(
        send_welcome_email,
        new_user.email
    )

    return {"message": "Registered"}
```

Your test sends a request and the actual email function executes.

### What is wrong?

The test unintentionally performs an external side effect.

Unit tests should verify that the background task was scheduled without necessarily executing the real email operation.

### Ideal Interview Answer

I would replace the email function with a mock.

```
from unittest.mock import Mock

def test_register_user(monkeypatch):
    mock_email = Mock()

    monkeypatch.setattr(
        "app.routes.users.send_welcome_email",
        mock_email
    )

    response = client.post(
        "/register",
        json={
            "name": "Test User",
            "email": "test@example.com"
        }
    )

    assert response.status_code == 200

    mock_email.assert_called_once_with(
        "test@example.com"
    )
```

I would also test the email function independently.

For Celery tasks, I would test the task's business logic separately from the broker and worker infrastructure.

**Important:** A unit test should verify that the application schedules the correct operation without sending real emails or triggering other external side effects.

---

## Q7. Need to Test Celery Tasks Without Starting a Real Worker

An application uses Celery:

```
@celery_app.task
def generate_report(report_id: int):
    report = fetch_report(report_id)

    create_report_file(report)

    return "Completed"
```

The test starts a Celery worker just to test this function.

### What could be improved?

Starting a real worker introduces unnecessary infrastructure and execution overhead when the objective is only to test task business logic.

### Ideal Interview Answer

I would separate the business logic from the Celery task wrapper.

```
def generate_report_logic(report_id: int):
    report = fetch_report(report_id)

    create_report_file(report)

    return "Completed"
```

The Celery task becomes a thin wrapper:

```
@celery_app.task
def generate_report(report_id: int):
    return generate_report_logic(report_id)
```

Now I can test the business logic directly:

```
def test_generate_report_logic(monkeypatch):
    monkeypatch.setattr(
        "app.tasks.fetch_report",
        lambda report_id: {"id": report_id}
    )

    monkeypatch.setattr(
        "app.tasks.create_report_file",
        lambda report: None
    )

    result = generate_report_logic(101)

    assert result == "Completed"
```

For integration tests, I would test the actual Celery task with a test broker or dedicated test environment.

I would be careful with Celery's eager mode because it does not fully reproduce real broker and worker behavior.

**Important:** Keep business logic independently testable. Use separate integration tests to validate the actual task execution infrastructure.

---

## Q8. Need to Test Database Transaction Rollback

A service performs two database operations:

```
async def transfer_money(
    sender_id: int,
    receiver_id: int,
    amount: float
):
    await debit_account(sender_id, amount)

    await credit_account(receiver_id, amount)
```

If crediting the receiver fails, the sender's account has already been debited.

### What is wrong?

The operations are not protected by a single transaction.

A failure between the two operations can leave the database in an inconsistent state.

### Ideal Interview Answer

I would ensure both operations execute within the same database transaction.

```
async def transfer_money(
    db: AsyncSession,
    sender_id: int,
    receiver_id: int,
    amount: float
):
    async with db.begin():
        await debit_account(
            db,
            sender_id,
            amount
        )

        await credit_account(
            db,
            receiver_id,
            amount
        )
```

I would write a test that verifies rollback behavior.

```
@pytest.mark.asyncio
async def test_transfer_rollback(test_db):
    sender_before = await get_balance(test_db, 1)
    receiver_before = await get_balance(test_db, 2)

    with pytest.raises(InsufficientFundsError):
        await transfer_money(
            test_db,
            sender_id=1,
            receiver_id=2,
            amount=100
        )

    sender_after = await get_balance(test_db, 1)
    receiver_after = await get_balance(test_db, 2)

    assert sender_after == sender_before
    assert receiver_after == receiver_before
```

The test should use an actual transactional test database or a suitable isolated test environment.

**Important:** Testing only successful execution is insufficient for transactional business logic. Failure and rollback behavior must also be verified.

---

## Q9. Need to Test API Validation Errors

An endpoint expects:

```
class UserCreate(BaseModel):
    name: str
    age: int
    email: EmailStr


@app.post("/users")
async def create_user(user: UserCreate):
    return {"message": "User created"}
```

The test suite currently tests only valid requests.

### What is missing?

The application has not tested invalid input scenarios.

Validation failures are important because malformed input should be rejected before business logic executes.

### Ideal Interview Answer

I would add tests for:

- Missing required fields.
- Invalid email.
- Invalid data types.
- Unexpected fields, if forbidden.
- Boundary values.
- Invalid nested structures.

Example:

```
def test_create_user_invalid_email():
    response = client.post(
        "/users",
        json={
            "name": "Test User",
            "age": 25,
            "email": "invalid-email"
        }
    )

    assert response.status_code == 422
```

Test missing fields:

```
def test_create_user_missing_name():
    response = client.post(
        "/users",
        json={
            "age": 25,
            "email": "test@example.com"
        }
    )

    assert response.status_code == 422
```

I would also verify that invalid requests do not trigger database writes or external API calls.

**Important:** Validation testing should verify both the HTTP response and the absence of unintended side effects.

---

## Q10. Need to Test API Authorization Against IDOR Vulnerability

An endpoint retrieves an order:

```
@app.get("/orders/{order_id}")
async def get_order(
    order_id: int,
    user=Depends(get_current_user)
):
    return await fetch_order(order_id)
```

Any authenticated user can retrieve any order by changing the order ID.

### What is wrong?

The endpoint verifies authentication but does not verify object-level authorization.

This creates an IDOR/BOLA vulnerability.

### Ideal Interview Answer

I would ensure the database query is scoped to the authenticated user or tenant.

```
@app.get("/orders/{order_id}")
async def get_order(
    order_id: int,
    user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Order).where(
            Order.id == order_id,
            Order.user_id == user.id
        )
    )

    order = result.scalar_one_or_none()

    if order is None:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    return order
```

I would write tests for both ownership scenarios.

```
def test_user_can_access_own_order():
    response = client.get(
        "/orders/101",
        headers=user_1_headers
    )

    assert response.status_code == 200


def test_user_cannot_access_other_users_order():
    response = client.get(
        "/orders/202",
        headers=user_1_headers
    )

    assert response.status_code == 404
```

I would also test admin access separately if the business rules allow it.

**Important:** Authentication tests do not automatically validate authorization. Object-level access control must be tested explicitly.

---

## Q11. Mock Is Not Working Because the Wrong Function Is Patched

A service imports a function:

```
# services/user_service.py

from app.repositories.user_repository import get_user

async def fetch_user(user_id: int):
    return await get_user(user_id)
```

The test tries:

```
monkeypatch.setattr(
    "app.repositories.user_repository.get_user",
    mock_get_user
)
```

But the actual database function still executes.

### What is wrong?

The service imported `get_user` directly.

The service module now holds its own reference to the imported function.

Patching the original module attribute does not replace the reference already imported into `user_service`.

### Ideal Interview Answer

I would patch the function where it is looked up, not necessarily where it was originally defined.

Correct patch:

```
monkeypatch.setattr(
    "app.services.user_service.get_user",
    mock_get_user
)
```

The general rule is:

**Patch the namespace used by the code under test.**

I would also avoid excessive mocking and ensure that integration tests cover important interactions between real components.

**Important:** Understanding Python imports is essential when writing reliable unit tests with mocks.

---

## Q12. Test Coverage Is High but Production Bugs Still Occur

The project has 95% test coverage.

However, production frequently experiences bugs involving database transactions, concurrent requests, and external API failures.

### What could be wrong?

Code coverage only measures which code paths were executed by tests.

It does not prove that:

- Assertions are meaningful.
- Edge cases are covered.
- Concurrent behavior is correct.
- Transaction boundaries are correct.
- External failures are handled.
- Business requirements are satisfied.

### Ideal Interview Answer

I would evaluate test quality instead of focusing only on coverage percentage.

I would introduce multiple testing levels.

| Testing Type        | Purpose                                                   |
| ------------------- | --------------------------------------------------------- |
| Unit testing        | Test individual functions and business logic              |
| Integration testing | Verify database, Redis, and external service interactions |
| API testing         | Validate HTTP contracts and responses                     |
| Contract testing    | Verify service-to-service interface compatibility         |
| Concurrency testing | Detect race conditions and resource contention            |
| End-to-end testing  | Validate complete user workflows                          |
| Load testing        | Evaluate throughput and latency under load                |

For example, I would test:

- Duplicate order requests.
- Concurrent inventory updates.
- Database rollback.
- Redis unavailability.
- External API timeouts.
- Worker crashes.
- Authentication expiration.

I would also monitor production metrics and use incidents to identify missing test cases.

**Important:** High code coverage does not guarantee high test quality. Tests should validate behavior, business rules, and failure scenarios.

---

## Q13. Need to Test Concurrent Requests for Inventory Reservation

An application has one product remaining in stock.

Two users attempt to purchase it simultaneously.

A normal unit test passes because requests execute sequentially.

### What is missing?

The test suite does not verify concurrent behavior.

A race condition may occur only when multiple requests execute at nearly the same time.

### Ideal Interview Answer

I would write a concurrency test that submits multiple requests simultaneously.

For example:

```
import asyncio
import pytest

@pytest.mark.asyncio
async def test_concurrent_inventory_reservation():
    results = await asyncio.gather(
        reserve_inventory(product_id=101),
        reserve_inventory(product_id=101)
    )

    successful_reservations = sum(
        result is True
        for result in results
    )

    assert successful_reservations == 1
```

This test is useful, but I would ensure that `reserve_inventory()` uses the actual transactional database logic rather than a mocked implementation.

I would also test against the same database environment and isolation behavior used by the application.

For more realistic testing, I would run concurrent HTTP requests against the API and verify that only one reservation succeeds.

**Important:** Concurrency bugs should be tested using concurrent operations against the real synchronization mechanism, not only sequential unit tests.

---

## Q14. Need to Test Redis Cache Behavior Without Depending on Production Redis

A service uses Redis:

```
async def get_product(product_id: int):
    key = f"product:{product_id}"

    cached = await redis.get(key)

    if cached:
        return json.loads(cached)

    product = await fetch_product_from_db(product_id)

    await redis.set(key, json.dumps(product), ex=300)

    return product
```

The test suite depends on a running Redis instance.

### What could be improved?

Unit tests should not require production Redis for every cache-related scenario.

However, completely mocking Redis also means actual Redis behavior is not tested.

### Ideal Interview Answer

I would separate unit testing and integration testing.

For unit tests, I could mock the Redis client:

```
from unittest.mock import AsyncMock

@pytest.mark.asyncio
async def test_product_cache_hit():
    mock_redis = AsyncMock()

    mock_redis.get.return_value = (
        '{"id": 101, "name": "Laptop"}'
    )

    result = await get_product(
        product_id=101,
        redis_client=mock_redis
    )

    assert result["id"] == 101

    mock_redis.get.assert_awaited_once()
```

For integration tests, I would use an isolated Redis instance, such as a dedicated test container.

I would test:

- Cache hit.
- Cache miss.
- TTL expiration.
- Cache invalidation.
- Redis connection failure.
- Serialization and deserialization.
- Concurrent cache population.

**Important:** Mock Redis for isolated unit tests, but use a real test Redis instance for integration tests involving Redis-specific behavior.

---

## Q15. Need to Test Exception Handling and Custom Error Responses

An application has a global exception handler:

```
@app.exception_handler(AppException)
async def app_exception_handler(request, exc):
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": exc.message
        }
    )
```

The developer tests only successful API requests.

### What is missing?

The application has not verified that exceptions are translated into the expected HTTP responses.

A custom exception handler can introduce problems such as:

- Incorrect status codes.
- Inconsistent response structures.
- Sensitive error information exposure.
- Unexpected HTTP 500 responses.

### Ideal Interview Answer

I would explicitly test each important exception scenario.

```
def test_resource_not_found():
    response = client.get("/users/99999")

    assert response.status_code == 404

    assert response.json() == {
        "error": "User not found"
    }
```

I would also test unexpected exceptions to ensure internal details are not exposed.

For example:

```
def test_internal_error_does_not_expose_details():
    response = client.get("/test-error")

    assert response.status_code == 500

    assert "Traceback" not in response.text
    assert "password" not in response.text
```

Depending on the test client configuration, server exceptions may be re-raised instead of converted into HTTP responses. For tests that need to inspect a generated 500 response, I would configure the client accordingly.

**Important:** Error handling is part of the API contract and should be tested just like successful responses.

---

## Q16. Need to Test API Performance and Detect Slow Queries

An endpoint returns 10,000 records.

The functional test passes:

```
def test_get_users():
    response = client.get("/users")

    assert response.status_code == 200
```

However, the endpoint becomes very slow as the dataset grows.

### What is missing?

The test verifies only functional correctness.

It does not validate performance characteristics.

### Ideal Interview Answer

I would introduce performance tests separately from ordinary unit tests.

For example, I could measure execution duration in a controlled environment:

```
import time

def test_get_users_response_time():
    start = time.perf_counter()

    response = client.get("/users")

    duration = time.perf_counter() - start

    assert response.status_code == 200

    assert duration < 0.5
```

However, I would not rely on strict timing assertions in normal CI unit tests because execution time can vary depending on hardware and environment.

For realistic performance testing, I would use tools such as Locust or k6.

I would measure:

- Throughput.
- Average latency.
- P95 and P99 latency.
- Error rate.
- Database query count.
- CPU and memory usage.
- Connection pool utilization.

I would also ensure that the endpoint uses pagination rather than returning an unlimited number of records.

**Important:** Functional correctness and performance are separate quality dimensions. Both need appropriate testing strategies.

---

## Q17. Need to Test FastAPI Startup and Shutdown Resources

An application creates Redis and HTTP clients during startup.

```
@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.redis = Redis.from_url(REDIS_URL)
    app.state.http = httpx.AsyncClient()

    yield

    await app.state.redis.aclose()
    await app.state.http.aclose()
```

The tests pass, but sometimes resources remain open after test execution.

### What could be wrong?

The test setup may not be executing the application lifespan correctly.

If startup and shutdown events are not triggered, resources may not be initialized or closed as expected.

### Ideal Interview Answer

I would explicitly test application lifespan behavior.

With synchronous tests, FastAPI's `TestClient` can manage lifespan when used as a context manager:

```
from fastapi.testclient import TestClient

def test_application_lifespan():
    with TestClient(app) as client:
        response = client.get("/health")

        assert response.status_code == 200
```

For asynchronous tests, I would use a lifespan manager:

```
import pytest
from asgi_lifespan import LifespanManager
from httpx import ASGITransport, AsyncClient

@pytest.mark.asyncio
async def test_application_lifespan():
    async with LifespanManager(app):
        transport = ASGITransport(app=app)

        async with AsyncClient(
            transport=transport,
            base_url="http://test"
        ) as client:

            response = await client.get("/health")

            assert response.status_code == 200
```

I would also verify that:

- Redis clients are closed.
- HTTP clients are closed.
- Background subscriber tasks are cancelled.
- Database engines are disposed when appropriate.
- No pending application tasks remain.

**Important:** Resource lifecycle testing is particularly important for applications that use connection pools, background tasks, and long-lived connections.

---

## Q18. Need to Test API Contract Compatibility

A frontend expects this response:

```
{
  "id": 101,
  "name": "Laptop",
  "price": 50000
}
```

A backend developer changes the response to:

```
{
  "product_id": 101,
  "product_name": "Laptop",
  "price": 50000
}
```

The backend tests still pass, but the frontend breaks.

### What is wrong?

The tests validate the backend implementation but do not adequately validate the API contract.

A response schema change can break consumers even when the backend itself works correctly.

### Ideal Interview Answer

I would explicitly test the public API response contract.

For example:

```
def test_product_response_schema():
    response = client.get("/products/101")

    assert response.status_code == 200

    data = response.json()

    assert set(data.keys()) == {
        "id",
        "name",
        "price"
    }

    assert isinstance(data["id"], int)
    assert isinstance(data["name"], str)
    assert isinstance(data["price"], (int, float))
```

I would also use response models:

```
class ProductResponse(BaseModel):
    id: int
    name: str
    price: float


@app.get(
    "/products/{product_id}",
    response_model=ProductResponse
)
async def get_product(product_id: int):
    return await fetch_product(product_id)
```

For larger systems, I would consider contract testing using OpenAPI specifications or consumer-driven contract testing.

**Important:** API compatibility should be treated as a separate requirement from internal business logic correctness.

---

## Q19. Need to Test a Service That Uses Multiple Dependencies

A service performs:

1. Database lookup.
2. Redis cache lookup.
3. External API call.

The current test mocks everything and simply checks that the function returns a value.

### What is wrong?

The test may be too heavily mocked.

It verifies very little about the actual interactions between components.

### Ideal Interview Answer

I would divide testing into layers.

**Unit tests:**

Mock database, Redis, and external API dependencies to verify business logic.

**Integration tests:**

Use a real test database and Redis instance, while controlling the external API.

**End-to-end tests:**

Run the complete application against test infrastructure and validate the workflow.

For example, I would test:

| Scenario                  | Expected Behavior                   |
| ------------------------- | ----------------------------------- |
| Redis cache hit           | Return cached data without DB query |
| Redis cache miss          | Fetch data from DB                  |
| Redis unavailable         | Fall back to DB if safe             |
| Database unavailable      | Return controlled server error      |
| External API timeout      | Apply retry or fallback policy      |
| Invalid external response | Handle parsing/validation error     |

I would also verify interactions rather than checking only the final returned value.

**Important:** Excessive mocking can make tests pass even when real integrations are broken. A balanced testing strategy is essential.

---

## Q20. Need to Prevent Flaky Tests Caused by Time and Date Dependencies

A service checks whether a subscription has expired.

```
from datetime import datetime, timezone

def is_subscription_expired(expiry_date):
    return datetime.now(timezone.utc) > expiry_date
```

A test passes today but fails on another day or around a time boundary.

### What is wrong?

The function directly depends on the current system time.

This makes tests harder to control and can introduce timing-related flakiness.

### Ideal Interview Answer

I would inject the current time or use a controllable clock.

For example:

```
from datetime import datetime, timezone

def is_subscription_expired(
    expiry_date,
    current_time=None
):
    if current_time is None:
        current_time = datetime.now(timezone.utc)

    return current_time > expiry_date
```

Test:

```
def test_subscription_expired():
    expiry = datetime(
        2026, 1, 1,
        tzinfo=timezone.utc
    )

    current = datetime(
        2026, 2, 1,
        tzinfo=timezone.utc
    )

    assert is_subscription_expired(
        expiry,
        current
    ) is True
```

I would also test:

- Expiration exactly at the boundary.
- Timezone-aware datetimes.
- Daylight-saving transitions where relevant.
- Missing or invalid expiration values.

For complex applications, I would use a clock abstraction or a time-freezing library.

**Important:** Time-dependent logic should be deterministic in tests. Avoid relying on the actual current time when testing business rules.

---

**Chapter 22 completed.**

**Next chapter: Chapter 23 – Deployment: Docker, Uvicorn & Gunicorn (Scenario-Based Interview Questions).**
