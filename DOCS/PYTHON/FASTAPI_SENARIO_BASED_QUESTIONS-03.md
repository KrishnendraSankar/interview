# Chapter 23: Deployment – Docker, Uvicorn & Gunicorn (Scenario-Based Interview Questions)

This chapter covers practical deployment problems encountered when deploying Python FastAPI applications. It focuses on Docker, containerization, Uvicorn, Gunicorn, worker configuration, environment variables, graceful shutdown, health checks, logging, networking, and production deployment practices.

---

## Q1. FastAPI Application Works Locally but Is Not Accessible Inside Docker

Your application runs locally:

```
uvicorn app.main:app --port 8000
```

But after building and running the Docker container, the application is not accessible from the host machine.

Dockerfile:

```
FROM python:3.11

WORKDIR /app

COPY . .

RUN pip install -r requirements.txt

CMD ["uvicorn", "app.main:app", "--port", "8000"]
```

### What is wrong?

By default, Uvicorn binds to `127.0.0.1`.

Inside a container, this means it listens only on the container's loopback interface.

Connections coming from outside the container cannot reach it.

### Ideal Interview Answer

I would configure Uvicorn to listen on `0.0.0.0`.

Correct Dockerfile:

```
FROM python:3.11

WORKDIR /app

COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD [
    "uvicorn",
    "app.main:app",
    "--host",
    "0.0.0.0",
    "--port",
    "8000"
]
```

Then run:

```
docker build -t fastapi-app .

docker run -p 8000:8000 fastapi-app
```

Here:

- `0.0.0.0` allows the application to listen on all container network interfaces.
- `EXPOSE` documents the intended container port.
- `-p 8000:8000` publishes the container port to the host.

**Important:** `EXPOSE` alone does not publish a port. Port mapping must be configured when running the container or through the container orchestration configuration.

---

## Q2. Docker Image Is Extremely Large

Your FastAPI application has a small codebase, but the generated Docker image is approximately 2 GB.

Dockerfile:

```
FROM python:3.11

WORKDIR /app

COPY . .

RUN pip install -r requirements.txt

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0"]
```

### What could be wrong?

Possible reasons include:

- The full Python image contains unnecessary packages.
- Build dependencies remain in the final image.
- Development dependencies are installed.
- Local virtual environments are copied.
- Cache files and unnecessary files are included.
- Large datasets or logs are copied into the image.

### Ideal Interview Answer

I would optimize the Docker image using a smaller base image, a `.dockerignore` file, and multi-stage builds where necessary.

Example `.dockerignore`:

```
.git
.venv
__pycache__
.pytest_cache
.mypy_cache
.env
*.pyc
tests
logs
```

A multi-stage Dockerfile:

```
FROM python:3.11-slim AS builder

WORKDIR /app

COPY requirements.txt .

RUN pip install \
    --no-cache-dir \
    --prefix=/install \
    -r requirements.txt


FROM python:3.11-slim

WORKDIR /app

COPY --from=builder /install /usr/local

COPY app ./app

EXPOSE 8000

CMD [
    "uvicorn",
    "app.main:app",
    "--host",
    "0.0.0.0",
    "--port",
    "8000"
]
```

I would also:

- Install only production dependencies.
- Avoid copying unnecessary files.
- Pin dependency versions.
- Use `.dockerignore`.
- Remove build tools from the final image when they are not required.
- Scan the final image for vulnerabilities.

**Important:** A smaller image improves build speed, deployment speed, storage efficiency, and potentially the security posture.

---

## Q3. Application Works Locally but Fails Inside Docker Because of Environment Variables

Your application reads the database URL:

```
DATABASE_URL = os.getenv("DATABASE_URL")

engine = create_async_engine(DATABASE_URL)
```

Locally, the application works because a `.env` file exists.

Inside Docker, it fails with:

```
sqlalchemy.exc.ArgumentError:
Expected string or URL object, got None
```

### What is wrong?

The environment variable is not available inside the container.

A local `.env` file is not automatically available inside Docker unless explicitly configured.

### Ideal Interview Answer

I would inject environment variables into the container at runtime rather than hardcoding credentials into the Dockerfile.

For example:

```
docker run \
  -p 8000:8000 \
  -e DATABASE_URL="postgresql+asyncpg://user:password@db:5432/app" \
  fastapi-app
```

Alternatively, use an environment file:

```
docker run \
  --env-file .env \
  -p 8000:8000 \
  fastapi-app
```

With Docker Compose:

```
services:
  api:
    build: .
    ports:
      - "8000:8000"
    env_file:
      - .env
```

I would also validate required configuration during application startup:

```
import os

DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise RuntimeError(
        "DATABASE_URL environment variable is required"
    )
```

For production, I would use an appropriate secrets-management mechanism and avoid committing `.env` files to source control.

**Important:** Environment-specific configuration should be injected at runtime, not embedded into the application image.

---

## Q4. FastAPI Application Works with Uvicorn but Fails with Gunicorn

The application runs successfully using:

```
uvicorn app.main:app
```

But after deployment, the team tries:

```
gunicorn app.main:app
```

The application fails to start.

### What is wrong?

Gunicorn is a process manager and does not automatically serve ASGI applications using its default synchronous worker.

FastAPI is an ASGI application.

Gunicorn needs an ASGI-compatible worker implementation, or the application can run directly with Uvicorn.

### Ideal Interview Answer

I would use Uvicorn directly or configure Gunicorn with an appropriate Uvicorn worker.

For example:

```
gunicorn app.main:app \
    --worker-class uvicorn_worker.UvicornWorker \
    --workers 4 \
    --bind 0.0.0.0:8000
```

This example uses the separately maintained `uvicorn-worker` package.

The older `uvicorn.workers.UvicornWorker` path has been deprecated in newer Uvicorn releases, so I would use the supported worker package for a current deployment.

Alternatively:

```
uvicorn app.main:app \
    --host 0.0.0.0 \
    --port 8000 \
    --workers 4
```

I would choose the deployment approach based on process management, graceful shutdown, worker supervision, and operational requirements.

**Important:** FastAPI is ASGI-based. The server or worker implementation must support ASGI.

---

## Q5. Increasing Uvicorn Workers Causes Database Connection Exhaustion

Your FastAPI application initially runs with one worker.

The team increases workers to eight:

```
uvicorn app.main:app --workers 8
```

After deployment, PostgreSQL starts reporting too many connections.

### What is wrong?

Each worker is a separate process.

Each process can create its own SQLAlchemy connection pool.

If the connection pool is configured as:

```
engine = create_async_engine(
    DATABASE_URL,
    pool_size=20,
    max_overflow=10
)
```

Then the maximum possible application connections are:

```
8 × (20 + 10) = 240
```

The application may exceed the database connection limit.

### Ideal Interview Answer

I would calculate total database connections across all workers and instances.

Formula:

```
Total maximum connections =
    Number of application processes
    × (pool_size + max_overflow)
```

I would configure the pool based on database capacity.

For example:

```
engine = create_async_engine(
    DATABASE_URL,
    pool_size=5,
    max_overflow=5,
    pool_timeout=30
)
```

For eight workers:

```
8 × (5 + 5) = 80 connections
```

I would also inspect:

- Database connection utilization.
- Long-running transactions.
- Connection leaks.
- Slow queries.
- Session lifecycle.
- Number of application instances.

If necessary, I would consider PgBouncer.

**Important:** Increasing workers improves process-level concurrency but also increases database, memory, and connection-pool consumption.

---

## Q6. Docker Container Restarts Continuously

Your FastAPI container starts successfully but exits after a few seconds.

Docker shows:

```
Container exited with code 1
```

### What could be wrong?

Possible reasons include:

- Application startup exception.
- Missing environment variables.
- Database connection failure.
- Incorrect module path.
- Missing Python dependency.
- Incorrect Docker command.
- Permission problems.

### Ideal Interview Answer

I would first inspect container logs:

```
docker logs <container_id>
```

Then inspect the container state:

```
docker ps -a
```

I would also verify the application command:

```
CMD [
    "uvicorn",
    "app.main:app",
    "--host",
    "0.0.0.0",
    "--port",
    "8000"
]
```

If the issue is configuration-related, I would validate environment variables.

If the issue is dependency-related, I would verify that all required packages are installed in the final image.

I would avoid blindly restarting the container without identifying the root cause.

For production, I would configure an appropriate restart policy, but a restart policy does not fix an application startup failure.

**Important:** Container restart behavior is a recovery mechanism, not a substitute for diagnosing startup errors.

---

## Q7. Docker Container Cannot Connect to PostgreSQL Container

You have two Docker containers:

```
fastapi-container
postgres-container
```

The FastAPI application uses:

```
DATABASE_URL = (
    "postgresql+asyncpg://user:password@localhost:5432/app"
)
```

The application cannot connect to PostgreSQL.

### What is wrong?

Inside a container, `localhost` refers to that same container.

It does not refer to another container.

The FastAPI container is trying to connect to PostgreSQL inside itself.

### Ideal Interview Answer

I would place both containers on the same Docker network and use the PostgreSQL service name as the hostname.

Example Docker Compose:

```
services:
  api:
    build: .
    ports:
      - "8000:8000"
    environment:
      DATABASE_URL: postgresql+asyncpg://user:password@db:5432/app
    depends_on:
      db:
        condition: service_healthy

  db:
    image: postgres:16
    environment:
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
      POSTGRES_DB: app
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U user -d app"]
      interval: 5s
      timeout: 3s
      retries: 5
```

Docker Compose automatically creates a network where services can communicate using their service names.

Here, `db` is the hostname.

I would also ensure that the database is ready before the API attempts to use it.

**Important:** `depends_on` controls startup ordering, but it does not automatically guarantee database readiness unless a suitable health-check condition is configured. The application should still handle temporary connection failures.

---

## Q8. Application Starts Before PostgreSQL Is Ready

Your Docker Compose configuration starts PostgreSQL and FastAPI together.

Sometimes FastAPI starts first and fails because PostgreSQL is not yet accepting connections.

### What is wrong?

Container startup order does not necessarily mean the dependent service is ready to accept requests.

PostgreSQL may need additional time to initialize.

### Ideal Interview Answer

I would use health checks and application-level retry logic.

Docker Compose health check:

```
services:
  db:
    image: postgres:16
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U user -d app"]
      interval: 5s
      timeout: 3s
      retries: 10

  api:
    build: .
    depends_on:
      db:
        condition: service_healthy
```

I would also implement controlled database connection retries during application startup when appropriate.

For example:

```
import asyncio

async def wait_for_database(engine):
    for attempt in range(5):
        try:
            async with engine.connect():
                return

        except Exception:
            if attempt == 4:
                raise

            await asyncio.sleep(2)
```

