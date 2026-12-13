# Chapter 26: Backend Coding Round – Python (Practical Interview Problems)

This chapter focuses on practical Python coding problems commonly asked in backend developer interviews.

The questions are designed to evaluate:

- Python programming skills.
- Data structures and collections.
- Clean and maintainable code.
- Error handling.
- Async programming.
- Memory efficiency.
- Real-world backend problem-solving.

These are not LeetCode-style algorithmic problems. They focus on tasks a Python backend developer may encounter while building production applications.

---

## Q1. Remove Duplicate Records from an API Response

### Scenario

An API returns a list of users, but duplicate users are present.

You need to remove duplicates based on `user_id` while preserving the original order.

**Input:**

```
users = [
    {"user_id": 101, "name": "John"},
    {"user_id": 102, "name": "Alice"},
    {"user_id": 101, "name": "John"},
    {"user_id": 103, "name": "Bob"},
    {"user_id": 102, "name": "Alice"}
]
```

**Expected Output:**

```
[
    {"user_id": 101, "name": "John"},
    {"user_id": 102, "name": "Alice"},
    {"user_id": 103, "name": "Bob"}
]
```

### Ideal Interview Answer

I would use a set to track the IDs already encountered and a list to preserve the original order.

```
def remove_duplicate_users(users: list[dict]) -> list[dict]:
    seen = set()
    result = []

    for user in users:
        user_id = user["user_id"]

        if user_id not in seen:
            seen.add(user_id)
            result.append(user)

    return result
```

**Usage:**

```
result = remove_duplicate_users(users)
print(result)
```

**Complexity:**

- Time: O(n) on average.
- Space: O(n).

A set provides efficient membership checks, while the result list maintains insertion order.

---

## Q2. Group API Records by a Specific Field

### Scenario

An API returns employee records. You need to group employees by department.

**Input:**

```
employees = [
    {"name": "John", "department": "Engineering"},
    {"name": "Alice", "department": "HR"},
    {"name": "Bob", "department": "Engineering"},
    {"name": "David", "department": "Finance"},
    {"name": "Mary", "department": "HR"}
]
```

**Expected Output:**

```
{
    "Engineering": ["John", "Bob"],
    "HR": ["Alice", "Mary"],
    "Finance": ["David"]
}
```

### Ideal Interview Answer

I would use `defaultdict` to group records without manually checking whether a key already exists.

```
from collections import defaultdict


def group_employees(employees: list[dict]) -> dict:
    result = defaultdict(list)

    for employee in employees:
        department = employee["department"]
        result[department].append(employee["name"])

    return dict(result)
```

**Alternative using `setdefault()`:**

```
def group_employees(employees):
    result = {}

    for employee in employees:
        department = employee["department"]

        result.setdefault(department, []).append(
            employee["name"]
        )

    return result
```

This pattern is useful for:

- Grouping orders by customer.
- Grouping transactions by date.
- Grouping API results by category.
- Aggregating records before returning an API response.

---

## Q3. Find the Most Frequent Values in a List

### Scenario

You receive a list of product IDs from customer activity logs.

You need to find the three most frequently accessed products.

**Input:**

```
product_ids = [
    101, 102, 101, 103, 102,
    101, 104, 102, 105, 101
]
```

**Expected Output:**

```
[
    (101, 4),
    (102, 3),
    (103, 1)
]
```

### Ideal Interview Answer

I would use `Counter` from the `collections` module.

```
from collections import Counter


def most_frequent_products(
    product_ids: list[int],
    limit: int = 3
):
    counter = Counter(product_ids)

    return counter.most_common(limit)
```

**Usage:**

```
print(most_frequent_products(product_ids))
```

`Counter` internally maintains frequency counts.

This is useful for:

- Popular product analysis.
- API usage statistics.
- Most frequently requested resources.
- Event aggregation.

For very large datasets, I would avoid loading all records into memory and instead perform aggregation in the database or a streaming processing system.

---

## Q4. Merge Multiple Dictionaries

### Scenario

An API receives user profile information from multiple services.

You need to merge the dictionaries into one object.

**Input:**

```
basic_info = {
    "id": 101,
    "name": "John"
}

contact_info = {
    "email": "john@example.com",
    "phone": "1234567890"
}

address_info = {
    "city": "Kolkata",
    "country": "India"
}
```

**Expected Output:**

```
{
    "id": 101,
    "name": "John",
    "email": "john@example.com",
    "phone": "1234567890",
    "city": "Kolkata",
    "country": "India"
}
```

### Ideal Interview Answer

In Python 3.9+, I can use the dictionary union operator.

```
result = basic_info | contact_info | address_info
```

Alternatively, I can use dictionary unpacking:

```
result = {
    **basic_info,
    **contact_info,
    **address_info
}
```

Or update an existing dictionary:

```
result = basic_info.copy()

result.update(contact_info)
result.update(address_info)
```

**Important:** If multiple dictionaries contain the same key, the value from the rightmost dictionary wins.

For nested dictionaries, these approaches perform shallow merging, not recursive merging.

---

## Q5. Implement Pagination for an API

### Scenario

An API returns thousands of records.

You need to implement pagination using `page` and `page_size`.

**Input:**

```
records = list(range(1, 101))

page = 2
page_size = 10
```

**Expected Output:**

```
[11, 12, 13, 14, 15, 16, 17, 18, 19, 20]
```

### Ideal Interview Answer

I would calculate the starting offset and use list slicing.

```
def paginate(
    records: list,
    page: int,
    page_size: int
) -> list:
    if page < 1:
        raise ValueError("Page must be >= 1")

    if page_size < 1 or page_size > 100:
        raise ValueError("Invalid page size")

    start = (page - 1) * page_size
    end = start + page_size

    return records[start:end]
```

**Usage:**

```
result = paginate(records, page=2, page_size=10)
```

In a real backend application, I would implement pagination at the database level rather than retrieving every record into memory.

SQLAlchemy example:

```
stmt = (
    select(User)
    .order_by(User.id)
    .offset((page - 1) * page_size)
    .limit(page_size)
)

result = await db.execute(stmt)

users = result.scalars().all()
```

For large datasets, cursor-based pagination is often more efficient and stable than large offsets.

---

## Q6. Read a Large File Without Loading It Completely Into Memory

### Scenario

You receive a log file containing millions of records.

The following implementation causes high memory consumption:

```
def process_file(file_path):
    with open(file_path) as file:
        lines = file.readlines()

    for line in lines:
        process_line(line)
```

### What is wrong?

`readlines()` loads the entire file into memory.

For large files, this can cause memory exhaustion.

### Ideal Interview Answer

I would iterate over the file directly because file objects support lazy iteration.

```
def process_file(file_path):
    with open(file_path, "r", encoding="utf-8") as file:
        for line in file:
            process_line(line)
```

If processing fails for an individual line, I can handle the error without stopping the entire operation.

```
def process_file(file_path):
    with open(file_path, "r", encoding="utf-8") as file:
        for line_number, line in enumerate(file, start=1):
            try:
                process_line(line)

            except Exception:
                logger.exception(
                    "Failed to process line %s",
                    line_number
                )
```

**Advantages:**

- Memory-efficient.
- Suitable for large files.
- Processes records incrementally.
- Does not require storing all lines in memory.

---

## Q7. Implement a Retry Mechanism for an External API

### Scenario

Your backend calls an external service.

Sometimes the service returns temporary errors such as HTTP 503 or experiences network timeouts.

You need to retry failed requests.

### Ideal Interview Answer

I would implement bounded retries with exponential backoff and jitter.

Retries should only be applied to transient failures and operations that are safe to repeat or protected by idempotency.

Example using HTTPX and Tenacity:

```
import httpx
from tenacity import (
    retry,
    stop_after_attempt,
    wait_exponential_jitter,
    retry_if_exception_type
)


@retry(
    stop=stop_after_attempt(3),
    wait=wait_exponential_jitter(
        initial=1,
        max=10
    ),
    retry=retry_if_exception_type(
        (
            httpx.TimeoutException,
            httpx.NetworkError
        )
    ),
    reraise=True
)
async def call_external_api(client: httpx.AsyncClient):
    response = await client.get(
        "https://api.example.com/data"
    )

    if response.status_code in (502, 503, 504):
        raise httpx.HTTPStatusError(
            "Temporary server error",
            request=response.request,
            response=response
        )

    response.raise_for_status()

    return response.json()
```

The example demonstrates the retry structure; the retry predicate should also include only the intended retryable HTTP status errors.

I would not retry:

- HTTP 400 validation errors.
- HTTP 401 authentication failures.
- HTTP 403 authorization failures.
- Operations with potentially duplicated side effects unless idempotency is guaranteed.

---

## Q8. Implement a Simple LRU Cache

### Scenario

An endpoint repeatedly retrieves frequently accessed configuration data from a database.

You want to cache recently accessed values in memory.

### Ideal Interview Answer

Python provides `OrderedDict`, which can be used to implement an LRU (Least Recently Used) cache.

```
from collections import OrderedDict


class LRUCache:

    def __init__(self, capacity: int):
        if capacity <= 0:
            raise ValueError("Capacity must be positive")

        self.capacity = capacity
        self.cache = OrderedDict()

    def get(self, key):
        if key not in self.cache:
            return None

        self.cache.move_to_end(key)

        return self.cache[key]

    def put(self, key, value):
        if key in self.cache:
            self.cache.move_to_end(key)

        self.cache[key] = value

        if len(self.cache) > self.capacity:
            self.cache.popitem(last=False)
```

**Usage:**

```
cache = LRUCache(2)

cache.put("a", 100)
cache.put("b", 200)

print(cache.get("a"))

cache.put("c", 300)

print(cache.get("b"))  # None
```

The least recently used item is removed when the cache exceeds its capacity.

**Production consideration:** This implementation is process-local and is not thread-safe. It also has no expiration mechanism. For shared application caching across workers, Redis is generally more appropriate.

---

## Q9. Implement a Function That Processes Data in Batches

### Scenario

You need to process 10,000 user records.

Processing all records in one operation can consume excessive memory and overwhelm downstream services.

You want to process 100 records at a time.

### Ideal Interview Answer

I would use a generator to yield batches incrementally.

```
def batch_records(records, batch_size: int):
    if batch_size <= 0:
        raise ValueError("Batch size must be positive")

    for index in range(0, len(records), batch_size):
        yield records[index:index + batch_size]
```

**Usage:**

```
records = list(range(1, 1001))

for batch in batch_records(records, 100):
    process_batch(batch)
```

For an arbitrary iterator or generator, where the entire input cannot be sliced, I would use `itertools.islice`.

```
from itertools import islice


def batch_iterator(iterable, batch_size: int):
    if batch_size <= 0:
        raise ValueError("Batch size must be positive")

    iterator = iter(iterable)

    while batch := list(islice(iterator, batch_size)):
        yield batch
```

This approach is useful for:

- Bulk database updates.
- Bulk API requests.
- Large CSV processing.
- Background data migration.
- Batch notification processing.

---

## Q10. Implement a Thread-Safe Counter

### Scenario

Multiple threads update a shared counter.

```
counter = 0


def increment():
    global counter
    counter += 1
```

After running multiple threads, the final counter value may not match the expected result.

### What is wrong?

A read-modify-write operation should not be assumed to be atomic.

Multiple threads may interfere with one another while updating shared state.

### Ideal Interview Answer

I would protect the shared counter using `threading.Lock`.

```
import threading

counter = 0
lock = threading.Lock()


def increment():
    global counter

    with lock:
        counter += 1
```

Example:

```
threads = []

for _ in range(10):
    thread = threading.Thread(
        target=lambda: [
            increment() for _ in range(1000)
        ]
    )

    threads.append(thread)
    thread.start()

for thread in threads:
    thread.join()

print(counter)
```

Expected result:

```
10000
```

The lock ensures that only one thread executes the critical section at a time.

**Important:** A Python thread lock only protects threads within the same process. It does not synchronize multiple Uvicorn workers or separate containers.

For distributed counters, I would use atomic operations in Redis or a database.

---

## Q11. Implement an Async Function That Calls Multiple APIs Concurrently

### Scenario

An API needs data from three independent services:

```
async def get_dashboard():
    users = await get_users()
    orders = await get_orders()
    revenue = await get_revenue()

    return {
        "users": users,
        "orders": orders,
        "revenue": revenue
    }
```

Each operation takes approximately two seconds.

The total response time is approximately six seconds.

### What is wrong?

The calls are independent but are executed sequentially.

This unnecessarily increases response latency.

### Ideal Interview Answer

I would use `asyncio.gather()` to execute independent I/O operations concurrently.

```
import asyncio


async def get_dashboard():
    users, orders, revenue = await asyncio.gather(
        get_users(),
        get_orders(),
        get_revenue()
    )

    return {
        "users": users,
        "orders": orders,
        "revenue": revenue
    }
```

If all operations take approximately two seconds, the overall execution time can approach two seconds rather than six, assuming sufficient resources and no additional bottlenecks.

If one operation fails, `gather()` normally propagates the exception.

If independent partial results are acceptable, I can use:

```
results = await asyncio.gather(
    get_users(),
    get_orders(),
    get_revenue(),
    return_exceptions=True
)
```

I would inspect each result before using it.

**Important:** I would not use concurrent execution when one operation depends on the output of another.

---

## Q12. Implement a Function to Validate and Normalize Email Addresses

### Scenario

The API receives email addresses with inconsistent casing and whitespace.

Examples:

```
emails = [
    " John@Example.com ",
    "alice@example.com",
    "BOB@EXAMPLE.COM"
]
```

You need to normalize them before storing or comparing them.

### Ideal Interview Answer

I would remove surrounding whitespace and normalize the domain and address casing according to the application's identity policy.

For a typical application login system:

```
def normalize_email(email: str) -> str:
    return email.strip().lower()
```

Usage:

```
normalized = [
    normalize_email(email)
    for email in emails
]
```

However, I would not assume that every email provider treats the local part of an email address as case-insensitive.

For an application that uses normalized email addresses as unique identities, the normalization policy should be consistent across registration, login, and account recovery.

I would also use proper email validation, for example Pydantic's `EmailStr`, rather than relying only on string manipulation.

At the database level, I would enforce uniqueness using an appropriate normalized representation or case-insensitive constraint.

---

## Q13. Implement a Function to Flatten a Nested Dictionary

### Scenario

An API returns nested configuration data:

```
data = {
    "user": {
        "name": "John",
        "address": {
            "city": "Kolkata",
            "country": "India"
        }
    },
    "active": True
}
```

You need to flatten the dictionary.

**Expected Output:**

```
{
    "user.name": "John",
    "user.address.city": "Kolkata",
    "user.address.country": "India",
    "active": True
}
```

