# Senior Python Developer Interview Handbook

# Chapter 4: Advanced Python – Practical Development Scenarios

This chapter focuses on problems that developers encounter while building, maintaining, debugging, and scaling Python backend applications. The focus is not on memorizing Python definitions but on understanding **why a particular implementation behaves unexpectedly and how to make design decisions in real applications**.

---

## Question 43. You have a function that calls three different services and combines their responses. Over time, this function has become difficult to maintain because it contains multiple conditions, retries, logging, and error handling. How would you refactor it?

### Ideal Interview Answer

I would first separate the responsibilities instead of trying to solve the complexity by introducing more conditions.

I would keep the orchestration logic in one function or service, while extracting individual service calls, retry handling, validation, and response transformation into separate components where appropriate.

The orchestration layer should primarily define the execution flow: which services need to be called, how their responses are combined, and what should happen if one of them fails.

I would also avoid introducing abstractions unnecessarily. If the logic is only used in one place and is straightforward, smaller functions may be sufficient. If different implementations are expected or dependencies need to be independently tested, interfaces or injected components would make sense.

The goal is to make the flow easier to understand, test, and modify without making the codebase unnecessarily complicated.

### Code Example

Before refactoring:

```
def get_customer_data(customer_id):
    # Fetch customer
    # Fetch orders
    # Fetch payment details
    # Handle exceptions
    # Retry requests
    # Transform responses
    # Log everything
    ...
```

A better structure:

```
class CustomerService:

    def __init__(
        self,
        customer_client,
        order_client,
        payment_client,
    ):
        self.customer_client = customer_client
        self.order_client = order_client
        self.payment_client = payment_client

    def get_customer_data(self, customer_id):
        customer = self.customer_client.get_customer(customer_id)
        orders = self.order_client.get_orders(customer_id)
        payments = self.payment_client.get_payments(customer_id)

        return {
            "customer": customer,
            "orders": orders,
            "payments": payments,
        }
```

The clients can independently handle HTTP communication, timeouts, retries, and client-specific errors.

---

## Question 44. You are working on a Python service where the same business logic is used by multiple API endpoints. One endpoint receives data from HTTP, while another is triggered by a background job. How would you structure the code to avoid duplication?

### Ideal Interview Answer

I would avoid placing business logic directly inside API endpoint functions.

Instead, I would move the business logic into a service layer that can be invoked independently of the HTTP request. The API endpoint would handle request validation, authentication, and HTTP-specific concerns, then call the service.

The background job would invoke the same service without depending on FastAPI request objects or HTTP-specific functionality.

This separation prevents business logic from being tightly coupled to the API layer and allows the same functionality to be reused by APIs, scheduled jobs, CLI commands, and event consumers.

### Code Example

```
class OrderService:

    def create_order(self, customer_id, items):
        # Business logic
        # Validate inventory
        # Calculate order
        # Persist order
        return {"order_id": 101}
```

API layer:

```
@app.post("/orders")
def create_order(payload: OrderRequest):
    return order_service.create_order(
        customer_id=payload.customer_id,
        items=payload.items,
    )
```

Background job:

```
def process_order_job(customer_id, items):
    return order_service.create_order(
        customer_id=customer_id,
        items=items,
    )
```

The service should not depend on `Request`, HTTP response objects, or FastAPI-specific constructs unless there is a genuine requirement.

---

# Chapter 5: FastAPI – Practical Backend Development Scenarios

This chapter focuses on how FastAPI is used in real backend applications, including API design, request handling, scalability, maintainability, and production-level decisions.

The questions are scenario-oriented. The interviewer should be able to assess whether the candidate understands the framework beyond writing endpoint syntax.

---

## Question 45. You have developed a FastAPI application where business logic, database operations, validation, and response formatting are all implemented inside the API endpoint. As the application grows, how would you restructure it?

### Ideal Interview Answer

I would separate the application into layers based on responsibility.

The API layer would handle HTTP-specific concerns such as request validation, response formatting, status codes, and dependency injection. The service layer would contain business logic, while the repository layer would handle database interactions.

I would also separate external integrations, such as third-party API calls, into dedicated clients rather than implementing them directly inside the service or endpoint.

This separation makes the application easier to test and maintain. It also allows business logic to be reused by other entry points, such as background jobs or scheduled tasks, without depending on FastAPI.

