# Chapter 9: FastAPI Fundamentals (Advanced) – Scenario-Based Interview Questions

## Q1. An Endpoint Works, but FastAPI Is Not Running the Function Asynchronously

You are reviewing the following endpoint:

```
from fastapi import FastAPI

app = FastAPI()

@app.get("/users")
def get_users():
    return fetch_users_from_database()
```

The endpoint performs database operations and external API calls. The developer changes `def` to `async def` to improve performance:

```
@app.get("/users")
async def get_users():
    return fetch_users_from_database()
```

However, performance becomes worse under concurrent requests.

### What is wrong, and how would you fix it?

### Ideal Interview Answer

Changing `def` to `async def` does not automatically make the function asynchronous.

FastAPI handles endpoint execution differently depending on whether the endpoint is synchronous or asynchronous.

- A synchronous endpoint (`def`) is executed in a thread pool by FastAPI.
- An asynchronous endpoint (`async def`) is executed directly on the event loop.
- If an asynchronous endpoint calls a blocking function, the event loop can become blocked.

In this case, `fetch_users_from_database()` is a blocking function. Calling it directly from `async def` blocks the event loop.

**Solution 1: Use an asynchronous implementation**

If the database library supports asynchronous operations, use it.

```
@app.get("/users")
async def get_users():
    return await fetch_users_from_database()
```

Here, `fetch_users_from_database()` must be an async function that returns an awaitable.

**Solution 2: Keep the endpoint synchronous**

If the database library is synchronous, keeping the endpoint synchronous allows FastAPI to execute it in its thread pool.

```
@app.get("/users")
def get_users():
    return fetch_users_from_database()
```

**Solution 3: Offload blocking work**

If the endpoint must remain asynchronous, blocking operations can be offloaded to a thread.

```
import asyncio

@app.get("/users")
async def get_users():
    return await asyncio.to_thread(fetch_users_from_database)
```

I would prefer a fully asynchronous database implementation for an async-heavy application, or a synchronous endpoint when using synchronous libraries, rather than mixing blocking operations into the event loop.

---

## Q2. An Endpoint Returns a Response, but the Response Structure Is Inconsistent

A developer creates the following endpoint:

```
@app.get("/users/{user_id}")
async def get_user(user_id: int):
    user = await repository.get_user(user_id)

    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "password": user.password
    }
```

The endpoint sometimes returns unexpected fields, and developers accidentally expose sensitive information.

### How would you improve this endpoint?

### Ideal Interview Answer

I would use a Pydantic response model to define the expected response structure.

The response model provides:

- Response validation.
- Response serialization.
- Filtering of fields not included in the response model.
- Consistent API contracts.
- API documentation generation.

```
from pydantic import BaseModel
from fastapi import FastAPI

app = FastAPI()


class UserResponse(BaseModel):
    id: int
    name: str
    email: str


@app.get("/users/{user_id}", response_model=UserResponse)
async def get_user(user_id: int):
    user = await repository.get_user(user_id)

    return user
```

Even if the repository returns an object containing a password or other internal fields, FastAPI serializes the response according to the defined response model.

I would also maintain separate models for request payloads, internal database entities and response payloads instead of reusing a single model everywhere.

---

## Q3. An Endpoint Depends on Multiple Services, but Testing Becomes Difficult

Consider this endpoint:

```
@app.get("/orders/{order_id}")
async def get_order(order_id: int):
    db = Database()
    payment_service = PaymentService()
    notification_service = NotificationService()

    order = await db.get_order(order_id)
    payment = await payment_service.get_payment(order_id)
    notification = await notification_service.get_status(order_id)

    return {
        "order": order,
        "payment": payment,
        "notification": notification
    }
```

Developers find it difficult to test the endpoint because every test requires actual database, payment and notification service implementations.

### How would you redesign this endpoint?

### Ideal Interview Answer

I would use FastAPI's dependency injection system to inject dependencies instead of creating them directly inside the endpoint.

This improves:

- Testability.
- Separation of concerns.
- Maintainability.
- Dependency management.
- Reusability.

```
from fastapi import Depends, FastAPI

app = FastAPI()


def get_database():
    return Database()


def get_payment_service():
    return PaymentService()


def get_notification_service():
    return NotificationService()


@app.get("/orders/{order_id}")
async def get_order(
    order_id: int,
    db=Depends(get_database),
    payment_service=Depends(get_payment_service),
    notification_service=Depends(get_notification_service)
):
    order = await db.get_order(order_id)
    payment = await payment_service.get_payment(order_id)
    notification = await notification_service.get_status(order_id)

    return {
        "order": order,
        "payment": payment,
        "notification": notification
    }
```

During testing, I can override these dependencies with mock implementations using `app.dependency_overrides`.

```
app.dependency_overrides[get_database] = lambda: MockDatabase()
```

This allows the endpoint to be tested without connecting to actual external services.

---

## Q4. Multiple Endpoints Repeatedly Execute the Same Dependency

Consider the following endpoints:

```
@app.get("/profile")
async def get_profile(user=Depends(get_current_user)):
    return user


@app.get("/orders")
async def get_orders(user=Depends(get_current_user)):
    return await order_service.get_orders(user.id)


@app.get("/dashboard")
async def get_dashboard(user=Depends(get_current_user)):
    return await dashboard_service.get_dashboard(user.id)
```

`get_current_user()` performs token validation and database lookup.

During a single request, another nested dependency also calls `get_current_user()`. The function executes multiple times, causing unnecessary database queries.

### How does FastAPI handle this, and how would you optimize it?

### Ideal Interview Answer

FastAPI provides dependency caching within the scope of a single request.

By default, when the same dependency is used multiple times within a request, FastAPI reuses its result rather than executing it repeatedly.

For example:

```
async def get_current_user():
    # Validate token and retrieve user
    ...
```

If the same dependency is used in multiple places during a request, FastAPI normally caches the result.

```
@app.get("/dashboard")
async def get_dashboard(
    user=Depends(get_current_user),
    permissions=Depends(get_user_permissions)
):
    return {"user": user}
```

If `get_user_permissions()` internally depends on `get_current_user()`, FastAPI can reuse the previously resolved user.

However, caching is request-scoped and is not a global cache.

If I intentionally want the dependency to execute again, I can use:

```
Depends(get_current_user, use_cache=False)
```

I would generally keep dependency caching enabled for expensive dependencies such as authentication and database session resolution unless there is a specific reason to disable it.

---

## Q5. An Endpoint Has Too Many Parameters and Some Are Being Interpreted Incorrectly

Consider this endpoint:

```
@app.get("/products")
async def get_products(
    category: str,
    page: int,
    limit: int,
    search: str
):
    ...
```

A developer expects `category`, `page`, `limit`, and `search` to be query parameters, but some API requests are failing because clients are not providing all parameters.

### How would you make the endpoint more robust?

### Ideal Interview Answer

FastAPI automatically interprets simple scalar parameters in an endpoint as query parameters when they are not part of the path.

However, if parameters are required, FastAPI expects them to be provided.

I would explicitly define defaults, constraints and validation using `Query`.

```
from fastapi import Query

@app.get("/products")
async def get_products(
    category: str | None = None,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    search: str | None = Query(None, min_length=2, max_length=100)
):
    ...
```

This provides:

- Default values.
- Input validation.
- Minimum and maximum constraints.
- Better API documentation.

I would also avoid allowing unrestricted pagination limits because very large requests can negatively impact database performance.

---

## Q6. A Router Has Authentication, but Developers Forget to Apply It to New Endpoints

Consider the following application:

```
@app.get("/admin/users")
async def get_users():
    return await user_service.get_users()


@app.delete("/admin/users/{user_id}")
async def delete_user(user_id: int):
    return await user_service.delete_user(user_id)
```

Both endpoints require administrator authorization.

Developers repeatedly forget to add authorization checks when creating new endpoints.

### How would you enforce authentication at the router level?

### Ideal Interview Answer

I would use `APIRouter` and apply dependencies at the router level.

This ensures that every endpoint registered under that router automatically requires the configured dependency.

```
from fastapi import APIRouter, Depends

admin_router = APIRouter(
    prefix="/admin",
    dependencies=[Depends(require_admin)]
)


@admin_router.get("/users")
async def get_users():
    return await user_service.get_users()


@admin_router.delete("/users/{user_id}")
async def delete_user(user_id: int):
    return await user_service.delete_user(user_id)
```

Then register the router:

```
app.include_router(admin_router)
```

The `require_admin` dependency runs for every request to endpoints within this router.

This is useful for:

- Admin APIs.
- Internal APIs.
- Protected API groups.
- Tenant-specific API groups.
- APIs requiring common validation or authorization.

However, I would still ensure that the dependency is implemented correctly and that authorization checks are not bypassed in other application paths.

---

## Q7. An Endpoint Is Returning 404 for a Route That Exists

Consider the following code:

```
@app.get("/users/{user_id}")
async def get_user(user_id: int):
    return {"user_id": user_id}


@app.get("/users/me")
async def get_current_user():
    return {"user": "current"}
```

A request to `/users/me` returns a validation error instead of executing `get_current_user()`.

### What is happening, and how would you fix it?

### Ideal Interview Answer

The issue is route ordering.

FastAPI evaluates routes in the order they are registered.

The route:

```
/users/{user_id}
```

can match the path:

```
/users/me
```

FastAPI then attempts to convert `"me"` into an integer, resulting in a validation error.

I would register the more specific route before the dynamic route.

```
@app.get("/users/me")
async def get_current_user():
    return {"user": "current"}


@app.get("/users/{user_id}")
async def get_user(user_id: int):
    return {"user_id": user_id}
```

This ensures the static route is matched first.

Route ordering becomes particularly important when applications contain overlapping static and dynamic paths.

---

## Q8. A FastAPI Application Is Difficult to Maintain as It Grows

Initially, the application contains only a few endpoints:

```
from fastapi import FastAPI

app = FastAPI()


@app.get("/users")
async def get_users():
    ...


@app.get("/orders")
async def get_orders():
    ...


@app.get("/products")
async def get_products():
    ...
```

As the application grows, hundreds of endpoints are added, and the single file becomes difficult to maintain.

### How would you structure a larger FastAPI application?

### Ideal Interview Answer

I would organize the application by feature or domain rather than keeping all endpoints in a single file.

For example:

```
app/
├── main.py
├── api/
│   ├── routes/
│   │   ├── users.py
│   │   ├── orders.py
│   │   └── products.py
│   └── router.py
├── services/
│   ├── user_service.py
│   ├── order_service.py
│   └── product_service.py
├── repositories/
│   ├── user_repository.py
│   ├── order_repository.py
│   └── product_repository.py
├── models/
├── schemas/
├── dependencies/
├── middleware/
├── core/
└── tests/
```

### `api/routes/users.py`

```
from fastapi import APIRouter

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/")
async def get_users():
    ...


@router.get("/{user_id}")
async def get_user(user_id: int):
    ...
```

### `api/router.py`

```
from fastapi import APIRouter

from app.api.routes import users, orders, products

api_router = APIRouter()

api_router.include_router(users.router)
api_router.include_router(orders.router)
api_router.include_router(products.router)
```

### `main.py`

```
from fastapi import FastAPI
from app.api.router import api_router

app = FastAPI()

app.include_router(api_router, prefix="/api/v1")
```

This structure helps separate API routing, business logic, persistence, validation and infrastructure concerns.

I would avoid making the structure unnecessarily complicated for a small application, but for a growing backend, modular organization makes development, testing and maintenance easier.

---

**Chapter 9 completed.**

Next chapter: **Chapter 10 – Dependency Injection (Scenario-Based Interview Questions)**.

# Chapter 10: FastAPI Dependency Injection – Scenario-Based Interview Questions

## Q1. A Database Connection Is Created for Every Request, but It Is Never Properly Closed

Consider the following dependency:

```
def get_db():
    db = SessionLocal()
    return db
```

An endpoint uses it:

```
@app.get("/users")
async def get_users(db: Session = Depends(get_db)):
    return db.query(User).all()
```

Under production load, database connections gradually get exhausted.

### What is wrong, and how would you fix it?

### Ideal Interview Answer

The problem is that the database session is created but never closed.

A database session should have a clearly defined lifecycle. FastAPI supports dependencies using `yield`, which allows setup and cleanup logic.

```
from typing import Generator
from sqlalchemy.orm import Session

def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()
```

Endpoint:

```
@app.get("/users")
def get_users(db: Session = Depends(get_db)):
    return db.query(User).all()
```

FastAPI executes the dependency setup before the endpoint and executes the cleanup logic after the request's dependency lifecycle finishes.

The `finally` block ensures that the session is closed even if an exception occurs.

For asynchronous SQLAlchemy, I would use an asynchronous session and an asynchronous generator dependency.

```
async def get_db():
    async with AsyncSessionLocal() as session:
        yield session
```

The important point is that database sessions should not be shared globally across requests.

---

## Q2. Two Endpoints Use the Same Dependency, but the Dependency Executes Twice

Consider this code:

```
def get_current_user():
    print("Fetching user")
    return {"id": 1, "name": "John"}


def get_user_permissions(
    user=Depends(get_current_user)
):
    return ["read", "write"]


@app.get("/dashboard")
async def dashboard(
    user=Depends(get_current_user),
    permissions=Depends(get_user_permissions)
):
    return {
        "user": user,
        "permissions": permissions
    }
```

The developer expects `get_current_user()` to execute only once, but is unsure how FastAPI handles this.

### How does dependency caching work?

### Ideal Interview Answer

FastAPI provides request-scoped dependency caching.

By default, when the same dependency is required multiple times during a request, FastAPI reuses its result.

In this example:

- The endpoint directly depends on `get_current_user`.
- `get_user_permissions` also depends on `get_current_user`.
- FastAPI normally executes `get_current_user()` only once and reuses the cached result.

This avoids unnecessary database queries or repeated token validation.

If I want to disable caching for a particular dependency, I can use:

```
user=Depends(get_current_user, use_cache=False)
```

Dependency caching is limited to the dependency resolution of a request. It is not a global application cache.

---

## Q3. A Dependency Requires Another Dependency, Creating a Dependency Chain

Consider this requirement:

1. Validate the access token.
2. Retrieve the current user.
3. Check whether the user is active.
4. Verify whether the user has permission to access a resource.

How would you implement this using FastAPI dependency injection?