### Ideal Interview Answer

I would use recursion to traverse nested dictionaries.

```
def flatten_dict(data: dict, parent_key: str = "", sep: str = "."):
    result = {}

    for key, value in data.items():
        new_key = (
            f"{parent_key}{sep}{key}"
            if parent_key
            else key
        )

        if isinstance(value, dict):
            result.update(
                flatten_dict(value, new_key, sep)
            )
        else:
            result[new_key] = value

    return result
```

**Usage:**

```
result = flatten_dict(data)
print(result)
```

This is useful for:

- Configuration transformation.
- Search indexing.
- Logging metadata.
- Preparing nested API data for tabular processing.

For production use, I would define how to handle lists, empty dictionaries, and key collisions.

---

## Q14. Implement an Async Rate Limiter

### Scenario

An external service allows a maximum of five concurrent requests.

Your backend calls this service from multiple async endpoints.

You need to ensure that no more than five requests are running concurrently within one application process.

### Ideal Interview Answer

I would use `asyncio.Semaphore`.

```
import asyncio

external_api_semaphore = asyncio.Semaphore(5)


async def call_external_service(client, url):
    async with external_api_semaphore:
        response = await client.get(url)
        response.raise_for_status()

        return response.json()
```

The semaphore allows a maximum of five concurrent operations within that process.

**Important distinction:**

- `asyncio.Semaphore` limits concurrent operations.
- A rate limiter limits operations over a time interval.

For example, five concurrent requests do not necessarily mean five requests per second.

Also, the semaphore is process-local. If the application runs four workers, the total possible concurrency could be twenty.

For a global limit across multiple workers or containers, I would use a distributed coordination mechanism such as Redis.

---

## Q15. Implement a Context Manager to Measure Execution Time

### Scenario

You need to measure the execution time of database operations and business functions without duplicating timing code everywhere.

### Ideal Interview Answer

I would implement a context manager using `contextlib.contextmanager`.

```
import time
from contextlib import contextmanager


@contextmanager
def measure_time(operation_name: str):
    start = time.perf_counter()

    try:
        yield

    finally:
        duration = time.perf_counter() - start

        print(
            f"{operation_name} took {duration:.4f} seconds"
        )
```

**Usage:**

```
with measure_time("Database operation"):
    perform_database_operation()
```

The `finally` block ensures timing is recorded even if the operation raises an exception.

In production, I would replace `print()` with structured logging or metrics instrumentation.

---

## Q16. Implement an Async Generator to Stream Database Results

### Scenario

An API needs to export a large number of records.

Loading all records into memory before returning the response is not acceptable.

### Ideal Interview Answer

I would use an async generator to yield records incrementally.

For SQLAlchemy, I can use streaming results:

```
from sqlalchemy import select


async def stream_users(db: AsyncSession):
    stmt = select(User).order_by(User.id)

    result = await db.stream_scalars(stmt)

    async for user in result:
        yield {
            "id": user.id,
            "email": user.email
        }
```

The generator can be connected to FastAPI's `StreamingResponse`.

```
import json
from fastapi.responses import StreamingResponse


@app.get("/users/export")
async def export_users(
    db: AsyncSession = Depends(get_db)
):
    async def generate():
        async for user in stream_users(db):
            yield json.dumps(user) + "\n"

    return StreamingResponse(
        generate(),
        media_type="application/x-ndjson"
    )
```

This example uses NDJSON, where each line is an independent JSON object.

For production, I would consider:

- Cursor or server-side streaming behavior.
- Client disconnect handling.
- Database connection lifetime.
- Query execution limits.
- Proper session cleanup.
- Whether a background export job is more suitable for very large datasets.

---

## Q17. Implement a Function to Safely Update a Dictionary

### Scenario

A user update API receives partial data.

You need to update only the fields explicitly supplied by the client.

**Input:**

Existing data:

```
user = {
    "name": "John",
    "email": "john@example.com",
    "phone": "1234567890"
}
```

Request:

```
request_data = {
    "name": "John Smith",
    "phone": None
}
```

Expected result:

```
{
    "name": "John Smith",
    "email": "john@example.com",
    "phone": None
}
```

### Ideal Interview Answer

I would use dictionary update semantics after validating the allowed fields.

```
def update_user(existing: dict, updates: dict):
    allowed_fields = {
        "name",
        "email",
        "phone"
    }

    result = existing.copy()

    for key, value in updates.items():
        if key not in allowed_fields:
            raise ValueError(
                f"Field not allowed: {key}"
            )

        result[key] = value

    return result
```

For FastAPI and Pydantic, I would generally use:

```
updates = request.model_dump(
    exclude_unset=True
)
```

This distinguishes between fields omitted from the request and fields explicitly supplied with `None`.

The backend should use a dedicated update schema to prevent users from modifying protected fields such as roles, permissions, or account status.

---

## Q18. Implement a Function to Retry a Failed Operation Without Blocking

### Scenario

An async backend operation occasionally fails due to a temporary network issue.

You need to retry it three times with a one-second delay between attempts.

### Ideal Interview Answer

I would use `asyncio.sleep()` rather than `time.sleep()` so that the event loop remains available to process other tasks.

```
import asyncio


async def retry_operation(
    operation,
    max_attempts: int = 3
):
    for attempt in range(max_attempts):
        try:
            return await operation()

        except TransientError:
            if attempt == max_attempts - 1:
                raise

            await asyncio.sleep(1)
```

Usage:

```
async def fetch_data():
    return await external_api_call()


result = await retry_operation(fetch_data)
```

In production, I would add:

- Exponential backoff.
- Jitter.
- Maximum retry duration.
- Specific retryable exception types.
- Idempotency protection for operations with side effects.

I would not retry all exceptions because some failures are permanent.

---

## Q19. Implement a Function to Validate a Batch of Records

### Scenario

An API receives a batch of user records.

Some records may be invalid, but you want to process valid records and return validation errors for invalid ones.

**Input:**

```
users = [
    {"name": "John", "age": 25},
    {"name": "", "age": 30},
    {"name": "Alice", "age": -5},
    {"name": "Bob", "age": 40}
]
```

### Ideal Interview Answer

I would separate validation from processing and collect errors per record.

```
def validate_user(user: dict):
    errors = []

    if not user.get("name"):
        errors.append("Name is required")

    age = user.get("age")

    if not isinstance(age, int) or isinstance(age, bool):
        errors.append("Age must be an integer")

    elif age < 18:
        errors.append("Age must be at least 18")

    return errors


def process_users(users: list[dict]):
    valid_users = []
    invalid_users = []

    for index, user in enumerate(users):
        errors = validate_user(user)

        if errors:
            invalid_users.append({
                "index": index,
                "errors": errors
            })
        else:
            valid_users.append(user)

    return {
        "valid_users": valid_users,
        "invalid_users": invalid_users
    }
```

In a real FastAPI application, I would use Pydantic models for structural validation and separate business validation for rules that depend on database state or external services.

For bulk operations, I would also define whether the API supports partial success or requires all-or-nothing processing.

---

## Q20. Implement a Function to Process Records While Handling Individual Failures

### Scenario

A background job processes 1,000 user notifications.

If one notification fails, the remaining notifications should continue processing.

### Ideal Interview Answer

I would handle exceptions at the individual record level.

```
async def process_notifications(notifications):
    successful = []
    failed = []

    for notification in notifications:
        try:
            await send_notification(notification)

            successful.append(
                notification["id"]
            )

        except TransientError:
            logger.exception(
                "Temporary notification failure: %s",
                notification["id"]
            )

            failed.append(notification["id"])

        except PermanentError:
            logger.exception(
                "Permanent notification failure: %s",
                notification["id"]
            )

            failed.append(notification["id"])

    return {
        "successful": successful,
        "failed": failed
    }
```

For production, I would not necessarily retry every failed notification inside the same process.

Instead, I would use a durable task queue with retry policies and a dead-letter mechanism for messages that repeatedly fail.

I would also make notification delivery idempotent to avoid sending duplicate notifications after retries.

---

**Chapter 26 completed.**

**Next Chapter: Chapter 27 – Backend Coding Round: FastAPI (Practical API Implementation Problems).**

# Chapter 27: Backend Coding Round – FastAPI (Practical API Implementation Problems)

This chapter focuses on practical FastAPI coding exercises that interviewers may ask during a Python backend developer interview.

The problems cover API implementation, dependency injection, authentication, database operations, async programming, error handling, pagination, and production-oriented coding practices.

---

## Q1. Implement a CRUD API Using FastAPI

### Scenario

You need to develop an API to manage products.

The API should support:

- Create a product.
- Retrieve all products.
- Retrieve a product by ID.
- Update a product.
- Delete a product.

### Ideal Interview Answer

I would use FastAPI routers, Pydantic schemas, SQLAlchemy models, and dependency injection to keep the implementation modular.

**Pydantic schemas:**

```
from pydantic import BaseModel, Field, ConfigDict


class ProductCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    price: float = Field(gt=0)
    description: str | None = None


class ProductUpdate(BaseModel):
    name: str | None = Field(default=None, max_length=100)
    price: float | None = Field(default=None, gt=0)
    description: str | None = None


class ProductResponse(BaseModel):
    id: int
    name: str
    price: float
    description: str | None

    model_config = ConfigDict(from_attributes=True)
```

**FastAPI endpoints:**

```
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

router = APIRouter(prefix="/products", tags=["Products"])


@router.post("/", response_model=ProductResponse, status_code=201)
async def create_product(
    request: ProductCreate,
    db: AsyncSession = Depends(get_db)
):
    product = Product(**request.model_dump())

    db.add(product)
    await db.commit()
    await db.refresh(product)

    return product


@router.get("/", response_model=list[ProductResponse])
async def get_products(
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Product))
    return result.scalars().all()


@router.get("/{product_id}", response_model=ProductResponse)
async def get_product(
    product_id: int,
    db: AsyncSession = Depends(get_db)
):
    product = await db.get(Product, product_id)

    if not product:
        raise HTTPException(404, "Product not found")

    return product


@router.patch("/{product_id}", response_model=ProductResponse)
async def update_product(
    product_id: int,
    request: ProductUpdate,
    db: AsyncSession = Depends(get_db)
):
    product = await db.get(Product, product_id)

    if not product:
        raise HTTPException(404, "Product not found")

    updates = request.model_dump(exclude_unset=True)

    for key, value in updates.items():
        setattr(product, key, value)

    await db.commit()
    await db.refresh(product)

    return product


@router.delete("/{product_id}", status_code=204)
async def delete_product(
    product_id: int,
    db: AsyncSession = Depends(get_db)
):
    product = await db.get(Product, product_id)

    if not product:
        raise HTTPException(404, "Product not found")

    await db.delete(product)
    await db.commit()
```

**Production considerations:**

- Use `Decimal` instead of floating-point values for monetary amounts.
- Add pagination to the listing endpoint.
- Enforce database constraints.
- Add authentication and authorization.
- Keep business logic in a service layer.
- Handle transaction failures consistently.

---

## Q2. Implement JWT Authentication in FastAPI

### Scenario

You need to implement an authentication system with:

- User login.
- JWT access token generation.
- Protected API endpoints.
- Current-user extraction.

### Ideal Interview Answer

I would use OAuth2 bearer token authentication with JWT.

The implementation has three main parts:

1. Verify user credentials.
2. Generate a signed JWT.
3. Validate the JWT in protected endpoints.

**JWT utility:**

```
from datetime import datetime, timedelta, timezone
import jwt

SECRET_KEY = settings.jwt_secret.get_secret_value()
ALGORITHM = "HS256"


def create_access_token(user_id: int):
    payload = {
        "sub": str(user_id),
        "exp": datetime.now(timezone.utc) + timedelta(minutes=15),
        "iat": datetime.now(timezone.utc)
    }

    return jwt.encode(
        payload,
        SECRET_KEY,
        algorithm=ALGORITHM
    )
```

**Authentication dependency:**

```
from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from jwt import InvalidTokenError

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/login")


async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: AsyncSession = Depends(get_db)
):
    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        user_id = payload.get("sub")

        if user_id is None:
            raise InvalidTokenError("Missing subject")

    except InvalidTokenError:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"}
        )

    user = await db.get(User, int(user_id))

    if not user or not user.is_active:
        raise HTTPException(
            status_code=401,
            detail="Invalid or inactive user"
        )

    return user
```

**Login endpoint:**

```
@app.post("/login")
async def login(
    request: LoginRequest,
    db: AsyncSession = Depends(get_db)
):
    user = await authenticate_user(
        db,
        request.email,
        request.password
    )

    if not user:
        raise HTTPException(
            status_code=401,
            detail="Invalid credentials"
        )

    return {
        "access_token": create_access_token(user.id),
        "token_type": "bearer"
    }
```

**Protected endpoint:**

```
@app.get("/profile")
async def get_profile(
    current_user: User = Depends(get_current_user)
):
    return {
        "id": current_user.id,
        "email": current_user.email
    }
```

For production, I would also validate issuer and audience, use secure signing-key management, implement refresh token rotation, rate-limit login attempts, and never store plain-text passwords.

---

## Q3. Implement Role-Based Authorization Using Dependencies

### Scenario

Your application has three roles:

- Admin
- Manager
- User

Only administrators should be allowed to delete users.

### Ideal Interview Answer

I would create a reusable dependency factory that checks the authenticated user's role.

```
from fastapi import Depends, HTTPException, status


def require_roles(*allowed_roles: str):

    async def role_checker(
        current_user: User = Depends(get_current_user)
    ):
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient permissions"
            )

        return current_user

    return role_checker
```

Usage:

```
@app.delete("/users/{user_id}")
async def delete_user(
    user_id: int,
    current_user: User = Depends(
        require_roles("admin")
    ),
    db: AsyncSession = Depends(get_db)
):
    user = await db.get(User, user_id)

    if not user:
        raise HTTPException(404, "User not found")

    await db.delete(user)
    await db.commit()

    return {"message": "User deleted"}
```

For multiple roles:

```
Depends(require_roles("admin", "manager"))
```

For more complex applications, I would consider permission-based authorization rather than checking roles directly in every endpoint.

I would also enforce object-level authorization. A role check alone does not establish whether the user can access a particular resource.

---

## Q4. Implement Pagination with FastAPI and SQLAlchemy

### Scenario

You have millions of user records.

You need an API that returns records page by page.

### Ideal Interview Answer

For basic pagination, I would use `limit` and `offset`.