However, I wouldn't introduce layers mechanically for every endpoint. For simple operations, excessive abstraction can make the code harder to navigate. I would use abstractions where they provide meaningful separation, reuse, or testability.

### Code Example

A typical structure could be:

```
app/
├── api/
│   └── routes/
│       └── users.py
├── services/
│   └── user_service.py
├── repositories/
│   └── user_repository.py
├── schemas/
│   └── user.py
├── models/
│   └── user.py
└── main.py
```

**Responsibilities:**

- `routes`: HTTP request and response handling.
- `services`: Business logic and orchestration.
- `repositories`: Database operations.
- `schemas`: Request and response validation.
- `models`: Database models.

---

## Question 46. Your FastAPI application is receiving requests, but some endpoints are becoming difficult to maintain because they contain multiple dependencies, validations, and business rules. How would you make the endpoint cleaner without losing control over the execution flow?

### Ideal Interview Answer

I would keep the endpoint focused on handling the HTTP request and delegating the actual work.

FastAPI's dependency injection can be used to provide authentication, database sessions, reusable validations, configuration, and service instances. However, I would avoid putting complex business logic inside dependencies because dependencies should primarily handle reusable setup, access control, and context provisioning.

The endpoint should orchestrate the HTTP interaction, while the service should handle business decisions.

I would also avoid creating too many nested dependencies, because an overly complex dependency graph can make execution difficult to understand and debug.

### Code Example

Instead of:

```
@app.post("/orders")
def create_order(payload: OrderRequest):
    db = Database()
    user = authenticate_user()
    validate_inventory(payload)
    calculate_price(payload)
    save_order(db, payload)
    send_notification()
    ...
```

A cleaner approach:

```
@app.post("/orders")
def create_order(
    payload: OrderRequest,
    service: OrderService = Depends(get_order_service),
    current_user: User = Depends(get_current_user),
):
    return service.create_order(
        payload=payload,
        user=current_user,
    )
```

The endpoint remains responsible for HTTP interaction, while the service owns the business operation.

---

## Question 47. Your FastAPI application has several endpoints that call the same third-party API. Each endpoint independently creates an HTTP client. What problems can this cause, and how would you improve it?

### Ideal Interview Answer

Creating a new HTTP client for every request can prevent effective connection reuse and increase connection establishment overhead. It may also lead to inefficient resource management and excessive socket usage.

I would use a reusable HTTP client, such as `httpx.AsyncClient`, with an appropriate lifecycle managed at the application level.

The client should be created during application startup and closed during application shutdown. This allows connection pooling and reuse across requests.

I would also configure connection limits, timeouts, and appropriate error handling based on the expected traffic and behavior of the external service.

However, I would avoid sharing an HTTP client across processes or assuming that a client initialized in one worker is shared with other workers. Each worker process has its own application lifecycle and resources.

### Code Example

```
from contextlib import asynccontextmanager

import httpx
from fastapi import FastAPI


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.http_client = httpx.AsyncClient(
        timeout=10.0,
        limits=httpx.Limits(
            max_connections=100,
            max_keepalive_connections=20,
        ),
    )

    yield

    await app.state.http_client.aclose()


app = FastAPI(lifespan=lifespan)
```

A service can access the shared client through a dependency.

```
from fastapi import Request


def get_http_client(request: Request) -> httpx.AsyncClient:
    return request.app.state.http_client
```

---

## Question 48. Your FastAPI application is deployed in production. An endpoint occasionally takes 30 seconds to complete, but most requests complete within 200 milliseconds. How would you investigate the issue?

### Ideal Interview Answer

I would first avoid assuming that the problem is in FastAPI itself. I would investigate the entire request path.

I would collect request latency metrics and identify whether the delay occurs in database operations, external API calls, application processing, serialization, or network communication.

I would use structured logs and distributed tracing, if available, to correlate the request with individual operations. I would also inspect database query latency, connection pool utilization, external service response times, timeout behavior, and whether the request is waiting for locks or resources.

If the issue is caused by an external dependency, I would consider appropriate timeouts, retries for transient failures, circuit breakers, caching, or moving non-critical work to asynchronous processing.

If the issue is caused by inefficient queries, I would investigate query plans, indexing, and database access patterns.