The application should fail clearly if the database remains unavailable after the retry policy is exhausted.

**Important:** Startup dependencies should be managed using health checks and resilient application initialization, not arbitrary fixed delays alone.

---

## Q9. Container Runs as Root User

Your Dockerfile is:

```
FROM python:3.11-slim

WORKDIR /app

COPY . .

RUN pip install -r requirements.txt

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0"]
```

A security review reports that the application runs as the root user.

### What is wrong?

Running an application as root increases the potential impact of a container compromise.

If an attacker exploits the application, they may gain root privileges within the container.

### Ideal Interview Answer

I would create a dedicated non-root user and run the application under that user.

```
FROM python:3.11-slim

WORKDIR /app

RUN useradd --create-home appuser

COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

COPY --chown=appuser:appuser app ./app

USER appuser

EXPOSE 8000

CMD [
    "uvicorn",
    "app.main:app",
    "--host",
    "0.0.0.0",
    "--port",
    "8000"
]
```

I would also consider:

- Using minimal base images.
- Scanning dependencies and images.
- Avoiding unnecessary system packages.
- Using read-only filesystems where possible.
- Dropping unnecessary Linux capabilities.
- Managing secrets securely.
- Keeping dependencies updated.

**Important:** Running as a non-root user follows the principle of least privilege and reduces the potential impact of application vulnerabilities.

---

## Q10. Docker Container Uses Too Much Memory

A FastAPI container initially consumes 300 MB of memory.

During peak traffic, memory usage reaches the container limit and the container gets terminated.

### What could be wrong?

Possible causes include:

- Memory leaks.
- Unbounded in-memory caching.
- Too many worker processes.
- Large request or response payloads.
- Excessive concurrent tasks.
- Unbounded queues.
- Memory-intensive background jobs.

### Ideal Interview Answer

I would investigate memory consumption at both the application and container levels.

Useful Docker command:

```
docker stats
```

I would also use Python tools such as:

```
import tracemalloc

tracemalloc.start()

# Application operations

snapshot = tracemalloc.take_snapshot()

for stat in snapshot.statistics("lineno")[:10]:
    print(stat)
```

I would investigate:

- Objects retained in global dictionaries.
- Unbounded caches.
- Background tasks holding references.
- Large ORM result sets.
- Memory-intensive serialization.
- Worker count.
- Memory usage per worker.

I would also ensure that container memory limits are realistic.

If the application uses multiple workers, I would remember that each worker has its own Python process and its own memory footprint.

**Important:** Increasing the container memory limit may temporarily reduce failures, but the underlying memory growth must still be investigated.

---

## Q11. Application Logs Are Missing After Docker Deployment

Locally, application logs are visible in the terminal.

Inside Docker, logs are not easily accessible or are written to files that disappear when the container is recreated.

### What is wrong?

The application may be writing logs only to local files inside the container.

Containerized applications should generally write logs to standard output and standard error so the container runtime can collect them.

### Ideal Interview Answer

I would configure Python logging to write to the console.

```
import logging
import sys

logging.basicConfig(
    level=logging.INFO,
    format=(
        "%(asctime)s "
        "%(levelname)s "
        "%(name)s "
        "%(message)s"
    ),
    handlers=[
        logging.StreamHandler(sys.stdout)
    ]
)

logger = logging.getLogger(__name__)

logger.info("Application started")
```

Then Docker can collect the logs:

```
docker logs <container_id>
```

For production, I would forward logs to a centralized logging platform.

I would also include:

- Request IDs.
- Structured metadata.
- Log levels.
- Exception stack traces.
- Sensitive-data redaction.

**Important:** Container logs should be designed for centralized collection rather than relying on files inside an ephemeral container.

---

## Q12. Container Health Check Reports Healthy Even When API Is Not Working

Your Docker health check is:

```
HEALTHCHECK CMD echo "healthy"
```

Docker always reports the container as healthy, even when PostgreSQL is unavailable and the API cannot serve requests.

### What is wrong?

The health check does not verify the actual application health.

It simply executes a command that always succeeds.

### Ideal Interview Answer

I would implement meaningful health endpoints and configure Docker to check them.

FastAPI endpoint:

```
@app.get("/health/live")
async def liveness():
    return {"status": "alive"}
```

Readiness endpoint:

```
@app.get("/health/ready")
async def readiness(
    db: AsyncSession = Depends(get_db)
):
    await db.execute(text("SELECT 1"))

    return {"status": "ready"}
```

Docker health check:

```
HEALTHCHECK \
    --interval=30s \
    --timeout=5s \
    --start-period=10s \
    --retries=3 \
    CMD python -c \
    "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/health/ready')"
```

I would distinguish between:

- **Liveness:** Is the application process alive?
- **Readiness:** Can the application currently serve requests?

I would avoid making liveness checks depend on every external dependency because a temporary database outage could cause unnecessary application restarts.

**Important:** Health checks should reflect the actual operational state of the application.

---

## Q13. Application Takes Too Long to Shut Down

During deployment, a worker receives a termination signal.

Some ongoing requests and background tasks are interrupted.

### What could be wrong?

The application is not handling graceful shutdown properly.

Immediate process termination can interrupt:

- Active HTTP requests.
- WebSocket connections.
- Database transactions.
- Background tasks.
- Message processing.

### Ideal Interview Answer

I would configure graceful shutdown and ensure the application handles termination signals correctly.

For FastAPI, I would use lifespan cleanup:

```
from contextlib import asynccontextmanager

@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.redis = await create_redis_client()

    yield

    await app.state.redis.aclose()
    await engine.dispose()

app = FastAPI(lifespan=lifespan)
```

I would also configure an appropriate graceful shutdown timeout at the server or process-manager level.

For Celery workers, I would ensure that deployment uses a shutdown strategy that allows tasks to finish or be safely redelivered according to the task acknowledgment configuration.

For WebSockets, I would notify clients and allow them to reconnect.

**Important:** Graceful shutdown reduces interrupted work and resource leaks during deployments, but long-running tasks still need independent durability and recovery mechanisms.

---

## Q14. Application Becomes Slow After Deployment Behind Nginx

A FastAPI application works well when accessed directly through Uvicorn.

After deploying behind Nginx, response times increase and streaming responses arrive in batches.

### What could be wrong?

The reverse proxy may be introducing buffering, timeout, or connection-management behavior.

Possible issues include:

- Response buffering.
- Incorrect proxy timeouts.
- Missing forwarding headers.
- Incorrect upstream configuration.
- Compression behavior.
- Connection reuse configuration.

### Ideal Interview Answer

I would inspect the Nginx configuration and distinguish between ordinary HTTP responses and streaming responses.

Example configuration:

```
server {
    listen 80;

    location / {
        proxy_pass http://fastapi:8000;

        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;

        proxy_set_header X-Forwarded-For
            $proxy_add_x_forwarded_for;

        proxy_set_header X-Forwarded-Proto
            $scheme;
    }

    location /stream {
        proxy_pass http://fastapi:8000;

        proxy_buffering off;

        proxy_read_timeout 3600s;
    }
}
```

For WebSockets, I would configure the upgrade headers appropriately.

I would also ensure that FastAPI trusts forwarded headers only from known proxy infrastructure.

**Important:** A reverse proxy is part of the application request path. Its buffering and timeout configuration can directly affect API performance and streaming behavior.

---

## Q15. Docker Build Works on Developer Machine but Fails in CI/CD

The developer builds the image locally:

```
docker build -t fastapi-app .
```

The build succeeds.

However, the CI/CD pipeline fails with missing dependency errors.

### What could be wrong?

Possible causes include:

- Dependencies are not pinned.
- Local packages are available but missing in CI.
- The local environment contains undeclared dependencies.
- Python versions differ.
- Platform-specific packages are used.
- Build-time environment variables are missing.
- The Docker build depends on files excluded by `.dockerignore`.

### Ideal Interview Answer

I would make the build reproducible.

I would:

1. Pin dependency versions.
2. Use a consistent Python base image.
3. Keep dependencies in a committed dependency file.
4. Avoid relying on the developer's local virtual environment.
5. Verify `.dockerignore`.
6. Run tests during CI.
7. Build the same Docker image that will be deployed.

Example:

```
fastapi==0.115.0
uvicorn[standard]==0.30.6
sqlalchemy==2.0.36
asyncpg==0.30.0
```

The versions above are illustrative; I would use versions verified for the project.

I would also consider dependency lock files for reproducible installations.

**Important:** The Docker image should be self-contained and reproducible. It should not depend on undeclared packages installed on a developer's machine.

---

## Q16. New Deployment Causes Errors Because Old and New Database Schemas Are Incompatible

The team deploys a new application version that expects a new database column.

The deployment fails because the production database migration has not been applied.

### What is wrong?

The application deployment and database schema migration are not coordinated.

A new application version may require schema changes that do not exist yet.

### Ideal Interview Answer

I would use a backward-compatible database migration strategy, commonly called expand-and-contract.

For example, suppose a new application version requires a `full_name` column.

**Step 1: Expand**

Add the new nullable column:

```
ALTER TABLE users
ADD COLUMN full_name VARCHAR(255);
```

**Step 2: Deploy compatible application code**

The application supports both old and new schema behavior.

**Step 3: Backfill existing records**

Populate the new column from existing data.

**Step 4: Switch application reads and writes**

Use the new column after data is ready.

**Step 5: Contract**

Remove obsolete columns or constraints in a later deployment after confirming that no old application version depends on them.

I would also consider:

- Migration locking.
- Backup and recovery.
- Large-table migration impact.
- Rolling deployment compatibility.
- Application rollback strategy.

**Important:** Database migrations should be designed to support safe deployment and rollback, not just schema correctness.

---

## Q17. Multiple Docker Containers Cannot Communicate Because of Incorrect Networking

The deployment contains:

```
FastAPI
PostgreSQL
Redis
Celery Worker
```

The FastAPI container can access PostgreSQL but cannot connect to Redis.

The application uses:

```
REDIS_URL = "redis://localhost:6379/0"
```

### What is wrong?

As with database networking, `localhost` refers to the current container.

Redis is running in another container.

### Ideal Interview Answer

I would use the Redis service name as the hostname within the Docker network.

Example Docker Compose:

```
services:
  api:
    build: .
    environment:
      REDIS_URL: redis://redis:6379/0
    depends_on:
      redis:
        condition: service_healthy

  worker:
    build: .
    command: celery -A app.celery_app worker --loglevel=info
    environment:
      REDIS_URL: redis://redis:6379/0
    depends_on:
      redis:
        condition: service_healthy

  redis:
    image: redis:7
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 5
```

Both API and worker containers can resolve `redis` through Docker Compose service discovery.