```
from fastapi import Query
from sqlalchemy import select, func


@app.get("/users")
async def get_users(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db)
):
    offset = (page - 1) * page_size

    stmt = (
        select(User)
        .order_by(User.id)
        .offset(offset)
        .limit(page_size)
    )

    result = await db.execute(stmt)
    users = result.scalars().all()

    count_result = await db.execute(
        select(func.count()).select_from(User)
    )

    total = count_result.scalar_one()

    return {
        "items": users,
        "page": page,
        "page_size": page_size,
        "total": total,
        "total_pages": (total + page_size - 1) // page_size
    }
```

For large datasets, offset pagination becomes less efficient at high offsets.

I would consider cursor-based pagination using an indexed, stable ordering column.

Example:

```
@app.get("/users/cursor")
async def get_users_cursor(
    cursor: int | None = None,
    limit: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(User).order_by(User.id).limit(limit)

    if cursor is not None:
        stmt = stmt.where(User.id > cursor)

    result = await db.execute(stmt)
    users = result.scalars().all()

    next_cursor = users[-1].id if users else None

    return {
        "items": users,
        "next_cursor": next_cursor
    }
```

The cursor should be based on a deterministic ordering, ideally using a unique tie-breaker when the primary sort column is not unique.

---

## Q5. Implement a File Upload API with Validation

### Scenario

You need to develop an API that allows users to upload PDF documents.

Requirements:

- Only PDF files are accepted.
- Maximum size is 5 MB.
- Files should not overwrite each other.
- Files should not be stored using user-provided filenames.

### Ideal Interview Answer

I would validate the file extension and actual file signature, enforce a size limit, and generate a unique server-side filename.

```
from fastapi import UploadFile, File, HTTPException
from pathlib import Path
import uuid

UPLOAD_DIR = Path("/var/app/uploads")
MAX_SIZE = 5 * 1024 * 1024


@app.post("/upload")
async def upload_pdf(
    file: UploadFile = File(...)
):
    extension = Path(file.filename or "").suffix.lower()

    if extension != ".pdf":
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed"
        )

    UPLOAD_DIR.mkdir(
        parents=True,
        exist_ok=True
    )

    filename = f"{uuid.uuid4().hex}.pdf"
    destination = UPLOAD_DIR / filename

    size = 0
    header = b""

    try:
        with destination.open("wb") as output:
            while chunk := await file.read(1024 * 1024):
                size += len(chunk)

                if size > MAX_SIZE:
                    raise HTTPException(
                        status_code=413,
                        detail="File size exceeds 5 MB"
                    )

                if not header:
                    header = chunk[:5]

                output.write(chunk)

        if header != b"%PDF-":
            raise HTTPException(
                status_code=400,
                detail="Invalid PDF file"
            )

    except Exception:
        destination.unlink(missing_ok=True)
        raise

    finally:
        await file.close()

    return {
        "filename": filename,
        "message": "File uploaded successfully"
    }
```

For production, I would additionally:

- Configure request body limits at the reverse proxy.
- Validate the PDF structure using a parser.
- Scan uploaded files for malware where appropriate.
- Store files outside the executable application directory.
- Restrict download access.
- Use object storage when appropriate.

Checking the PDF signature is a useful basic check, but it does not prove that the complete file is safe.

---

## Q6. Implement a Dependency That Provides a Database Session

### Scenario

Multiple endpoints need database access.

You want to avoid creating and closing database sessions manually in every endpoint.

### Ideal Interview Answer

I would use a FastAPI dependency with `yield`.

```
from collections.abc import AsyncGenerator


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with async_session_factory() as session:
        yield session
```

Usage:

```
@app.get("/users")
async def get_users(
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(User))

    return result.scalars().all()
```

FastAPI manages the dependency lifecycle and executes cleanup after the request's dependency usage is complete.

For production, I would:

- Create the engine and session factory at application startup.
- Use a separate session for each request or independent task.
- Avoid sharing an `AsyncSession` between concurrent tasks.
- Define transaction boundaries explicitly.
- Dispose the engine during application shutdown.

I would not use one global `AsyncSession` for all requests.

---

## Q7. Implement a Global Exception Handler

### Scenario

Your application has multiple endpoints.

You want to return a consistent error response whenever an unexpected exception occurs.

### Ideal Interview Answer

I would register a global exception handler in FastAPI.

```
import logging
from fastapi import Request
from fastapi.responses import JSONResponse

logger = logging.getLogger(__name__)


@app.exception_handler(Exception)
async def global_exception_handler(
    request: Request,
    exc: Exception
):
    logger.exception(
        "Unhandled application exception",
        extra={
            "path": request.url.path,
            "method": request.method
        }
    )

    return JSONResponse(
        status_code=500,
        content={
            "error": {
                "code": "INTERNAL_SERVER_ERROR",
                "message": "An unexpected error occurred"
            }
        }
    )
```

For known business exceptions, I would define custom exception classes and register specific handlers.

Example:

```
class ResourceNotFoundError(Exception):
    pass


@app.exception_handler(ResourceNotFoundError)
async def resource_not_found_handler(
    request: Request,
    exc: ResourceNotFoundError
):
    return JSONResponse(
        status_code=404,
        content={
            "error": {
                "code": "RESOURCE_NOT_FOUND",
                "message": str(exc)
            }
        }
    )
```

I would not expose stack traces, SQL statements, or internal exception details in production responses.

---

## Q8. Implement an API That Calls Multiple External Services Concurrently

### Scenario

A dashboard API needs information from:

- User service.
- Order service.
- Payment service.

All three operations are independent.

You want to minimize response latency.

### Ideal Interview Answer

I would use `asyncio.gather()` to execute the independent I/O operations concurrently.

```
import asyncio


@app.get("/dashboard")
async def get_dashboard(
    client: httpx.AsyncClient = Depends(get_http_client)
):
    users_task = get_users(client)
    orders_task = get_orders(client)
    payments_task = get_payments(client)

    users, orders, payments = await asyncio.gather(
        users_task,
        orders_task,
        payments_task
    )

    return {
        "users": users,
        "orders": orders,
        "payments": payments
    }
```

For production, I would configure:

- External API timeouts.
- Connection pool limits.
- Retry policies.
- Circuit breakers.
- Concurrency limits.

If partial results are acceptable, I could use `return_exceptions=True` and return the successful sections while clearly indicating which services failed.

I would not silently convert failures into empty results because that could make incomplete data appear correct.

---

## Q9. Implement an API That Prevents Duplicate User Registration

### Scenario

Two requests attempt to register the same email address at almost exactly the same time.

Both requests pass the application-level existence check.

The application creates duplicate users.

### What is wrong?

Checking whether an email exists before inserting does not prevent concurrent duplicate inserts.

This is a race condition.

### Ideal Interview Answer

I would enforce uniqueness at the database level and handle the resulting constraint violation.

SQLAlchemy model:

```
class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)

    email: Mapped[str] = mapped_column(
        String(255),
        unique=True,
        nullable=False
    )
```

Endpoint:

```
from sqlalchemy.exc import IntegrityError


@app.post("/register")
async def register(
    request: UserCreate,
    db: AsyncSession = Depends(get_db)
):
    user = User(
        email=request.email.lower(),
        password_hash=hash_password(request.password)
    )

    db.add(user)

    try:
        await db.commit()
        await db.refresh(user)

    except IntegrityError:
        await db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    return {
        "id": user.id,
        "email": user.email
    }
```

The database constraint is the final guarantee.

The application-level existence check can still be used for a friendlier response, but it must not replace the unique constraint.

I would also ensure that email normalization is consistent with the database uniqueness policy.

---

## Q10. Implement a PATCH API That Supports Partial Updates

### Scenario

A user profile contains:

```
{
    "name": "John",
    "email": "john@example.com",
    "phone": "1234567890"
}
```

The client sends:

```
{
    "name": "John Smith"
}
```

Only the name should be updated. Other fields should remain unchanged.

### Ideal Interview Answer

I would use a dedicated Pydantic update model and `exclude_unset=True`.

```
class UserUpdate(BaseModel):
    name: str | None = None
    email: EmailStr | None = None
    phone: str | None = None
```

Endpoint:

```
@app.patch("/users/me")
async def update_profile(
    request: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    updates = request.model_dump(
        exclude_unset=True
    )

    for field, value in updates.items():
        setattr(current_user, field, value)

    await db.commit()
    await db.refresh(current_user)

    return current_user
```

There is an important distinction:

- `exclude_unset=True`: excludes fields not provided by the client.
- `exclude_none=True`: excludes fields whose value is `None`.
- `exclude_defaults=True`: excludes values equal to model defaults.

For PATCH operations, `exclude_unset=True` is usually the correct choice because explicitly supplied `null` may mean the client wants to clear a field.

---

## Q11. Implement a Rate-Limited API Endpoint

### Scenario

A public API allows users to request OTPs.

You need to restrict users to five requests per minute.

### Ideal Interview Answer

For a distributed FastAPI application, I would use Redis rather than an in-memory counter.

A simplified fixed-window implementation:

```
async def check_rate_limit(
    redis,
    key: str,
    limit: int = 5,
    window: int = 60
):
    count = await redis.incr(key)

    if count == 1:
        await redis.expire(key, window)

    if count > limit:
        raise HTTPException(
            status_code=429,
            detail="Too many requests"
        )
```

Endpoint:

```
@app.post("/send-otp")
async def send_otp(
    current_user: User = Depends(get_current_user),
    redis = Depends(get_redis)
):
    key = f"otp_limit:{current_user.id}"

    await check_rate_limit(redis, key)

    await generate_and_send_otp(current_user)

    return {"message": "OTP sent"}
```

For production, I would make increment and expiration atomic using a Lua script or another atomic Redis operation.

I would also consider:

- IP-based rate limits.
- Account-based rate limits.
- Tenant-based quotas.
- Distributed deployment.
- Different limits for different endpoints.

---

## Q12. Implement a Background Task in FastAPI

### Scenario

After a user registers, the application needs to send a welcome email.

Sending the email should not delay the API response.

### Ideal Interview Answer

For lightweight, best-effort tasks, I can use FastAPI's `BackgroundTasks`.

```
from fastapi import BackgroundTasks


def send_welcome_email(email: str):
    # Send email using a synchronous email client
    pass


@app.post("/register")
async def register(
    request: UserCreate,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db)
):
    user = User(
        email=request.email,
        password_hash=hash_password(request.password)
    )

    db.add(user)
    await db.commit()
    await db.refresh(user)

    background_tasks.add_task(
        send_welcome_email,
        user.email
    )

    return {
        "id": user.id,
        "message": "Registration successful"
    }
```

For CPU-heavy tasks, long-running tasks, or business-critical processing, I would use Celery or another durable background processing system.

I would not pass an active SQLAlchemy session to a background task. The task should create its own session if it needs database access.

For reliable email delivery, I would consider a transactional outbox so that a committed registration cannot silently lose its notification event.

---

## Q13. Implement a Streaming API Using FastAPI

### Scenario

You need to return a large CSV export.

Loading the complete CSV into memory is not desirable.

### Ideal Interview Answer

I would use `StreamingResponse` with a generator.

```
import csv
import io

from fastapi.responses import StreamingResponse


@app.get("/export")
async def export_users(
    db: AsyncSession = Depends(get_db)
):
    async def generate_csv():
        buffer = io.StringIO()
        writer = csv.writer(buffer)

        writer.writerow([
            "id",
            "email"
        ])

        yield buffer.getvalue()
        buffer.seek(0)
        buffer.truncate(0)

        result = await db.stream_scalars(
            select(User).order_by(User.id)
        )

        async for user in result:
            writer.writerow([
                user.id,
                user.email
            ])

            yield buffer.getvalue()

            buffer.seek(0)
            buffer.truncate(0)

    return StreamingResponse(
        generate_csv(),
        media_type="text/csv",
        headers={
            "Content-Disposition": "attachment; filename=users.csv"
        }
    )
```

This streams the CSV incrementally rather than building the entire file in memory.

For production, I would consider:

- Client disconnections.
- Database session lifetime.
- Streaming query behavior.
- Query timeouts.
- Export size limits.
- Whether a background export job is more suitable.

For very large exports, I would often generate the file asynchronously and provide a download link once it is ready.

---

## Q14. Implement a WebSocket Endpoint for Real-Time Notifications

### Scenario

You need to build a WebSocket endpoint where connected users receive real-time notifications.

### Ideal Interview Answer

I would use FastAPI's WebSocket support and maintain a connection manager.

```
from fastapi import WebSocket, WebSocketDisconnect


class ConnectionManager:

    def __init__(self):
        self.connections: dict[int, WebSocket] = {}

    async def connect(
        self,
        user_id: int,
        websocket: WebSocket
    ):
        await websocket.accept()
        self.connections[user_id] = websocket

    def disconnect(self, user_id: int):
        self.connections.pop(user_id, None)

    async def send_to_user(
        self,
        user_id: int,
        message: dict
    ):
        websocket = self.connections.get(user_id)

        if websocket:
            await websocket.send_json(message)


manager = ConnectionManager()


@app.websocket("/ws/{user_id}")
async def websocket_endpoint(
    websocket: WebSocket,
    user_id: int
):
    await manager.connect(user_id, websocket)

    try:
        while True:
            await websocket.receive_text()

    except WebSocketDisconnect:
        manager.disconnect(user_id)
```

This is a basic single-process implementation.

For production, I would improve it by:

- Authenticating WebSocket connections.
- Authorizing the requested user or room.
- Supporting multiple connections per user.
- Handling send failures and stale connections.
- Implementing heartbeat and reconnection behavior.
- Using Redis Pub/Sub or another messaging system for cross-worker communication.

I would never trust the `user_id` in the URL as proof of identity.

---

## Q15. Implement a Health Check API

### Scenario

The deployment platform needs to determine whether the FastAPI application is alive and ready to receive traffic.

### Ideal Interview Answer

I would implement separate liveness and readiness endpoints.

**Liveness:**

```
@app.get("/health/live")
async def liveness():
    return {
        "status": "alive"
    }
```

This indicates that the application process is responsive.

**Readiness:**

```
from sqlalchemy import text


@app.get("/health/ready")
async def readiness(
    db: AsyncSession = Depends(get_db)
):
    try:
        await db.execute(text("SELECT 1"))

        return {
            "status": "ready"
        }

    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Database unavailable"
        )
```

The readiness endpoint checks whether the application can serve requests that require the database.

In production, I would include only critical dependency checks in readiness and avoid exposing sensitive infrastructure details.

I would also ensure that the health-check endpoint itself does not create excessive load.

---

## Q16. Implement API Versioning in FastAPI

### Scenario

Your application currently exposes:

```
/api/users
```

A new version introduces changes to the response structure that may break existing clients.

You need to support both old and new clients.

### Ideal Interview Answer

I would use versioned routers.