### Ideal Interview Answer

FastAPI supports nested dependencies, also called dependency chains.

One dependency can depend on another dependency. FastAPI resolves the dependency graph automatically.

```
from fastapi import Depends, HTTPException, status


async def get_current_user(token: str = Depends(oauth2_scheme)):
    payload = validate_token(token)

    user = await user_repository.get_by_id(payload["sub"])

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication"
        )

    return user


async def get_active_user(
    user=Depends(get_current_user)
):
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Inactive user"
        )

    return user


async def require_admin(
    user=Depends(get_active_user)
):
    if user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required"
        )

    return user
```

Endpoint:

```
@app.delete("/users/{user_id}")
async def delete_user(
    user_id: int,
    admin=Depends(require_admin)
):
    return await user_service.delete_user(user_id)
```

The dependency execution flow is:

```
Endpoint
   |
   v
require_admin()
   |
   v
get_active_user()
   |
   v
get_current_user()
   |
   v
Token Validation
   |
   v
User Retrieval
```

This approach separates authentication, account validation and authorization into reusable components.

---

## Q4. An Endpoint Needs a Dependency, but Unit Tests Should Use a Mock Implementation

Consider the following endpoint:

```
async def get_payment_service():
    return PaymentService()


@app.post("/payments")
async def create_payment(
    request: PaymentRequest,
    payment_service=Depends(get_payment_service)
):
    return await payment_service.process(request)
```

The developer wants to test the endpoint without calling the actual payment gateway.

### How would you override the dependency?

### Ideal Interview Answer

FastAPI provides `app.dependency_overrides`, which allows dependencies to be replaced during testing.

I would create a mock implementation and override the original dependency.

```
class MockPaymentService:
    async def process(self, request):
        return {
            "payment_id": "TEST123",
            "status": "success"
        }


def override_payment_service():
    return MockPaymentService()
```

Test:

```
from fastapi.testclient import TestClient

app.dependency_overrides[get_payment_service] = (
    override_payment_service
)

client = TestClient(app)


def test_create_payment():
    response = client.post(
        "/payments",
        json={"amount": 100}
    )

    assert response.status_code == 200
    assert response.json()["status"] == "success"
```

After testing, I would clear or restore the overrides to avoid affecting other tests.

```
app.dependency_overrides.clear()
```

This is useful when testing endpoints that depend on:

- Payment gateways.
- External APIs.
- Databases.
- Authentication services.
- Notification services.

It allows endpoint behavior to be tested independently of external infrastructure.

---

## Q5. A Dependency Performs Expensive Initialization for Every Request

Consider the following dependency:

```
def get_settings():
    return load_configuration_from_file()
```

Every endpoint depends on `get_settings()`.

The configuration file rarely changes, but the application reads it repeatedly.

### How would you optimize this?

### Ideal Interview Answer

If the configuration is application-wide and does not change during runtime, I would initialize it once and reuse it.

I would avoid performing expensive application-level initialization inside a request-scoped dependency.

For example:

```
from functools import lru_cache


@lru_cache
def get_settings():
    return load_configuration_from_file()
```

Then:

```
@app.get("/users")
async def get_users(
    settings=Depends(get_settings)
):
    ...
```

The `lru_cache` caches the result across requests.

An alternative is to initialize shared resources during application startup using FastAPI's lifespan mechanism and store them in application state.

**Important distinction:**

- FastAPI dependency caching: Normally scoped to a single request.
- `lru_cache`: Caches results across requests within the process.
- Application state: Stores resources associated with the application instance.

For configuration, process-wide caching is generally appropriate. For mutable request-specific data, it is not.

---

## Q6. A Database Session Is Accidentally Shared Across Multiple Requests

A developer creates a global database session:

```
db = SessionLocal()


@app.get("/users")
async def get_users():
    return db.query(User).all()
```

The application works during local testing but produces inconsistent behavior under concurrent requests.

### What is wrong, and how would you fix it?

### Ideal Interview Answer

A SQLAlchemy session represents a unit of work and maintains mutable transactional state.

A regular SQLAlchemy `Session` is not thread-safe and should not be shared across concurrent requests.

Sharing a global session can cause:

- Transaction interference.
- Unexpected state changes.
- Connection management issues.
- Concurrency-related bugs.

I would create a separate session for each request using a dependency.

```
def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


@app.get("/users")
def get_users(db: Session = Depends(get_db)):
    return db.query(User).all()
```

Each request gets its own session, and the session is closed after its dependency lifecycle finishes.

For asynchronous database access, I would use `AsyncSession` with an asynchronous session factory.

An `AsyncSession` should also not be shared across concurrent tasks. Each independently executing task should have its own session.

---

## Q7. A Dependency Is Used Only for Validation, but Its Return Value Is Not Required

Consider this endpoint:

```
@app.get("/reports")
async def get_reports(
    user=Depends(require_authenticated_user)
):
    return await report_service.get_reports()
```

The endpoint does not actually use the `user` variable. It only needs the authentication check to execute.

### How would you simplify this?

### Ideal Interview Answer

FastAPI allows dependencies to be declared at the endpoint level without assigning their return values to parameters.

I can use the `dependencies` argument of the route decorator.

```
@app.get(
    "/reports",
    dependencies=[Depends(require_authenticated_user)]
)
async def get_reports():
    return await report_service.get_reports()
```

This executes the dependency but does not pass its return value to the endpoint.

This is useful for:

- Authentication checks.
- Permission validation.
- Request-level validation.
- Audit checks.
- Other dependencies whose side effects or exceptions are important but whose return values are not needed.

If the endpoint needs the authenticated user object, I would continue injecting it as a parameter.

---

## Q8. A Dependency Requires Different Behavior Based on the Endpoint

Consider a backend with multiple endpoints:

- `/users`: Requires `users:read`.
- `/users/{id}`: Requires `users:read`.
- `/users/{id}` DELETE: Requires `users:delete`.

The developer creates separate authorization functions for every permission.

### How would you make authorization reusable?

### Ideal Interview Answer

I would create a dependency factory that accepts the required permission and returns a dependency.

This is an example of using a callable dependency or closure.

```
from fastapi import Depends, HTTPException


def require_permission(permission: str):

    async def checker(
        user=Depends(get_current_user)
    ):
        if permission not in user.permissions:
            raise HTTPException(
                status_code=403,
                detail="Insufficient permissions"
            )

        return user

    return checker
```

Usage:

```
@app.get("/users")
async def get_users(
    user=Depends(require_permission("users:read"))
):
    return await user_service.get_users()


@app.delete("/users/{user_id}")
async def delete_user(
    user_id: int,
    user=Depends(require_permission("users:delete"))
):
    return await user_service.delete_user(user_id)
```

This avoids duplicating authorization logic and makes it easier to introduce new permissions.

For larger applications, I would also consider a centralized permission model or policy-based authorization system.

---

## Q9. An Endpoint Has a Dependency That Uses a Blocking Function

Consider:

```
def get_external_data():
    return requests.get(
        "https://example.com/api/data"
    ).json()


@app.get("/data")
async def get_data(
    data=Depends(get_external_data)
):
    return data
```

The endpoint is asynchronous, but the dependency performs a blocking HTTP request.

### Does FastAPI automatically execute this dependency in a thread pool?

### Ideal Interview Answer

Yes, FastAPI handles synchronous dependencies differently from asynchronous dependencies.

- A synchronous dependency defined with `def` is normally executed in an external thread pool.
- An asynchronous dependency defined with `async def` is awaited directly on the event loop.

Therefore, the synchronous `get_external_data()` dependency does not normally block the event loop in the same way as calling the blocking function directly inside an async endpoint.

However, I would prefer an asynchronous HTTP client for an async application.

```
import httpx


async def get_external_data():
    async with httpx.AsyncClient(timeout=5.0) as client:
        response = await client.get(
            "https://example.com/api/data"
        )

        response.raise_for_status()

        return response.json()
```

This allows the event loop to handle other requests while waiting for the external service.

For production applications, I would also consider reusing an application-scoped HTTP client instead of creating a new client for every request.

---

## Q10. A Dependency Uses `yield`, but Cleanup Does Not Happen When Expected

Consider:

```
def get_resource():
    resource = create_resource()

    try:
        yield resource
    finally:
        resource.close()
```

An endpoint uses this dependency:

```
@app.get("/data")
async def get_data(resource=Depends(get_resource)):
    return resource.fetch()
```

The developer assumes that the resource will be closed immediately after the endpoint returns.

### Explain the lifecycle and important considerations.

### Ideal Interview Answer

A dependency using `yield` allows FastAPI to execute setup and cleanup logic around dependency usage.

The lifecycle is:

1. FastAPI executes the dependency until `yield`.
2. The yielded value is injected into the endpoint.
3. The endpoint executes.
4. FastAPI executes the dependency cleanup code according to the dependency scope and response lifecycle.

For a normal request-scoped dependency, cleanup generally happens after the response has been sent. This matters when the resource must remain available while the response is being generated or streamed.

For example, if a database session is required while generating a streaming response, closing it too early can cause failures.

FastAPI supports dependency scopes, including request and function scopes, for controlling cleanup timing where applicable.

For streaming responses, I would carefully manage the resource lifecycle and ensure that the resource remains open for as long as the streaming generator needs it.

I would also use context managers wherever possible because they provide a clear resource-management pattern.

---

**Chapter 10 completed.**

Next chapter: **Chapter 11 – FastAPI Request Lifecycle (Scenario-Based Interview Questions)**.

# Chapter 11: FastAPI Request Lifecycle – Scenario-Based Interview Questions

## Q1. An Endpoint Is Never Executed Even Though the Request Reaches the Application

Consider this endpoint:

```
@app.get("/users/{user_id}")
async def get_user(
    user_id: int,
    token: str = Depends(validate_token)
):
    return await user_service.get_user(user_id)
```

A client sends a request with an invalid token.

The developer expects the endpoint to execute and then perform authentication, but the endpoint is never reached.

### Why does this happen? Explain the request execution flow.

### Ideal Interview Answer

FastAPI resolves dependencies and validates request parameters before executing the endpoint function.

If a dependency raises an exception, FastAPI stops processing the request and returns the corresponding error response.

In this example:

1. The request reaches the ASGI application.
2. FastAPI identifies the matching route.
3. Request parameters are extracted and validated.
4. Dependencies are resolved.
5. `validate_token()` executes.
6. If token validation fails, an `HTTPException` is raised.
7. The endpoint function is not executed.
8. FastAPI generates the error response.

A simplified request lifecycle looks like this:

```
Incoming HTTP Request
        |
        v
ASGI Server (Uvicorn)
        |
        v
FastAPI Application
        |
        v
Middleware Execution
        |
        v
Route Matching
        |
        v
Request Parameter Validation
        |
        v
Dependency Resolution
        |
        v
Endpoint Execution
        |
        v
Response Validation / Serialization
        |
        v
Middleware Response Processing
        |
        v
HTTP Response
```

The actual lifecycle also includes exception handling, response generation and ASGI-level processing.

The important point is that dependencies are resolved before the endpoint executes. Authentication dependencies can therefore prevent unauthorized requests from reaching business logic.

---

## Q2. Middleware Executes Before the Endpoint, but a Dependency Executes Later

Consider:

```
@app.middleware("http")
async def request_middleware(request, call_next):
    print("Middleware: Before request")

    response = await call_next(request)

    print("Middleware: After request")

    return response


def get_current_user():
    print("Dependency: Authentication")
    return {"id": 1}


@app.get("/profile")
async def get_profile(user=Depends(get_current_user)):
    print("Endpoint: Profile")
    return user
```

The developer wants to understand the execution order.

### What will be printed, and why?

### Ideal Interview Answer

Middleware wraps request processing, while dependencies are resolved as part of route execution.

For a successful request, the output will generally be:

```
Middleware: Before request
Dependency: Authentication
Endpoint: Profile
Middleware: After request
```

The middleware executes before the route handler and resumes after the downstream request processing completes.

The dependency executes during FastAPI's route processing, before the endpoint function.

This distinction is important:

- Middleware is suitable for cross-cutting concerns such as request IDs, timing, CORS and security headers.
- Dependencies are suitable for endpoint-specific concerns such as authentication, authorization, database sessions and validation.

I would not put every business-level validation inside middleware because middleware operates at a broader request level.

---

## Q3. A Request Is Rejected by Validation, but the Developer Wants to Log the Invalid Payload

Consider:

```
class UserRequest(BaseModel):
    name: str
    age: int


@app.post("/users")
async def create_user(user: UserRequest):
    return await user_service.create(user)
```

A client sends:

```
{
    "name": "John",
    "age": "invalid"
}
```

The endpoint is never executed, so the developer's logging statement inside the endpoint does not run.

### How would you capture and log validation failures?

### Ideal Interview Answer

Request validation happens before endpoint execution. Therefore, logging inside the endpoint cannot capture validation failures.

I would register a custom exception handler for `RequestValidationError`.

```
import logging

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

app = FastAPI()

logger = logging.getLogger(__name__)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(
    request: Request,
    exc: RequestValidationError
):
    logger.warning(
        "Request validation failed",
        extra={
            "path": request.url.path,
            "method": request.method,
            "errors": exc.errors()
        }
    )

    return JSONResponse(
        status_code=422,
        content={
            "detail": "Request validation failed"
        }
    )
```

This captures validation failures centrally without duplicating logging logic across endpoints.

In production, I would avoid logging sensitive request values, passwords, access tokens or other confidential data.

---

## Q4. An Exception Raised Inside an Endpoint Is Not Caught by Middleware

Consider:

```
@app.middleware("http")
async def request_middleware(request, call_next):
    try:
        response = await call_next(request)
        return response
    except Exception:
        print("Something went wrong")
        raise
```

The developer expects every exception from the application to be caught here, but some exceptions are handled by FastAPI's internal exception handling mechanisms before reaching the middleware.

### Why can this happen?

### Ideal Interview Answer

FastAPI and Starlette have an internal middleware and exception-handling stack.

The user-defined middleware is not necessarily the outermost component of the entire application.

In Starlette, the middleware stack includes exception-handling layers. Depending on where an exception is raised and which handler processes it, the exception may be converted into an HTTP response before the user middleware receives it.

For example, an endpoint raising:

```
raise HTTPException(
    status_code=404,
    detail="User not found"
)
```