I would also ensure that both containers use the same broker configuration.

**Important:** Containers should communicate using service names on their shared Docker network, not `localhost`.

---

## Q18. Application Uses Too Many Workers and Performs Worse

The team deploys FastAPI with 16 workers on a machine with 4 CPU cores.

```
uvicorn app.main:app --workers 16
```

The application becomes slower.

### What could be wrong?

The application is oversubscribing available CPU and memory resources.

Too many workers can cause:

- Excessive context switching.
- Increased memory consumption.
- More database connections.
- CPU contention.
- Resource contention.
- Increased downstream load.

### Ideal Interview Answer

I would benchmark worker counts rather than blindly increasing them.

I would consider:

- CPU core count.
- Memory per worker.
- Whether endpoints are I/O-bound or CPU-bound.
- Database connection capacity.
- External service concurrency.
- P95 and P99 latency.

For an asynchronous I/O-heavy FastAPI application, a smaller number of workers may support substantial concurrency.

For CPU-intensive workloads, I would consider separate worker processes or background workers.

I would also calculate total connection-pool usage across workers.

**Important:** Worker count should be based on resource capacity and measured workload characteristics, not a fixed universal formula.

---

## Q19. Deployment Works but Application Returns 502 Bad Gateway

Nginx returns:

```
502 Bad Gateway
```

The FastAPI container appears to be running.

### What could be wrong?

A 502 usually indicates that the reverse proxy could not obtain a valid response from its upstream server.

Possible causes include:

- FastAPI process is not listening.
- Incorrect upstream hostname or port.
- Container networking issue.
- Application startup failure.
- Worker crash.
- Connection refused.
- Incorrect proxy configuration.

### Ideal Interview Answer

I would troubleshoot from the proxy to the application.

First, inspect Nginx logs:

```
docker logs nginx-container
```

Then inspect FastAPI logs:

```
docker logs fastapi-container
```

Check whether the API is listening:

```
docker exec fastapi-container \
    sh -c "python -c 'import urllib.request; print(urllib.request.urlopen(\"http://127.0.0.1:8000/health/live\").status)'"
```

I would verify:

1. Uvicorn is bound to `0.0.0.0`.
2. Nginx uses the correct container service name.
3. Both containers share a network.
4. The correct port is configured.
5. The application has completed startup.
6. The worker processes are healthy.

**Important:** A running container does not necessarily mean that the application inside it is ready to serve requests.

---

## Q20. Deployment Requires Zero or Minimal Downtime

Your application has thousands of active users.

During deployment, the current application version is stopped before the new version starts.

Users experience connection failures.

### What is wrong?

The deployment strategy terminates the existing application before the replacement is ready.

There is no overlap between old and new application instances.

### Ideal Interview Answer

I would consider a rolling deployment or blue-green deployment strategy.

**Rolling deployment:**

```
Old Version:  Instance 1, Instance 2
New Version:  Instance 3 starts

Health check passes

Traffic gradually shifts to Instance 3

Old instances terminate gracefully
```

**Blue-green deployment:**

```
Blue Environment → Current production version
Green Environment → New version

Deploy and validate Green

Switch traffic to Green

Keep Blue available for rollback
```

I would also ensure:

- Readiness checks before traffic routing.
- Graceful shutdown.
- Backward-compatible database migrations.
- Session and WebSocket reconnection handling.
- Background task compatibility between versions.
- Health monitoring during rollout.
- Rollback procedures.

**Important:** Zero-downtime deployment is not achieved only by starting a new container before stopping the old one. Application compatibility, database migrations, connection draining, and background task behavior also matter.

---

**Chapter 23 completed.**

**Next chapter: Chapter 24 – Security Best Practices (Scenario-Based Interview Questions).**

# Chapter 24: Security Best Practices – Scenario-Based Interview Questions

This chapter focuses on practical security problems commonly encountered while developing and maintaining Python and FastAPI backend applications.

---

## Q1. SQL Injection Through Dynamic Query Construction

### Scenario

A developer creates a search API using raw SQL:

```
@app.get("/users")
async def search_users(name: str, db: AsyncSession = Depends(get_db)):
    query = text(
        f"SELECT * FROM users WHERE name = '{name}'"
    )

    result = await db.execute(query)
    return result.mappings().all()
```

An attacker provides a specially crafted `name` parameter to manipulate the SQL query.

### What is wrong?

- User input is directly concatenated into SQL.
- An attacker can manipulate the query structure.
- This can expose, modify, or delete database records depending on database permissions.
- Using raw SQL is not inherently unsafe; constructing SQL with untrusted string concatenation is the problem.

### Ideal Interview Answer

I would use parameterized queries so that user input is treated as data rather than executable SQL.

SQLAlchemy supports named parameters through `text()`.

```
from sqlalchemy import text

@app.get("/users")
async def search_users(
    name: str,
    db: AsyncSession = Depends(get_db)
):
    query = text(
        "SELECT * FROM users WHERE name = :name"
    )

    result = await db.execute(
        query,
        {"name": name}
    )

    return result.mappings().all()
```

For ORM-based queries:

```
stmt = select(User).where(User.name == name)

result = await db.execute(stmt)

users = result.scalars().all()
```

**Important:** Parameterization protects values, but it does not directly parameterize SQL identifiers such as table names, column names, or sort directions. For dynamic identifiers, use an explicit allowlist.

---

## Q2. Passwords Are Stored in Plain Text

### Scenario

A developer implements registration and stores passwords directly in PostgreSQL.

```
@app.post("/register")
async def register(user: UserCreate, db: AsyncSession = Depends(get_db)):
    db_user = User(
        email=user.email,
        password=user.password
    )

    db.add(db_user)
    await db.commit()

    return {"message": "User registered"}
```

During a security review, the team identifies that passwords are stored in plain text.

### What is wrong?

- Anyone gaining database access can read user passwords.
- Database backups and logs may also expose passwords.
- Users frequently reuse passwords across multiple services.
- A database breach can therefore affect accounts on other platforms.

### Ideal Interview Answer

Passwords should never be stored in plain text or encrypted using reversible encryption.

I would use a dedicated password hashing algorithm such as Argon2id.

Unlike encryption, password hashing is intentionally one-way. During login, we verify the submitted password against the stored hash.

Example using `pwdlib`:

```
from pwdlib import PasswordHash

password_hash = PasswordHash.recommended()


def hash_password(password: str) -> str:
    return password_hash.hash(password)


def verify_password(
    plain_password: str,
    hashed_password: str
) -> bool:
    return password_hash.verify(
        plain_password,
        hashed_password
    )
```

Registration:

```
db_user = User(
    email=user.email,
    password_hash=hash_password(user.password)
)
```

Login:

```
if not verify_password(
    request.password,
    db_user.password_hash
):
    raise HTTPException(
        status_code=401,
        detail="Invalid credentials"
    )
```

Additional considerations:

- Use a suitable password hashing cost.
- Allow password hash upgrades when security parameters change.
- Never log passwords.
- Enforce reasonable password length limits.
- Apply login rate limiting.

---

## Q3. Sensitive Information Is Exposed Through API Responses

### Scenario

A developer returns a SQLAlchemy user object directly:

```
@app.get("/users/{user_id}")
async def get_user(
    user_id: int,
    db: AsyncSession = Depends(get_db)
):
    user = await db.get(User, user_id)

    return user
```

The `User` model contains:

```
class User(Base):
    id: Mapped[int]
    email: Mapped[str]
    password_hash: Mapped[str]
    reset_token: Mapped[str | None]
    is_admin: Mapped[bool]
```

### What could be wrong?

Returning database objects directly creates a risk of exposing internal or sensitive fields.

Depending on the serialization approach, fields such as password hashes, reset tokens, internal flags, and other sensitive attributes could be exposed.

### Ideal Interview Answer

I would define separate response schemas and explicitly control which fields are exposed.

FastAPI's `response_model` provides response validation and filtering.

```
from pydantic import BaseModel, ConfigDict


class UserResponse(BaseModel):
    id: int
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
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    return user
```

I would also follow these practices:

- Use separate request, database, and response models.
- Never expose password hashes or authentication tokens.
- Avoid returning complete database records unnecessarily.
- Review response schemas whenever database models change.

---

## Q4. An Authenticated User Can Access Another User's Data

### Scenario

An API allows users to retrieve their orders:

```
@app.get("/users/{user_id}/orders")
async def get_orders(
    user_id: int,
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Order).where(
            Order.user_id == user_id
        )
    )

    return result.scalars().all()
```

A logged-in user changes the URL from:

```
/users/101/orders
```

to:

```
/users/102/orders
```

They can now access another user's orders.

### What is wrong?

This is an example of **Broken Object Level Authorization (BOLA)**, also commonly called an insecure direct object reference (IDOR).

The API checks neither whether the requested user belongs to the authenticated user nor whether the caller has permission to access that resource.

Authentication alone does not guarantee authorization.

### Ideal Interview Answer

I would derive the user identity from the authenticated principal instead of trusting a user ID supplied by the client.

For normal users:

```
@app.get("/my/orders")
async def get_my_orders(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Order).where(
            Order.user_id == current_user.id
        )
    )

    return result.scalars().all()
```

If administrators are allowed to access other users' orders, I would implement explicit role-based and object-level authorization.

```
@app.get("/users/{user_id}/orders")
async def get_user_orders(
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    if (
        current_user.id != user_id
        and current_user.role != "admin"
    ):
        raise HTTPException(
            status_code=403,
            detail="Access denied"
        )

    result = await db.execute(
        select(Order).where(
            Order.user_id == user_id
        )
    )

    return result.scalars().all()
```

For sensitive operations, authorization should also consider tenant ownership, resource relationships, and specific permissions.

**Key point:** Every endpoint that accesses a resource using a client-provided identifier must enforce authorization for that resource.

---

## Q5. JWT Authentication Accepts Expired or Invalid Tokens

### Scenario

A developer decodes a JWT and extracts the user ID:

```
payload = jwt.decode(
    token,
    options={"verify_signature": False}
)

user_id = payload["sub"]
```

The application uses this user ID to authenticate the request.

### What is wrong?

- Signature verification is disabled.
- An attacker can create or modify a token and change its claims.
- Token expiration is not verified.
- The application does not validate the expected issuer or audience.
- The token's signing algorithm and key management are not enforced.

### Ideal Interview Answer

JWTs must be verified before trusting their claims.

I would validate:

1. Signature.
2. Expiration (`exp`).
3. Issuer (`iss`).
4. Audience (`aud`), when applicable.
5. Expected signing algorithm.
6. Required claims such as `sub`.

Example using PyJWT:

```
import jwt
from jwt import InvalidTokenError

SECRET_KEY = "load-from-secret-manager"
ALGORITHM = "HS256"


def verify_access_token(token: str):
    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM],
            issuer="my-auth-service",
            audience="my-api",
            options={
                "require": ["exp", "sub", "iss", "aud"]
            }
        )

        return payload

    except InvalidTokenError:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )
```

In production, signing keys should come from secure configuration or a secret manager, not source code.

For larger systems, asymmetric signing algorithms such as RS256 can be useful because the authentication service signs tokens with a private key while other services verify them using a public key.

**Important:** A valid JWT establishes token authenticity, not necessarily current user status or current permissions. Those may require additional checks.

---

## Q6. Refresh Token Is Reused After Logout

### Scenario

The application issues access and refresh tokens.

When the user logs out, the frontend deletes both tokens.

However, an attacker who previously copied the refresh token can still use it to generate new access tokens.

### What is wrong?

Deleting tokens from the frontend does not invalidate tokens already issued by the server.

JWTs are generally stateless. Unless the backend maintains revocation information or uses another invalidation strategy, a stolen refresh token may remain valid until expiration.

### Ideal Interview Answer

I would implement server-side refresh token management.

A robust approach includes:

- Short-lived access tokens.
- Long-lived refresh tokens with rotation.
- Secure server-side storage of refresh token identifiers or hashes.
- Revocation during logout.
- Detection of refresh token reuse.

Example database model:

```
class RefreshToken(Base):
    id: Mapped[int]
    user_id: Mapped[int]
    token_hash: Mapped[str]
    expires_at: Mapped[datetime]
    revoked_at: Mapped[datetime | None]
```

During refresh:

1. Verify the refresh token cryptographically.
2. Look up its corresponding server-side record.
3. Check that it has not expired or been revoked.
4. Revoke the old token.
5. Issue a new access token and refresh token.
6. Store the new refresh token record.

During logout:

```
await db.execute(
    update(RefreshToken)
    .where(
        RefreshToken.token_hash == token_hash,
        RefreshToken.user_id == current_user.id,
        RefreshToken.revoked_at.is_(None)
    )
    .values(revoked_at=datetime.now(timezone.utc))
)

await db.commit()
```

The token rotation and revocation operations should be performed transactionally.

For browser applications, refresh tokens should generally be stored in `HttpOnly`, `Secure`, appropriately configured `SameSite` cookies rather than JavaScript-accessible storage.

---

## Q7. API Is Vulnerable to Brute-Force Login Attacks

### Scenario

The login endpoint accepts unlimited requests:

```
@app.post("/login")
async def login(request: LoginRequest):
    user = await authenticate_user(
        request.email,
        request.password
    )

    if not user:
        raise HTTPException(
            status_code=401,
            detail="Invalid credentials"
        )

    return create_access_token(user)
```

An attacker repeatedly sends password combinations against a known email address.

### What is wrong?

- There is no rate limiting.
- Attackers can perform automated password guessing.
- Account enumeration may be possible if error messages differ.
- Repeated password hashing can consume significant CPU resources.

### Ideal Interview Answer

I would implement multiple layers of protection:

1. Rate limiting by IP address.
2. Rate limiting by account identifier.
3. Temporary throttling or progressive delays after repeated failures.
4. Generic authentication error messages.
5. Monitoring for suspicious login patterns.
6. MFA for sensitive accounts or operations.

For distributed applications, Redis can maintain rate-limit counters across multiple workers.

A simplified Redis-based fixed-window example:

```
async def check_login_rate_limit(
    redis,
    identifier: str
):
    key = f"login_attempts:{identifier}"

    attempts = await redis.incr(key)

    if attempts == 1:
        await redis.expire(key, 60)

    if attempts > 5:
        raise HTTPException(
            status_code=429,
            detail="Too many login attempts"
        )
```

In production, the increment and expiration operations should be atomic, for example through a Lua script.

The identifier should be normalized and protected against abuse. I would also combine account-based and IP-based limits rather than relying on only one.

---

## Q8. Sensitive Data Is Exposed in Application Logs

### Scenario

A developer logs the entire login request:

```
logger.info(
    "Login request: %s",
    request.model_dump()
)
```

The request contains:

```
{
  "email": "user@example.com",
  "password": "MySecretPassword123"
}
```

The password is now stored in application logs.

### What is wrong?

Logs may be accessible to developers, monitoring systems, external logging providers, and support teams.

Logging passwords, access tokens, refresh tokens, API keys, or sensitive personal data can create a serious security vulnerability.

### Ideal Interview Answer

I would implement structured logging with explicit field selection and sensitive-data redaction.

Instead of logging the entire request:

```
logger.info(
    "Login attempt",
    extra={
        "email": request.email,
        "event": "login_attempt"
    }
)
```

For authorization headers or request metadata, sensitive fields should be removed before logging.

Example:

```
SENSITIVE_FIELDS = {
    "password",
    "access_token",
    "refresh_token",
    "authorization",
    "api_key"
}


def sanitize(data: dict) -> dict:
    return {
        key: (
            "***REDACTED***"
            if key.lower() in SENSITIVE_FIELDS
            else value
        )
        for key, value in data.items()
    }
```

Additional practices:

- Never log raw authentication headers.
- Avoid logging complete request bodies by default.
- Mask or hash identifiers where appropriate.
- Restrict log access.
- Define retention policies.
- Avoid exposing internal exception details in client responses.

---

## Q9. Cross-Site Request Forgery (CSRF) in Cookie-Based Authentication

### Scenario

A browser application uses cookies for authentication.

The backend accepts state-changing requests:

```
@app.post("/transfer")
async def transfer_money(
    request: TransferRequest,
    current_user: User = Depends(get_current_user)
):
    await transfer_funds(
        current_user.id,
        request.amount
    )

    return {"message": "Transfer successful"}
```

The browser automatically attaches authentication cookies to matching requests.

An attacker creates a malicious website that causes the victim's browser to send a transfer request to the application.

### What is wrong?

This is a potential Cross-Site Request Forgery (CSRF) vulnerability.

The browser automatically sends cookies, so the backend may receive an authenticated request initiated by another website.

### Ideal Interview Answer

For cookie-based authentication, I would implement CSRF protection for state-changing operations.

Common protections include:

- CSRF tokens.
- `SameSite` cookie attributes.
- Origin and Referer validation.
- Avoiding state changes through GET requests.

A simplified CSRF token validation dependency:

```
from fastapi import Request, HTTPException


async def verify_csrf(request: Request):
    csrf_cookie = request.cookies.get("csrf_token")
    csrf_header = request.headers.get("X-CSRF-Token")

    if (
        not csrf_cookie
        or not csrf_header
        or not secrets.compare_digest(
            csrf_cookie,
            csrf_header
        )
    ):
        raise HTTPException(
            status_code=403,
            detail="CSRF validation failed"
        )
```

Apply it to state-changing endpoints:

```
@app.post(
    "/transfer",
    dependencies=[Depends(verify_csrf)]
)
async def transfer_money(...):
    ...
```

This example demonstrates the double-submit pattern; production implementations should use a properly designed CSRF token strategy, including secure token generation and cookie configuration.

For cookies, I would generally use:

```
response.set_cookie(
    key="access_token",
    value=token,
    httponly=True,
    secure=True,
    samesite="lax"
)
```

`SameSite` is an additional defense, not a universal replacement for CSRF protection.

**Important distinction:** APIs using bearer tokens explicitly attached by frontend JavaScript are generally less exposed to traditional cookie-based CSRF, but they have other token-storage and XSS risks.

---

## Q10. File Upload API Allows Malicious Files

### Scenario

A developer creates a file upload endpoint:

```
@app.post("/upload")
async def upload_file(file: UploadFile):
    content = await file.read()

    with open(file.filename, "wb") as f:
        f.write(content)

    return {"message": "Uploaded"}
```

The API is publicly accessible.

### What could be wrong?

Several security issues exist:

- No file size limit.
- No file type validation.
- User-controlled filename may contain path traversal sequences.
- Files may overwrite existing files.
- Malicious files may be uploaded.
- Files may be stored in a publicly executable location.
- Reading the entire file into memory can cause memory exhaustion.

### Ideal Interview Answer

I would implement file upload validation and secure storage.

Important protections include:

1. Enforce file size limits.
2. Validate allowed extensions.
3. Verify actual file content rather than trusting the supplied MIME type.
4. Generate server-side filenames.
5. Store uploads outside executable application directories.
6. Apply malware scanning where required.
7. Restrict download access.
8. Stream large uploads instead of loading everything into memory.

Example:

```
import uuid
from pathlib import Path

from fastapi import UploadFile, HTTPException

UPLOAD_DIR = Path("/var/app/uploads")

ALLOWED_EXTENSIONS = {".pdf", ".png", ".jpg"}
MAX_FILE_SIZE = 5 * 1024 * 1024


async def save_upload(file: UploadFile):
    extension = Path(file.filename or "").suffix.lower()

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file type"
        )

    UPLOAD_DIR.mkdir(
        parents=True,
        exist_ok=True
    )

    filename = f"{uuid.uuid4().hex}{extension}"
    destination = UPLOAD_DIR / filename

    size = 0

    try:
        with destination.open("wb") as output:
            while chunk := await file.read(1024 * 1024):
                size += len(chunk)

                if size > MAX_FILE_SIZE:
                    raise HTTPException(
                        status_code=413,
                        detail="File too large"
                    )

                output.write(chunk)

    except Exception:
        destination.unlink(missing_ok=True)
        raise

    finally:
        await file.close()

    return filename
```

This is only a basic example. Production validation should inspect file signatures or parse the file format, not rely only on the extension. Also enforce limits at the reverse proxy or server layer because multipart parsing can consume resources before endpoint-level checks run.

---

## Q11. CORS Is Configured to Allow Every Origin

### Scenario

A developer configures CORS:

```
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)
```

The application uses browser cookies for authentication.

### What is wrong?

- Allowing every origin is unnecessarily permissive.
- Credentialed cross-origin requests require explicit origin handling.
- Wildcard origins cannot be used as a valid permissive credentialed-origin configuration.
- Untrusted websites may gain access to cross-origin API responses if the policy is misconfigured.

### Ideal Interview Answer

I would configure CORS using an explicit allowlist of trusted frontend origins.

```
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://app.example.com",
        "https://admin.example.com"
    ],
    allow_credentials=True,
    allow_methods=[
        "GET",
        "POST",
        "PUT",
        "PATCH",
        "DELETE"
    ],
    allow_headers=[
        "Authorization",
        "Content-Type",
        "X-CSRF-Token"
    ]
)
```

CORS is a browser-enforced cross-origin access policy. It is not an authentication or authorization mechanism.

Even with correct CORS configuration, the backend must independently authenticate users and authorize every protected operation.