```
from fastapi import APIRouter, FastAPI

app = FastAPI()

v1_router = APIRouter(prefix="/api/v1")
v2_router = APIRouter(prefix="/api/v2")


@v1_router.get("/users")
async def get_users_v1():
    return {
        "users": []
    }


@v2_router.get("/users")
async def get_users_v2():
    return {
        "data": [],
        "pagination": {
            "total": 0
        }
    }


app.include_router(v1_router)
app.include_router(v2_router)
```

This allows both versions to coexist.

I would also:

- Define API deprecation policies.
- Maintain backward compatibility where possible.
- Publish version-specific OpenAPI documentation.
- Monitor usage of old versions.
- Communicate deprecation timelines to consumers.

I would avoid creating unnecessary versions for every small change. Backward-compatible additions generally do not require a new API version.

---

## Q17. Implement a Dependency That Checks Whether a User Is Active

### Scenario

Some users may be disabled or suspended.

Even if their JWT is valid, they should not be allowed to access protected endpoints.

### Ideal Interview Answer

I would create a dependency that checks the current user's status.

```
from fastapi import Depends, HTTPException


async def get_active_user(
    current_user: User = Depends(get_current_user)
):
    if not current_user.is_active:
        raise HTTPException(
            status_code=403,
            detail="User account is inactive"
        )

    return current_user
```

Usage:

```
@app.get("/profile")
async def get_profile(
    current_user: User = Depends(get_active_user)
):
    return {
        "id": current_user.id,
        "email": current_user.email
    }
```

This keeps authentication and account-status validation reusable.

For high-volume applications, I may cache user status, but I would consider the security implications of stale cache data.

---

## Q18. Implement a Custom Dependency for Tenant Isolation

### Scenario

Your application is multi-tenant.

Each user belongs to a tenant, and users must only access data belonging to their tenant.

### Ideal Interview Answer

I would derive the tenant identity from the authenticated user rather than trusting a tenant ID supplied by the client.

```
async def get_current_tenant(
    current_user: User = Depends(get_current_user)
):
    if not current_user.tenant_id:
        raise HTTPException(
            status_code=403,
            detail="Tenant access not configured"
        )

    return current_user.tenant_id
```

Repository query:

```
async def get_tenant_orders(
    tenant_id: int,
    db: AsyncSession
):
    result = await db.execute(
        select(Order).where(
            Order.tenant_id == tenant_id
        )
    )

    return result.scalars().all()
```

Endpoint:

```
@app.get("/orders")
async def get_orders(
    tenant_id: int = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db)
):
    return await get_tenant_orders(
        tenant_id,
        db
    )
```

For production, I would enforce tenant filtering consistently in the data-access layer and consider database row-level security for additional protection.

I would also test that users cannot access another tenant's resources by changing URL parameters or request payloads.

---

## Q19. Implement an API That Returns Consistent Error Responses

### Scenario

Different endpoints return different error structures.

For example:

```
{
  "detail": "User not found"
}
```

Another endpoint returns:

```
{
  "message": "Invalid request"
}
```

The frontend wants a consistent error response format.

### Ideal Interview Answer

I would define a standard error structure and centralize exception handling.

```
from pydantic import BaseModel


class ErrorDetail(BaseModel):
    code: str
    message: str


class ErrorResponse(BaseModel):
    error: ErrorDetail
```

Custom exception:

```
class BusinessError(Exception):

    def __init__(
        self,
        code: str,
        message: str,
        status_code: int = 400
    ):
        self.code = code
        self.message = message
        self.status_code = status_code
```

Handler:

```
@app.exception_handler(BusinessError)
async def business_error_handler(
    request: Request,
    exc: BusinessError
):
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": {
                "code": exc.code,
                "message": exc.message
            }
        }
    )
```

Usage:

```
raise BusinessError(
    code="USER_NOT_FOUND",
    message="User does not exist",
    status_code=404
)
```

I would also define handlers for validation errors and unexpected exceptions so the API maintains a consistent contract.

---

## Q20. Implement a FastAPI Application with Proper Lifespan Management

### Scenario

Your application uses:

- PostgreSQL.
- Redis.
- An external HTTP API.

You need to initialize these resources once per application process and close them during shutdown.

### Ideal Interview Answer

I would use FastAPI's lifespan context manager.

```
from contextlib import asynccontextmanager

import httpx
import redis.asyncio as redis

from fastapi import FastAPI


@asynccontextmanager
async def lifespan(app: FastAPI):

    app.state.redis = redis.from_url(
        settings.redis_url,
        decode_responses=True
    )

    app.state.http_client = httpx.AsyncClient(
        timeout=10.0
    )

    app.state.db_engine = create_async_engine(
        settings.database_url
    )

    try:
        yield

    finally:
        await app.state.http_client.aclose()

        await app.state.redis.aclose()

        await app.state.db_engine.dispose()


app = FastAPI(lifespan=lifespan)
```

Dependencies:

```
def get_redis(request: Request):
    return request.app.state.redis


def get_http_client(request: Request):
    return request.app.state.http_client
```

The database session factory should be created using the initialized engine and used to provide separate sessions per request.

**Production considerations:**

- Each worker process initializes its own resources.
- Connection pool sizes must account for worker count.
- Startup should fail clearly if critical initialization fails.
- Shutdown should release resources gracefully.
- Health checks should reflect readiness.

---

# Rapid-Fire FastAPI Coding Questions

### Q21. How would you prevent an endpoint from accepting unexpected request fields?

**Answer:**

Use Pydantic's `extra="forbid"`.

```
class UserCreate(BaseModel):
    name: str

    model_config = ConfigDict(
        extra="forbid"
    )
```

### Q22. How would you ensure an endpoint only accepts a positive amount?

**Answer:**

Use Pydantic field constraints.

```
class PaymentRequest(BaseModel):
    amount: Decimal = Field(gt=0)
```

For financial operations, use `Decimal` rather than `float`.

### Q23. How would you avoid blocking the event loop when calling a synchronous third-party library?

**Answer:**

Use `asyncio.to_thread()` for blocking I/O-bound functions.

```
result = await asyncio.to_thread(
    legacy_sync_function,
    argument
)
```

For a CPU-intensive operation, consider a process pool or dedicated worker.

### Q24. How would you prevent two concurrent requests from reserving the same inventory?

**Answer:**

Use an atomic database update with a condition.

```
stmt = (
    update(Product)
    .where(
        Product.id == product_id,
        Product.stock >= quantity
    )
    .values(
        stock=Product.stock - quantity
    )
    .returning(Product.id)
)

result = await db.execute(stmt)

if result.scalar_one_or_none() is None:
    raise HTTPException(
        status_code=409,
        detail="Insufficient inventory"
    )

await db.commit()
```

The conditional update prevents stock from becoming negative due to concurrent reservations.

### Q25. How would you prevent a slow external API from consuming all available outbound connections?

**Answer:**

Configure HTTP client timeouts and connection limits, and use a semaphore to control concurrency.

```
semaphore = asyncio.Semaphore(20)

async def call_api(client, url):
    async with semaphore:
        return await client.get(url)
```

For a limit shared across multiple workers, use distributed coordination.

---

**Chapter 27 completed.**

**Next Chapter: Chapter 28 – Rapid-Fire Scenario Round (Python Backend Interview).**

# Chapter 27 – Additional Practical Python & FastAPI Coding Questions

These additional questions extend the coding round with more realistic backend implementation tasks. They focus on problems interviewers may ask you to solve by writing code, debugging an existing implementation, or explaining your design decisions.

The questions cover Python data processing, decorators, async programming, FastAPI dependencies, database transactions, API design, concurrency, and production behavior.

# Part A: Practical Python Coding Questions

## Q26. Implement a Function to Find Missing Records Between Two Lists

### Scenario

You receive two lists of user IDs:

- `expected_ids`: Users expected to be processed.
- `processed_ids`: Users already processed.

Find the IDs that have not been processed.

**Input:**

```
expected_ids = [101, 102, 103, 104, 105]
processed_ids = [101, 103, 105]
```

**Expected Output:**

```
[102, 104]
```

### Ideal Interview Answer

I would convert the processed IDs into a set for efficient membership checking.

```
def find_missing_ids(
    expected_ids: list[int],
    processed_ids: list[int]
) -> list[int]:

    processed_set = set(processed_ids)

    return [
        user_id
        for user_id in expected_ids
        if user_id not in processed_set
    ]
```

**Complexity:**

- Time: O(n + m), where `n` and `m` are the list sizes.
- Space: O(m).

This is useful for reconciliation jobs, batch processing, and identifying failed records.

---

## Q27. Implement a Function to Split a List into Successful and Failed Records

### Scenario

A background job processes multiple records. Each record may succeed or fail.

You need to return separate lists.

**Input:**

```
results = [
    {"id": 1, "status": "success"},
    {"id": 2, "status": "failed"},
    {"id": 3, "status": "success"},
    {"id": 4, "status": "failed"}
]
```

**Expected Output:**

```
{
    "success": [1, 3],
    "failed": [2, 4]
}
```

### Ideal Interview Answer

I would group records based on their status.

```
def split_results(results: list[dict]) -> dict:
    grouped = {
        "success": [],
        "failed": []
    }

    for item in results:
        status = item["status"]

        if status == "success":
            grouped["success"].append(item["id"])

        elif status == "failed":
            grouped["failed"].append(item["id"])

    return grouped
```

If the input can contain unknown statuses, I would explicitly decide whether to reject them or place them in a separate `unknown` category rather than silently ignoring them.

---

## Q28. Implement a Function to Safely Parse JSON Data

### Scenario

An external API sometimes returns invalid JSON.

Your application should handle malformed responses without crashing the entire background job.

### Ideal Interview Answer

I would use `json.loads()` inside a controlled exception handler.

```
import json


def parse_json(payload: str):
    try:
        return json.loads(payload)

    except json.JSONDecodeError:
        logger.exception("Invalid JSON received")
        return None
```

If `None` is also a valid result, I would use a custom result type or raise a domain-specific exception to distinguish invalid JSON from a legitimate JSON `null`.

For HTTP responses, I would also check the status code and content type before parsing.

```
async def fetch_json(client, url):
    response = await client.get(url)
    response.raise_for_status()

    try:
        return response.json()
    except ValueError as exc:
        raise ExternalServiceError(
            "External service returned invalid JSON"
        ) from exc
```

---

## Q29. Implement a Decorator to Log Function Execution Time

### Scenario

You want to measure the execution time of multiple Python functions without duplicating timing code.

The decorator should support both synchronous and asynchronous functions.

### Ideal Interview Answer

I would inspect whether the decorated function is asynchronous and create the appropriate wrapper.

```
import time
import logging
import inspect
from functools import wraps

logger = logging.getLogger(__name__)


def log_execution_time(func):

    if inspect.iscoroutinefunction(func):

        @wraps(func)
        async def async_wrapper(*args, **kwargs):
            start = time.perf_counter()

            try:
                return await func(*args, **kwargs)

            finally:
                duration = time.perf_counter() - start

                logger.info(
                    "%s executed in %.4f seconds",
                    func.__name__,
                    duration
                )

        return async_wrapper

    @wraps(func)
    def sync_wrapper(*args, **kwargs):
        start = time.perf_counter()

        try:
            return func(*args, **kwargs)

        finally:
            duration = time.perf_counter() - start

            logger.info(
                "%s executed in %.4f seconds",
                func.__name__,
                duration
            )

    return sync_wrapper
```

Usage:

```
@log_execution_time
def calculate_total():
    return sum(range(100000))


@log_execution_time
async def fetch_users():
    await asyncio.sleep(1)
    return []
```

`functools.wraps` preserves function metadata, which is especially important when decorating FastAPI endpoints.

---

## Q30. Implement a Function to Convert a List of Dictionaries into a Dictionary

### Scenario

An API returns user records:

```
users = [
    {"id": 101, "name": "John"},
    {"id": 102, "name": "Alice"},
    {"id": 103, "name": "Bob"}
]
```

You need to convert the list into a dictionary indexed by user ID.

**Expected Output:**

```
{
    101: {"id": 101, "name": "John"},
    102: {"id": 102, "name": "Alice"},
    103: {"id": 103, "name": "Bob"}
}
```

### Ideal Interview Answer

I would use dictionary comprehension.

```
def index_users(users: list[dict]) -> dict:
    return {
        user["id"]: user
        for user in users
    }
```

This is useful when repeatedly looking up records by ID.

The average lookup complexity becomes O(1), compared with O(n) for searching through a list.

I would also validate that IDs are unique because duplicate IDs would overwrite earlier entries.

---

## Q31. Implement a Function to Calculate Aggregated Order Amounts

### Scenario

You receive order records and need to calculate the total amount spent by each customer.

**Input:**

```
orders = [
    {"customer_id": 101, "amount": 500},
    {"customer_id": 102, "amount": 300},
    {"customer_id": 101, "amount": 200},
    {"customer_id": 103, "amount": 700},
    {"customer_id": 102, "amount": 100}
]
```

**Expected Output:**

```
{
    101: 700,
    102: 400,
    103: 700
}
```

### Ideal Interview Answer

I would use `defaultdict` to aggregate amounts.

```
from collections import defaultdict
from decimal import Decimal


def calculate_customer_totals(orders):
    totals = defaultdict(Decimal)

    for order in orders:
        customer_id = order["customer_id"]
        amount = Decimal(str(order["amount"]))

        totals[customer_id] += amount

    return dict(totals)
```

For financial applications, I would use `Decimal` rather than floating-point arithmetic.

If the data is stored in a database, I would prefer performing large-scale aggregation using SQL `GROUP BY` instead of loading every order into Python.

---

## Q32. Implement a Function to Process a Generator Without Exhausting It Unexpectedly

### Scenario

A function receives a generator of records.

The developer performs two iterations:

```
def process_records(records):
    count = sum(1 for _ in records)

    for record in records:
        process(record)
```

The second loop processes nothing.

### What is wrong?

Generators are iterators that are generally consumed only once.

The first iteration exhausts the generator.

### Ideal Interview Answer

If I only need to process records, I would avoid consuming the generator separately.

```
def process_records(records):
    count = 0

    for record in records:
        process(record)
        count += 1

    return count
```

If I genuinely need to iterate multiple times, I have two choices:

**Option 1: Materialize the generator**

```
records = list(records)
```

This uses additional memory.

**Option 2: Use `itertools.tee()`**

```
from itertools import tee

records_for_count, records_for_processing = tee(records)

count = sum(1 for _ in records_for_count)

for record in records_for_processing:
    process(record)
```

However, `tee()` may buffer data internally when the iterators are consumed at different speeds. It is not automatically memory-efficient.

For large backend data processing, I would generally prefer a single-pass design.

---