is normally converted into a response by FastAPI's exception handling.

Therefore, middleware should not be treated as the only place for application exception handling.

My approach would be:

- Use exception handlers for expected application exceptions.
- Use a centralized exception handler for unexpected exceptions.
- Use middleware for request/response-level processing.
- Use structured logging to capture errors consistently.

This provides better separation of responsibilities and avoids relying on middleware to catch every possible exception.

---

## Q5. A Streaming Endpoint Fails Because a Database Session Is Closed Too Early

Consider:

```
def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


@app.get("/export")
async def export_data(db=Depends(get_db)):
    async def generate():
        records = db.query(User).yield_per(100)

        for record in records:
            yield f"{record.id},{record.name}\n"

    return StreamingResponse(
        generate(),
        media_type="text/csv"
    )
```

The endpoint returns successfully, but the streaming response fails when the generator starts reading from the database.

### What is the problem, and how would you fix it?

### Ideal Interview Answer

The problem is the database session lifecycle.

A streaming response may continue generating its content after the endpoint function has returned.

With a function-scoped dependency, cleanup happens after the endpoint function finishes, which can be too early for a streaming generator that still needs the database session.

For a streaming response that depends on a database session, I would either:

1. Use an appropriate request-scoped dependency so the session remains available during response streaming.
2. Manage the session explicitly inside the generator so its lifecycle is tied to the streaming operation.

For example:

```
@app.get("/export")
async def export_data():

    def generate():
        db = SessionLocal()

        try:
            records = db.query(User).yield_per(100)

            for record in records:
                yield f"{record.id},{record.name}\n"

        finally:
            db.close()

    return StreamingResponse(
        generate(),
        media_type="text/csv"
    )
```

Here, the database session is opened when streaming begins and closed when streaming completes or is terminated.

For large exports, I would also consider pagination, chunked fetching and avoiding loading all records into memory.

---

## Q6. A Request Takes Too Long, and Developers Cannot Identify Where the Time Is Spent

A production endpoint performs:

1. Authentication.
2. Database lookup.
3. External API call.
4. Business logic.
5. Response serialization.

The total request time is 3 seconds, but the team does not know which stage is responsible.

### How would you measure request processing time?

### Ideal Interview Answer

I would implement request timing middleware to measure the total duration of each request.

```
import time
import logging

from fastapi import Request

logger = logging.getLogger(__name__)


@app.middleware("http")
async def timing_middleware(request: Request, call_next):

    start_time = time.perf_counter()

    response = await call_next(request)

    duration = time.perf_counter() - start_time

    logger.info(
        "Request completed",
        extra={
            "method": request.method,
            "path": request.url.path,
            "status_code": response.status_code,
            "duration_ms": round(duration * 1000, 2)
        }
    )

    response.headers["X-Process-Time"] = str(duration)

    return response
```

`time.perf_counter()` is appropriate for measuring elapsed time because it provides a high-resolution monotonic clock.

However, middleware only measures the overall downstream processing time. It does not automatically tell us how much time was spent in each individual stage.

For detailed analysis, I would add instrumentation around:

- Authentication and authorization.
- Database queries.
- External HTTP requests.
- Business operations.
- Serialization where relevant.

For production observability, distributed tracing can help identify latency across multiple services.

---

## Q7. A Request ID Is Generated in Middleware but Is Not Available in the Service Layer

Consider:

```
@app.middleware("http")
async def request_id_middleware(request, call_next):
    request_id = str(uuid.uuid4())

    request.state.request_id = request_id

    response = await call_next(request)

    response.headers["X-Request-ID"] = request_id

    return response
```

The developer wants to access the same request ID inside deeply nested service functions without passing it as a parameter everywhere.

### How would you implement this?

### Ideal Interview Answer

I would use Python's `contextvars` module to maintain request-specific context.

A context variable allows request-related information to be accessed across asynchronous function calls without explicitly passing it through every function.

```
import uuid
from contextvars import ContextVar

request_id_var = ContextVar(
    "request_id",
    default=None
)


@app.middleware("http")
async def request_id_middleware(request, call_next):

    request_id = str(uuid.uuid4())

    token = request_id_var.set(request_id)

    try:
        response = await call_next(request)

        response.headers["X-Request-ID"] = request_id

        return response

    finally:
        request_id_var.reset(token)
```

Now a service can access the request ID:

```
def process_order():
    request_id = request_id_var.get()

    logger.info(
        "Processing order",
        extra={"request_id": request_id}
    )
```

I would reset the context variable in the `finally` block to avoid leaking request-specific context.

For more complex applications, I would integrate this with structured logging and tracing.

---

## Q8. A Request Is Processed Successfully, but the Response Is Incorrect

Consider:

```
@app.get("/users/{user_id}")
async def get_user(user_id: int):
    user = await user_repository.get_user(user_id)

    return user
```

The repository returns a SQLAlchemy object, but serialization fails because the object contains unsupported or lazily loaded attributes.

### At which stage does this problem occur, and how would you prevent it?

### Ideal Interview Answer

The issue occurs during response serialization or response-model validation.

FastAPI converts the endpoint's returned value into an HTTP response. If the returned object cannot be serialized correctly, response generation can fail even though the endpoint's business logic completed successfully.

I would define an explicit response schema and convert the database object into that schema.

For example:

```
from pydantic import BaseModel, ConfigDict


class UserResponse(BaseModel):
    id: int
    name: str
    email: str

    model_config = ConfigDict(
        from_attributes=True
    )


@app.get(
    "/users/{user_id}",
    response_model=UserResponse
)
async def get_user(user_id: int):
    user = await user_repository.get_user(user_id)

    return UserResponse.model_validate(user)
```

I would also ensure that any required lazy-loaded relationships are loaded before the database session is closed.

Using explicit response schemas prevents accidental exposure of internal database fields and gives better control over API serialization.

---

## Q9. A Middleware Modifies the Response, but the Header Is Missing for Some Requests

Consider:

```
@app.middleware("http")
async def custom_header_middleware(request, call_next):
    response = await call_next(request)

    response.headers["X-Application"] = "MyBackend"

    return response
```

The header is present for normal API responses but missing when an unhandled exception occurs.

### Why can this happen, and how would you fix it?

### Ideal Interview Answer

When an unhandled exception occurs, `call_next()` can raise an exception instead of returning a response.

Therefore, the middleware never reaches the line that adds the header.

One approach is to use a `try/finally` structure for cleanup and logging, but it cannot add a header to a response that does not yet exist.

For headers that must be applied consistently, I would consider a custom outer ASGI middleware or configure the middleware stack appropriately so it wraps the exception-handling layer.

For example, Starlette provides `ServerErrorMiddleware` as part of its error-handling stack. Middleware ordering matters when deciding whether a custom middleware should process generated error responses.

I would also test the behavior for:

- Successful responses.
- Handled HTTP exceptions.
- Request validation failures.
- Unhandled server exceptions.

The key point is that middleware ordering determines which responses a middleware can observe and modify.

---

## Q10. A Client Disconnects While a Long-Running Request Is Being Processed

Consider an endpoint that performs a long-running operation:

```
@app.get("/generate-report")
async def generate_report():
    result = await report_service.generate()
    return result
```

The client closes the connection before the report generation completes.

The developer wants to understand whether the backend operation automatically stops.

### What happens, and how would you handle cancellation?

### Ideal Interview Answer

A client disconnect does not guarantee that all application work is automatically cancelled.

The behavior depends on the ASGI server, framework, middleware and the way the endpoint performs its work.

For long-running asynchronous operations, I would design cancellation handling explicitly.

```
import asyncio
import logging

logger = logging.getLogger(__name__)


@app.get("/generate-report")
async def generate_report():

    try:
        result = await report_service.generate()
        return result

    except asyncio.CancelledError:
        logger.info("Report request was cancelled")

        # Perform required cleanup here.

        raise
```

`CancelledError` should generally be re-raised after cleanup rather than swallowed.

For operations that must continue even if the client disconnects, such as report generation or large data processing, I would move the work to a durable background job system and return a job ID.

This separates the lifetime of the business operation from the lifetime of the HTTP connection.

---

**Chapter 11 completed.**

Next chapter: **Chapter 12 – FastAPI Middleware (Scenario-Based Interview Questions)**.

# Chapter 12: FastAPI Middleware – Scenario-Based Interview Questions

## Q1. You Need to Log Every Incoming Request and Outgoing Response

Your application has 50 endpoints. Each endpoint needs request logging, response status logging and execution-time tracking.

A developer adds logging code inside every endpoint, resulting in duplicated code.

### How would you implement centralized request/response logging?

### Ideal Interview Answer

I would implement HTTP middleware because logging is a cross-cutting concern that applies to all endpoints.

FastAPI middleware allows us to execute logic before and after request processing.

```
import time
import logging

from fastapi import FastAPI, Request

app = FastAPI()

logger = logging.getLogger(__name__)


@app.middleware("http")
async def logging_middleware(request: Request, call_next):

    start_time = time.perf_counter()

    logger.info(
        "Incoming request",
        extra={
            "method": request.method,
            "path": request.url.path
        }
    )

    response = await call_next(request)

    duration = time.perf_counter() - start_time

    logger.info(
        "Outgoing response",
        extra={
            "method": request.method,
            "path": request.url.path,
            "status_code": response.status_code,
            "duration_ms": round(duration * 1000, 2)
        }
    )

    return response
```

This provides centralized logging without modifying individual endpoints.

For production, I would also include:

- Request ID or correlation ID.
- Client information where appropriate.
- Structured logging.
- Exception logging.
- Sensitive-data filtering.

I would avoid logging passwords, authorization headers, tokens or sensitive request payloads.

---

## Q2. A Middleware Is Blocking the Event Loop

Consider:

```
@app.middleware("http")
async def auth_middleware(request, call_next):

    token = request.headers.get("Authorization")

    # Blocking database call
    user = validate_user_from_database(token)

    if not user:
        return JSONResponse(
            status_code=401,
            content={"detail": "Unauthorized"}
        )

    return await call_next(request)
```

Under concurrent traffic, the application becomes slow.

### What is wrong, and how would you fix it?

### Ideal Interview Answer

The problem is that the middleware is asynchronous, but it calls a synchronous blocking function.

The blocking database operation prevents the event loop from processing other requests efficiently.

I would prefer an asynchronous database operation:

```
@app.middleware("http")
async def auth_middleware(request, call_next):

    token = request.headers.get("Authorization")

    user = await validate_user_from_database(token)

    if not user:
        return JSONResponse(
            status_code=401,
            content={"detail": "Unauthorized"}
        )

    return await call_next(request)
```

Here, `validate_user_from_database()` must be genuinely asynchronous.

If I must use a synchronous function, I can offload it to a thread:

```
import asyncio

user = await asyncio.to_thread(
    validate_user_from_database,
    token
)
```

However, authentication and authorization are often better implemented as FastAPI dependencies because they can be applied selectively to endpoints and routers.

I would use middleware for global request processing rather than putting all business-level authentication logic into it.

---

## Q3. You Need to Add a Request ID to Every Request

Your production application has multiple services and hundreds of concurrent requests.

When an error occurs, developers cannot easily identify which log entries belong to the same request.

### How would you implement request ID propagation using middleware?

### Ideal Interview Answer

I would generate a unique request ID in middleware and propagate it through the request lifecycle.

I would also use `contextvars` so service and repository layers can access the ID without passing it through every function.

```
import uuid
from contextvars import ContextVar

from fastapi import Request

request_id_var = ContextVar(
    "request_id",
    default=None
)


@app.middleware("http")
async def request_id_middleware(request: Request, call_next):

    request_id = request.headers.get(
        "X-Request-ID"
    ) or str(uuid.uuid4())

    token = request_id_var.set(request_id)

    try:
        response = await call_next(request)

        response.headers["X-Request-ID"] = request_id

        return response

    finally:
        request_id_var.reset(token)
```

A service can access the request ID:

```
def process_order():
    request_id = request_id_var.get()

    logger.info(
        "Processing order",
        extra={"request_id": request_id}
    )
```

In production, I would validate incoming request IDs, apply reasonable length limits and avoid blindly trusting arbitrary client-provided identifiers.

I would also propagate correlation IDs to downstream services when required.

---

## Q4. CORS Is Configured, but the Browser Blocks API Requests

Your FastAPI backend works correctly when called through Postman.

However, requests from the frontend browser fail with a CORS error.

The developer assumes the backend endpoint is incorrect.

### What is happening, and how would you fix it?

### Ideal Interview Answer

CORS stands for Cross-Origin Resource Sharing.

Browsers enforce the same-origin policy. If a frontend application calls an API hosted on a different origin, the browser checks whether the backend allows that origin.

Postman does not enforce browser CORS restrictions, which explains why the same request may work in Postman.

I would configure CORS middleware.

```
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://frontend.example.com"
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=[
        "Authorization",
        "Content-Type"
    ]
)
```

For production, I would explicitly configure trusted frontend origins rather than allowing every origin.

I would also understand preflight requests.

For certain cross-origin requests, browsers first send an `OPTIONS` request to check whether the actual request is allowed.

The CORS middleware handles these preflight requests.

**Important:** CORS is a browser security mechanism, not an authentication or authorization mechanism. It does not prevent direct API calls from tools such as Postman or curl.

---

## Q5. You Need to Apply Different Middleware to Different API Groups

Your application contains:

- Public APIs.
- Admin APIs.
- Internal APIs.

All requests require request logging, but only admin APIs require additional audit tracking.

### Would you implement this using middleware or dependencies?

### Ideal Interview Answer

I would use application-level middleware for common functionality such as request logging and request ID generation.

For admin-specific behavior, I would generally prefer router-level dependencies.

Example:

```
from fastapi import APIRouter, Depends

admin_router = APIRouter(
    prefix="/admin",
    dependencies=[Depends(require_admin)]
)


@admin_router.get("/users")
async def get_users():
    return await user_service.get_users()


@admin_router.delete("/users/{user_id}")
async def delete_user(user_id: int):
    return await user_service.delete_user(user_id)
```

If admin audit tracking needs to wrap the entire HTTP request and response, I could use a separate ASGI application or custom middleware architecture.

However, for authorization and business-level checks, dependencies are generally more suitable.

My decision would depend on whether the requirement is:

- Global request processing: Middleware.
- Endpoint-specific validation or authorization: Dependencies.
- Feature-specific business behavior: Service layer.

---

## Q6. A Middleware Reads the Request Body, and the Endpoint Cannot Read It Again

Consider:

```
@app.middleware("http")
async def body_logging_middleware(request, call_next):

    body = await request.body()

    print(body)

    response = await call_next(request)

    return response
```

After introducing this middleware, some requests behave unexpectedly because the request body is consumed or unavailable to downstream processing.

### What is the issue, and how would you handle it?

### Ideal Interview Answer

The request body is received as an ASGI stream.

Reading the body at the middleware layer can interfere with downstream processing if the body stream is not handled correctly.

I would avoid reading request bodies in middleware unless there is a strong requirement.

If body inspection is necessary, I would carefully handle ASGI message replay or use an appropriate request-body handling mechanism.

I would also consider whether logging metadata is sufficient instead of logging the complete payload.

For example, logging request method, path, content type, content length and request ID is usually enough for operational troubleshooting.

Sensitive request bodies should not be logged indiscriminately.

---

## Q7. A Middleware Adds a Security Header, but It Is Missing from Error Responses

Consider:

```
@app.middleware("http")
async def security_middleware(request, call_next):

    response = await call_next(request)

    response.headers["X-Content-Type-Options"] = "nosniff"

    return response
```

The header is present in successful responses but missing when an unhandled server exception occurs.

### Why does this happen, and how would you fix it?

### Ideal Interview Answer

The issue is related to exception handling and middleware ordering.

If `call_next()` raises an unhandled exception, execution does not reach the line that adds the response header.

Also, Starlette's middleware stack determines which middleware can see responses generated by exception-handling components.

For security headers that must be present even on server-error responses, I would consider using a custom outer ASGI middleware or configuring the middleware stack so the security middleware wraps the relevant error-handling layer.

I would also test the headers for:

- Successful responses.
- 4xx responses.
- Request validation failures.
- Unhandled 500 responses.

For production applications, I would consider a consistent security-header policy covering headers such as:

- `X-Content-Type-Options`
- `Strict-Transport-Security`
- `Content-Security-Policy`
- `Referrer-Policy`

The exact configuration should depend on the application's deployment and browser-security requirements.

---

## Q8. You Need to Support Multiple Middleware Components

Your application requires:

1. Request ID generation.
2. CORS.
3. Request logging.
4. Security headers.
5. Response timing.

Developers add middleware in different places and observe unexpected execution order.

### How does middleware ordering work in FastAPI?

### Ideal Interview Answer

Middleware ordering matters because middleware components wrap one another.

In Starlette/FastAPI, middleware is constructed as a stack. Middleware added later using `add_middleware()` is placed closer to the application and executes later on the request path, while the outer middleware executes first.

On the response path, execution happens in reverse order.

For example, if middleware A is outermost and middleware B is inside it:

```
Request:
    A Before
        B Before
            Endpoint
        B After
    A After

Response:
    Travels back through B and then A
```

I would define middleware ordering deliberately, document dependencies between middleware components and test both request and response behavior.

For example, request ID generation should happen early enough that subsequent logging middleware can access the ID.

I would not assume that middleware order is irrelevant.

---

## Q9. A Middleware Needs to Return a Custom Response Without Calling the Endpoint

Consider:

```
@app.middleware("http")
async def maintenance_middleware(request, call_next):

    if maintenance_mode:
        ...

    return await call_next(request)
```

The application needs to temporarily block normal API traffic during maintenance.

### How would you implement this?

### Ideal Interview Answer

Middleware can short-circuit request processing by returning a response without calling `call_next()`.

```
from fastapi.responses import JSONResponse


@app.middleware("http")
async def maintenance_middleware(request, call_next):

    if maintenance_mode:
        return JSONResponse(
            status_code=503,
            content={
                "detail": "Service temporarily unavailable"
            },
            headers={
                "Retry-After": "300"
            }
        )

    return await call_next(request)
```

When maintenance mode is enabled, the endpoint and its dependencies are not executed.

I would generally exclude health-check endpoints or other operational endpoints if they must remain accessible during maintenance.

For a distributed production application, the maintenance flag should come from a reliable shared configuration source rather than an independent in-memory variable in each worker.

---

## Q10. A Middleware Performs a Database Query for Every Request

Consider:

```
@app.middleware("http")
async def tenant_middleware(request, call_next):

    tenant_id = request.headers.get("X-Tenant-ID")

    tenant = await tenant_repository.get_tenant(tenant_id)

    if not tenant:
        return JSONResponse(
            status_code=404,
            content={"detail": "Tenant not found"}
        )

    request.state.tenant = tenant

    return await call_next(request)
```

Every request now performs an additional database query, including endpoints that do not need tenant information.

### How would you improve this design?

### Ideal Interview Answer

I would first determine whether tenant validation is genuinely required for every endpoint.

If only certain API groups require tenant resolution, I would move this logic into a reusable dependency rather than executing it globally in middleware.

```
from fastapi import Depends, HTTPException, Request


async def get_current_tenant(
    request: Request
):
    tenant_id = request.headers.get("X-Tenant-ID")

    tenant = await tenant_repository.get_tenant(tenant_id)

    if not tenant:
        raise HTTPException(
            status_code=404,
            detail="Tenant not found"
        )

    return tenant
```

Then:

```
@app.get("/tenant/reports")
async def get_reports(
    tenant=Depends(get_current_tenant)
):
    return await report_service.get_reports(tenant.id)
```

This ensures tenant resolution happens only where required.

If tenant resolution is needed globally, I would consider caching tenant metadata with an appropriate invalidation strategy.

I would also validate tenant access against the authenticated user. A client-provided tenant ID alone must not be treated as proof that the user is authorized to access that tenant.

---

**Chapter 12 completed.**

Next chapter: **Chapter 13 – Authentication & Authorization (Scenario-Based Interview Questions)**.

# Chapter 13: Authentication & Authorization – Scenario-Based Interview Questions

## Q1. A User Can Access Protected APIs Without Providing an Access Token

Consider this endpoint:

```
@app.get("/profile")
async def get_profile():
    return {"name": "John"}
```

The application has implemented JWT authentication for some endpoints, but developers occasionally forget to add authentication dependencies to newly created endpoints.

### How would you enforce authentication consistently?

### Ideal Interview Answer

I would centralize authentication using reusable FastAPI dependencies.

For APIs that require authentication, I can apply the dependency at the router level.

```
from fastapi import APIRouter, Depends

protected_router = APIRouter(
    prefix="/api",
    dependencies=[Depends(get_current_user)]
)


@protected_router.get("/profile")
async def get_profile():
    return {"name": "John"}


@protected_router.get("/orders")
async def get_orders():
    return await order_service.get_orders()
```

The dependency validates the access token before the endpoint executes.

For endpoints that need the authenticated user's information, I would inject the dependency directly:

```
@protected_router.get("/profile")
async def get_profile(
    user=Depends(get_current_user)
):
    return {
        "id": user.id,
        "name": user.name
    }
```

This avoids duplicating authentication logic and reduces the possibility of accidentally exposing protected endpoints.

---

## Q2. A JWT Token Is Valid, but the User Has Already Logged Out

Your application uses JWT authentication.

A user logs out, but the previously issued access token remains valid until its expiration time. The user can still access protected endpoints using that token.

### Why does this happen, and how would you handle logout?

### Ideal Interview Answer

JWT access tokens are generally stateless.

Once issued, a token remains cryptographically valid until it expires unless the server implements an additional revocation mechanism.

Deleting the token from the frontend does not invalidate the token on the backend.

There are several approaches.

**Approach 1: Short-lived access tokens**

Use short expiration times for access tokens and longer-lived refresh tokens.

```
access_token = create_access_token(
    data={"sub": str(user.id)},
    expires_delta=timedelta(minutes=15)
)
```

This limits the period during which a stolen or logged-out access token can be reused.

**Approach 2: Token blacklist using Redis**

When a user logs out, store the token identifier (`jti`) in Redis until the token expires.

During authentication:

```
async def validate_token(token: str):

    payload = decode_and_verify_token(token)

    jti = payload.get("jti")

    if await redis_client.exists(f"blacklist:{jti}"):
        raise HTTPException(
            status_code=401,
            detail="Token revoked"
        )

    return payload
```

On logout:

```
await redis_client.set(
    f"blacklist:{jti}",
    "revoked",
    ex=remaining_token_lifetime
)
```

**Approach 3: Token versioning**

Maintain a token version or authentication version for each user. Increment it when the user logs out from all devices or when credentials are compromised.

The token's version must match the current user version.

For most production systems, I would use short-lived access tokens and refresh-token rotation, with revocation support where immediate invalidation is required.

---

## Q3. A User Changes Their Password, but Existing Tokens Continue Working

Consider this scenario:

1. A user logs in from three devices.
2. The user changes their password.
3. Tokens issued to all three devices remain valid.
4. The user expects all previous sessions to be invalidated.

### How would you implement this?

### Ideal Interview Answer

Changing the password does not automatically invalidate stateless JWTs.

I would implement a token-versioning or session-versioning mechanism.

For example, maintain an `auth_version` column in the users table.

When generating a token:

```
token_data = {
    "sub": str(user.id),
    "auth_version": user.auth_version
}
```

During authentication:

```
async def get_current_user(token: str):

    payload = decode_and_verify_token(token)

    user = await user_repository.get_by_id(
        payload["sub"]
    )

    if not user:
        raise HTTPException(
            status_code=401,
            detail="Invalid authentication"
        )

    if payload["auth_version"] != user.auth_version:
        raise HTTPException(
            status_code=401,
            detail="Session expired"
        )

    return user
```

When the password changes:

```
await user_repository.update_password(
    user.id,
    hashed_password
)

await user_repository.increment_auth_version(user.id)
```

All previously issued tokens now contain an outdated version and become invalid.

This approach is useful for:

- Password changes.
- Account compromise.
- Logout from all devices.
- Administrative session revocation.

The trade-off is that authentication requires checking the current version, which may involve a database or cache lookup.

---

## Q4. A User Can Access Another User's Order by Changing the Order ID

Consider:

```
@app.get("/orders/{order_id}")
async def get_order(
    order_id: int,
    user=Depends(get_current_user)
):
    return await order_repository.get_by_id(order_id)
```

User A can access User B's order by changing the `order_id` in the URL.

### What security vulnerability is present, and how would you fix it?

### Ideal Interview Answer

This is an authorization vulnerability commonly associated with Insecure Direct Object Reference (IDOR) and Broken Object Level Authorization (BOLA).

The application authenticates the user but does not verify whether that user is allowed to access the requested order.

Authentication answers:

**Who are you?**

Authorization answers:

**Are you allowed to access this resource?**

I would enforce ownership at the database query level.

```
@app.get("/orders/{order_id}")
async def get_order(
    order_id: int,
    user=Depends(get_current_user)
):
    order = await order_repository.get_user_order(
        order_id=order_id,
        user_id=user.id
    )

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    return order
```

Repository:

```
async def get_user_order(order_id: int, user_id: int):
    result = await db.execute(
        select(Order).where(
            Order.id == order_id,
            Order.user_id == user_id
        )
    )

    return result.scalar_one_or_none()
```

I would not rely only on frontend checks or URL identifiers.

Every resource access must be authorized on the backend.

---

## Q5. A User Has a Valid JWT but Can Access Admin APIs

Consider:

```
@app.delete("/admin/users/{user_id}")
async def delete_user(
    user=Depends(get_current_user)
):
    return await user_service.delete_user(user_id)
```

The application validates JWT tokens correctly, but any authenticated user can call the admin endpoint.

### How would you implement role-based authorization?

### Ideal Interview Answer

Authentication only confirms the user's identity. It does not establish whether the user has permission to perform an operation.

I would implement Role-Based Access Control (RBAC).

For example:

```
def require_role(required_role: str):

    async def checker(
        user=Depends(get_current_user)
    ):
        if user.role != required_role:
            raise HTTPException(
                status_code=403,
                detail="Permission denied"
            )

        return user

    return checker
```

Usage:

```
@app.delete("/admin/users/{user_id}")
async def delete_user(
    user_id: int,
    admin=Depends(require_role("admin"))
):
    return await user_service.delete_user(user_id)
```

For multiple roles:

```
def require_roles(*allowed_roles):

    async def checker(
        user=Depends(get_current_user)
    ):
        if user.role not in allowed_roles:
            raise HTTPException(
                status_code=403,
                detail="Insufficient permissions"
            )

        return user

    return checker
```

Usage:

```
@app.get("/reports")
async def get_reports(
    user=Depends(
        require_roles("admin", "manager")
    )
):
    return await report_service.get_reports()
```

For larger applications, I would consider permission-based authorization rather than relying only on roles.

For example, permissions such as `users:read`, `users:delete` and `orders:approve` provide more granular access control.

---

## Q6. A Refresh Token Is Reused After It Has Already Been Rotated

Your application uses access tokens and refresh tokens.

The flow is:

1. The user logs in and receives refresh token R1.
2. The user uses R1 to obtain access token A2 and refresh token R2.
3. An attacker obtains the old refresh token R1.
4. The attacker tries to use R1 again.

### How would you prevent refresh-token replay attacks?

### Ideal Interview Answer

I would implement refresh-token rotation with server-side tracking.

Every time a refresh token is used successfully:

1. Validate the refresh token.
2. Verify that it has not already been used or revoked.
3. Issue a new access token.
4. Issue a new refresh token.
5. Mark the old refresh token as consumed or revoked.

I would maintain refresh-token records in a database or Redis.

A refresh-token record could contain:

```
token_id
user_id
token_hash
expires_at
revoked_at
replaced_by_token_id
```

When R1 is exchanged for R2, R1 is marked as consumed.

If R1 is presented again, the server detects reuse.

Depending on the token-family design, I would revoke the entire refresh-token family and require the user to authenticate again.

I would also:

- Store refresh tokens securely.
- Use secure, HttpOnly, SameSite cookies when browser-based cookie authentication is appropriate.
- Apply CSRF protection when cookies are used for authentication.
- Keep refresh tokens separate from access tokens.
- Avoid storing raw refresh tokens in the database when a securely designed hash-based lookup is sufficient.

This approach makes refresh-token theft and reuse easier to detect.

---