---

## Q12. User Can Modify Fields They Should Not Be Allowed to Change

### Scenario

The application has this update endpoint:

```
@app.patch("/users/{user_id}")
async def update_user(
    user_id: int,
    data: dict,
    db: AsyncSession = Depends(get_db)
):
    user = await db.get(User, user_id)

    for key, value in data.items():
        setattr(user, key, value)

    await db.commit()

    return {"message": "Updated"}
```

A normal user sends:

```
{
  "email": "attacker@example.com",
  "is_admin": true
}
```

The user successfully modifies the admin field.

### What is wrong?

This is a mass assignment vulnerability.

The backend blindly assigns client-controlled fields to a database object.

An attacker can modify sensitive attributes such as:

- `is_admin`
- `role`
- `account_status`
- `balance`
- `tenant_id`
- `is_verified`

### Ideal Interview Answer

I would use dedicated update schemas containing only fields that the client is allowed to modify.

```
class UserUpdate(BaseModel):
    name: str | None = None
    phone: str | None = None
```

Endpoint:

```
@app.patch("/users/me")
async def update_profile(
    data: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    updates = data.model_dump(
        exclude_unset=True
    )

    for key, value in updates.items():
        setattr(current_user, key, value)

    await db.commit()

    return {"message": "Profile updated"}
```

Administrative fields should be updated through separate privileged endpoints with explicit authorization.

I would also avoid relying only on frontend restrictions. All field-level permissions must be enforced by the backend.

---

## Q13. Server-Side Request Forgery (SSRF) Through a URL Fetch API

### Scenario

The application allows users to provide a URL, and the backend downloads the content:

```
@app.post("/fetch-url")
async def fetch_url(url: str):
    async with httpx.AsyncClient() as client:
        response = await client.get(url)

    return {
        "content": response.text
    }
```

An attacker provides a URL pointing to an internal service or private network address.

### What is wrong?

This can create a Server-Side Request Forgery (SSRF) vulnerability.

The backend may be able to access resources unavailable to external users, such as:

- Internal application services.
- Private network endpoints.
- Database administration interfaces.
- Cloud metadata services.
- Internal monitoring endpoints.

### Ideal Interview Answer

I would avoid accepting arbitrary URLs whenever possible.

If the business requirement needs URL fetching, I would implement strict destination validation and network-level restrictions.

For example:

```
from urllib.parse import urlparse
import ipaddress
import socket


def validate_public_url(url: str):
    parsed = urlparse(url)

    if parsed.scheme != "https":
        raise HTTPException(
            status_code=400,
            detail="Only HTTPS URLs are allowed"
        )

    if not parsed.hostname:
        raise HTTPException(
            status_code=400,
            detail="Invalid URL"
        )

    addresses = socket.getaddrinfo(
        parsed.hostname,
        None
    )

    for address in addresses:
        ip = ipaddress.ip_address(
            address[4][0]
        )

        if not ip.is_global:
            raise HTTPException(
                status_code=400,
                detail="Private destinations are not allowed"
            )
```

However, this validation alone is not sufficient for production because DNS rebinding and time-of-check/time-of-use issues can occur.

I would additionally:

- Restrict outbound network access using firewall or network policies.
- Disable redirects or validate every redirect destination.
- Resolve and validate destination IPs at connection time.
- Use strict timeouts and response size limits.
- Prefer an allowlist of permitted domains.

**Key point:** SSRF protection must be enforced at both the application and network layers.

---

## Q14. Application Does Not Enforce Request Size Limits

### Scenario

An endpoint accepts arbitrary JSON payloads:

```
@app.post("/process")
async def process_data(data: dict):
    return process_large_payload(data)
```

An attacker sends extremely large payloads repeatedly.

### What could be wrong?

- The application may consume excessive memory.
- JSON parsing can consume significant CPU.
- Large payloads can increase request latency.
- Multiple concurrent requests can exhaust server resources.
- The application may become unavailable to legitimate users.

This is a potential denial-of-service vulnerability.

### Ideal Interview Answer

I would apply request size limits at multiple layers.

**1. Reverse proxy or API gateway**

Configure a maximum request body size before the request reaches the application.

**2. Application-level validation**

Validate collection sizes and nested payload limits.

```
from pydantic import BaseModel, Field


class BatchRequest(BaseModel):
    items: list[int] = Field(
        min_length=1,
        max_length=1000
    )
```

**3. Concurrency controls**

Limit the number of expensive operations running simultaneously.

```
processing_semaphore = asyncio.Semaphore(20)


@app.post("/process")
async def process_data(data: BatchRequest):
    async with processing_semaphore:
        return await process_items(data.items)
```

I would also configure request timeouts, rate limits, and monitoring for unusually large or frequent requests.

A semaphore limits concurrent processing, but it does not replace request-size limits because the request body may already have been received and parsed.

---

## Q15. Secrets Are Hardcoded in Source Code

### Scenario

A developer commits the following configuration:

```
DATABASE_URL = (
    "postgresql://admin:password123@localhost/app"
)

JWT_SECRET = "my-super-secret-key"

PAYMENT_API_KEY = "sk_live_123456"
```

The repository is pushed to a shared Git repository.

### What is wrong?

- Credentials are exposed to anyone with repository access.
- Git history may retain secrets even after the latest commit is modified.
- The same credentials may be reused across environments.
- Secrets can leak through logs, build artifacts, or container images.

### Ideal Interview Answer

I would externalize secrets and load them through environment configuration or a dedicated secret-management service.

Example:

```
from pydantic_settings import BaseSettings
from pydantic import SecretStr


class Settings(BaseSettings):
    database_url: SecretStr
    jwt_secret: SecretStr
    payment_api_key: SecretStr

    model_config = {
        "env_file": ".env"
    }


settings = Settings()
```

Environment variables:

```
DATABASE_URL=postgresql://...
JWT_SECRET=...
PAYMENT_API_KEY=...
```

Additional practices:

- Never commit `.env` files containing real secrets.
- Add secret files to `.gitignore`.
- Use separate credentials for development, staging, and production.
- Rotate compromised credentials immediately.
- Scan repositories for accidentally committed secrets.
- Restrict access using least privilege.
- Avoid logging secret values.

If a secret has already been committed, deleting it from the latest source file is not enough. The exposed credential must be rotated or revoked.

---

## Q16. Application Uses an Overly Privileged Database Account

### Scenario

The application connects to PostgreSQL using a superuser account:

```
DATABASE_URL=postgresql://postgres:password@db/app
```

The backend only needs to read and modify application tables.

### What is wrong?

If the application is compromised through SQL injection or another vulnerability, the attacker inherits the privileges of the database account.

A superuser account can potentially:

- Read unrelated databases.
- Modify database roles.
- Create or remove database objects.
- Change permissions.
- Perform destructive operations.

### Ideal Interview Answer

I would follow the principle of least privilege.

The application should connect using a dedicated database role with only the permissions required by the application.

For example:

```
CREATE ROLE app_user
LOGIN
PASSWORD 'use-a-secure-secret';

GRANT CONNECT ON DATABASE app TO app_user;

GRANT USAGE ON SCHEMA public TO app_user;

GRANT SELECT, INSERT, UPDATE, DELETE
ON ALL TABLES IN SCHEMA public
TO app_user;

GRANT USAGE, SELECT
ON ALL SEQUENCES IN SCHEMA public
TO app_user;
```

In addition, I would:

- Use a separate role for database migrations.
- Avoid superuser credentials in application containers.
- Restrict database network access.
- Rotate credentials periodically and after suspected exposure.
- Review permissions when new features are introduced.

The application runtime should not have schema modification privileges unless there is a specific requirement.

---

## Q17. API Allows Unlimited Expensive Operations

### Scenario

An endpoint generates reports:

```
@app.post("/reports/generate")
async def generate_report(
    request: ReportRequest
):
    report = await generate_large_report(request)

    return report
```

Users can invoke this endpoint repeatedly, triggering expensive database queries and CPU-intensive processing.

### What could be wrong?

Even authenticated users can cause denial of service if expensive operations are unrestricted.

Possible consequences include:

- CPU exhaustion.
- Database connection pool exhaustion.
- Memory pressure.
- Excessive external API usage.
- Increased infrastructure costs.

### Ideal Interview Answer

I would apply resource-aware rate limiting and workload isolation.

My approach would include:

1. Rate limiting per user or tenant.
2. Maximum report date ranges and result sizes.
3. Concurrency limits.
4. Moving expensive work to Celery workers.
5. Queue limits and task quotas.
6. Monitoring execution time and resource consumption.

Example:

```
@app.post("/reports/generate")
async def generate_report(
    request: ReportRequest,
    current_user: User = Depends(get_current_user)
):
    if request.date_range_days > 90:
        raise HTTPException(
            status_code=400,
            detail="Date range too large"
        )

    task = generate_report_task.delay(
        current_user.id,
        request.model_dump()
    )

    return {
        "task_id": task.id,
        "status": "queued"
    }
```

I would also prevent users from creating unlimited queued jobs.

The objective is to protect shared resources while allowing legitimate workloads to complete.

---

## Q18. Security Headers Are Missing

### Scenario

The application returns responses without security-related HTTP headers.

The frontend is a browser application, and the backend serves some browser-accessible content.

### What could be wrong?

Missing security headers may increase exposure to browser-based attacks, depending on how the application is deployed.

Examples include:

- Clickjacking.
- MIME-type sniffing.
- Insecure transport.
- Some cross-site scripting scenarios.

### Ideal Interview Answer

I would configure appropriate security headers based on the application's deployment architecture.

Example FastAPI middleware:

```
@app.middleware("http")
async def security_headers(request, call_next):
    response = await call_next(request)

    response.headers["X-Content-Type-Options"] = "nosniff"

    response.headers["X-Frame-Options"] = "DENY"

    response.headers["Referrer-Policy"] = (
        "strict-origin-when-cross-origin"
    )

    response.headers["Strict-Transport-Security"] = (
        "max-age=31536000; includeSubDomains"
    )

    return response
```

For Content Security Policy (CSP), I would define a policy appropriate to the frontend and its required resources. CSP is generally most relevant to browser-rendered content and is not a substitute for proper output encoding.

HSTS should only be enabled when the application is correctly served over HTTPS and the domain configuration supports it.

I would also verify that headers are consistently applied to error responses and responses generated by the reverse proxy.

---

# Rapid-Fire Security Scenarios

### Q19. A user submits `tenant_id` in the request body and accesses another tenant's records. What would you do?

**Answer:** Never trust the client-provided tenant ID for authorization. Derive tenant identity from the authenticated principal and enforce tenant filtering at the repository or service layer. For sensitive systems, consider database-level row-level security as an additional defense.