## Q33. Implement a Function to Safely Execute Multiple Async Operations with a Concurrency Limit

### Scenario

You need to call an external API for 1,000 users.

Executing all 1,000 requests simultaneously may overload the external service.

### Ideal Interview Answer

I would use `asyncio.Semaphore` to control concurrency.

```
import asyncio


async def process_user(user_id, semaphore):
    async with semaphore:
        return await fetch_user_data(user_id)


async def process_users(user_ids):
    semaphore = asyncio.Semaphore(20)

    tasks = [
        process_user(user_id, semaphore)
        for user_id in user_ids
    ]

    return await asyncio.gather(*tasks)
```

This limits the number of simultaneously active calls to 20 within the current process.

For very large inputs, creating thousands of tasks at once may itself consume significant memory. In that case, I would process IDs in batches or use a bounded worker queue.

---

## Q34. Implement a Function to Execute a Blocking Operation Without Blocking the Event Loop

### Scenario

Your async application uses a legacy library that only provides synchronous functions.

```
def fetch_legacy_data():
    time.sleep(3)
    return {"status": "success"}
```

You need to call it from an async endpoint.

### Ideal Interview Answer

I would use `asyncio.to_thread()` for blocking I/O-bound operations.

```
import asyncio


async def get_data():
    result = await asyncio.to_thread(
        fetch_legacy_data
    )

    return result
```

This moves the blocking function to a worker thread, allowing the event loop to continue processing other tasks.

For CPU-intensive work, I would consider a process pool or a separate background worker.

I would also ensure that the legacy function has appropriate timeouts and does not share unsafe mutable state.

---

## Q35. Implement a Function to Safely Retry an Operation with Exponential Backoff

### Scenario

A backend operation fails intermittently.

You need to retry it up to four times, increasing the delay after each failure.

### Ideal Interview Answer

I would use exponential backoff with jitter.

```
import asyncio
import random


async def retry_with_backoff(
    operation,
    max_attempts=4,
    base_delay=1,
    max_delay=10
):
    for attempt in range(max_attempts):
        try:
            return await operation()

        except TransientError:
            if attempt == max_attempts - 1:
                raise

            delay = min(
                base_delay * (2 ** attempt),
                max_delay
            )

            delay += random.uniform(0, 0.5)

            await asyncio.sleep(delay)
```

The delay increases after each failed attempt, while jitter reduces the chance that many clients retry simultaneously.

I would only retry explicitly identified transient failures and ensure that operations with side effects are idempotent.

---

# Part B: Practical FastAPI Coding Questions

## Q36. Implement a Search API with Multiple Optional Filters

### Scenario

You need an API that searches products using optional filters:

- Product name.
- Minimum price.
- Maximum price.
- Category.
- Active status.

Example:

```
GET /products?name=laptop&min_price=1000&max_price=5000&category=electronics
```

### Ideal Interview Answer

I would construct the SQLAlchemy query dynamically based on the supplied filters.

```
from fastapi import Query
from sqlalchemy import select


@app.get("/products")
async def search_products(
    name: str | None = None,
    min_price: Decimal | None = Query(default=None, ge=0),
    max_price: Decimal | None = Query(default=None, ge=0),
    category: str | None = None,
    is_active: bool | None = None,
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Product)

    if name:
        stmt = stmt.where(
            Product.name.ilike(f"%{name}%")
        )

    if min_price is not None:
        stmt = stmt.where(
            Product.price >= min_price
        )

    if max_price is not None:
        stmt = stmt.where(
            Product.price <= max_price
        )

    if category:
        stmt = stmt.where(
            Product.category == category
        )

    if is_active is not None:
        stmt = stmt.where(
            Product.is_active == is_active
        )

    stmt = stmt.order_by(Product.id)

    result = await db.execute(stmt)

    return result.scalars().all()
```

The ORM safely binds values rather than concatenating them into SQL.

For production, I would add pagination, appropriate indexes, maximum search lengths, and validation that the minimum price does not exceed the maximum price.

---

## Q37. Implement an API That Performs Multiple Database Operations in One Transaction

### Scenario

A bank transfer requires:

1. Deducting money from one account.
2. Adding money to another account.
3. Creating a transaction history record.

All operations must succeed or fail together.

### Ideal Interview Answer

I would use a single database transaction.

I would also use conditional atomic updates to prevent concurrent transfers from causing a negative balance.

```
from sqlalchemy import update


@app.post("/transfer")
async def transfer_money(
    request: TransferRequest,
    db: AsyncSession = Depends(get_db)
):
    if request.amount <= 0:
        raise HTTPException(
            status_code=400,
            detail="Invalid transfer amount"
        )

    try:
        async with db.begin():

            debit = await db.execute(
                update(Account)
                .where(
                    Account.id == request.from_account,
                    Account.balance >= request.amount
                )
                .values(
                    balance=Account.balance - request.amount
                )
            )

            if debit.rowcount != 1:
                raise HTTPException(
                    status_code=409,
                    detail="Insufficient balance or account unavailable"
                )

            credit = await db.execute(
                update(Account)
                .where(
                    Account.id == request.to_account
                )
                .values(
                    balance=Account.balance + request.amount
                )
            )

            if credit.rowcount != 1:
                raise HTTPException(
                    status_code=404,
                    detail="Destination account not found"
                )

            db.add(
                Transaction(
                    from_account=request.from_account,
                    to_account=request.to_account,
                    amount=request.amount
                )
            )

    except HTTPException:
        raise

    return {
        "message": "Transfer completed"
    }
```

The transaction ensures that if the credit or transaction-record insertion fails, the debit is rolled back as well.

For a production financial system, I would additionally implement:

- Idempotency keys.
- Account ownership checks.
- Currency validation.
- Audit records.
- Appropriate transaction isolation.
- A consistent account-locking strategy to prevent deadlocks.

---

## Q38. Implement a Dependency That Validates API Keys

### Scenario

A backend exposes an internal API that should only be accessed by trusted services.

You need to validate an API key sent through a request header.

### Ideal Interview Answer

I would use a reusable dependency.

```
import secrets

from fastapi import Header, HTTPException, Depends


async def verify_api_key(
    x_api_key: str | None = Header(default=None)
):
    expected_key = settings.internal_api_key.get_secret_value()

    if (
        not x_api_key
        or not secrets.compare_digest(
            x_api_key,
            expected_key
        )
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid API key"
        )

    return True
```

Usage:

```
@app.get(
    "/internal/reports",
    dependencies=[Depends(verify_api_key)]
)
async def get_internal_reports():
    return {"reports": []}
```

For production, I would:

- Store keys securely.
- Rotate keys.
- Use different keys for different clients.
- Support revocation.
- Apply rate limits.
- Use HTTPS.
- Avoid logging API keys.

For a larger service ecosystem, I would consider OAuth2 client credentials or another service-to-service authentication mechanism.

---

## Q39. Implement an API That Supports Bulk User Creation

### Scenario

The API receives up to 500 users in a single request.

You need to insert them efficiently.

### Ideal Interview Answer

I would validate the request as a list of Pydantic models and use a bulk database operation.

```
class BulkUserCreate(BaseModel):
    users: list[UserCreate] = Field(
        min_length=1,
        max_length=500
    )


@app.post("/users/bulk", status_code=201)
async def create_users_bulk(
    request: BulkUserCreate,
    db: AsyncSession = Depends(get_db)
):
    user_objects = [
        User(
            name=user.name,
            email=user.email.lower(),
            password_hash=hash_password(user.password)
        )
        for user in request.users
    ]

    try:
        async with db.begin():
            db.add_all(user_objects)

    except IntegrityError:
        raise HTTPException(
            status_code=409,
            detail="One or more users violate a database constraint"
        )

    return {
        "created_count": len(user_objects)
    }
```

This example assumes the request schema includes a password field and that each password is hashed independently before insertion.

I would define whether bulk creation supports all-or-nothing behavior or partial success.

For larger batches, I would consider database bulk insert operations, chunking, and background processing.

---

## Q40. Implement an API That Prevents Unauthorized Updates to Another User's Profile

### Scenario

An endpoint accepts a user ID:

```
PATCH /users/101
```

A logged-in user can change the ID to access another user's profile.

### Ideal Interview Answer

For normal users, I would derive the target user from the authenticated principal rather than accepting an arbitrary user ID.

```
@app.patch("/users/me")
async def update_my_profile(
    request: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    updates = request.model_dump(
        exclude_unset=True
    )

    for field, value in updates.items():
        setattr(current_user, field, value)

    await db.commit()
    await db.refresh(current_user)

    return current_user
```

For administrator operations, I would use a separate endpoint with explicit role and object-level authorization.

This prevents relying on client-supplied identifiers for ownership decisions.

---

## Q41. Implement a FastAPI API That Returns a Cached Response

### Scenario

A product listing endpoint is called frequently, but the product data changes infrequently.

You want to reduce database load using Redis.

### Ideal Interview Answer

I would implement cache-aside behavior.

```
import json


@app.get("/products")
async def get_products(
    redis = Depends(get_redis),
    db: AsyncSession = Depends(get_db)
):
    cache_key = "products:all"

    cached_data = await redis.get(cache_key)

    if cached_data:
        return json.loads(cached_data)

    result = await db.execute(
        select(Product)
    )

    products = result.scalars().all()

    response = [
        {
            "id": product.id,
            "name": product.name,
            "price": str(product.price)
        }
        for product in products
    ]

    await redis.set(
        cache_key,
        json.dumps(response),
        ex=300
    )

    return response
```

When a product changes, I would invalidate the relevant cache key after the database transaction commits.

For production, I would also consider:

- Cache stampedes.
- Cache failures.
- Tenant-specific cache keys.
- Cache versioning.
- Serialization overhead.
- Large result sets.
- Cache invalidation consistency.

---

## Q42. Implement an API That Handles Client Disconnection During Streaming

### Scenario

An API streams a large report to the client.

The client may disconnect before the report is fully generated.

You need to ensure resources are cleaned up.

### Ideal Interview Answer

I would use an async generator with `try/finally` cleanup.

```
from fastapi.responses import StreamingResponse


@app.get("/stream-report")
async def stream_report():
    async def generate():
        resource = await open_report_resource()

        try:
            async for chunk in resource:
                yield chunk

        finally:
            await resource.aclose()

    return StreamingResponse(
        generate(),
        media_type="application/octet-stream"
    )
```

When the streaming task is cancelled or the generator is closed, the `finally` block provides an opportunity to release resources.

For production, I would ensure that cancellation is not swallowed and that database sessions, file handles, and external connections are cleaned up correctly.

---

## Q43. Implement a FastAPI Endpoint That Uses a Service Layer

### Scenario

An endpoint contains all business logic and database operations:

```
@app.post("/orders")
async def create_order(
    request: OrderRequest,
    db: AsyncSession = Depends(get_db)
):
    # Validate inventory
    # Calculate price
    # Save order
    # Update inventory
    # Send notification
    # Return response
    ...
```

The endpoint has become difficult to test and maintain.

### What is wrong?

The endpoint has too many responsibilities.

This creates tight coupling between:

- HTTP handling.
- Business rules.
- Database access.
- External services.
- Notification logic.

### Ideal Interview Answer

I would separate the endpoint, service, and repository responsibilities.

**Router:**

```
@router.post("/orders")
async def create_order(
    request: OrderCreate,
    service: OrderService = Depends(get_order_service)
):
    return await service.create_order(request)
```

**Service:**

```
class OrderService:

    def __init__(self, repository, payment_service):
        self.repository = repository
        self.payment_service = payment_service

    async def create_order(self, request):
        await self.repository.validate_inventory(
            request.items
        )

        order = await self.repository.create_order(
            request
        )

        return order
```

**Repository:**

```
class OrderRepository:

    def __init__(self, db: AsyncSession):
        self.db = db

    async def create_order(self, request):
        order = Order(
            customer_id=request.customer_id
        )

        self.db.add(order)
        await self.db.flush()

        return order
```

I would define transaction ownership clearly. The service layer or a dedicated unit-of-work abstraction should coordinate the transaction rather than allowing repositories to commit independently without a deliberate design.

This architecture makes business logic easier to test independently of FastAPI.

---

## Q44. Implement a FastAPI Endpoint That Supports Idempotency

### Scenario

A client retries an order creation request because the original response was lost.

The application must not create duplicate orders.

### Ideal Interview Answer

I would require an idempotency key and persist its association with the operation result.

The database should enforce uniqueness for the key within the appropriate user or tenant scope.

Simplified endpoint structure:

```
@app.post("/orders")
async def create_order(
    request: OrderCreate,
    idempotency_key: str = Header(alias="Idempotency-Key"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    request_hash = calculate_request_hash(request)

    async with db.begin():
        record = await find_idempotency_record(
            db,
            current_user.id,
            idempotency_key
        )

        if record:
            if record.request_hash != request_hash:
                raise HTTPException(
                    status_code=409,
                    detail="Idempotency key reused with different request"
                )

            return record.response_body

        order = Order(
            user_id=current_user.id,
            amount=request.amount
        )

        db.add(order)
        await db.flush()

        response = {
            "order_id": order.id,
            "status": "created"
        }

        db.add(
            IdempotencyRecord(
                user_id=current_user.id,
                key=idempotency_key,
                request_hash=request_hash,
                response_body=response
            )
        )

    return response
```

This is an outline; a production implementation must handle concurrent requests attempting to insert the same key. A unique database constraint and transaction-safe conflict handling are essential.

For external payment operations, I would propagate an idempotency key to the payment provider as well.

---

## Q45. Implement an API That Returns a Standardized Paginated Response

### Scenario

Multiple endpoints return paginated data.

You want a reusable response structure.

### Ideal Interview Answer

I would create a generic Pydantic response model.

```
from typing import Generic, TypeVar
from pydantic import BaseModel

T = TypeVar("T")


class PaginatedResponse(BaseModel, Generic[T]):
    items: list[T]
    total: int
    page: int
    page_size: int
    total_pages: int
```

A helper function:

```
def create_paginated_response(
    items,
    total,
    page,
    page_size
):
    return PaginatedResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=(
            total + page_size - 1
        ) // page_size
    )
```

Usage:

```
return create_paginated_response(
    users,
    total,
    page,
    page_size
)
```

This creates a consistent API contract and reduces duplicated response-building logic.

---

## Q46. Implement a Dependency That Provides a Request-Scoped Service

### Scenario

Several endpoints need an order service.

The service depends on a database session.

You want FastAPI to construct the service and manage its dependencies.

### Ideal Interview Answer

I would use dependency injection to construct the service.

```
def get_order_service(
    db: AsyncSession = Depends(get_db)
) -> OrderService:
    repository = OrderRepository(db)

    return OrderService(
        repository=repository,
        payment_service=payment_service
    )
```