## Q7. A JWT Is Accepted Even After Its Signature Is Modified

A developer decodes a JWT and reads its payload:

```
payload = jwt.decode(
    token,
    options={"verify_signature": False}
)
```

The developer assumes that decoding the token is enough to authenticate the user.

### What is wrong, and how would you implement JWT validation correctly?

### Ideal Interview Answer

A JWT is composed of three parts:

```
Header.Payload.Signature
```

The header and payload are Base64URL-encoded. They are not encrypted by default.

Anyone possessing the token can decode its payload.

Therefore, reading the payload without verifying the signature does not establish that the token is authentic.

I would validate:

- Signature.
- Allowed signing algorithm.
- Expiration (`exp`).
- Issued-at (`iat`) where applicable.
- Issuer (`iss`) where applicable.
- Audience (`aud`) where applicable.
- Required claims such as `sub`.

Example using PyJWT:

```
import jwt

def decode_token(token: str):

    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=["HS256"],
            issuer="my-auth-service",
            audience="my-api"
        )

        return payload

    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=401,
            detail="Token expired"
        )

    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=401,
            detail="Invalid token"
        )
```

I would never accept the algorithm specified by an untrusted token without enforcing the expected algorithm in the server configuration.

For asymmetric signing, such as RS256, I would verify tokens using the trusted public key.

---

## Q8. An API Uses JWT Authentication, but Tokens Are Being Exposed in Logs

A developer adds request logging:

```
logger.info(
    "Request headers: %s",
    request.headers
)
```

Production logs now contain authorization tokens.

### What is the risk, and how would you fix it?

### Ideal Interview Answer

Access tokens are credentials. Anyone who obtains a valid token may be able to impersonate the user until the token expires or is revoked.

Logging complete request headers can expose:

- Authorization tokens.
- Session cookies.
- API keys.
- Other sensitive information.

I would implement structured logging with explicit filtering.

```
SENSITIVE_HEADERS = {
    "authorization",
    "cookie",
    "set-cookie",
    "x-api-key"
}


def sanitize_headers(headers):

    return {
        key: (
            "[REDACTED]"
            if key.lower() in SENSITIVE_HEADERS
            else value
        )
        for key, value in headers.items()
    }
```

Usage:

```
logger.info(
    "Incoming request",
    extra={
        "headers": sanitize_headers(request.headers)
    }
)
```

I would also review existing log access controls and retention policies.

If tokens have already been exposed, I would treat them as compromised and revoke affected sessions where possible.

---

## Q9. A User Is Locked Out After Too Many Failed Login Attempts

Your application exposes a login endpoint:

```
@app.post("/login")
async def login(request: LoginRequest):
    return await auth_service.authenticate(
        request.email,
        request.password
    )
```

An attacker repeatedly tries different passwords against the same account.

### How would you protect the login endpoint?

### Ideal Interview Answer

I would implement multiple layers of protection.

**1. Rate limiting**

Limit the number of login attempts based on appropriate identifiers, such as IP address and account identity.

Redis can be used for distributed rate limiting across multiple application workers.

**2. Temporary account lockout or progressive delays**

Repeated failed attempts can trigger increasing delays or temporary restrictions.

I would avoid permanent account lockouts based solely on unauthenticated requests because attackers could abuse this to deny legitimate users access.

**3. Secure password hashing**

Passwords should be hashed using an appropriate password-hashing algorithm such as Argon2id, bcrypt or scrypt.

```
from pwdlib import PasswordHash

password_hash = PasswordHash.recommended()

hashed_password = password_hash.hash(password)

is_valid = password_hash.verify(
    submitted_password,
    hashed_password
)
```

**4. Generic authentication errors**

I would avoid revealing whether an email address exists.

For example:

```
{
    "detail": "Invalid email or password"
}
```

**5. Monitoring and alerting**

I would monitor repeated failures, suspicious IP addresses and unusual login patterns.

For sensitive applications, I would also consider multi-factor authentication.

---

## Q10. A JWT Contains User Permissions, but Permissions Change Frequently

Your application includes permissions in JWT claims:

```
{
    "sub": "123",
    "role": "manager",
    "permissions": [
        "users:read",
        "users:update"
    ]
}
```

An administrator removes `users:update` permission from the user.

However, the user can still update users using the existing token.

### Why does this happen, and how would you solve it?

### Ideal Interview Answer

JWT claims represent the information available when the token was issued.

If permissions change afterward, the existing token still contains the old permission set.

There are several approaches.

**Approach 1: Short-lived access tokens**

Keep access tokens short-lived so stale permissions remain valid only for a limited period.

**Approach 2: Retrieve current permissions**

Validate the token to identify the user, then retrieve current permissions from the database or Redis.

```
async def require_permission(permission: str):

    async def checker(
        user=Depends(get_current_user)
    ):
        permissions = await permission_service.get_permissions(
            user.id
        )

        if permission not in permissions:
            raise HTTPException(
                status_code=403,
                detail="Permission denied"
            )

        return user

    return checker
```

**Approach 3: Permission versioning**

Maintain a permission version for each user. Include that version in the JWT and compare it with the current version during authentication.

Whenever permissions change, increment the version.

For applications where permissions change frequently or access revocation must be immediate, I would prefer checking current permissions through a database or cache.

JWT claims can still contain basic identity information, but I would not blindly trust potentially outdated authorization claims.

---

**Chapter 13 completed.**

Next chapter: **Chapter 14 – Validation (FastAPI & Backend Validation Scenarios)**.

# Chapter 14: Validation – FastAPI & Backend Validation Scenarios

## Q1. Pydantic Validates the Request, but Invalid Business Data Is Still Accepted

Consider this request model:

```
from pydantic import BaseModel, EmailStr

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    age: int
```

The following request passes validation:

```
{
    "name": "John",
    "email": "john@example.com",
    "age": -10
}
```

However, negative age is invalid according to business requirements.

### What is wrong, and how would you fix it?

### Ideal Interview Answer

Pydantic validates the structure and constraints explicitly defined in the model. It does not automatically understand business rules.

I would add field-level validation constraints.

```
from pydantic import BaseModel, EmailStr, Field

class UserCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    age: int = Field(ge=0, le=120)
```

Now Pydantic rejects negative ages and values outside the permitted range.

For more complex business rules, I would use custom validators.

```
from pydantic import field_validator

class UserCreate(BaseModel):
    name: str
    age: int

    @field_validator("age")
    @classmethod
    def validate_age(cls, value):
        if value < 18:
            raise ValueError("User must be at least 18")

        return value
```

I would distinguish between:

- Structural validation: Required fields, data types and formats.
- Business validation: Age eligibility, account status and domain-specific rules.
- Database validation: Uniqueness, foreign keys and transactional constraints.

Validation should happen at the appropriate layer.

---

## Q2. Two Users Register with the Same Email at Almost the Same Time

Consider:

```
async def register_user(email: str, password: str):

    existing_user = await user_repository.get_by_email(email)

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    return await user_repository.create_user(
        email=email,
        password=password
    )
```

Two concurrent requests arrive with the same email.

Both execute the lookup before either creates the user. Both see that the email does not exist and attempt insertion.

### Why does this happen, and how would you prevent it?

### Ideal Interview Answer

This is a race condition.

Application-level validation alone cannot guarantee uniqueness under concurrent requests.

Both requests can pass the existence check before either inserts the record.

I would enforce uniqueness at the database level using a unique constraint.

```
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True)
    email = Column(String, unique=True, nullable=False)
```

I would still keep the application-level lookup to provide a user-friendly error, but the database constraint is the final guarantee.

I would also catch the database integrity exception:

```
from sqlalchemy.exc import IntegrityError

async def register_user(email: str, password: str):

    try:
        return await user_repository.create_user(
            email=email,
            password=password
        )

    except IntegrityError:
        await db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )
```

The important point is that validation and database constraints serve different purposes. Database constraints protect data integrity even under concurrent requests.

---

## Q3. A PATCH API Accidentally Overwrites Existing Values with `None`

Consider:

```
class UserUpdate(BaseModel):
    name: str | None = None
    email: str | None = None
    age: int | None = None
```

The client sends:

```
{
    "name": "John Smith"
}
```

The developer updates the database using:

```
update_data = request.model_dump()

for key, value in update_data.items():
    setattr(user, key, value)
```

Existing email and age values become `None`.

### What is wrong, and how would you fix it?

### Ideal Interview Answer

The problem is that `model_dump()` includes all model fields by default, including fields that were not provided in the request.

For PATCH operations, I would use `exclude_unset=True`.

```
update_data = request.model_dump(
    exclude_unset=True
)

for key, value in update_data.items():
    setattr(user, key, value)
```

This includes only fields explicitly provided by the client.

There is an important distinction:

- `exclude_unset=True`: Excludes fields not supplied by the client.
- `exclude_none=True`: Excludes fields whose value is `None`.
- `exclude_defaults=True`: Excludes fields matching their default values.

For PATCH, `exclude_unset=True` is generally the correct choice because an explicitly provided `null` may mean the client wants to clear a field.

---

## Q4. A Nested Request Contains Invalid Data, but Validation Is Not Working as Expected

Consider:

```
class Address(BaseModel):
    city: str
    pincode: str


class UserCreate(BaseModel):
    name: str
    address: dict
```

The request contains:

```
{
    "name": "John",
    "address": {
        "city": "Kolkata",
        "pincode": 123456
    }
}
```

The developer expects the nested address fields to be validated strictly.

### What is wrong, and how would you fix it?

### Ideal Interview Answer

The problem is that `address` is declared as a generic dictionary.

Pydantic validates that it is a dictionary, but it does not apply the `Address` model's field definitions.

I would use a nested Pydantic model.

```
class Address(BaseModel):
    city: str
    pincode: str


class UserCreate(BaseModel):
    name: str
    address: Address
```

Now Pydantic validates the nested structure according to the `Address` model.

I can also apply additional constraints:

```
from pydantic import Field

class Address(BaseModel):
    city: str = Field(min_length=2)
    pincode: str = Field(pattern=r"^\d{6}$")
```

This makes nested validation reusable and ensures that invalid nested data is rejected before reaching business logic.

---

## Q5. A User Can Submit an Unexpected Field That Is Silently Ignored

Consider:

```
class PaymentRequest(BaseModel):
    amount: float
    currency: str
```

A client sends:

```
{
    "amount": 100,
    "currency": "INR",
    "is_admin": true
}
```

The developer wants the API to reject unexpected fields instead of silently ignoring them.

### How would you implement this?

### Ideal Interview Answer

By default, Pydantic ignores extra fields.

If I want to reject unexpected fields, I would configure the model with `extra="forbid"`.

```
from pydantic import BaseModel, ConfigDict

class PaymentRequest(BaseModel):
    amount: float
    currency: str

    model_config = ConfigDict(
        extra="forbid"
    )
```

Now a request containing `is_admin` will fail validation.

This is particularly useful for sensitive operations where accepting unexpected input can create ambiguity or security problems.

I would also avoid directly assigning client-provided fields to internal database models.

Instead, I would explicitly map allowed fields from the request schema to the database entity.

---

## Q6. A Date Field Accepts an Unexpected Date Format

Consider:

```
class BookingRequest(BaseModel):
    booking_date: datetime
```

Different clients send dates in different formats. Some values are accepted, but the business requires a consistent date-time format.

### How would you enforce this?

### Ideal Interview Answer

Pydantic supports parsing multiple compatible input representations for date and time fields.

If the API requires a specific format, I would enforce that explicitly.

For example, I can accept an ISO 8601 datetime and validate additional business requirements.

```
from datetime import datetime, timezone
from pydantic import BaseModel, field_validator

class BookingRequest(BaseModel):
    booking_date: datetime

    @field_validator("booking_date")
    @classmethod
    def validate_booking_date(cls, value):
        if value.tzinfo is None:
            raise ValueError(
                "Timezone information is required"
            )

        if value <= datetime.now(timezone.utc):
            raise ValueError(
                "Booking date must be in the future"
            )

        return value
```

This ensures that the datetime is timezone-aware and is in the future.

For production APIs, I would standardize on ISO 8601 with timezone information to avoid ambiguity between clients in different time zones.

---

## Q7. An API Accepts a Very Large Request Payload

Consider:

```
class BulkUserCreate(BaseModel):
    users: list[UserCreate]
```

A client submits hundreds of thousands of user records in a single request.

The application consumes excessive memory and becomes slow.

### How would you handle this?

### Ideal Interview Answer

Pydantic validation does not automatically protect an application from excessively large request payloads.

I would introduce limits at multiple levels.

**1. Limit the number of records**

```
from pydantic import BaseModel, Field

class BulkUserCreate(BaseModel):
    users: list[UserCreate] = Field(
        min_length=1,
        max_length=1000
    )
```

**2. Limit HTTP request body size**

I would configure a maximum request-body size at the reverse proxy or ASGI middleware layer.

**3. Process large datasets asynchronously**

For very large imports, I would avoid accepting the entire dataset as one JSON payload.

Instead, I would consider:

- File upload with size limits.
- Streaming file processing.
- Background jobs using Celery.
- Batch insertion.
- Progress tracking.

The goal is to prevent large requests from consuming excessive application memory or blocking normal API traffic.

---

## Q8. A User Can Update Fields That Should Be Read-Only

Consider:

```
class UserUpdate(BaseModel):
    name: str
    email: str
    role: str
    is_verified: bool
```

The API is intended for normal users to update their profile, but a user can submit:

```
{
    "name": "John",
    "email": "john@example.com",
    "role": "admin",
    "is_verified": true
}
```

### What is the security issue, and how would you fix it?

### Ideal Interview Answer

This is a mass-assignment vulnerability.

The application allows clients to modify sensitive fields that should only be controlled by trusted backend operations.

I would create separate request schemas containing only fields the user is allowed to modify.

```
class UserProfileUpdate(BaseModel):
    name: str | None = None
    email: EmailStr | None = None
```

The endpoint would explicitly update only those fields:

```
@app.patch("/profile")
async def update_profile(
    request: UserProfileUpdate,
    user=Depends(get_current_user)
):
    update_data = request.model_dump(
        exclude_unset=True
    )

    return await user_service.update_profile(
        user.id,
        update_data
    )
```

Fields such as `role`, `is_verified`, `is_admin` and account status should be modified through separate privileged operations.

I would never trust the client to decide which fields it is authorized to update.