### Q20. An API returns different messages for unknown email addresses and incorrect passwords. What is the risk?

**Answer:** This can enable account enumeration. Return a generic authentication error such as `Invalid credentials` for both cases. Also apply rate limiting and monitor suspicious login patterns.

### Q21. An attacker sends a very long string to a regular expression-based validation endpoint, causing high CPU usage. What is the risk?

**Answer:** This may be a Regular Expression Denial of Service (ReDoS) vulnerability. Avoid catastrophic-backtracking patterns, limit input lengths, use safer regex patterns or appropriate regex engines, and apply request timeouts.

### Q22. A user can access a password-reset link multiple times. What would you improve?

**Answer:** Reset tokens should be cryptographically random, short-lived, securely stored, and single-use. Store a hash of the token, validate expiration and usage status, and invalidate the token transactionally after a successful password reset.

### Q23. A password-reset endpoint reveals whether an email address exists. How would you fix it?

**Answer:** Return the same generic response regardless of whether the account exists. Avoid observable timing differences where practical, rate-limit requests, and monitor abuse.

### Q24. A backend service accepts an unsigned webhook from a payment provider. What is the risk?

**Answer:** Attackers may forge webhook requests and trigger unauthorized business operations. Verify the provider's webhook signature over the raw request body, validate timestamps to prevent replay attacks, and make event processing idempotent.

### Q25. A developer assumes that HTTPS alone makes an API secure. Is that correct?

**Answer:** No. HTTPS protects data in transit, but it does not prevent SQL injection, broken authorization, weak authentication, insecure file uploads, CSRF, SSRF, or business-logic vulnerabilities. Security requires controls at the transport, application, data, and infrastructure layers.

---

**Chapter 24 completed.**

**Next Chapter: Chapter 25 – Production Best Practices (Scenario-Based Interview Questions).**

# Chapter 25: Production Best Practices – Scenario-Based Interview Questions

This chapter covers practical challenges involved in running Python and FastAPI applications in production. The focus is on reliability, resilience, observability, maintainability, scalability, and operational safety.

---

## Q1. API Becomes Unavailable When an External Service Is Down

### Scenario

An order API depends on an external payment service:

```
@app.post("/orders")
async def create_order(request: OrderRequest):
    payment = await payment_client.charge(
        request.amount
    )

    order = await save_order(request, payment)

    return order
```

When the payment provider becomes unavailable or responds slowly, the order API also becomes slow or unavailable.

### What is wrong?

The application has a direct dependency on an external service without sufficient resilience mechanisms.

Potential problems include:

- Requests wait indefinitely or for too long.
- Connections remain occupied.
- Concurrent requests accumulate.
- Application resources become exhausted.
- A failure in one dependency affects unrelated API operations.

This is known as **cascading failure**.

### Ideal Interview Answer

I would implement multiple resilience mechanisms:

1. Connection and read timeouts.
2. Limited retries for transient failures.
3. Exponential backoff with jitter.
4. Circuit breaker.
5. Concurrency limits.
6. Graceful degradation where business requirements allow it.

Example using HTTPX:

```
import httpx

payment_client = httpx.AsyncClient(
    base_url="https://payment.example.com",
    timeout=httpx.Timeout(
        connect=2.0,
        read=5.0,
        write=5.0,
        pool=2.0
    ),
    limits=httpx.Limits(
        max_connections=100,
        max_keepalive_connections=20
    )
)
```

For retries, I would only retry operations that are safe to retry or protected by an idempotency mechanism.

For payment operations, I would send an idempotency key so that a retry does not charge the customer twice.

A circuit breaker can temporarily stop requests to a failing dependency and allow it time to recover.

**Important:** I would not blindly retry every failure. Authentication errors, validation errors, and other permanent failures should not be retried.

---

## Q2. Application Starts Successfully but Fails When Database Is Unavailable

### Scenario

The application starts without checking database availability:

```
app = FastAPI()


@app.get("/users")
async def get_users(
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(User))
    return result.scalars().all()
```

The application is deployed before PostgreSQL becomes ready. Incoming requests fail with connection errors.

### What is wrong?

Application process startup and dependency readiness are different things.

The application may be running while its required dependencies are unavailable.

If deployment infrastructure only checks whether the process is running, it may route traffic to an application that cannot serve requests.

### Ideal Interview Answer

I would implement:

- Database connection configuration with timeouts.
- Startup validation for critical dependencies where appropriate.
- Retry with bounded backoff during initialization.
- Readiness and liveness health checks.
- Orchestrator-level dependency readiness handling.

Example:

```
from contextlib import asynccontextmanager
from fastapi import FastAPI
from sqlalchemy import text


@asynccontextmanager
async def lifespan(app: FastAPI):
    async with engine.connect() as connection:
        await connection.execute(text("SELECT 1"))

    yield

    await engine.dispose()


app = FastAPI(lifespan=lifespan)
```

For production, I would distinguish:

**Liveness check:** Is the application process alive and functioning?

**Readiness check:** Is the application ready to receive traffic, including having access to required dependencies?

I would avoid making liveness depend directly on PostgreSQL. Otherwise, a temporary database outage could cause the orchestrator to repeatedly restart otherwise healthy application instances.

---

## Q3. Application Works in Development but Fails in Production

### Scenario

The application works locally but fails after deployment.

The developer discovers that different environments use different package versions.

For example:

```
Development:
fastapi==0.x
sqlalchemy==2.x

Production:
fastapi==latest
sqlalchemy==latest
```

### What is wrong?

The application does not have reproducible dependency management.

Unpinned or loosely controlled dependencies can introduce breaking changes and inconsistent behavior across environments.

### Ideal Interview Answer

I would use a dependency management strategy that ensures reproducible builds.

For example, maintain a dependency declaration and lock file using a package manager such as Poetry or uv.

A requirements file can also pin exact versions:

```
fastapi==0.115.0
sqlalchemy==2.0.35
httpx==0.27.2
pydantic==2.9.2
```

The exact versions are illustrative, not a recommendation to use these versions today.

My production practices would include:

- Pin direct and transitive dependencies through a lock file.
- Use the same lock file across environments.
- Test dependency upgrades before deployment.
- Avoid installing unrestricted latest versions in production.
- Scan dependencies for known vulnerabilities.
- Build immutable deployment artifacts.

I would also ensure that CI builds and tests the same dependency set that will be deployed.

---

## Q4. One Request Causes Multiple Database Queries and Takes Too Long

### Scenario

An endpoint retrieves 100 orders and then accesses each order's customer:

```
orders = await db.execute(select(Order))

orders = orders.scalars().all()

for order in orders:
    print(order.customer.name)
```

The endpoint generates many database queries.

### What is wrong?

This is the N+1 query problem.

The application executes:

- One query to retrieve orders.
- Additional queries to retrieve each order's customer.

As the number of orders increases, database round trips also increase.

### Ideal Interview Answer

I would inspect the generated SQL and use appropriate eager loading.

For example:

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

For a many-to-one relationship, `joinedload()` may also be appropriate:

```
from sqlalchemy.orm import joinedload

stmt = (
    select(Order)
    .options(joinedload(Order.customer))
)
```

I would choose the loading strategy based on relationship cardinality and expected result size.

For production troubleshooting, I would inspect:

- Query count.
- Query execution time.
- Query plans.
- Database connection pool usage.
- Application-level latency.

I would avoid blindly applying eager loading to every relationship because loading large object graphs can create unnecessarily expensive queries and large responses.

---

## Q5. Application Memory Keeps Increasing Over Time

### Scenario

A FastAPI application runs normally after deployment.

However, memory usage gradually increases until the container is restarted due to memory exhaustion.

The application contains:

```
cache = {}


@app.get("/data/{key}")
async def get_data(key: str):
    if key not in cache:
        cache[key] = await fetch_data(key)

    return cache[key]
```

### What is wrong?

The global dictionary grows without any expiration or eviction mechanism.

It can retain data indefinitely.

Other possible causes include:

- Unbounded caches.
- Retained references.
- Large in-memory collections.
- Background tasks that are never cleaned up.
- Resource leaks.
- Large objects retained by closures or global variables.

### Ideal Interview Answer

I would first investigate memory growth rather than assuming a memory leak.

Useful tools include:

- `tracemalloc` for Python allocation tracking.
- Process memory metrics.
- Heap profiling tools.
- Application-level cache metrics.

Example:

```
import tracemalloc

tracemalloc.start()

# Execute application workload.

snapshot = tracemalloc.take_snapshot()

for statistic in snapshot.statistics("lineno")[:10]:
    print(statistic)
```

For caching, I would use a bounded cache with expiration or an external cache such as Redis.

I would also review:

- Cache size and eviction policies.
- Background task lifecycle.
- Large query result handling.
- File and database resource cleanup.
- Objects retained across requests.

**Important:** `tracemalloc` tracks Python memory allocations. It does not explain every source of process memory usage, such as all native-library allocations.

---

## Q6. Background Task Fails but the API Already Returned Success

### Scenario

The API creates an order and schedules an email:

```
@app.post("/orders")
async def create_order(
    request: OrderRequest,
    background_tasks: BackgroundTasks
):
    order = await save_order(request)

    background_tasks.add_task(
        send_order_email,
        order.id
    )

    return {
        "order_id": order.id,
        "status": "created"
    }
```

The email task fails after the API has returned a successful response.

### What is wrong?

FastAPI `BackgroundTasks` executes work in the application process after the response is sent.

It does not provide durable task execution.

If the process crashes, restarts, or is terminated, the task may be lost.

### Ideal Interview Answer

I would distinguish between lightweight best-effort work and business-critical background processing.

For non-critical tasks, FastAPI `BackgroundTasks` may be sufficient.

For important tasks such as:

- Payment processing.
- Order fulfillment.
- Notifications that must be delivered.
- Financial reconciliation.

I would use a durable task queue such as Celery with a message broker.

Example:

```
@app.post("/orders")
async def create_order(request: OrderRequest):
    order = await save_order(request)

    send_order_email_task.delay(order.id)

    return {
        "order_id": order.id,
        "status": "created"
    }
```

However, publishing a Celery task immediately after committing a database transaction introduces a possible dual-write problem: the database commit may succeed while task publication fails.

For critical workflows, I would use the **transactional outbox pattern**:

1. Save the order.
2. Save an outbox event in the same database transaction.
3. A separate publisher reads unpublished events.
4. Publish events to the broker.
5. Mark events as published.

Consumers should also be idempotent because message delivery may happen more than once.

---

## Q7. Application Returns Incorrect Results During Concurrent Requests

### Scenario

The application stores the currently authenticated user in a global variable:

```
current_user_id = None


@app.middleware("http")
async def user_middleware(request, call_next):
    global current_user_id

    current_user_id = extract_user_id(request)

    response = await call_next(request)

    return response
```

During concurrent requests, one user's request sometimes uses another user's identity.

### What is wrong?

The global variable is shared across requests handled by the same process.

Concurrent requests can overwrite the value.

This creates a race condition and can lead to serious data leakage.

### Ideal Interview Answer

Request-specific data should never be stored in mutable global variables.

I would use FastAPI dependencies to pass authenticated user information explicitly.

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

If request context must be accessed across multiple layers without explicitly passing it through every function, `contextvars` can be used.

```
from contextvars import ContextVar

request_id_var = ContextVar(
    "request_id",
    default=None
)
```

However, explicit dependency injection and function parameters are generally easier to understand and test.

I would use `contextvars` primarily for cross-cutting context such as request IDs and tracing metadata.

---

## Q8. API Returns Success Even When Database Commit Fails

### Scenario

A developer implements an endpoint:

```
@app.post("/users")
async def create_user(
    request: UserCreate,
    db: AsyncSession = Depends(get_db)
):
    user = User(
        email=request.email
    )

    db.add(user)

    try:
        await db.commit()
    except Exception:
        logger.exception("User creation failed")

    return {
        "message": "User created"
    }
```

If the database commit fails, the endpoint still returns success.

### What is wrong?

The exception is swallowed.

The API response does not reflect the actual transaction outcome.

This creates inconsistency between the client's understanding and the persisted state.

### Ideal Interview Answer

I would allow the exception to propagate to centralized exception handling after rolling back the transaction.

```
@app.post("/users")
async def create_user(
    request: UserCreate,
    db: AsyncSession = Depends(get_db)
):
    user = User(email=request.email)

    db.add(user)

    try:
        await db.commit()
        await db.refresh(user)

    except Exception:
        await db.rollback()

        logger.exception(
            "Failed to create user"
        )

        raise

    return {
        "id": user.id,
        "email": user.email
    }
```

I would also map known database errors to appropriate application-level responses.

For example:

- Unique constraint violation → HTTP 409.
- Invalid request → HTTP 400 or 422.
- Unexpected database failure → HTTP 500.

I would avoid exposing internal database details to the client.

---

## Q9. Deployment Causes All Existing WebSocket Connections to Disconnect

### Scenario

The application supports WebSocket connections for real-time notifications.

During deployment, the old application instances are terminated immediately.

All connected clients lose their connections.

### What is wrong?

WebSocket connections are long-lived.

A deployment strategy that immediately terminates old instances can interrupt active connections.

### Ideal Interview Answer

I would implement graceful shutdown and client reconnection support.

My approach would include:

1. Stop accepting new connections on old instances.
2. Allow existing connections a controlled drain period.
3. Notify clients about server shutdown where possible.
4. Allow clients to reconnect to healthy instances.
5. Support replay or recovery of missed messages where required.

A simple client reconnection strategy should use exponential backoff with jitter.

For reliable event delivery, I would assign event IDs and maintain a way to retrieve missed events.

I would also avoid depending on in-memory connection state for cross-worker message delivery.

A shared messaging mechanism such as Redis Pub/Sub or Redis Streams may be used depending on delivery requirements.

**Important:** Graceful shutdown reduces disruption but does not guarantee that WebSocket connections will survive deployment. Clients must be designed to reconnect.

---

## Q10. One Slow API Request Consumes All Available Database Connections

### Scenario

The application has a database connection pool configured as:

```
engine = create_async_engine(
    DATABASE_URL,
    pool_size=20,
    max_overflow=10
)
```

Some endpoints execute slow external API calls while holding database sessions open.

Under load, other endpoints fail with connection pool timeout errors.

### What is wrong?

The application holds database connections longer than necessary.

For example:

```
async def create_order(db: AsyncSession):
    order = Order(...)
    db.add(order)

    await db.flush()

    payment = await call_payment_service()

    await db.commit()

    return order
```

The database session remains involved while waiting for the external payment service.

This unnecessarily increases connection occupancy.

### Ideal Interview Answer

I would minimize the time a database connection is held.

A better design is to separate external API calls from database transaction boundaries where the business workflow permits it.

However, payment workflows need careful state management because external payment operations cannot participate in a normal PostgreSQL transaction.

A practical workflow could be:

1. Create an order with `PENDING` status and commit.
2. Initiate payment using an idempotency key.
3. Update the order based on the payment result.
4. Handle uncertain outcomes through reconciliation or provider webhooks.

Example:

```
async def create_order(
    request: OrderRequest,
    db: AsyncSession
):
    async with db.begin():
        order = Order(
            status="PENDING",
            amount=request.amount
        )

        db.add(order)
        await db.flush()

        order_id = order.id

    payment = await payment_client.charge(
        amount=request.amount,
        idempotency_key=f"order-{order_id}"
    )

    async with db.begin():
        order = await db.get(Order, order_id)

        order.status = (
            "PAID" if payment.success
            else "PAYMENT_FAILED"
        )

    return order
```

In a real system, payment processing may be asynchronous, and the order state should be updated through a reliable workflow.

The key principle is to avoid holding database connections while waiting for unrelated network operations.

---

## Q11. Application Has No Visibility Into Which Requests Are Slow

### Scenario

Users report that the API is slow.

The team only has basic application logs:

```
logger.info("Request received")
logger.info("Request completed")
```

There is no request ID, execution duration, or dependency-level timing.

### What is wrong?

The application lacks sufficient observability.

Basic logs do not help identify which stage is responsible for latency.

The bottleneck could be:

- Middleware.
- Authentication.
- Database queries.
- External APIs.
- Business logic.
- Response serialization.

### Ideal Interview Answer

I would implement three pillars of observability:

**1. Logs**

Capture structured events with request IDs, relevant metadata, and error details.

**2. Metrics**

Track:

- Request count.
- Request latency.
- Error rate.
- Database pool utilization.
- External API latency.
- Queue depth.
- CPU and memory utilization.

**3. Distributed tracing**

Trace requests across multiple services and identify slow operations.

For request timing:

```
import time
import logging

logger = logging.getLogger(__name__)


@app.middleware("http")
async def request_metrics(request, call_next):
    start = time.perf_counter()

    response = await call_next(request)

    duration = time.perf_counter() - start

    logger.info(
        "request_completed",
        extra={
            "method": request.method,
            "path": request.url.path,
            "status_code": response.status_code,
            "duration_seconds": duration
        }
    )

    return response
```

For production, I would use instrumentation tools such as OpenTelemetry for tracing and a metrics system such as Prometheus.

I would also avoid logging sensitive information and high-cardinality values unnecessarily.

---

## Q12. API Returns HTTP 200 Even When the Request Fails

### Scenario

A developer uses this pattern:

```
@app.post("/orders")
async def create_order(request: OrderRequest):
    try:
        order = await process_order(request)

        return {
            "success": True,
            "data": order
        }

    except Exception as exc:
        return {
            "success": False,
            "error": str(exc)
        }
```

Every request returns HTTP 200, even when the operation fails.

### What is wrong?

The HTTP status code does not represent the actual outcome.

This creates problems for:

- API clients.
- Monitoring systems.
- Reverse proxies.
- Retry mechanisms.
- Alerting.
- API integrations.

It also exposes internal exception details.

### Ideal Interview Answer

I would use appropriate HTTP status codes and centralized exception handling.

```
@app.post("/orders")
async def create_order(request: OrderRequest):
    try:
        order = await process_order(request)

        return {
            "success": True,
            "data": order
        }

    except InsufficientInventoryError:
        raise HTTPException(
            status_code=409,
            detail="Insufficient inventory"
        )
```

Unexpected exceptions should be logged internally and returned as generic server errors.

I would establish consistent error response formats across the application.

For example:

```
{
  "error": {
    "code": "INSUFFICIENT_INVENTORY",
    "message": "Insufficient inventory"
  }
}
```

The API should distinguish between client errors, business conflicts, and unexpected server failures.

---

## Q13. Application Uses a Single Global Async HTTP Client Incorrectly

### Scenario

A developer creates a new HTTP client for every request:

```
@app.get("/external-data")
async def get_external_data():
    async with httpx.AsyncClient() as client:
        response = await client.get(
            "https://api.example.com/data"
        )

    return response.json()
```

The endpoint receives thousands of requests per minute.

### What could be wrong?

Creating a new client for every request prevents effective connection reuse and can increase:

- TCP connection overhead.
- TLS handshake overhead.
- Connection churn.
- Resource consumption.

### Ideal Interview Answer

I would create a shared HTTP client during application lifespan and reuse it across requests.

```
from contextlib import asynccontextmanager
import httpx


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.http_client = httpx.AsyncClient(
        timeout=10.0,
        limits=httpx.Limits(
            max_connections=100,
            max_keepalive_connections=20
        )
    )

    yield

    await app.state.http_client.aclose()


app = FastAPI(lifespan=lifespan)
```

Dependency:

```
def get_http_client(request: Request):
    return request.app.state.http_client
```

Endpoint:

```
@app.get("/external-data")
async def get_external_data(
    client: httpx.AsyncClient = Depends(get_http_client)
):
    response = await client.get(
        "https://api.example.com/data"
    )

    response.raise_for_status()

    return response.json()
```

The client should be shared within an application process, not recreated for every request.

Each worker process will have its own client and connection pool.

I would also configure timeouts, connection limits, and lifecycle cleanup.

---

## Q14. Application Runs Multiple Workers but Uses In-Memory State

### Scenario

The application stores OTPs in a dictionary:

```
otp_store = {}


@app.post("/generate-otp")
async def generate_otp(user_id: int):
    otp_store[user_id] = create_otp()

    return {"message": "OTP generated"}


@app.post("/verify-otp")
async def verify_otp(user_id: int, otp: str):
    if otp_store.get(user_id) != otp:
        raise HTTPException(
            status_code=400,
            detail="Invalid OTP"
        )

    return {"message": "Verified"}
```

The application runs with multiple Uvicorn workers.

Users sometimes receive an invalid OTP error even when they enter the correct value.

### What is wrong?

Each worker process has separate memory.

The OTP may be stored in one worker's dictionary, while the verification request reaches another worker.

In-memory state is not shared across processes.

It is also lost when a worker restarts.

### Ideal Interview Answer

I would move shared state to an external storage system such as Redis.

For OTPs, I would also implement expiration and single-use verification.

Example:

```
async def store_otp(
    redis,
    user_id: int,
    otp: str
):
    await redis.set(
        f"otp:{user_id}",
        otp,
        ex=300
    )
```

Verification should ideally be atomic:

```
VERIFY_OTP_SCRIPT = """
local stored = redis.call('GET', KEYS[1])

if stored and stored == ARGV[1] then
    redis.call('DEL', KEYS[1])
    return 1
end

return 0
"""
```

Call the script:

```
result = await redis.eval(
    VERIFY_OTP_SCRIPT,
    1,
    f"otp:{user_id}",
    otp
)

if not result:
    raise HTTPException(
        status_code=400,
        detail="Invalid or expired OTP"
    )
```

In production, OTPs should be generated securely, rate-limited, and protected against brute-force attempts. Depending on the threat model, storing a keyed hash instead of the raw OTP may also be appropriate.

---

## Q15. Application Continues Processing Requests During Maintenance

### Scenario

The development team is deploying a major database migration.

The application continues accepting incoming requests while the migration is running.

Some requests fail because the old application version is incompatible with the database schema during the migration.

### What is wrong?

The deployment process does not maintain compatibility between application versions and database schema changes.

A deployment can temporarily have:

- Old application instances.
- New application instances.
- A database schema in transition.

This can cause failures during rolling deployments.

### Ideal Interview Answer

I would use the **expand-and-contract migration strategy**.

Instead of immediately removing or renaming existing columns, I would introduce backward-compatible changes.

Example: renaming `user_name` to `full_name`.

**Step 1: Expand**

Add the new column while retaining the old one.

```
ALTER TABLE users
ADD COLUMN full_name VARCHAR(255);
```

**Step 2: Compatibility phase**

Deploy application code that can read the new column and temporarily maintain compatibility with the old column.

Backfill existing data.

```
UPDATE users
SET full_name = user_name
WHERE full_name IS NULL;
```

**Step 3: Switch**

Deploy application code that uses the new column.

Verify that all application instances have migrated.

**Step 4: Contract**

Only after confirming that the old column is no longer used, remove it.

```
ALTER TABLE users
DROP COLUMN user_name;
```

This approach supports rolling deployments and reduces downtime risk.

I would also test migrations on production-like data and monitor errors during deployment.

---

## Q16. A Celery Queue Keeps Growing in Production

### Scenario

The application publishes background tasks at a rate of 100 tasks per second.

However, workers process only 60 tasks per second.

After some time, the queue becomes very large.

### What is wrong?

The task arrival rate exceeds the task processing rate.

Adding tasks faster than workers can process them creates an increasing backlog.

This may result in:

- Delayed task execution.
- Increased memory usage in the broker.
- Expired business deadlines.
- Duplicate retries.
- Resource exhaustion.

### Ideal Interview Answer

I would first investigate queue throughput and task execution time.

I would monitor:

- Queue depth.
- Task arrival rate.
- Task completion rate.
- Task failure rate.
- Task execution duration.
- Worker CPU and memory.
- Retry volume.

Then I would identify the bottleneck.

Possible improvements:

1. Optimize task execution.
2. Increase worker concurrency where resources allow.
3. Separate queues by workload.
4. Tune prefetch settings.
5. Remove unnecessary tasks.
6. Apply rate limits to task producers.
7. Introduce backpressure when necessary.

For example, I would separate CPU-heavy report generation from lightweight email notifications.

```
task_routes = {
    "tasks.generate_report": {
        "queue": "reports"
    },
    "tasks.send_email": {
        "queue": "emails"
    }
}
```

Then run separate workers:

```
celery -A app.celery_app worker -Q reports
```

```
celery -A app.celery_app worker -Q emails
```

I would not simply increase worker concurrency without checking database connections, memory, CPU, and downstream service limits.

---

## Q17. Application Has No Protection Against Duplicate API Requests

### Scenario

A client sends an order request.

The server successfully creates the order, but the response is lost due to a network interruption.

The client retries the same request, and another order is created.

### What is wrong?

The endpoint does not support idempotency.

Network retries can cause the same business operation to execute multiple times.

This is particularly dangerous for:

- Payments.
- Orders.
- Account transfers.
- Subscription creation.
- Inventory reservations.

### Ideal Interview Answer

I would implement idempotency using a client-provided idempotency key.

The backend stores the key and the result of the original operation.

Example table:

```
idempotency_records
-------------------
key
user_id
request_hash
response_body
status_code
created_at
```

The key should have a unique constraint within the relevant scope, such as user or tenant.

Simplified flow:

```
async def create_order_idempotently(
    request: OrderRequest,
    idempotency_key: str,
    current_user: User,
    db: AsyncSession
):
    existing = await get_idempotency_record(
        db,
        current_user.id,
        idempotency_key
    )

    if existing:
        if existing.request_hash != hash_request(request):
            raise HTTPException(
                status_code=409,
                detail="Idempotency key reused with different request"
            )

        return existing.response_body

    # Create the order and idempotency record
    # in the same database transaction.
```

In production, the complete operation must handle concurrent requests using database uniqueness constraints and transactional logic.

I would also define an idempotency key expiration policy.

**Important:** Idempotency is not the same as preventing every duplicate HTTP request. It ensures that repeated requests with the same key do not repeat the same business side effect.

---

## Q18. Application Logs Are Lost After Container Restart

### Scenario

The application writes logs to a local file:

```
logging.basicConfig(
    filename="/app/logs/app.log",
    level=logging.INFO
)
```

The application runs inside a container.

When the container is replaced, the team loses access to recent logs.

### What is wrong?

Container filesystems are often ephemeral.

Application logs stored only inside a container may disappear when the container is replaced.

It also makes centralized log aggregation difficult.

### Ideal Interview Answer

I would follow the twelve-factor application logging principle and write application logs to standard output and standard error.

Example:

```
import logging
import sys

logging.basicConfig(
    level=logging.INFO,
    stream=sys.stdout,
    format=(
        "%(asctime)s "
        "%(levelname)s "
        "%(name)s "
        "%(message)s"
    )
)
```

The container platform or log collector can then capture and forward logs to centralized storage.

I would also implement:

- Structured JSON logging.
- Request and correlation IDs.
- Sensitive-data redaction.
- Log retention policies.
- Appropriate log levels.
- Alerts for critical failures.

For production, logs should be searchable and correlated across application instances and services.

---

## Q19. Application Has No Graceful Shutdown Handling

### Scenario

The application receives a termination signal during deployment.

The process exits immediately while requests are still running and resources remain open.

### What is wrong?

Abrupt termination can lead to:

- Interrupted requests.
- Incomplete cleanup.
- Unclosed database connections.
- Lost in-process background tasks.
- Interrupted WebSocket connections.

### Ideal Interview Answer

I would implement graceful shutdown using FastAPI lifespan management and configure the application server's shutdown timeout.

Example:

```
from contextlib import asynccontextmanager
from fastapi import FastAPI


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.redis = await create_redis_client()

    yield

    await app.state.redis.aclose()
    await engine.dispose()


app = FastAPI(lifespan=lifespan)
```

I would also configure the deployment platform to:

1. Stop routing new requests to the instance.
2. Allow active requests to complete within a defined timeout.
3. Run application cleanup.
4. Terminate the process after the grace period.

For Celery workers, I would use an appropriate shutdown strategy so that running tasks are handled according to the task's acknowledgment and retry configuration.

Graceful shutdown reduces disruption but does not eliminate the need for idempotent operations and durable task processing.

---

## Q20. Production API Has No Request or Response Validation

### Scenario

The application accepts arbitrary input:

```
@app.post("/users")
async def create_user(data: dict):
    user = User(
        name=data.get("name"),
        age=data.get("age")
    )

    await save_user(user)

    return user
```

The application receives invalid values and inconsistent data.

### What is wrong?

The endpoint lacks a clear request contract.

Problems include:

- Missing required fields.
- Incorrect data types.
- Unexpected fields.
- Invalid business values.
- Inconsistent response formats.
- Potential mass assignment if arbitrary input is used to update database models.

### Ideal Interview Answer

I would use Pydantic models for request and response validation.

```
from pydantic import BaseModel, Field, ConfigDict


class UserCreate(BaseModel):
    name: str = Field(
        min_length=2,
        max_length=100
    )

    age: int = Field(
        ge=18,
        le=120
    )

    model_config = ConfigDict(
        extra="forbid"
    )


class UserResponse(BaseModel):
    id: int
    name: str
    age: int

    model_config = ConfigDict(
        from_attributes=True
    )
```

Endpoint:

```
@app.post(
    "/users",
    response_model=UserResponse
)
async def create_user(
    data: UserCreate,
    db: AsyncSession = Depends(get_db)
):
    user = User(
        name=data.name,
        age=data.age
    )

    db.add(user)
    await db.commit()
    await db.refresh(user)

    return user
```

I would also enforce business rules and database constraints separately.

Pydantic validation protects the API boundary, while database constraints protect data integrity across all writers.

---

# Rapid-Fire Production Scenarios

### Q21. A production API suddenly starts returning HTTP 503 errors. What would you investigate?

**Answer:**

I would investigate:

- Application instance health.
- Database availability and connection pool exhaustion.
- External service availability.
- Reverse proxy and load balancer health.
- CPU and memory utilization.
- Worker saturation.
- Recent deployments or configuration changes.

I would correlate logs, metrics, and traces using request IDs and timestamps.

### Q22. A new deployment introduces errors, and users are affected. What would you do?

**Answer:**

I would first assess the impact and consider rolling back to the previous stable version.

Then I would:

1. Check deployment and application logs.
2. Identify the failing component.
3. Verify database migration compatibility.
4. Roll back or disable the problematic feature.
5. Confirm recovery using metrics and health checks.
6. Perform root-cause analysis.

I would prefer gradual rollout strategies such as canary or blue-green deployment where supported.

### Q23. A database query suddenly becomes slow after the table grows significantly. What would you do?

**Answer:**

I would inspect the query execution plan using `EXPLAIN ANALYZE`, review indexes, check table statistics, and look for inefficient joins or full table scans.

I would also examine query patterns and data distribution rather than blindly adding indexes.

### Q24. An application works with one worker but becomes unstable with multiple workers. What would you investigate?

**Answer:**

I would check for process-local shared state, connection pool multiplication, worker memory usage, CPU contention, and concurrency-related bugs.

Each worker has its own memory and its own application-level connection pools.

I would also check whether the application incorrectly assumes that global variables are shared across workers.

### Q25. A critical business operation succeeds in the database, but its notification is never delivered. How would you prevent this?

**Answer:**

I would use the transactional outbox pattern.

The business update and an outbox event are stored in the same database transaction. A separate publisher delivers the event to the message broker.

The consumer should be idempotent, and failed messages should be retried or moved to a dead-letter workflow for investigation.

This avoids relying on two independent operations—database commit and message publication—succeeding together.

---

**Chapter 25 completed.**

**Next Chapter: Chapter 26 – Backend Coding Round: Python (Practical Interview Problems).**