The goal is to identify the bottleneck using evidence rather than optimizing the wrong component.

### Explanation

A request could have the following execution breakdown:

| Operation              |      Time |
| ---------------------- | --------: |
| Request processing     |     10 ms |
| Database query         |     50 ms |
| External API           | 29,000 ms |
| Response serialization |     10 ms |
| Total                  | 29,070 ms |

The API itself may not be the bottleneck. The external service could be responsible for most of the latency.

---

## Question 49. You have an endpoint that performs a time-consuming operation. Some developers implement it using `async def`, but the operation still blocks other requests. Why can this happen?

### Ideal Interview Answer

Declaring a function as `async` does not automatically make its operations non-blocking.

An asynchronous function only allows cooperative scheduling when it reaches an awaitable operation that yields control to the event loop.

If an async endpoint performs blocking operations such as synchronous database calls, blocking HTTP requests, `time.sleep()`, or CPU-intensive processing, it can block the event loop and delay other requests handled by that worker.

For I/O-bound operations, I would use asynchronous libraries wherever possible. If a blocking library cannot be replaced, I would isolate the blocking work using a thread pool or an appropriate execution mechanism.

For CPU-intensive tasks, I would consider a separate process or worker system rather than running the computation directly inside the event loop.

### Code Example

Blocking code:

```
import time

@app.get("/report")
async def generate_report():
    time.sleep(10)
    return {"status": "completed"}
```

This blocks the event loop while sleeping.

Non-blocking alternative for an asynchronous delay:

```
import asyncio

@app.get("/report")
async def generate_report():
    await asyncio.sleep(10)
    return {"status": "completed"}
```

For actual work, the solution depends on whether it is I/O-bound or CPU-bound. Replacing `time.sleep()` with `asyncio.sleep()` is illustrative, not a real solution for a blocking dependency.

---

## Question 50. Your FastAPI application needs to support several versions of an API because existing clients cannot immediately migrate to the new response structure. How would you handle API versioning?

### Ideal Interview Answer

I would introduce API versioning to maintain backward compatibility while allowing new functionality and response structures to evolve.

For most REST APIs, I prefer URL-based versioning, such as `/api/v1/users` and `/api/v2/users`, because it is explicit, easy to understand, and straightforward to manage in routing and documentation.

I would keep version-specific request and response schemas where necessary, while trying to reuse the underlying business logic and services.

I would avoid duplicating the entire application for each version. Instead, version-specific endpoints should adapt requests and responses to the shared business functionality where possible.

I would also define a deprecation strategy, including communication, monitoring usage of older versions, and eventually removing them after the agreed migration period.

### Code Example

```
from fastapi import APIRouter, FastAPI

app = FastAPI()

v1_router = APIRouter(prefix="/api/v1")
v2_router = APIRouter(prefix="/api/v2")


@v1_router.get("/users")
def get_users_v1():
    return {"users": []}


@v2_router.get("/users")
def get_users_v2():
    return {
        "data": [],
        "metadata": {},
    }


app.include_router(v1_router)
app.include_router(v2_router)
```

---

## Question 51. Your API receives a request containing a large payload. The request validation and processing are consuming significant resources. How would you prevent this from affecting the entire application?

### Ideal Interview Answer

I would handle this at multiple levels.

First, I would enforce request size limits at the reverse proxy or gateway level, and also ensure that the application has appropriate safeguards. I wouldn't rely only on Pydantic validation because the payload must be received and parsed before many validation checks can occur.

Second, I would validate the payload structure and reject unnecessary or invalid data early.

Third, I would evaluate whether the endpoint should process the payload synchronously. If the payload represents a large file or a lengthy operation, I would consider streaming, direct object-storage uploads, or asynchronous processing.

I would also monitor request sizes, processing time, memory usage, and failure rates to identify abusive or inefficient request patterns.

For large uploads, I would avoid loading the entire file into memory unnecessarily.

---

## Question 52. You need to implement an endpoint that returns a large number of records. Returning the entire dataset is causing high memory usage and slow responses. How would you redesign the API?

### Ideal Interview Answer

I would avoid returning the entire dataset in a single response.