Endpoint:

```
@app.post("/orders")
async def create_order(
    request: OrderCreate,
    service: OrderService = Depends(get_order_service)
):
    return await service.create_order(request)
```

FastAPI caches a dependency's result within a request by default, so repeated uses of the same dependency can share the same instance during that request.

I would avoid using a global service instance if it contains mutable request-specific state.

---

## Q47. Implement an API That Handles an External Service Timeout

### Scenario

Your endpoint calls an external service, but that service may take too long to respond.

The endpoint should return a controlled error instead of waiting indefinitely.

### Ideal Interview Answer

I would configure explicit timeouts and translate known external-service failures into appropriate API responses.

```
@app.get("/external-data")
async def get_external_data(
    client: httpx.AsyncClient = Depends(get_http_client)
):
    try:
        response = await client.get(
            "https://api.example.com/data"
        )

        response.raise_for_status()

        return response.json()

    except httpx.TimeoutException:
        raise HTTPException(
            status_code=504,
            detail="External service timed out"
        )

    except httpx.HTTPStatusError:
        logger.exception(
            "External service returned an error"
        )

        raise HTTPException(
            status_code=502,
            detail="External service failure"
        )

    except httpx.RequestError:
        logger.exception(
            "External service connection failed"
        )

        raise HTTPException(
            status_code=502,
            detail="Unable to reach external service"
        )
```

I would also configure timeouts on the shared HTTP client itself.

Retries and circuit breakers may be added depending on the operation and failure characteristics.

---

## Q48. Implement a FastAPI Endpoint That Uses a Database Lock

### Scenario

Two requests attempt to update the same order simultaneously.

You need to prevent conflicting updates.

### Ideal Interview Answer

For a workflow where a row must be locked before modification, I would use `SELECT ... FOR UPDATE` inside a transaction.

```
from sqlalchemy import select


@app.post("/orders/{order_id}/confirm")
async def confirm_order(
    order_id: int,
    db: AsyncSession = Depends(get_db)
):
    async with db.begin():
        result = await db.execute(
            select(Order)
            .where(Order.id == order_id)
            .with_for_update()
        )

        order = result.scalar_one_or_none()

        if not order:
            raise HTTPException(
                status_code=404,
                detail="Order not found"
            )

        if order.status != "PENDING":
            raise HTTPException(
                status_code=409,
                detail="Order cannot be confirmed"
            )

        order.status = "CONFIRMED"

    return {
        "order_id": order_id,
        "status": "CONFIRMED"
    }
```

The row lock prevents conflicting transactions from modifying the same row simultaneously while the transaction is active.

I would keep transactions short and establish a consistent lock ordering when multiple rows must be locked to reduce deadlock risk.

For simple state transitions, a conditional atomic `UPDATE` may be more efficient than a separate lock-and-update sequence.

---

## Q49. Implement an API That Supports Soft Delete

### Scenario

The application should not permanently delete users. Instead, deleted users should be marked inactive, and normal listing APIs should exclude them.

### Ideal Interview Answer

I would add a `deleted_at` column to the database model.

```
class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str]
    deleted_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True
    )
```

**Delete endpoint:**

```
@app.delete("/users/{user_id}")
async def delete_user(
    user_id: int,
    db: AsyncSession = Depends(get_db)
):
    user = await db.get(User, user_id)

    if not user or user.deleted_at is not None:
        raise HTTPException(404, "User not found")

    user.deleted_at = datetime.now(timezone.utc)

    await db.commit()

    return {"message": "User deleted"}
```

**Listing endpoint:**

```
@app.get("/users")
async def get_users(
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(User).where(
            User.deleted_at.is_(None)
        )
    )

    return result.scalars().all()
```

**Production considerations:**

- Apply the soft-delete filter consistently across repositories.
- Define whether deleted users can be restored.
- Consider how unique email constraints behave after deletion.
- Define data-retention and permanent-deletion policies.
- Ensure authorization also applies to restore operations.

---

## Q50. Implement an API That Supports Optimistic Locking

### Scenario

Two administrators open the same product record.

Both modify its price. The first administrator saves successfully, but the second administrator unknowingly overwrites the first administrator's changes.

You need to prevent lost updates.

### Ideal Interview Answer

I would use optimistic locking with a version column.

The application checks whether the record version is unchanged before updating it.

**Model:**

```
class Product(Base):
    __tablename__ = "products"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    price: Mapped[Decimal]

    version: Mapped[int] = mapped_column(
        default=1,
        nullable=False
    )
```

**Update endpoint:**

```
@app.patch("/products/{product_id}")
async def update_product(
    product_id: int,
    request: ProductUpdate,
    version: int,
    db: AsyncSession = Depends(get_db)
):
    updates = request.model_dump(exclude_unset=True)

    stmt = (
        update(Product)
        .where(
            Product.id == product_id,
            Product.version == version
        )
        .values(
            **updates,
            version=Product.version + 1
        )
    )

    result = await db.execute(stmt)

    if result.rowcount == 0:
        raise HTTPException(
            status_code=409,
            detail="Product was modified by another user"
        )

    await db.commit()

    return {"message": "Product updated"}
```

The client must send the version it originally retrieved.

If another request has already updated the record, the version no longer matches, and the update fails.

For production, I would also consider HTTP `ETag` and `If-Match` headers to implement conditional updates at the API level.

---

## Q51. Implement an API That Handles Database Transaction Rollback Correctly

### Scenario

An endpoint performs three operations:

1. Create an order.
2. Deduct inventory.
3. Create an order history record.

If the third operation fails, the first two operations must also be rolled back.

### Ideal Interview Answer

I would wrap all related database operations in one transaction using `db.begin()`.

```
@app.post("/orders")
async def create_order(
    request: OrderCreate,
    db: AsyncSession = Depends(get_db)
):
    async with db.begin():

        order = Order(
            customer_id=request.customer_id,
            status="CREATED"
        )

        db.add(order)
        await db.flush()

        result = await db.execute(
            update(Product)
            .where(
                Product.id == request.product_id,
                Product.stock >= request.quantity
            )
            .values(
                stock=Product.stock - request.quantity
            )
        )

        if result.rowcount != 1:
            raise HTTPException(
                status_code=409,
                detail="Insufficient inventory"
            )

        db.add(
            OrderHistory(
                order_id=order.id,
                status="CREATED"
            )
        )

    return {
        "order_id": order.id,
        "status": "CREATED"
    }
```

If an exception occurs inside the transaction context, SQLAlchemy rolls back the transaction.

I would use `flush()` when I need database-generated values before committing the transaction.

**Important:** Database transactions cannot automatically roll back external side effects such as payment API calls or email delivery. Those require a separate workflow, such as a saga or transactional outbox.

---

## Q52. Implement a FastAPI Endpoint with Request ID Tracking

### Scenario

A user reports an API failure.

You need to trace the request across application logs.

### Ideal Interview Answer

I would generate or accept a validated request ID and propagate it through request processing using middleware and `contextvars`.

```
import uuid
from contextvars import ContextVar
from fastapi import Request

request_id_var = ContextVar("request_id", default=None)


@app.middleware("http")
async def request_id_middleware(request: Request, call_next):
    request_id = str(uuid.uuid4())

    token = request_id_var.set(request_id)

    try:
        response = await call_next(request)

        response.headers["X-Request-ID"] = request_id

        return response

    finally:
        request_id_var.reset(token)
```

Logging:

```
def log_request(message: str):
    logger.info(
        message,
        extra={
            "request_id": request_id_var.get()
        }
    )
```

For production, I would also propagate trace context to downstream services using OpenTelemetry.

If accepting an incoming request ID, I would validate its length and format rather than blindly trusting arbitrary client input.

---

## Q53. Implement an API That Prevents Concurrent Duplicate Job Execution

### Scenario

A scheduled endpoint triggers a daily reconciliation job.

Two requests arrive simultaneously, and both start the same job.

Only one execution should be active at a time.

### Ideal Interview Answer

I would use a distributed lock because an in-memory Python lock will not coordinate multiple workers or containers.

A simplified Redis lock:

```
import uuid


async def acquire_job_lock(redis, job_name: str):
    lock_value = str(uuid.uuid4())

    acquired = await redis.set(
        f"job_lock:{job_name}",
        lock_value,
        nx=True,
        ex=300
    )

    if not acquired:
        return None

    return lock_value
```

The lock should be released only if the current process still owns it.

A Lua script can perform the ownership check and deletion atomically:

```
RELEASE_LOCK_SCRIPT = """
if redis.call('GET', KEYS[1]) == ARGV[1] then
    return redis.call('DEL', KEYS[1])
end

return 0
"""
```

Usage:

```
lock_value = await acquire_job_lock(
    redis,
    "daily_reconciliation"
)

if not lock_value:
    raise HTTPException(
        status_code=409,
        detail="Job is already running"
    )

try:
    await run_reconciliation()

finally:
    await redis.eval(
        RELEASE_LOCK_SCRIPT,
        1,
        "job_lock:daily_reconciliation",
        lock_value
    )
```

For production, I would consider:

- Lock expiration and renewal.
- Worker crashes.
- Duplicate execution after lock expiration.
- Idempotent job processing.
- Fencing tokens for operations where stale lock holders could cause corruption.

A distributed lock alone does not guarantee exactly-once execution.

---

## Q54. Implement an API That Returns Different Response Fields Based on User Role

### Scenario

Administrators can see additional user information, such as account status and registration date.

Normal users should only see public profile information.

### Ideal Interview Answer

I would use separate response schemas and select the appropriate schema after authorization.

```
class PublicUserResponse(BaseModel):
    id: int
    name: str


class AdminUserResponse(PublicUserResponse):
    email: str
    is_active: bool
    created_at: datetime
```

Endpoint:

```
@app.get("/users/{user_id}")
async def get_user(
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    user = await db.get(User, user_id)

    if not user:
        raise HTTPException(404, "User not found")

    if current_user.role == "admin":
        return AdminUserResponse.model_validate(user)

    if current_user.id != user_id:
        raise HTTPException(403, "Access denied")

    return PublicUserResponse.model_validate(user)
```

I would explicitly authorize access before returning sensitive fields.

I would not rely on frontend code to hide fields that the backend has already exposed.

---

## Q55. Implement a FastAPI API That Supports Conditional Requests

### Scenario

A client repeatedly requests a product that rarely changes.

You want to avoid sending the entire response if the resource has not changed.

### Ideal Interview Answer

I would use HTTP conditional requests with `ETag` and `If-None-Match`.

The server generates an ETag representing the current resource version.

```
import hashlib
import json

from fastapi import Request
from fastapi.responses import JSONResponse, Response


@app.get("/products/{product_id}")
async def get_product(
    product_id: int,
    request: Request,
    db: AsyncSession = Depends(get_db)
):
    product = await db.get(Product, product_id)

    if not product:
        raise HTTPException(404, "Product not found")

    data = {
        "id": product.id,
        "name": product.name,
        "price": str(product.price)
    }

    content = json.dumps(data, sort_keys=True)

    etag = hashlib.sha256(
        content.encode()
    ).hexdigest()

    if request.headers.get("If-None-Match") == f'"{etag}"':
        return Response(status_code=304)

    return JSONResponse(
        content=data,
        headers={
            "ETag": f'"{etag}"'
        }
    )
```

A `304 Not Modified` response tells the client that its cached representation is still valid.

For production, I would also consider:

- Weak versus strong ETags.
- Correct handling of multiple ETag values.
- Cache-Control headers.
- Resource versioning.
- Whether the representation is user-specific.

---

## Q56. Implement an API That Validates Business Rules Across Multiple Fields

### Scenario

A booking API accepts:

- `start_date`
- `end_date`
- `number_of_guests`

The rules are:

- End date must be after start date.
- Number of guests must be between 1 and 10.

### Ideal Interview Answer

I would use Pydantic field validation and model-level validation.

```
from datetime import date
from pydantic import BaseModel, Field, model_validator


class BookingRequest(BaseModel):
    start_date: date
    end_date: date

    number_of_guests: int = Field(
        ge=1,
        le=10
    )

    @model_validator(mode="after")
    def validate_dates(self):
        if self.end_date <= self.start_date:
            raise ValueError(
                "End date must be after start date"
            )

        return self
```

FastAPI endpoint:

```
@app.post("/bookings")
async def create_booking(
    request: BookingRequest
):
    return {
        "message": "Booking request accepted"
    }
```

Pydantic handles structural and cross-field validation.

Availability checks, pricing rules, and conflicting bookings belong in the business layer and must be protected against concurrent requests at the database level.

---

## Q57. Implement a FastAPI Endpoint That Supports Multiple File Uploads

### Scenario

A user needs to upload multiple documents in one request.

The application should limit the number of files and reject unsupported extensions.

### Ideal Interview Answer

I would use `list[UploadFile]` and validate each file.

```
from fastapi import UploadFile, File, HTTPException
from pathlib import Path
import uuid

ALLOWED_EXTENSIONS = {".pdf", ".png", ".jpg"}
MAX_FILES = 5


@app.post("/upload-multiple")
async def upload_multiple(
    files: list[UploadFile] = File(...)
):
    if not files or len(files) > MAX_FILES:
        raise HTTPException(
            status_code=400,
            detail="Upload between 1 and 5 files"
        )

    uploaded_files = []

    for file in files:
        extension = Path(file.filename or "").suffix.lower()

        if extension not in ALLOWED_EXTENSIONS:
            raise HTTPException(
                status_code=400,
                detail=f"Unsupported file: {file.filename}"
            )

        filename = f"{uuid.uuid4().hex}{extension}"

        # Save with size limits and content validation.
        uploaded_files.append(filename)

    return {
        "uploaded_files": uploaded_files
    }
```

For production, I would implement actual file persistence with streaming size checks, content validation, cleanup on failure, and malware scanning where appropriate.

I would also define whether the upload should be all-or-nothing or allow partial success.

---

## Q58. Implement an API That Uses a Timeout for an Expensive Database Operation

### Scenario

A reporting endpoint executes a database query that may take a long time.

You need to prevent it from consuming resources indefinitely.

### Ideal Interview Answer

I would configure database-side statement timeouts and application-level limits.

For PostgreSQL, I can use a transaction-local statement timeout:

```
@app.get("/reports")
async def get_report(
    db: AsyncSession = Depends(get_db)
):
    try:
        async with db.begin():
            await db.execute(
                text(
                    "SET LOCAL statement_timeout = '5s'"
                )
            )

            result = await db.execute(
                select(Report)
            )

            return result.scalars().all()

    except DBAPIError:
        logger.exception("Report query failed")

        raise HTTPException(
            status_code=504,
            detail="Report query timed out or failed"
        )
```