---

## Q9. Validation Passes, but the Database Rejects the Data

Consider:

```
class OrderCreate(BaseModel):
    product_id: int
    quantity: int
```

The request passes Pydantic validation, but the database rejects it because the referenced product does not exist.

### Where should this validation happen?

### Ideal Interview Answer

Pydantic validates the request structure and basic field constraints.

It cannot guarantee that a referenced database record exists unless we explicitly implement that check.

I would perform existence validation in the service or repository layer.

```
async def create_order(request: OrderCreate):

    product = await product_repository.get_by_id(
        request.product_id
    )

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    return await order_repository.create(
        product_id=request.product_id,
        quantity=request.quantity
    )
```

However, checking existence before insertion is not always sufficient because the product could be deleted between the check and the insert.

I would also enforce a foreign-key constraint in the database.

My approach is to use:

- Pydantic for request structure and field validation.
- Service layer for business rules.
- Repository/database for persistence-related checks.
- Database constraints for final data integrity.

---

## Q10. A Request Contains a Valid Quantity, but the Order Cannot Be Created

Consider:

```
class OrderCreate(BaseModel):
    product_id: int
    quantity: int
```

The request contains:

```
{
    "product_id": 101,
    "quantity": 100
}
```

The quantity is a valid integer, but the product has only 10 units available.

### How would you implement this validation safely under concurrent requests?

### Ideal Interview Answer

This is a business validation problem involving inventory availability.

A simple application-level check is not sufficient under concurrent requests.

For example:

```
if product.stock >= request.quantity:
    await create_order()
```

Two concurrent requests could both observe the same stock and both create orders, resulting in overselling.

I would enforce inventory updates atomically inside a database transaction.

For example, using a conditional SQL update:

```
UPDATE products
SET stock = stock - :quantity
WHERE id = :product_id
  AND stock >= :quantity;
```

Then I would check the number of affected rows.

- If one row was updated, inventory was successfully reserved.
- If zero rows were updated, the product did not exist or sufficient stock was unavailable.

Example using SQLAlchemy:

```
from sqlalchemy import update

async def reserve_inventory(
    db,
    product_id: int,
    quantity: int
):
    result = await db.execute(
        update(Product)
        .where(
            Product.id == product_id,
            Product.stock >= quantity
        )
        .values(
            stock=Product.stock - quantity
        )
    )

    if result.rowcount == 0:
        raise HTTPException(
            status_code=409,
            detail="Insufficient stock or product unavailable"
        )
```

I would execute inventory reservation and order creation within an appropriate transaction.

This ensures that business validation remains correct even when multiple requests execute concurrently.

---

**Chapter 14 completed.**

Next chapter: **Chapter 15 – SQLAlchemy 2.0 (ORM & Raw SQL – Backend Perspective)**.

# Chapter 15: SQLAlchemy 2.0 – ORM & Raw SQL (Backend Perspective)

This chapter focuses on practical SQLAlchemy scenarios commonly encountered while building Python backend applications with FastAPI, including session management, transactions, query optimization, async database access and production debugging.

## Q1. An API Becomes Slow Because It Executes Multiple Queries for Related Data

Consider the following SQLAlchemy models:

```
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True)
    name = Column(String)

    orders = relationship("Order", back_populates="user")


class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True)
    user_id = Column(ForeignKey("users.id"))

    user = relationship("User", back_populates="orders")
```

The endpoint retrieves 100 users and then accesses their orders:

```
@app.get("/users")
def get_users(db: Session = Depends(get_db)):

    users = db.query(User).all()

    result = []

    for user in users:
        result.append({
            "id": user.id,
            "name": user.name,
            "orders": user.orders
        })

    return result
```

The API executes one query to fetch users and additional queries for each user's orders.

### What is happening, and how would you optimize it?

### Ideal Interview Answer

This is the **N+1 query problem**.

SQLAlchemy relationships are lazy-loaded by default in many configurations. When I access `user.orders`, SQLAlchemy may execute another query for that user.

For 100 users, the application could execute approximately 101 queries.

I would use eager loading to fetch related data more efficiently.

Using SQLAlchemy 2.0:

```
from sqlalchemy import select
from sqlalchemy.orm import selectinload

async def get_users(db: AsyncSession):

    result = await db.execute(
        select(User).options(
            selectinload(User.orders)
        )
    )

    return result.scalars().all()
```

`selectinload()` generally executes:

1. One query to fetch users.
2. One additional query to fetch orders belonging to those users.

Another option is `joinedload()`:

```
from sqlalchemy.orm import joinedload

result = await db.execute(
    select(User).options(
        joinedload(User.orders)
    )
)

users = result.unique().scalars().all()
```

With collection relationships, `joinedload()` can produce duplicate parent rows, so `unique()` is important when consuming the results.

I would choose the loading strategy based on relationship cardinality and query requirements.

---

## Q2. A Database Transaction Partially Completes Even Though the API Returns an Error

Consider:

```
async def transfer_money(
    db: AsyncSession,
    source_id: int,
    destination_id: int,
    amount: float
):
    source = await db.get(Account, source_id)
    destination = await db.get(Account, destination_id)

    source.balance -= amount

    await db.commit()

    destination.balance += amount

    raise Exception("Something went wrong")
```

The source account is debited, but the destination account is not credited.

### What is wrong, and how would you fix it?

### Ideal Interview Answer

The problem is that the transaction is committed before the entire business operation completes.

A money transfer requires both operations to succeed or fail together.

I would use a single database transaction.

```
async def transfer_money(
    db: AsyncSession,
    source_id: int,
    destination_id: int,
    amount: float
):
    async with db.begin():

        source = await db.get(Account, source_id)
        destination = await db.get(Account, destination_id)

        if not source or not destination:
            raise ValueError("Account not found")

        if source.balance < amount:
            raise ValueError("Insufficient balance")

        source.balance -= amount
        destination.balance += amount
```

The transaction context manager commits when the block completes successfully and rolls back if an exception occurs.

I would also consider concurrency control, such as row-level locking or conditional updates, to prevent simultaneous transfers from using stale account balances.

The important principle is that all database operations belonging to one business transaction should be committed atomically.

---

## Q3. An Async FastAPI Endpoint Uses a Synchronous SQLAlchemy Session

Consider:

```
@app.get("/users")
async def get_users(db: Session = Depends(get_db)):
    users = db.query(User).all()
    return users
```

The application uses `async def`, but database queries are executed synchronously. Under concurrent traffic, response times increase.

### What is wrong, and how would you fix it?

### Ideal Interview Answer

The problem is mixing an asynchronous endpoint with a synchronous database session.

A synchronous SQLAlchemy query blocks the event loop while waiting for the database response.

There are two possible approaches.

**Approach 1: Use synchronous SQLAlchemy**

If the application uses a synchronous database driver, I can define the endpoint using `def`.

```
@app.get("/users")
def get_users(db: Session = Depends(get_db)):
    return db.query(User).all()
```

FastAPI executes synchronous endpoints in its thread pool.

**Approach 2: Use asynchronous SQLAlchemy**

For an async application, I can use `AsyncSession` with an asynchronous database driver.

```
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

@app.get("/users")
async def get_users(
    db: AsyncSession = Depends(get_async_db)
):
    result = await db.execute(select(User))

    return result.scalars().all()
```

I would choose one approach consistently based on the database driver and application architecture.

Simply changing `def` to `async def` does not make database operations asynchronous.

---

## Q4. A Database Session Is Reused Across Multiple Requests

Consider:

```
db = SessionLocal()


@app.get("/users")
async def get_users():
    return db.query(User).all()
```

The application works locally but produces inconsistent behavior under concurrent requests.

### What is wrong, and how would you fix it?

### Ideal Interview Answer

The problem is that a SQLAlchemy `Session` is being shared globally.

A SQLAlchemy session maintains mutable state, including:

- Transaction information.
- Identity map.
- Pending changes.
- Connection-related state.

A regular `Session` is not thread-safe and should not be shared across concurrent requests.

I would create a separate session for every request using a FastAPI dependency.

```
def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()
```

Endpoint:

```
@app.get("/users")
def get_users(db: Session = Depends(get_db)):
    return db.query(User).all()
```

For asynchronous SQLAlchemy:

```
async def get_async_db():
    async with AsyncSessionLocal() as session:
        yield session
```

Each request or independently executing task should have its own session.

I would share the session factory or engine, not the session itself.

---

## Q5. An API Loads Thousands of Records into Memory

Consider:

```
@app.get("/orders")
async def get_orders(db: AsyncSession = Depends(get_db)):

    result = await db.execute(select(Order))

    orders = result.scalars().all()

    return orders
```

The `orders` table contains millions of records. The API consumes excessive memory and becomes slow.

### How would you optimize this?

### Ideal Interview Answer

The problem is that the endpoint retrieves all records into memory.

I would implement pagination so that the API retrieves only the required records.

```
from sqlalchemy import select

@app.get("/orders")
async def get_orders(
    page: int = 1,
    page_size: int = 50,
    db: AsyncSession = Depends(get_db)
):
    page_size = min(page_size, 100)

    offset = (page - 1) * page_size

    result = await db.execute(
        select(Order)
        .order_by(Order.id)
        .offset(offset)
        .limit(page_size)
    )

    return result.scalars().all()
```

For large datasets, offset pagination can become inefficient because the database may need to scan and discard many rows.

In that situation, I would consider cursor-based pagination.

```
@app.get("/orders")
async def get_orders(
    last_id: int | None = None,
    limit: int = 50,
    db: AsyncSession = Depends(get_db)
):
    query = select(Order).order_by(Order.id).limit(limit)

    if last_id is not None:
        query = query.where(Order.id > last_id)

    result = await db.execute(query)

    return result.scalars().all()
```

Cursor-based pagination is generally more suitable for large datasets when the ordering key is stable and indexed.

---

## Q6. A Developer Uses Raw SQL, but SQL Injection Is Possible

Consider:

```
async def get_user(db, email):

    query = f"""
        SELECT * FROM users
        WHERE email = '{email}'
    """

    result = await db.execute(text(query))

    return result.fetchone()
```

A malicious client submits an email value containing SQL syntax.

### What is wrong, and how would you fix it?

### Ideal Interview Answer

The problem is SQL injection.

The application directly inserts user-controlled input into the SQL query string.

An attacker may manipulate the query and execute unintended SQL operations.

I would use parameterized queries.

```
from sqlalchemy import text

async def get_user(db, email):

    query = text("""
        SELECT *
        FROM users
        WHERE email = :email
    """)

    result = await db.execute(
        query,
        {"email": email}
    )

    return result.fetchone()
```

SQLAlchemy binds the parameter separately rather than concatenating it into the SQL statement.

For ORM queries, I would use expressions:

```
result = await db.execute(
    select(User).where(User.email == email)
)

user = result.scalar_one_or_none()
```

I would never construct SQL statements by concatenating untrusted user input.

---

## Q7. An ORM Query Accidentally Updates More Records Than Expected

Consider:

```
async def deactivate_user(db, user_id):

    await db.execute(
        update(User).values(is_active=False)
    )

    await db.commit()
```

The developer intended to deactivate one user, but all users become inactive.

### What is wrong, and how would you fix it?

### Ideal Interview Answer

The problem is that the update statement does not contain a `WHERE` condition.

Without a filter, the database updates every row in the table.

I would explicitly filter by the user ID.

```
from sqlalchemy import update

async def deactivate_user(db, user_id):

    result = await db.execute(
        update(User)
        .where(User.id == user_id)
        .values(is_active=False)
    )

    if result.rowcount == 0:
        raise ValueError("User not found")

    await db.commit()
```

I would also consider adding transaction handling and checking the affected row count.

For sensitive update or delete operations, I would review the generated SQL and ensure the filtering conditions are correct before deploying.

---

## Q8. A Developer Uses `flush()` and Assumes the Transaction Has Been Committed

Consider:

```
async def create_user(db, user_data):

    user = User(**user_data)

    db.add(user)

    await db.flush()

    return user
```

The developer assumes that `flush()` permanently saves the record.

### What is the difference between `flush()` and `commit()`?

### Ideal Interview Answer

`flush()` and `commit()` have different responsibilities.

**`flush()`**

- Sends pending INSERT, UPDATE and DELETE statements to the database.
- Synchronizes the current session state with the database transaction.
- Can make generated primary keys available.
- Does not commit the transaction.

**`commit()`**

- Commits the current transaction.
- Makes the changes durable according to the database's transaction guarantees.
- Ends the current transaction.

Example:

```
async def create_user(db, user_data):

    user = User(**user_data)

    db.add(user)

    await db.flush()

    print(user.id)

    await db.commit()

    return user
```

I would use `flush()` when I need database-generated values before committing the transaction.

For example, I might insert an order, retrieve its generated ID, and then insert related records within the same transaction.

If the transaction later fails, the flushed changes can still be rolled back.

---

## Q9. A Developer Uses `scalar()` and Gets Unexpected Results

Consider:

```
result = await db.execute(
    select(User)
)

users = result.scalar()
```

The developer expects `users` to contain all matching users, but only one result is returned.

### What is wrong, and which SQLAlchemy result methods should be used?

### Ideal Interview Answer

The issue is the result-consumption method.

SQLAlchemy provides different methods depending on whether I need one value, one entity or multiple results.

For multiple ORM entities:

```
result = await db.execute(
    select(User)
)

users = result.scalars().all()
```

For one ORM entity:

```
result = await db.execute(
    select(User).where(User.id == user_id)
)

user = result.scalar_one_or_none()
```

For exactly one entity:

```
user = result.scalar_one()
```

For a single scalar column:

```
result = await db.execute(
    select(User.name)
)

names = result.scalars().all()
```

The important distinction is:

| Method            | Purpose                                            |
| ----------------- | -------------------------------------------------- |
| `all()`           | Returns all result rows                            |
| `first()`         | Returns the first row or`None`                     |
| `one()`           | Requires exactly one row                           |
| `one_or_none()`   | Requires zero or one row                           |
| `scalar()`        | Returns the first column of the first row or`None` |
| `scalar_one()`    | Requires exactly one scalar result                 |
| `scalars().all()` | Returns all values from the first column           |

I would choose the result method based on the expected cardinality of the query.

---

## Q10. A Database Connection Pool Gets Exhausted Under High Traffic