I would introduce pagination, preferably cursor-based pagination for large datasets or datasets that change frequently. Offset-based pagination may be sufficient for smaller datasets or simpler use cases, but it can become inefficient when offsets are large and may produce inconsistent results when records are inserted or deleted during pagination.

I would also ensure that the database query retrieves only the required records and columns.

If the use case requires exporting a very large dataset, I would consider a streaming response or an asynchronous export workflow instead of loading all records into memory and returning them at once.

The approach would depend on whether the client needs interactive pagination or a complete export.

### Explanation

**Offset-based pagination:**

```
GET /users?limit=100&offset=0
GET /users?limit=100&offset=100
GET /users?limit=100&offset=200
```

**Cursor-based pagination:**

```
GET /users?limit=100

GET /users?limit=100&cursor=eyJpZCI6MTAwfQ
```

Cursor-based pagination is often more suitable for large datasets, particularly when records are frequently inserted.

---

## Question 53. You are developing a FastAPI application where some endpoints are used by internal services and others are exposed to external clients. How would you manage API behavior and access differently?

### Ideal Interview Answer

I would distinguish the endpoints based on their security, reliability, and contract requirements rather than assuming that internal APIs are automatically safe.

Internal APIs may use service-to-service authentication, such as OAuth2 client credentials, signed tokens, or other identity mechanisms depending on the architecture. External APIs may additionally require user authentication, authorization, rate limiting, stricter input validation, and protections against abuse.

I would avoid duplicating business logic between internal and external endpoints. Both should call the same service layer when they perform the same business operation.

I would also define separate access policies, logging, monitoring, and potentially separate network exposure for internal and external endpoints.

Being internal should not be treated as a substitute for authentication and authorization.

---

## Question 54. Your FastAPI application is running multiple worker processes. You have implemented a global dictionary to store information about active users. However, users are sometimes missing from the dictionary when requests are handled by different workers. Why does this happen, and how would you solve it?

### Ideal Interview Answer

Each worker process has its own memory space. A global dictionary in one worker is not shared with the other worker processes.

If a request is handled by worker A, the dictionary is updated in worker A's memory. A subsequent request handled by worker B may not see that update because worker B maintains its own copy.

This is also problematic when the application is deployed across multiple instances.

If the state needs to be shared across workers or application instances, I would store it in a shared system such as Redis or a database, depending on the use case.

I would keep in-process memory for data that is intentionally local to a worker, such as a reusable HTTP client, local configuration, or a worker-specific cache that does not need synchronization.

### Explanation

```
                 Load Balancer
                      |
            ---------------------
            |         |         |
         Worker 1  Worker 2  Worker 3
            |         |         |
         Dict A    Dict B    Dict C
```

These dictionaries are independent.

A shared store:

```
                 Load Balancer
                      |
            ---------------------
            |         |         |
         Worker 1  Worker 2  Worker 3
            |         |         |
            -------- Redis --------
```

---

## Question 55. Your FastAPI application has an endpoint that sometimes returns an error after the database operation succeeds. The client retries the request, resulting in duplicate records. How would you prevent this?

### Ideal Interview Answer

I would implement idempotency for operations where duplicate execution is not acceptable.

The client would send an idempotency key with the request. The backend would store that key along with the operation's status and, where appropriate, the resulting response.

When a request arrives with an existing key, the backend should determine whether the operation has already completed, is still in progress, or failed in a way that allows safe retry.

The idempotency record and the business operation should be coordinated carefully, ideally using a database transaction when both are stored in the same database.

I would also ensure that the key is associated with the relevant user or client and that the same key cannot be reused for a completely different request payload without appropriate validation.

This is particularly important for payment, order creation, and other operations where retries can produce unintended side effects.

### Explanation

```
Client Request
    |
    | Idempotency-Key: abc-123
    |
    v
Backend
    |
    | Check key
    |
    +---- Already Completed ----> Return Stored Result
    |
    +---- New Key -------------> Process Operation
```

An idempotency key alone is not enough. Its persistence, concurrency handling, and association with the business operation must be designed correctly.

---

These questions are designed to evaluate **real FastAPI development experience, application design decisions, debugging ability, scalability awareness, and backend engineering judgment** rather than merely the ability to write endpoint syntax.

**Next topic in the sequence: Async Programming in Python (practical, concurrency, event loop, blocking behavior, task management, and real backend scenarios).**