In production, I would distinguish query timeout errors from other database failures rather than mapping every `DBAPIError` to HTTP 504.

I would also inspect the query plan, add appropriate indexes, and consider moving large report generation to a background worker.

---

# Part C: Code Review and Debugging Exercises

These are particularly useful because interviewers often provide existing code and ask you to identify problems and rewrite it.

## Q59. Identify and Fix the Problem in This FastAPI Endpoint

### Scenario

```
@app.get("/users")
async def get_users():
    db = SessionLocal()

    users = db.query(User).all()

    return users
```

### What is wrong?

- The database session is not closed.
- A synchronous database operation is used directly inside an async endpoint.
- The entire user table is loaded into memory.
- There is no pagination.
- Database lifecycle management is duplicated or omitted.

### Ideal Interview Answer

I would use an async session dependency and paginate the query.

```
@app.get("/users")
async def get_users(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db)
):
    stmt = (
        select(User)
        .order_by(User.id)
        .offset((page - 1) * page_size)
        .limit(page_size)
    )

    result = await db.execute(stmt)

    return result.scalars().all()
```

If the project uses synchronous SQLAlchemy, I would use a synchronous endpoint or appropriately isolate blocking database work rather than calling it directly on the event loop.

---

## Q60. Identify and Fix the Problem in This Async Endpoint

### Scenario

```
@app.get("/data")
async def get_data():
    response = requests.get(
        "https://api.example.com/data"
    )

    return response.json()
```

### What is wrong?

`requests.get()` is synchronous and blocks the event loop.

Under concurrent traffic, this can reduce application throughput.

There is also no timeout or explicit HTTP error handling.

### Ideal Interview Answer

I would use HTTPX's asynchronous client.

```
@app.get("/data")
async def get_data(
    client: httpx.AsyncClient = Depends(get_http_client)
):
    response = await client.get(
        "https://api.example.com/data"
    )

    response.raise_for_status()

    return response.json()
```

The shared HTTP client should be initialized during application lifespan and configured with appropriate timeouts and connection limits.

---

## Q61. Identify and Fix the Problem in This Background Task

### Scenario

```
@app.post("/orders")
async def create_order(
    request: OrderCreate,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db)
):
    order = Order(**request.model_dump())

    db.add(order)
    await db.commit()

    background_tasks.add_task(
        send_email,
        db,
        order.id
    )

    return {"message": "Order created"}
```

### What is wrong?

The request-scoped database session is passed to a background task.

The session's lifecycle is tied to the request dependency and should not be reused by an independent task.

### Ideal Interview Answer

I would pass only the required identifier and create a new database session inside the background operation if database access is needed.

```
async def send_order_email(order_id: int):
    async with async_session_factory() as db:
        order = await db.get(Order, order_id)

        if not order:
            return

        await send_email(order.email)
```

Schedule it:

```
background_tasks.add_task(
    send_order_email,
    order.id
)
```

For critical email delivery, I would use a durable worker and an outbox pattern rather than relying solely on in-process background tasks.

---

## Q62. Identify and Fix the Problem in This PATCH Endpoint

### Scenario

```
@app.patch("/users/{user_id}")
async def update_user(
    user_id: int,
    request: UserUpdate,
    db: AsyncSession = Depends(get_db)
):
    user = await db.get(User, user_id)

    for key, value in request.model_dump().items():
        setattr(user, key, value)

    await db.commit()

    return user
```

### What is wrong?

By default, `model_dump()` includes fields that were not supplied by the client if they have defaults.

This can unintentionally overwrite existing values with `None`.

The endpoint also lacks a missing-user check and object-level authorization.

### Ideal Interview Answer

I would use `exclude_unset=True`.

```
@app.patch("/users/me")
async def update_user(
    request: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    updates = request.model_dump(
        exclude_unset=True
    )

    for key, value in updates.items():
        setattr(current_user, key, value)

    await db.commit()
    await db.refresh(current_user)

    return current_user
```

Using `/users/me` also avoids trusting a client-supplied user ID for normal profile updates.

---

## Q63. Identify and Fix the Problem in This Concurrent API Implementation

### Scenario

```
@app.get("/dashboard")
async def dashboard():
    users = await get_users()
    orders = await get_orders()
    revenue = await get_revenue()

    return {
        "users": users,
        "orders": orders,
        "revenue": revenue
    }
```

### What is wrong?

The three operations are independent but execute sequentially.

This increases total latency.

### Ideal Interview Answer

I would use `asyncio.gather()`.

```
@app.get("/dashboard")
async def dashboard():
    users, orders, revenue = await asyncio.gather(
        get_users(),
        get_orders(),
        get_revenue()
    )

    return {
        "users": users,
        "orders": orders,
        "revenue": revenue
    }
```

I would also configure timeouts and concurrency limits for downstream operations.

If these functions use the same SQLAlchemy `AsyncSession`, I would not execute them concurrently using that shared session. SQLAlchemy `AsyncSession` is not safe for concurrent use. I would use separate sessions or redesign the query strategy.

---

## Q64. Identify and Fix the Problem in This API Response

### Scenario

```
@app.get("/users/{user_id}")
async def get_user(
    user_id: int,
    db: AsyncSession = Depends(get_db)
):
    user = await db.get(User, user_id)

    return user.__dict__
```

### What is wrong?

`__dict__` exposes internal SQLAlchemy object state and may include implementation-specific attributes.

It also risks exposing sensitive database fields.

### Ideal Interview Answer

I would use a Pydantic response schema.

```
class UserResponse(BaseModel):
    id: int
    name: str
    email: str

    model_config = ConfigDict(
        from_attributes=True
    )
```

Endpoint:

```
@app.get(
    "/users/{user_id}",
    response_model=UserResponse
)
async def get_user(
    user_id: int,
    db: AsyncSession = Depends(get_db)
):
    user = await db.get(User, user_id)

    if not user:
        raise HTTPException(404, "User not found")

    return user
```

This creates a clear API contract and prevents accidental exposure of internal fields.

---

## Q65. Identify and Fix the Problem in This Async Code

### Scenario

```
@app.get("/report")
async def generate_report():
    result = expensive_calculation()

    return result
```

`expensive_calculation()` performs CPU-intensive processing.

### What is wrong?

Declaring an endpoint as `async` does not automatically make its internal operations asynchronous.

The CPU-intensive function blocks the event loop while it executes.

### Ideal Interview Answer

I would move CPU-intensive work to a process pool or dedicated background worker.

For example:

```
from concurrent.futures import ProcessPoolExecutor
import asyncio

process_pool = ProcessPoolExecutor()


@app.get("/report")
async def generate_report():
    loop = asyncio.get_running_loop()

    result = await loop.run_in_executor(
        process_pool,
        expensive_calculation
    )

    return result
```

For long-running report generation, I would generally use Celery or another dedicated worker system and return a task ID to the client.

I would also manage the process pool lifecycle and avoid passing non-serializable or unnecessarily large objects to worker processes.

---

**Additional Chapter 27 coding questions completed: Q26–Q65.**

**Chapter 27 is now complete.**

**Next Chapter: Chapter 28 – Rapid-Fire Scenario Round (Python Backend Interview).**

# Chapter 28: Rapid-Fire Scenario Round – Python Backend Interview

This chapter contains short, practical scenarios covering Python, FastAPI, asynchronous programming, databases, Redis, Celery, security, debugging, and production operations.

The goal is to practice answering interview questions directly and confidently. Each answer focuses on the problem, its root cause, and the recommended solution.

---

# Part A: Advanced Python

## Q1. A Python function uses a mutable default argument. What is the problem?

```
def add_item(item, items=[]):
    items.append(item)
    return items
```

**Answer:**

Default arguments are evaluated only once when the function is defined. The same list is reused across function calls.

Use `None` as the default.

```
def add_item(item, items=None):
    if items is None:
        items = []

    items.append(item)
    return items
```

## Q2. You modify a list inside a function, and the original list also changes. Why?

**Answer:**

Lists are mutable objects. The function receives a reference to the same list object.

Create a copy if the original list must remain unchanged.

```
def process_items(items):
    items = items.copy()
    items.append("new")
    return items
```

For nested mutable objects, use `copy.deepcopy()` when an independent deep copy is required.

## Q3. What happens if you use `is` instead of `==`?

**Answer:**

- `==` compares values.
- `is` compares object identity.

```
a = [1, 2]
b = [1, 2]

print(a == b)  # True
print(a is b)  # False
```

Use `is` for identity checks such as `value is None`.

## Q4. A generator returns no values when you iterate over it a second time. Why?

**Answer:**

Generators are single-pass iterators. Once exhausted, they do not automatically restart.

Create a new generator or materialize the results into a list if repeated iteration is required.

## Q5. When would you use a generator instead of returning a list?

**Answer:**

I would use a generator when processing large datasets incrementally.

It avoids loading all results into memory and is useful for file processing, streaming responses, and batch jobs.

## Q6. What is the difference between shallow copy and deep copy?

**Answer:**

- Shallow copy creates a new outer object but retains references to nested objects.
- Deep copy recursively copies nested objects.

```
import copy

shallow = copy.copy(original)
deep = copy.deepcopy(original)
```

Use deep copy when nested mutable objects must be independent.

## Q7. A decorator changes the function name and breaks FastAPI route registration. What would you check?

**Answer:**

I would check whether the decorator uses `functools.wraps`.

```
from functools import wraps

def my_decorator(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        return func(*args, **kwargs)

    return wrapper
```

`wraps` preserves metadata such as the function name, documentation, and annotations.

For async functions, the wrapper must also be asynchronous and await the original function.

## Q8. How would you prevent a function from modifying a shared global dictionary?

**Answer:**

I would avoid mutable global state and pass the dictionary explicitly.

If shared mutation is necessary, I would protect it using an appropriate synchronization mechanism.

For multi-process applications, I would use external shared storage such as Redis or a database.

## Q9. Why should you use `with open()` instead of manually opening and closing files?

**Answer:**

A context manager guarantees resource cleanup, including when an exception occurs.

```
with open("data.txt") as file:
    content = file.read()
```

## Q10. When would you use a Python `dataclass`?

**Answer:**

I would use dataclasses for lightweight data containers where automatic initialization, representation, and comparison methods are useful.

For API request validation and serialization, I would generally use Pydantic models.

---

# Part B: Async Programming and Concurrency

## Q11. What happens if you use `time.sleep()` inside an async endpoint?

**Answer:**

It blocks the event loop and prevents other coroutines on that loop from progressing.

Use:

```
await asyncio.sleep(2)
```

## Q12. How do you call a synchronous blocking function from an async endpoint?

**Answer:**

For blocking I/O-bound operations, I would use:

```
result = await asyncio.to_thread(
    blocking_function
)
```

For CPU-intensive work, I would consider a process pool or dedicated worker.

## Q13. What is the difference between concurrency and parallelism?

**Answer:**

- Concurrency means multiple tasks make progress during overlapping periods.
- Parallelism means multiple tasks execute simultaneously.

Asyncio primarily provides concurrency through cooperative scheduling. Multiprocessing can provide parallel execution across CPU cores.

## Q14. When would you use `asyncio.gather()`?

**Answer:**

When multiple independent async operations can execute concurrently.

```
results = await asyncio.gather(
    get_users(),
    get_orders(),
    get_payments()
)
```

I would not use it when one operation depends on another's result.

## Q15. What happens if one coroutine fails inside `asyncio.gather()`?

**Answer:**

By default, the exception is propagated to the caller.

If I need to collect individual results and failures, I can use:

```
results = await asyncio.gather(
    task1(),
    task2(),
    task3(),
    return_exceptions=True
)
```

I would inspect each result before using it.

## Q16. What is the difference between `asyncio.Lock` and `threading.Lock`?

**Answer:**

- `asyncio.Lock` coordinates coroutines within an event loop.
- `threading.Lock` coordinates threads.

I would not use `threading.Lock` around blocking operations in an async endpoint because it can block the event loop.

## Q17. Does `asyncio.Semaphore(10)` limit requests to ten per second?

**Answer:**

No. It limits concurrent operations to ten.

It does not enforce a requests-per-second limit.

For rate limiting, I would use a token bucket, sliding window, or fixed-window algorithm.

## Q18. Can two async tasks safely use the same SQLAlchemy `AsyncSession` concurrently?

**Answer:**

No. `AsyncSession` is mutable transaction state and is not safe for concurrent use.

I would use separate sessions for independent concurrent database operations or combine the work into one query.

## Q19. What happens when an async task is cancelled?

**Answer:**

Cancellation injects `CancelledError` into the coroutine.

I would perform cleanup in `finally` and generally re-raise cancellation after cleanup.

```
try:
    await perform_operation()
finally:
    await cleanup()
```

I would not silently swallow cancellation.

## Q20. When would you use a process pool instead of a thread pool?

**Answer:**

I would generally use a process pool for CPU-intensive Python work that needs parallel execution across CPU cores.

A thread pool is more suitable for blocking I/O operations or libraries that release the GIL.

---

# Part C: FastAPI

## Q21. What is the difference between middleware and dependencies?

**Answer:**

Middleware operates around the HTTP request-response lifecycle and is suitable for cross-cutting concerns such as request IDs, timing, and headers.

Dependencies provide reusable endpoint-level functionality such as authentication, database sessions, and permission checks.

## Q22. Why would you use `yield` inside a FastAPI dependency?

**Answer:**

It allows setup before yielding a resource and cleanup after its use.

A common example is managing a database session.

```
async def get_db():
    async with async_session_factory() as session:
        yield session
```

## Q23. Why should database sessions not be stored globally?

**Answer:**

A database session represents mutable transaction state.

Sharing it across requests can cause transaction interference, concurrency issues, and incorrect data handling.

I would create separate sessions per request or independent task.

## Q24. What is `app.dependency_overrides` used for?

**Answer:**

It replaces dependencies during testing.

For example, I can replace a production database dependency with a test database dependency.

```
app.dependency_overrides[get_db] = override_get_db
```

## Q25. Why should you define `response_model` in FastAPI?

**Answer:**

It validates and filters API responses according to a defined schema.

It also provides a clear OpenAPI contract and helps prevent accidental exposure of internal fields.

## Q26. What is the difference between `BackgroundTasks` and Celery?

**Answer:**

- FastAPI `BackgroundTasks` runs lightweight work in the application process after sending the response.
- Celery provides distributed background processing through workers and a broker.

For critical or long-running jobs, I would prefer Celery or another durable task-processing system.

## Q27. How do you handle application startup and shutdown in FastAPI?

**Answer:**

I would use the lifespan context manager.

It is suitable for initializing and closing shared resources such as Redis clients, HTTP clients, and database engines.