Your FastAPI application uses SQLAlchemy connection pooling.

Under high traffic, requests start failing with connection timeout errors.

The application creates database sessions using:

```
engine = create_engine(
    DATABASE_URL
)
```

### What could be causing this, and how would you investigate and fix it?

### Ideal Interview Answer

Connection pool exhaustion generally happens when the application needs more database connections than are available in the configured pool.

Possible causes include:

1. Sessions are not closed properly.
2. Transactions remain open for too long.
3. Slow queries hold connections.
4. Too many concurrent requests require database access.
5. The pool is undersized for the workload.
6. Multiple application workers each create their own connection pool.

I would first investigate whether sessions and transactions are being released correctly.

For example:

```
def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()
```

I would then configure the connection pool based on the application's concurrency and database capacity.

```
engine = create_engine(
    DATABASE_URL,
    pool_size=10,
    max_overflow=20,
    pool_timeout=30,
    pool_recycle=1800
)
```

These settings mean:

- `pool_size`: Number of persistent connections maintained in the pool.
- `max_overflow`: Additional temporary connections allowed.
- `pool_timeout`: Maximum time to wait for a connection.
- `pool_recycle`: Recycles connections after a configured age.

I would also monitor:

- Active and idle connections.
- Connection checkout duration.
- Query execution time.
- Long-running transactions.
- Database maximum connection limits.

An important consideration is that pool sizes multiply across application worker processes.

For example, four workers with a pool size of 10 and maximum overflow of 20 could potentially request up to 120 connections.

Therefore, increasing pool size without considering database capacity can make the problem worse.

---

**Chapter 15 completed.**

Next chapter: **Chapter 16 – PostgreSQL (Backend Implementation Perspective)**.

# Chapter 16: PostgreSQL – Backend Implementation Perspective

This chapter focuses on practical PostgreSQL scenarios encountered while developing Python backend applications. The emphasis is on transactions, constraints, indexes, concurrency, query performance and data integrity rather than deep database theory.

## Q1. Two Concurrent Requests Update the Same Account Balance

Consider the following implementation:

```
async def withdraw(db, account_id, amount):

    account = await db.get(Account, account_id)

    if account.balance >= amount:
        account.balance -= amount
        await db.commit()
```

Two requests arrive simultaneously:

- Request A withdraws ₹700.
- Request B withdraws ₹500.
- The account balance is ₹1,000.

Both requests read the original balance before either commits.

### What is the problem, and how would you prevent it?

### Ideal Interview Answer

This is a concurrency problem caused by both transactions reading and modifying the same data without adequate coordination.

Both requests may observe the balance as ₹1,000 and independently pass the balance validation.

This can result in an incorrect final balance or an overdraft, depending on the update behavior.

I would use an atomic conditional update.

```
UPDATE accounts
SET balance = balance - :amount
WHERE id = :account_id
  AND balance >= :amount;
```

Then check the affected row count.

```
from sqlalchemy import update

async def withdraw(db, account_id, amount):

    result = await db.execute(
        update(Account)
        .where(
            Account.id == account_id,
            Account.balance >= amount
        )
        .values(
            balance=Account.balance - amount
        )
    )

    if result.rowcount == 0:
        raise ValueError(
            "Insufficient balance or account not found"
        )

    await db.commit()
```

The database evaluates the condition and performs the update atomically.

I would also consider:

- Database transactions.
- Row-level locking using `SELECT FOR UPDATE`.
- Appropriate constraints to protect data integrity.

For financial operations, I would prefer atomic updates or explicit locking rather than relying on application-level balance checks.

---

## Q2. An API Frequently Searches Users by Email but Is Becoming Slow

Consider:

```
SELECT *
FROM users
WHERE email = 'john@example.com';
```

The `users` table contains several million records.

The query becomes slower as the table grows.

### How would you optimize this?

### Ideal Interview Answer

I would first inspect the query execution plan using `EXPLAIN ANALYZE`.

If the query frequently searches by email, I would consider adding an index.

```
CREATE INDEX idx_users_email
ON users(email);
```

Now PostgreSQL can use the index to locate matching records instead of performing a sequential scan, when the query planner determines that the index is beneficial.

If email addresses must be unique, I would use a unique constraint:

```
ALTER TABLE users
ADD CONSTRAINT uq_users_email UNIQUE (email);
```

A unique constraint automatically creates a unique index.

I would also consider whether the query needs every column.

Instead of:

```
SELECT *
FROM users
WHERE email = 'john@example.com';
```

I could retrieve only required fields:

```
SELECT id, name, email
FROM users
WHERE email = 'john@example.com';
```

I would not blindly create indexes on every column because indexes increase storage usage and add overhead to INSERT, UPDATE and DELETE operations.

---

## Q3. An API Performs Pagination Using OFFSET and LIMIT, but It Becomes Slow

Consider:

```
SELECT *
FROM orders
ORDER BY id
LIMIT 50 OFFSET 500000;
```

The API performs well for the first few pages but becomes significantly slower when users navigate to later pages.

### Why does this happen, and how would you optimize it?

### Ideal Interview Answer

With offset pagination, PostgreSQL may need to scan and discard a large number of rows before returning the requested page.

For example, with an offset of 500,000, the database must process a substantial number of preceding rows.

For large datasets, I would consider cursor-based pagination.

```
SELECT *
FROM orders
WHERE id > :last_id
ORDER BY id
LIMIT 50;
```

The client sends the last ID received in the previous response.

For example:

```
First request:
GET /orders?limit=50

Next request:
GET /orders?limit=50&last_id=50
```

This approach is generally more efficient when the cursor column is indexed and ordering is stable.

For non-unique sorting columns, I would use a deterministic composite cursor.

For example:

```
SELECT *
FROM orders
WHERE (created_at, id) > (:last_created_at, :last_id)
ORDER BY created_at, id
LIMIT 50;
```

This avoids ambiguity when multiple records have the same timestamp.

---

## Q4. A Transaction Updates Two Tables, but Only One Table Is Updated

Consider an order-processing operation:

```
async def create_order(db, order_data):

    order = Order(**order_data)

    db.add(order)

    await db.commit()

    inventory = await db.get(
        Inventory,
        order.product_id
    )

    inventory.quantity -= order.quantity

    await db.commit()
```

If inventory updating fails, the order still exists even though inventory was not updated.

### How would you ensure both operations succeed or fail together?

### Ideal Interview Answer

Both operations belong to one business transaction.

The current implementation commits the order before updating inventory, so the operations are not atomic.

I would use one transaction for both operations.

```
async def create_order(db, order_data):

    async with db.begin():

        order = Order(**order_data)

        db.add(order)

        inventory = await db.get(
            Inventory,
            order.product_id
        )

        if not inventory:
            raise ValueError("Product not found")

        if inventory.quantity < order.quantity:
            raise ValueError("Insufficient inventory")

        inventory.quantity -= order.quantity
```

If any exception occurs, the transaction is rolled back.

I would also consider concurrency control because two requests might simultaneously attempt to reserve the same inventory.

An atomic conditional update or row-level locking would help prevent overselling.

The important principle is that related database operations should be grouped into one transaction when they must succeed or fail together.

---

## Q5. An API Sometimes Creates Duplicate Orders When Clients Retry Requests

Consider this scenario:

1. A client submits an order.
2. The backend successfully creates the order.
3. The response is lost due to a network timeout.
4. The client retries the request.
5. Another order is created.

### How would you prevent duplicate orders?

### Ideal Interview Answer

I would implement idempotency using an idempotency key.

The client generates a unique key for each logical operation and sends it with the request.

Example:

```
POST /orders
Idempotency-Key: order-request-12345
```

I would store this key in PostgreSQL with a unique constraint.

Example table:

```
CREATE TABLE idempotency_records (
    id BIGSERIAL PRIMARY KEY,
    idempotency_key VARCHAR(255) NOT NULL UNIQUE,
    response_data JSONB,
    status VARCHAR(30),
    created_at TIMESTAMP DEFAULT NOW()
);
```

The backend would:

1. Check whether the idempotency key already exists.
2. If it exists and the operation completed, return the stored result.
3. If it is new, process the order.
4. Store the result and mark the operation completed.
5. Ensure the order creation and idempotency record are committed consistently.

The unique constraint is important because two identical requests may arrive concurrently.

I would handle uniqueness conflicts rather than relying only on an application-level lookup.

For payment or order-processing workflows, I would also consider how to handle operations that are still in progress or have failed partway through.

---

## Q6. A Foreign Key Error Occurs While Inserting an Order

Consider:

```
INSERT INTO orders (
    user_id,
    product_id,
    quantity
)
VALUES (
    100,
    500,
    2
);
```

The request fails with a foreign key constraint violation.

### What does this mean, and how would you handle it in the backend?

### Ideal Interview Answer

A foreign key constraint ensures that a referenced record exists in the related table.

For example, if `orders.user_id` references `users.id`, the user must exist before an order can reference that user.

Example:

```
CREATE TABLE orders (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id),
    product_id BIGINT NOT NULL REFERENCES products(id),
    quantity INTEGER NOT NULL
);
```

I would perform an application-level lookup to provide a meaningful error:

```
user = await db.get(User, user_id)

if not user:
    raise HTTPException(
        status_code=404,
        detail="User not found"
    )
```

However, I would retain the foreign key constraint because the referenced record could change between the lookup and insertion.

I would also handle database integrity exceptions and return an appropriate API response.

The database constraint is the final guarantee of referential integrity.

---

## Q7. An API Needs to Search JSON Data Stored in PostgreSQL

A product table contains a JSONB column:

```
CREATE TABLE products (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255),
    attributes JSONB
);
```

Example data:

```
{
    "color": "black",
    "size": "large",
    "brand": "ABC"
}
```

The application frequently searches products by color.

### How would you query and optimize this?

### Ideal Interview Answer

PostgreSQL supports JSONB operators for querying JSON data.

For example, to retrieve products with black color:

```
SELECT *
FROM products
WHERE attributes ->> 'color' = 'black';
```

Here:

- `->` retrieves a JSON value.
- `->>` retrieves a JSON value as text.

For frequently queried JSONB attributes, I would consider an expression index.

```
CREATE INDEX idx_products_color
ON products ((attributes ->> 'color'));
```

For more flexible JSONB containment queries, I could use a GIN index.

```
CREATE INDEX idx_products_attributes
ON products USING GIN (attributes);
```

Then:

```
SELECT *
FROM products
WHERE attributes @> '{"color": "black"}';
```

I would choose between expression indexes and GIN indexes based on the actual query patterns.

If a particular JSON attribute becomes heavily used for filtering, sorting or joining, I would also consider whether it should be promoted to a regular database column.

---

## Q8. An API Needs to Store and Retrieve Large JSON Responses

Your backend receives complex external API responses and stores them in PostgreSQL.

The developer uses a TEXT column to store serialized JSON strings.

### Would you continue using TEXT or use JSONB?

### Ideal Interview Answer

I would generally prefer JSONB when the application needs to query or manipulate JSON data inside PostgreSQL.

**TEXT:**

- Stores data as plain text.
- Does not provide native JSON operators.
- Requires parsing when JSON processing is needed.
- Can store arbitrary text, including invalid JSON.

**JSONB:**

- Stores data in a decomposed binary representation.
- Validates JSON syntax when inserting.
- Supports JSON operators and indexing.
- Is suitable for querying structured JSON attributes.

Example:

```
CREATE TABLE api_responses (
    id BIGSERIAL PRIMARY KEY,
    response_data JSONB NOT NULL
);
```

Insert:

```
INSERT INTO api_responses (response_data)
VALUES (
    '{"status": "success", "count": 10}'
);
```

Query:

```
SELECT *
FROM api_responses
WHERE response_data ->> 'status' = 'success';
```

I would use JSONB for semi-structured data that needs database-side querying.

For stable, frequently queried fields, normal relational columns are often more appropriate.

---

## Q9. A Query Is Slow, but an Index Already Exists

A developer reports that the following query is slow:

```
SELECT *
FROM orders
WHERE status = 'COMPLETED';
```

An index exists on the `status` column, but PostgreSQL still performs a sequential scan.

### Why might PostgreSQL ignore the index?

### Ideal Interview Answer

PostgreSQL's query planner chooses the execution plan it estimates will be most efficient.

The existence of an index does not guarantee that it will be used.

Possible reasons include:

1. A large percentage of rows have the status `COMPLETED`.
2. A sequential scan is estimated to be cheaper.
3. Table statistics are outdated.
4. The query returns a large number of columns.
5. The table is relatively small.
6. The index does not match the query pattern effectively.

I would inspect the execution plan:

```
EXPLAIN ANALYZE
SELECT *
FROM orders
WHERE status = 'COMPLETED';
```

I would also check and refresh statistics when necessary:

```
ANALYZE orders;
```

If the application frequently searches for only completed orders, a partial index might help:

```
CREATE INDEX idx_completed_orders
ON orders(created_at)
WHERE status = 'COMPLETED';
```

This index is useful for queries that filter on the same condition and access or order by `created_at`.

I would base index decisions on actual query plans and production query patterns rather than creating indexes blindly.

---

## Q10. A Database Migration Fails in Production Because a New Column Is NOT NULL

The application introduces a new column:

```
ALTER TABLE users
ADD COLUMN phone_number VARCHAR(20) NOT NULL;
```

The migration fails because the existing users table already contains records, and those records do not have a value for the new column.

### How would you deploy this schema change safely?

### Ideal Interview Answer

The migration fails because existing rows cannot satisfy the new `NOT NULL` constraint without a value.

For production systems, I would use a staged migration strategy.

**Step 1: Add the nullable column**

```
ALTER TABLE users
ADD COLUMN phone_number VARCHAR(20);
```

**Step 2: Deploy application code that supports the new column**

The application should initially tolerate existing records with a null phone number.

**Step 3: Backfill existing records**

Populate the new column using an appropriate migration or data-cleanup process.

```
UPDATE users
SET phone_number = 'UNKNOWN'
WHERE phone_number IS NULL;
```

The placeholder should only be used if it is valid for the business domain. Otherwise, I would use a legitimate backfill source or an explicit migration policy.

**Step 4: Add the NOT NULL constraint**

After verifying that no null values remain:

```
ALTER TABLE users
ALTER COLUMN phone_number SET NOT NULL;
```

I would also consider:

- Migration locking and table size.
- Deployment compatibility between old and new application versions.
- Backfill batch sizes.
- Rollback strategy.
- Whether the migration can run without causing unacceptable downtime.

For large production tables, I would avoid assuming that every schema migration is instantaneous or lock-free.

---

**Chapter 16 completed.**

Next chapter: **Chapter 17 – MongoDB (Backend Implementation Perspective)**.

# Chapter 17: MongoDB – Backend Implementation Perspective

This chapter focuses on practical MongoDB scenarios encountered while developing Python backend applications. Topics include document modeling, indexing, aggregation, transactions, concurrency, pagination, bulk operations and production performance.

## Q1. An API Executes Multiple Queries to Retrieve Related Documents

Consider two collections:

**users**

```
{
    "_id": 1,
    "name": "John",
    "email": "john@example.com"
}
```

**orders**

```
{
    "_id": 101,
    "user_id": 1,
    "amount": 500
}
```

The endpoint retrieves users and then executes another query for each user's orders.

```
users = await db.users.find().to_list(length=None)

result = []

for user in users:
    orders = await db.orders.find(
        {"user_id": user["_id"]}
    ).to_list(length=None)

    result.append({
        "user": user,
        "orders": orders
    })
```

The API becomes slow when the number of users increases.

### What is wrong, and how would you optimize it?

### Ideal Interview Answer

This is similar to the N+1 query problem in relational databases.

The application executes:

- One query to retrieve users.
- One additional query for every user.

For 1,000 users, this could result in approximately 1,001 database queries.

I would consider MongoDB's aggregation pipeline with $lookup to perform the join inside the database.

```
pipeline = [
    {
        "$lookup": {
            "from": "orders",
            "localField": "_id",
            "foreignField": "user_id",
            "as": "orders"
        }
    }
]

result = await db.users.aggregate(pipeline).to_list()
```

I would also ensure that the foreign field is indexed:

```
db.orders.createIndex({ user_id: 1 })
```

Alternatively, if the relationship is simple and the application needs only a limited number of records, I could fetch users in one query and orders for all those users in another query using $in.

```
user_ids = [user["_id"] for user in users]

orders = await db.orders.find(
    {"user_id": {"$in": user_ids}}
).to_list()
```

The appropriate approach depends on data size, query patterns and document relationships.

---

## Q2. A MongoDB Collection Contains Duplicate Email Addresses

Consider the following registration code:

```
async def register_user(email, name):

    existing = await db.users.find_one({
        "email": email
    })

    if existing:
        raise ValueError("Email already exists")

    await db.users.insert_one({
        "email": email,
        "name": name
    })
```

Two concurrent requests register using the same email address.

Both requests pass the existence check and insert duplicate records.

### What is wrong, and how would you prevent it?

### Ideal Interview Answer

The problem is a race condition.

Application-level validation cannot guarantee uniqueness under concurrent requests.

I would create a unique index on the email field.

```
db.users.createIndex(
    { email: 1 },
    { unique: true }
)
```

Then I would handle duplicate-key errors in Python.

```
from pymongo.errors import DuplicateKeyError

async def register_user(email, name):

    try:
        await db.users.insert_one({
            "email": email,
            "name": name
        })

    except DuplicateKeyError:
        raise ValueError("Email already registered")
```

The unique index guarantees that duplicate email addresses cannot be inserted, even when multiple requests arrive concurrently.

I would also normalize email addresses consistently before storing them if the application's business rules treat email addresses as case-insensitive.

---

## Q3. An API Retrieves All Documents into Memory

Consider:

```
@app.get("/products")
async def get_products():
    products = await db.products.find().to_list(length=None)
    return products
```

The products collection contains millions of documents.

The application experiences high memory consumption and slow responses.

### How would you optimize this?

### Ideal Interview Answer

The problem is that the application retrieves the entire collection into memory.

I would implement pagination and limit the number of returned documents.

```
@app.get("/products")
async def get_products(
    page: int = 1,
    page_size: int = 50
):
    page_size = min(page_size, 100)

    skip = (page - 1) * page_size

    cursor = (
        db.products
        .find()
        .sort("_id", 1)
        .skip(skip)
        .limit(page_size)
    )

    return await cursor.to_list(length=page_size)
```

For large collections, `skip()` can become inefficient because MongoDB must scan past the skipped documents.

I would prefer cursor-based pagination for large datasets.

```
@app.get("/products")
async def get_products(
    last_id: str | None = None,
    limit: int = 50
):
    query = {}

    if last_id:
        query["_id"] = {"$gt": ObjectId(last_id)}

    cursor = (
        db.products
        .find(query)
        .sort("_id", 1)
        .limit(limit)
    )

    return await cursor.to_list(length=limit)
```

This works efficiently when the cursor field is indexed and the ordering is stable.

---

## Q4. A MongoDB Query Is Slow Even Though the Collection Has an Index

Consider:

```
users = await db.users.find({
    "email": "john@example.com",
    "status": "ACTIVE"
}).to_list()
```

The collection contains millions of documents.

An index exists on `email`, but the query remains slower than expected.

### How would you investigate and optimize it?

### Ideal Interview Answer

I would first inspect the query execution plan using `explain()`.

```
db.users.find({
    email: "john@example.com",
    status: "ACTIVE"
}).explain("executionStats")
```

I would inspect:

- `COLLSCAN`: Indicates a collection scan.
- `IXSCAN`: Indicates index scanning.
- `totalDocsExamined`: Number of documents examined.
- `totalKeysExamined`: Number of index keys examined.
- `nReturned`: Number of documents returned.

If the application frequently filters by both email and status, I would consider a compound index.

```
db.users.createIndex({
    email: 1,
    status: 1
})
```

A compound index can support queries using the indexed fields in accordance with MongoDB's index-prefix rules.

I would also avoid returning unnecessary fields:

```
users = await db.users.find(
    {
        "email": "john@example.com",
        "status": "ACTIVE"
    },
    {
        "_id": 1,
        "name": 1,
        "email": 1
    }
).to_list()
```

I would base index decisions on actual query patterns and execution plans.

---

## Q5. A MongoDB Document Contains a Large Array That Keeps Growing

Consider a user document:

```
{
    "_id": 1,
    "name": "John",
    "orders": [
        {
            "order_id": 101,
            "amount": 500
        },
        {
            "order_id": 102,
            "amount": 700
        }
    ]
}
```

Every new order is appended to the user's `orders` array.

Over time, some documents become extremely large.

### What is the problem, and how would you redesign the data model?

### Ideal Interview Answer

The problem is unbounded array growth.

MongoDB documents have a maximum BSON document size of 16 MiB. Large arrays can eventually exceed this limit.

Even before reaching that limit, large documents can cause performance problems because frequently updated documents become increasingly expensive to manage.

I would separate orders into their own collection.

**users collection**

```
{
    "_id": 1,
    "name": "John"
}
```

**orders collection**

```
{
    "_id": 101,
    "user_id": 1,
    "amount": 500
}
```

I would create an index:

```
db.orders.createIndex({ user_id: 1 })
```

This allows orders to be retrieved efficiently for a particular user.

Embedding is useful when:

- Related data is small.
- The data is frequently retrieved together.
- The embedded data has a bounded size.
- Atomic updates to the parent document are beneficial.

Referencing is generally preferable when:

- Related data grows without a predictable limit.
- Child records need independent queries.
- The relationship is one-to-many with many records.
- Child records have independent lifecycles.

I would choose embedding or referencing based on access patterns rather than assuming that every relationship should be embedded.

---

## Q6. An API Needs to Update a Document Only If Its Current Status Is PENDING

Consider:

```
async def approve_order(order_id):

    order = await db.orders.find_one({
        "_id": order_id
    })

    if order["status"] == "PENDING":

        await db.orders.update_one(
            {"_id": order_id},
            {"$set": {"status": "APPROVED"}}
        )
```

Two administrators approve the same order simultaneously.

Both requests read the status as `PENDING`.

### How would you prevent this race condition?

### Ideal Interview Answer

The problem is that the application performs the status check and update as separate operations.

Both requests can read the same initial status before either performs the update.

I would combine the condition and update into one atomic operation.

```
result = await db.orders.update_one(
    {
        "_id": order_id,
        "status": "PENDING"
    },
    {
        "$set": {
            "status": "APPROVED"
        }
    }
)
```

Then check the result:

```
if result.modified_count == 0:
    raise ValueError(
        "Order not found or already processed"
    )
```

MongoDB guarantees atomicity for a single-document write operation.

This means only one request can successfully update the document while its status is `PENDING`.

This approach is useful for:

- Order approval.
- Payment status updates.
- Job state transitions.
- Inventory status changes.
- Workflow processing.

---

## Q7. An API Needs to Update Multiple Documents Together

Consider an order-processing workflow:

1. Create an order.
2. Reduce product inventory.
3. Create a payment record.

If inventory updating fails after the order is created, the database contains inconsistent data.

### How would you handle this in MongoDB?

### Ideal Interview Answer

MongoDB guarantees atomicity at the single-document level.

For operations involving multiple documents or collections that must succeed or fail together, I would use a multi-document transaction.

Example using PyMongo's asynchronous API:

```
async def create_order(order_data):

    async with await client.start_session() as session:

        async with session.start_transaction():

            await db.orders.insert_one(
                order_data,
                session=session
            )

            await db.products.update_one(
                {
                    "_id": order_data["product_id"],
                    "stock": {
                        "$gte": order_data["quantity"]
                    }
                },
                {
                    "$inc": {
                        "stock": -order_data["quantity"]
                    }
                },
                session=session
            )

            await db.payments.insert_one(
                {
                    "order_id": order_data["order_id"],
                    "status": "PENDING"
                },
                session=session
            )
```

The example illustrates the transaction boundary; production code must also check whether the inventory update actually matched a document and abort the transaction if it did not.

I would also remember that multi-document transactions require a supported MongoDB deployment, such as a replica set or sharded cluster.

Transactions add overhead, so I would use them when the business operation genuinely requires atomicity across multiple documents.

---

## Q8. A MongoDB Aggregation Pipeline Returns Incorrect Results

Consider:

```
pipeline = [
    {
        "$group": {
            "_id": "$status",
            "total": {"$sum": 1}
        }
    }
]

result = await db.orders.aggregate(pipeline).to_list()
```

The API needs to return the total order count for each status, but the collection contains test records and soft-deleted records that should not be included.

### How would you improve the aggregation?

### Ideal Interview Answer

I would filter the documents before grouping them by using $match.

```
pipeline = [
    {
        "$match": {
            "is_deleted": False,
            "environment": "PRODUCTION"
        }
    },
    {
        "$group": {
            "_id": "$status",
            "total": {
                "$sum": 1
            }
        }
    },
    {
        "$sort": {
            "total": -1
        }
    }
]

result = await db.orders.aggregate(
    pipeline
).to_list()
```

The aggregation pipeline processes documents through multiple stages.

Common stages include:

- $match: Filters documents.
- $project: Selects or transforms fields.
- $group: Groups documents and calculates aggregates.
- $sort: Sorts documents.
- $lookup: Joins data from another collection.
- $unwind: Deconstructs array fields.
- $limit: Restricts the number of results.

I would generally place selective $match stages early in the pipeline to reduce the number of documents processed by subsequent stages.

I would also inspect the aggregation execution plan and ensure that frequently filtered fields are appropriately indexed.

---

## Q9. A MongoDB Update Accidentally Replaces the Entire Document

Consider:

```
await db.users.update_one(
    {"_id": user_id},
    {
        "name": "John Smith"
    }
)
```

The developer intends to update only the `name` field but gets an update error or uses a replacement operation that removes other fields.

### What is wrong, and how would you fix it?

### Ideal Interview Answer

MongoDB distinguishes between document replacement and field-level updates.

For partial updates, I would use update operators such as $set.

```
await db.users.update_one(
    {"_id": user_id},
    {
        "$set": {
            "name": "John Smith"
        }
    }
)
```

Other commonly used operators include:

**Increment a numeric field:**

```
await db.products.update_one(
    {"_id": product_id},
    {
        "$inc": {
            "stock": -2
        }
    }
)
```

**Append an item to an array:**

```
await db.users.update_one(
    {"_id": user_id},
    {
        "$push": {
            "addresses": new_address
        }
    }
)
```

**Remove an item from an array:**

```
await db.users.update_one(
    {"_id": user_id},
    {
        "$pull": {
            "tags": "inactive"
        }
    }
)
```

I would use replacement operations only when the intention is to replace the entire document.

For PATCH-style APIs, $set is generally more appropriate.

---

## Q10. A FastAPI Application Uses MongoDB Connections Incorrectly

Consider:

```
@app.get("/users")
async def get_users():

    client = AsyncIOMotorClient(
        "mongodb://localhost:27017"
    )

    db = client["my_database"]

    users = await db.users.find().to_list()

    client.close()

    return users
```

The developer creates and closes a MongoDB client for every request.

The application experiences connection overhead and inconsistent performance.

### How would you manage MongoDB connections in FastAPI?

### Ideal Interview Answer

I would create a shared MongoDB client at application startup and close it during application shutdown.

The MongoDB client manages connection pooling internally and is intended to be reused.

For new implementations, I would use PyMongo's asynchronous API. Motor is deprecated in favor of PyMongo Async, so I would avoid starting new projects with Motor.

Example:

```
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from pymongo import AsyncMongoClient


@asynccontextmanager
async def lifespan(app: FastAPI):

    client = AsyncMongoClient(
        "mongodb://localhost:27017"
    )

    await client.admin.command("ping")

    app.state.mongo_client = client
    app.state.db = client["my_database"]

    yield

    await client.close()


app = FastAPI(lifespan=lifespan)
```

Dependency:

```
from fastapi import Request

def get_db(request: Request):
    return request.app.state.db
```

Endpoint:

```
@app.get("/users")
async def get_users(db=Depends(get_db)):

    return await db.users.find(
        {}
    ).to_list(length=100)
```

This provides:

- Connection reuse.
- Connection pooling.
- Centralized lifecycle management.
- Reduced connection initialization overhead.
- Cleaner endpoint implementations.

I would also configure appropriate timeouts, connection-pool limits and monitoring for production workloads.

---

**Chapter 17 completed.**

Next chapter: **Chapter 18 – Performance Optimization (Scenario-Based Interview Questions)**.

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