## Q28. Why should you avoid defining all business logic inside FastAPI endpoints?

**Answer:**

It tightly couples business logic with HTTP handling.

I would separate routers, services, and repositories to improve testability, maintainability, and reuse.

## Q29. What is the difference between HTTP 401 and HTTP 403?

**Answer:**

- 401 means valid authentication credentials are missing or invalid.
- 403 means the request is understood, but the authenticated principal is not permitted to perform the operation.

## Q30. How would you handle an unexpected exception in FastAPI?

**Answer:**

I would log the exception internally and use a global exception handler to return a generic HTTP 500 response.

I would never expose stack traces or internal database details to clients.

---

# Part D: SQLAlchemy and PostgreSQL

## Q31. What is the difference between `flush()` and `commit()`?

**Answer:**

- `flush()` sends pending SQL changes to the database within the current transaction.
- `commit()` commits the transaction.

I would use `flush()` when I need database-generated values before the transaction is committed.

## Q32. What causes the N+1 query problem?

**Answer:**

Fetching a collection and then accessing a related object for each record can trigger one additional query per record.

I would use eager loading such as `selectinload()` or `joinedload()` where appropriate.

## Q33. How do you prevent SQL injection when using raw SQL?

**Answer:**

I would use parameterized queries.

```
query = text(
    "SELECT * FROM users WHERE email = :email"
)

result = await db.execute(
    query,
    {"email": email}
)
```

I would never concatenate untrusted input directly into SQL.

## Q34. Why is checking whether an email exists before insertion not sufficient to prevent duplicates?

**Answer:**

Two concurrent requests may both pass the existence check.

I would enforce a unique constraint in the database and handle `IntegrityError`.

## Q35. What causes database connection pool exhaustion?

**Answer:**

Common causes include:

- Long-running transactions.
- Sessions not being closed.
- Slow queries.
- Excessive worker count.
- Too many concurrent database operations.

I would inspect pool metrics, query duration, and worker configuration.

## Q36. When would you use `SELECT FOR UPDATE`?

**Answer:**

When a transaction needs to lock selected rows before modifying them.

It is useful for operations such as inventory reservation or state transitions where concurrent updates must be serialized.

## Q37. What is optimistic locking?

**Answer:**

It uses a version number or timestamp to detect concurrent updates.

An update succeeds only if the version still matches the version originally read.

## Q38. How do you prevent inventory from becoming negative during concurrent orders?

**Answer:**

I would use an atomic conditional update.

```
UPDATE products
SET stock = stock - :quantity
WHERE id = :product_id
AND stock >= :quantity;
```

I would check the affected row count to determine whether the reservation succeeded.

## Q39. When would you prefer cursor pagination over offset pagination?

**Answer:**

For large datasets where deep offset pagination becomes expensive.

Cursor pagination uses an indexed ordering key and generally performs better as the dataset grows.

## Q40. How would you apply a database schema change safely in production?

**Answer:**

I would use backward-compatible expand-and-contract migrations.

I would add new schema elements first, deploy compatible application code, backfill data, switch usage, and remove old elements only after all application instances have migrated.

---

# Part E: MongoDB

## Q41. When would you embed documents instead of using references in MongoDB?

**Answer:**

I would embed data when it is frequently read together, has a bounded size, and belongs naturally to the parent document.

I would use references for independently managed or unbounded related data.

## Q42. What happens if you store an unbounded array inside a MongoDB document?

**Answer:**

The document can grow excessively and eventually hit MongoDB's document-size limit.

It can also make updates and reads increasingly expensive.

I would use a separate collection for unbounded data.

## Q43. How would you prevent duplicate email addresses in MongoDB?

**Answer:**

I would create a unique index.

```
await users.create_index(
    "email",
    unique=True
)
```

I would also handle duplicate-key errors.

## Q44. When would you use MongoDB aggregation?

**Answer:**

When I need server-side data transformation and aggregation, such as grouping orders by customer or calculating revenue by month.

## Q45. How do you update a counter atomically in MongoDB?

**Answer:**

I would use $inc.

```
await collection.update_one(
    {"_id": product_id},
    {"$inc": {"views": 1}}
)
```

This avoids the race condition associated with reading a value, incrementing it in Python, and writing it back.

---

# Part F: Redis and Caching

## Q46. What is cache-aside?

**Answer:**

The application first checks the cache.

If the data is missing, it retrieves it from the database, stores it in the cache, and returns it.

## Q47. How would you prevent a cache stampede?

**Answer:**

I would use a distributed lock, TTL jitter, request coalescing, or stale-while-revalidate.

The goal is to prevent many requests from rebuilding the same expired cache entry simultaneously.

## Q48. What happens if Redis becomes unavailable?

**Answer:**

I would handle Redis failures gracefully.

For non-critical cached data, the application may fall back to the database.

I would also protect the database with concurrency limits and rate controls so that a Redis outage does not cause a database overload.

## Q49. Why should cache invalidation happen after a database commit?

**Answer:**

Invalidating before the database commit can allow another request to repopulate the cache with stale data.

I would normally commit the database change first and then invalidate the relevant cache.

For stronger reliability, I would consider an outbox-based invalidation event.

## Q50. Can an in-memory Python dictionary be used as a distributed cache?

**Answer:**

No. Each worker process has separate memory.

I would use Redis when cache data must be shared across workers and application instances.

---

# Part G: Celery and Background Processing

## Q51. Why should a Celery task be idempotent?

**Answer:**

Celery commonly provides at-least-once delivery behavior depending on its acknowledgment configuration.

A task may execute more than once after retries or worker failures.

Idempotency prevents duplicate business side effects.

## Q52. What happens if a Celery worker crashes while processing a task?

**Answer:**

The behavior depends on acknowledgment settings and broker configuration.

With appropriate late acknowledgment and worker-loss handling, a task may be redelivered.

I would design tasks to tolerate duplicate execution.

## Q53. What is the difference between Celery `chain` and `group`?

**Answer:**

- `chain` executes tasks sequentially, passing results between them.
- `group` executes independent tasks in parallel.

## Q54. When would you use a Celery chord?

**Answer:**

When multiple parallel tasks must finish before a final callback runs.

For example, generating multiple report sections and combining them into one report.

## Q55. Why should an API avoid calling `task.get()` immediately after publishing a Celery task?

**Answer:**

It blocks the request waiting for the background task.

That defeats the purpose of asynchronous processing and can exhaust API workers.

I would return a task ID and provide a separate status endpoint.

---

# Part H: WebSockets and Streaming

## Q56. When would you choose SSE over WebSockets?

**Answer:**

I would choose Server-Sent Events when the communication is primarily server-to-client and one-way.

I would choose WebSockets when bidirectional, low-latency communication is required.

## Q57. Why is a global WebSocket connection dictionary insufficient in a multi-worker deployment?

**Answer:**

Each worker has separate memory.

A connection registered in one worker is invisible to another.

I would use a shared messaging mechanism such as Redis Pub/Sub for cross-worker communication.

## Q58. How would you handle a slow WebSocket client?

**Answer:**

I would use bounded queues, message limits, and backpressure.

If a client cannot keep up, I may drop non-critical messages or disconnect it based on business requirements.

## Q59. Why should you avoid reading a complete large file before returning a streaming response?

**Answer:**

It consumes memory proportional to the file size.

I would stream chunks from the file instead.

## Q60. What happens when an SSE client disconnects?

**Answer:**

The server-side generator should stop processing and release resources.

I would use cancellation-aware logic and `try/finally` cleanup.

---

# Part I: Security

## Q61. How do you prevent IDOR/BOLA vulnerabilities?

**Answer:**

I would enforce object-level authorization on every resource access.

The backend must verify that the authenticated user or tenant is permitted to access the requested object.

## Q62. Why should passwords be hashed instead of encrypted?

**Answer:**

Password verification does not require recovering the original password.

A one-way password hashing algorithm such as Argon2id reduces the impact of database exposure.

## Q63. Is decoding a JWT enough to authenticate a user?

**Answer:**

No.

I must verify the signature, expiration, issuer, audience, and required claims before trusting the token.

## Q64. How would you prevent refresh token reuse?

**Answer:**

I would implement refresh token rotation, server-side revocation tracking, and replay detection.

## Q65. Why is `allow_origins=["*"]` not a good production CORS configuration?

**Answer:**

It is overly permissive and does not provide a valid wildcard credentialed-origin policy.

I would configure an explicit allowlist of trusted frontend origins.

## Q66. How would you prevent secrets from leaking into logs?

**Answer:**

I would avoid logging complete request bodies and authentication headers.

I would use structured logging with sensitive-field redaction.

## Q67. How would you protect a file upload endpoint?

**Answer:**

I would enforce size limits, validate actual content, generate server-side filenames, store files outside executable directories, and scan files where appropriate.

## Q68. How would you prevent SSRF?

**Answer:**

I would restrict allowed destinations, validate resolved IP addresses, control redirects, configure outbound network policies, and apply connection and response-size limits.

---

# Part J: Testing and Debugging

## Q69. How would you test a FastAPI endpoint without connecting to the real database?

**Answer:**

I would override the database dependency using `app.dependency_overrides`.

I would use a test database or a controlled mock depending on the test's purpose.

## Q70. How would you test async FastAPI endpoints?

**Answer:**

I would use HTTPX `AsyncClient` with `ASGITransport`, along with appropriate lifespan management when startup resources are required.

## Q71. Why should you not mock every dependency in integration tests?

**Answer:**

Over-mocking can hide integration problems.

I would mock external systems in unit tests but use real test infrastructure for important database, Redis, and messaging integrations.

## Q72. A test passes individually but fails when the entire test suite runs. What would you investigate?

**Answer:**

I would investigate shared mutable state, database cleanup, environment variables, dependency overrides, background tasks, and test-order dependencies.

## Q73. How would you test concurrent inventory reservations?

**Answer:**

I would run concurrent requests against a real test database and verify that stock never becomes negative and successful reservations do not exceed available inventory.

## Q74. How would you investigate a memory leak in a Python application?

**Answer:**

I would monitor process memory over time and use tools such as `tracemalloc` to identify growing Python allocations.

I would also inspect caches, retained references, background tasks, and resource cleanup.

---

# Part K: Deployment and Production

## Q75. Why should Uvicorn bind to `0.0.0.0` inside a Docker container?

**Answer:**

Binding to `127.0.0.1` makes the server accessible only through the container's loopback interface.

Binding to `0.0.0.0` allows traffic to reach it through the container network interface.

## Q76. What happens when you increase Uvicorn worker count?

**Answer:**

Each worker is a separate process with its own memory and connection pools.

Increasing workers can improve concurrency, but it can also increase memory consumption and database connection usage.

## Q77. What is the difference between liveness and readiness checks?

**Answer:**

- Liveness indicates whether the application process is alive.
- Readiness indicates whether the instance is ready to receive traffic.

A temporary database outage should not automatically cause repeated application restarts through an overly aggressive liveness check.

## Q78. Why should containers run as non-root users?

**Answer:**

It follows the principle of least privilege.

If an attacker compromises the application, running as a non-root user limits the potential impact.

## Q79. Why should application logs go to stdout and stderr in containers?

**Answer:**

Container platforms can capture and forward standard output and error streams to centralized logging systems.

This avoids relying on ephemeral container filesystems.

## Q80. What is graceful shutdown?

**Answer:**

Graceful shutdown allows an application to stop accepting new requests, finish active work within a configured timeout, and clean up resources before termination.

---

# Part L: Senior-Level Production Scenarios

## Q81. API latency suddenly increases, but CPU usage remains low. What would you investigate?

**Answer:**

I would investigate I/O bottlenecks:

- Database query latency.
- Connection pool exhaustion.
- External API response times.
- Network delays.
- Lock contention.
- Slow Redis operations.

Low CPU usage does not necessarily mean the application is healthy.

## Q82. Database CPU usage is high, but API request volume has not changed. What would you investigate?

**Answer:**

I would inspect query execution plans, slow queries, missing indexes, inefficient joins, table scans, and recent schema or data changes.

I would also check whether an application deployment changed query patterns.

## Q83. A service starts returning duplicate payment requests after a deployment. What would you investigate?

**Answer:**

I would investigate retry behavior, task redelivery, idempotency handling, deployment shutdown behavior, and database transaction boundaries.

I would ensure that payment operations use stable idempotency keys and that webhook processing is also idempotent.

## Q84. A background queue is healthy, but tasks are taking longer than usual. What would you investigate?

**Answer:**

I would compare task execution time, worker resource utilization, database latency, external API latency, and downstream rate limits.

I would also check whether recent deployments introduced additional processing.

## Q85. A new deployment causes some API requests to fail while others succeed. What would you investigate?

**Answer:**

I would check whether multiple application versions are running, whether database migrations are backward-compatible, and whether requests are routed to inconsistent instances.

I would also inspect load balancer health and deployment logs.

## Q86. A Redis outage causes PostgreSQL load to increase dramatically. Why?

**Answer:**

The application may be falling back to the database for every cache miss.

I would introduce concurrency controls, request coalescing, rate limits, and controlled fallback behavior.

The database must be protected during cache outages.

## Q87. An endpoint works correctly with one worker but fails with four workers. What is the likely issue?

**Answer:**

I would investigate process-local state, global variables, in-memory caches, local locks, and assumptions about shared memory.

I would also check whether connection pools are multiplied by the worker count.

## Q88. A client reports that an order was created twice even though the frontend sent only one request. What would you investigate?

**Answer:**

I would check proxy retries, client retries, network timeouts, task redelivery, and duplicate event processing.

I would implement idempotency at the API and business-operation levels rather than relying on the frontend to send requests only once.

## Q89. How would you investigate a sudden increase in HTTP 500 errors?

**Answer:**

I would:

1. Check error-rate metrics.
2. Correlate failures with recent deployments.
3. Inspect structured logs and stack traces.
4. Review database and external service health.
5. Examine distributed traces.
6. Identify whether failures are isolated or widespread.

I would prioritize restoring service before conducting a full root-cause investigation.

## Q90. How would you improve an API that is slow only during peak traffic?

**Answer:**

I would investigate concurrency-related bottlenecks:

- Database connection pools.
- External API connection limits.
- CPU and memory saturation.
- Worker counts.
- Queue backlogs.
- Lock contention.
- Cache hit ratios.

I would use load testing to identify the bottleneck and optimize the limiting resource rather than simply increasing the number of workers.

---

**Chapter 28 completed.**

**Next Chapter: Chapter 29 – Backend Architecture & System Design Scenarios.**

This chapter will focus on designing practical backend systems, explaining component interactions, identifying bottlenecks, and making architectural trade-offs.
