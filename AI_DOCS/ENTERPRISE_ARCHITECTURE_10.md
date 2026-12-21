### Handling LLM Provider Outages & Rate Limits

**"Your production AI feature handles 200 requests per second using a single frontier LLM provider. Suddenly, the provider starts returning intermittent HTTP 429s and 503s, and p99 latency spikes from 4 seconds to 35 seconds. How do you design your Python service to degrade gracefully?"**

- **Why ask this:** Assesses production resilience patterns, distributed systems thinking, and practical experience with flaky LLM APIs.
- **What to look for:**
  - **Exponential backoff with jitter:** Using libraries like `tenacity` for transient errors, while strictly avoiding retries on 400-level client errors.
  - **Circuit breakers & model fallbacks:** Detecting elevated error rates or timeouts and automatically routing traffic to a secondary provider or a smaller, faster fallback model (e.g., via LiteLLM or a custom gateway).
  - **Prompt & schema portability:** Recognizing that switching providers mid-outage requires abstracting provider-specific features (like strict JSON schemas or tool-calling formats) behind a unified interface.
  - **Timeouts & shedding load:** Setting aggressive connect/read timeouts and returning cached/degraded responses rather than letting hanging coroutines exhaust worker memory.

# Handling LLM Provider Outages & Rate Limits

### Interview Question

**Your production AI feature handles 200 requests per second using a single frontier LLM provider. Suddenly, the provider starts returning intermittent HTTP 429s and 503s, and p99 latency spikes from 4 seconds to 35 seconds. How do you design your Python service to degrade gracefully?**

## 1. Identify the Problem

There are two different failures:

- **HTTP 429 – Rate Limit:** The provider is rejecting requests because request-per-minute (RPM) or token-per-minute (TPM) limits have been exceeded.
- **HTTP 503 – Service Unavailable:** The provider is temporarily unable to handle requests due to capacity or infrastructure problems.

The latency spike from 4 to 35 seconds is equally important. Requests are staying in the system longer, consuming connections and memory, and potentially creating a backlog.

At 200 requests per second, allowing every request to wait 35 seconds can create thousands of concurrent in-flight requests.

My approach would be to introduce multiple resilience mechanisms rather than simply increasing retries.

## 2. High-Level Architecture

```
             Incoming Requests
                     |
                     v
               FastAPI Backend
                     |
                     v
            Request Validation
                     |
                     v
             Rate Limiter
                     |
                     v
             LLM Gateway
                     |
              Circuit Breaker
                     |
             Model Router
              /          \
             /            \
      Primary LLM      Fallback LLM
             \            /
              \          /
                     |
                     v
             Response Cache
                     |
                     v
              Final Response
```

The gateway manages provider selection, timeouts, retries, rate limits, and fallback behavior.

I would also maintain provider-specific health metrics so routing decisions are based on actual performance.

---

## 3. Exponential Backoff with Jitter

When a provider returns a temporary error, retrying immediately can make the problem worse.

Instead, use exponential backoff.

For example:

| Retry | Approximate Delay |
| ----- | ----------------: |
| 1     |          1 second |
| 2     |         2 seconds |
| 3     |         4 seconds |
| 4     |         8 seconds |

Add random jitter so all application instances don't retry simultaneously.

Example using `tenacity`:

```
from tenacity import (
    retry,
    retry_if_exception_type,
    wait_random_exponential,
    stop_after_attempt
)

import httpx

@retry(
    retry=retry_if_exception_type(
        (httpx.TimeoutException, httpx.TransportError)
    ),
    wait=wait_random_exponential(
        multiplier=1,
        max=5
    ),
    stop=stop_after_attempt(3)
)
async def call_llm(client, payload):

    response = await client.post(
        "/chat/completions",
        json=payload
    )

    response.raise_for_status()

    return response.json()
```

This example retries network and timeout failures. In production, I would also classify provider-specific 429 and selected 5xx responses as retryable, while avoiding retries on permanent 4xx errors such as invalid requests or authentication failures.

For 429 responses, respect the provider's `Retry-After` header when available.

**Important:** Retries must be bounded by the overall request deadline. Otherwise, retries can increase latency and make an outage worse.

---

## 4. Circuit Breaker Pattern

Retries alone are insufficient when a provider is continuously failing.

I would introduce a circuit breaker.

It has three states:

| State     | Behavior                                                                   |
| --------- | -------------------------------------------------------------------------- |
| Closed    | Requests go to the primary provider                                        |
| Open      | Requests are blocked from reaching the failing provider                    |
| Half-open | A limited number of test requests check whether the provider has recovered |

Example:

```
       CLOSED
          |
     Error Threshold
          |
          v
        OPEN
          |
    Wait for Timeout
          |
          v
      HALF-OPEN
          |
      Success?
       /   \
     Yes   No
      |     |
      v     v
   CLOSED  OPEN
```

For example:

- If more than 50% of requests fail within a rolling 30-second window, open the circuit.
- Stop sending normal traffic to the primary provider.
- Route requests to the fallback provider.
- After a cooldown period, allow a small number of health-check requests.
- If they succeed, gradually restore primary traffic.

These thresholds are illustrative and should be tuned using actual traffic and provider behavior.

**Production consideration:** In a horizontally scaled FastAPI deployment, circuit-breaker state should be coordinated or consistently managed across instances. Otherwise, one worker may consider the provider healthy while another considers it unavailable.

---

## 5. Fallback Models and Provider Routing

I would integrate at least one secondary provider or a smaller fallback model.

For example:

```
             User Request
                   |
                   v
              LLM Gateway
                   |
                   v
            Primary Provider
                   |
             Failure / Timeout
                   |
                   v
            Circuit Breaker
                   |
                   v
            Secondary Provider
                   |
                   v
             Fallback Model
```

A practical routing strategy:

| Request Type          | Preferred Model         | Fallback                            |
| --------------------- | ----------------------- | ----------------------------------- |
| Simple classification | Small model             | Another small model                 |
| Summarization         | Primary model           | Faster secondary model              |
| Complex reasoning     | Frontier model          | Capable secondary model             |
| Structured extraction | Schema-compatible model | Alternative structured-output model |

I would use a gateway such as LiteLLM or build a custom abstraction layer to manage multiple providers.

### Why is abstraction important?

Different providers have different:

- API request formats.
- Tool-calling formats.
- JSON schema support.
- Streaming implementations.
- Token usage formats.
- Error response structures.

I would define a common internal interface:

```
from typing import Protocol

class LLMProvider(Protocol):

    async def generate(
        self,
        messages: list,
        timeout: float
    ) -> dict:
        ...
```

Then implement provider-specific adapters:

```
class PrimaryProvider:

    async def generate(self, messages, timeout):
        # Primary provider API call
        pass


class SecondaryProvider:

    async def generate(self, messages, timeout):
        # Secondary provider API call
        pass
```

The application interacts with the common interface instead of being tightly coupled to one provider.

**Important:** Before switching providers, validate prompt compatibility, structured-output support, tool schemas, and response quality. A fallback model is not automatically equivalent to the primary model.

---

## 6. Timeouts and Load Shedding

One of the biggest mistakes is allowing requests to wait indefinitely for an LLM response.

I would configure:

- Connection timeout.
- Read timeout.
- Overall request deadline.
- Maximum retry attempts.
- Maximum concurrent LLM requests.

Example:

```
import httpx
import asyncio

client = httpx.AsyncClient(
    timeout=httpx.Timeout(
        connect=2.0,
        read=10.0,
        write=5.0,
        pool=2.0
    )
)

llm_semaphore = asyncio.Semaphore(100)

async def generate_response(payload):

    async with llm_semaphore:

        try:
            response = await asyncio.wait_for(
                client.post(
                    "https://provider.example.com/generate",
                    json=payload
                ),
                timeout=12
            )

            response.raise_for_status()

            return response.json()

        except asyncio.TimeoutError:
            return {
                "status": "degraded",
                "message": "AI service is temporarily unavailable."
            }
```

This is a simplified example. The semaphore is per Python process, so it does not enforce a global limit across multiple workers or replicas. For distributed concurrency control, use a centralized limiter or gateway.

### What is Load Shedding?

Load shedding means rejecting or degrading excess traffic instead of allowing the system to become overloaded.

For example:

- Prioritize premium or business-critical requests.
- Reject low-priority requests when capacity is exhausted.
- Return cached answers where safe.
- Use smaller models for simpler tasks.
- Temporarily disable expensive agent workflows.

A controlled failure is better than allowing the entire application to become unavailable.

---

## 7. Caching and Graceful Degradation

If the LLM provider is unavailable, we should not necessarily fail every request.

I would introduce caching for suitable requests.

For example:

```
         Incoming Query
                |
                v
           Cache Lookup
             /     \
          Hit       Miss
           |          |
           v          v
       Return      Call LLM
       Cached          |
                    Failure
                       |
                       v
                Check Stale Cache
                       |
                 -------------
                 |           |
               Found       Missing
                 |           |
                 v           v
            Stale Answer   Graceful
                           Error
```

Possible degradation strategies:

| Situation                    | Response                                         |
| ---------------------------- | ------------------------------------------------ |
| Cached answer available      | Return cached answer                             |
| Primary provider failing     | Use secondary provider                           |
| Complex model unavailable    | Use smaller model if suitable                    |
| All providers unavailable    | Return a controlled service-unavailable response |
| Non-critical background task | Queue for later processing                       |

For customer-specific or frequently changing information, I would avoid returning stale cached answers without validation.

For example, an order-status query should not return an old cached status simply because the LLM provider is unavailable.

---

## 8. Handling 429s at 200 Requests Per Second

At this traffic level, retries and rate limiting must be coordinated across the entire deployment.

I would implement:

1. Global RPM and TPM tracking.
2. Per-tenant rate limits.
3. Distributed concurrency limits.
4. Token-aware request admission.
5. Provider-specific request queues where appropriate.
6. Automatic traffic distribution across providers.

For example, if the primary provider supports only 100 requests per second, sending 200 requests per second continuously will create rate-limit failures.

Instead, route traffic according to available capacity.

A Redis-backed token bucket or centralized API gateway can coordinate rate limits across FastAPI replicas.

Also, I would avoid blindly retrying every 429. If the provider has reached its quota, retries should not create more traffic until capacity becomes available.

---

## 9. Monitoring and Observability

I would monitor the following metrics:

| Metric                | Why It Matters                            |
| --------------------- | ----------------------------------------- |
| HTTP 429 rate         | Detect provider rate limiting             |
| HTTP 503 rate         | Detect provider availability problems     |
| P95/P99 latency       | Identify performance degradation          |
| Timeout rate          | Detect hanging requests                   |
| Circuit breaker state | Understand provider health                |
| Fallback usage        | Measure dependency on secondary providers |
| Token consumption     | Track provider capacity and cost          |
| Cache hit rate        | Measure cache effectiveness               |
| In-flight requests    | Detect concurrency buildup                |

I would also configure alerts for abnormal error rates, latency spikes, and fallback-provider saturation.

---

## 10. Architect-Level Follow-Up Questions

**Q1. Should we retry HTTP 400 errors?**
Generally, no. They usually indicate invalid requests, unsupported parameters, or other permanent client-side problems.

**Q2. Why add jitter to exponential backoff?**
To prevent multiple application instances from retrying simultaneously and creating a retry storm.

**Q3. Can circuit breakers alone solve provider outages?**
No. They prevent repeated calls to an unhealthy provider, but we still need fallback routing, timeouts, and graceful degradation.

**Q4. What if both providers are unavailable?**
Return cached responses where safe, disable non-essential AI functionality, or return a controlled 503 response.

**Q5. How do you prevent fallback from increasing costs?**
Apply provider-specific budgets, token limits, concurrency limits, and model-routing policies.

**Q6. What is the risk of retrying an LLM request?**
It can increase latency and cost. If the original request succeeded but its response was lost, retrying may generate and bill another response. For tool-calling agents, duplicate side effects must also be prevented through idempotency.

---

## 11. Interview-Ready Answer

I would design the service with multiple resilience mechanisms instead of relying only on retries.

First, I would classify provider errors. HTTP 429 and selected 5xx errors are generally transient, while permanent 4xx errors should not be retried. For transient failures, I would use bounded exponential backoff with jitter and respect the provider's Retry-After header.

Second, I would introduce a circuit breaker. If the primary provider's error rate or latency crosses a defined threshold, the circuit would open and stop sending normal traffic to that provider. Requests would then be routed to a secondary provider or a smaller fallback model.

Third, I would implement a provider abstraction layer using a common interface so that the application is not tightly coupled to one LLM vendor. I would normalize differences in request formats, tool calling, structured outputs, streaming, and error handling.

I would also configure strict connection and read timeouts, an overall request deadline, and distributed concurrency limits. At 200 requests per second, uncontrolled retries and hanging requests can exhaust worker resources.

For graceful degradation, I would use cached responses where safe, smaller models for simpler requests, and load shedding when the system is overloaded. If all providers are unavailable, I would return a controlled error rather than allowing requests to accumulate indefinitely.

Finally, I would monitor provider error rates, P99 latency, timeout rates, circuit-breaker states, fallback usage, and token consumption.

My overall goal would be to isolate provider failures, protect backend capacity, and maintain as much application functionality as possible even when the primary LLM provider is unavailable.

### Key Takeaway

**Retries handle temporary failures. Circuit breakers isolate unhealthy providers. Fallback models maintain availability. Timeouts and load shedding protect your backend.**

The objective is not to guarantee that every AI request succeeds. It is to ensure that an LLM provider outage does not bring down the entire application.

# Handling LLM Provider Outages & Rate Limits

### Interview Question

**Your production AI feature handles 200 requests per second using a single frontier LLM provider. Suddenly, the provider starts returning intermittent HTTP 429s and 503s, and p99 latency spikes from 4 seconds to 35 seconds. How do you design your Python service to degrade gracefully?**

## 1. Identify the Problem

There are two different failures:

- **HTTP 429 – Rate Limit:** The provider is rejecting requests because request-per-minute (RPM) or token-per-minute (TPM) limits have been exceeded.
- **HTTP 503 – Service Unavailable:** The provider is temporarily unable to handle requests due to capacity or infrastructure problems.

The latency spike from 4 to 35 seconds is equally important. Requests are staying in the system longer, consuming connections and memory, and potentially creating a backlog.

At 200 requests per second, allowing every request to wait 35 seconds can create thousands of concurrent in-flight requests.

My approach would be to introduce multiple resilience mechanisms rather than simply increasing retries.

## 2. High-Level Architecture

```
             Incoming Requests
                     |
                     v
               FastAPI Backend
                     |
                     v
            Request Validation
                     |
                     v
             Rate Limiter
                     |
                     v
             LLM Gateway
                     |
              Circuit Breaker
                     |
             Model Router
              /          \
             /            \
      Primary LLM      Fallback LLM
             \            /
              \          /
                     |
                     v
             Response Cache
                     |
                     v
              Final Response
```

The gateway manages provider selection, timeouts, retries, rate limits, and fallback behavior.

I would also maintain provider-specific health metrics so routing decisions are based on actual performance.

---

## 3. Exponential Backoff with Jitter

When a provider returns a temporary error, retrying immediately can make the problem worse.

Instead, use exponential backoff.

For example:

| Retry | Approximate Delay |
| ----- | ----------------: |
| 1     |          1 second |
| 2     |         2 seconds |
| 3     |         4 seconds |
| 4     |         8 seconds |

Add random jitter so all application instances don't retry simultaneously.

Example using `tenacity`:

```
from tenacity import (
    retry,
    retry_if_exception_type,
    wait_random_exponential,
    stop_after_attempt
)

import httpx

@retry(
    retry=retry_if_exception_type(
        (httpx.TimeoutException, httpx.TransportError)
    ),
    wait=wait_random_exponential(
        multiplier=1,
        max=5
    ),
    stop=stop_after_attempt(3)
)
async def call_llm(client, payload):

    response = await client.post(
        "/chat/completions",
        json=payload
    )

    response.raise_for_status()

    return response.json()
```

This example retries network and timeout failures. In production, I would also classify provider-specific 429 and selected 5xx responses as retryable, while avoiding retries on permanent 4xx errors such as invalid requests or authentication failures.

For 429 responses, respect the provider's `Retry-After` header when available.

**Important:** Retries must be bounded by the overall request deadline. Otherwise, retries can increase latency and make an outage worse.

---

## 4. Circuit Breaker Pattern

Retries alone are insufficient when a provider is continuously failing.

I would introduce a circuit breaker.

It has three states:

| State     | Behavior                                                                   |
| --------- | -------------------------------------------------------------------------- |
| Closed    | Requests go to the primary provider                                        |
| Open      | Requests are blocked from reaching the failing provider                    |
| Half-open | A limited number of test requests check whether the provider has recovered |

Example:

```
       CLOSED
          |
     Error Threshold
          |
          v
        OPEN
          |
    Wait for Timeout
          |
          v
      HALF-OPEN
          |
      Success?
       /   \
     Yes   No
      |     |
      v     v
   CLOSED  OPEN
```

For example:

- If more than 50% of requests fail within a rolling 30-second window, open the circuit.
- Stop sending normal traffic to the primary provider.
- Route requests to the fallback provider.
- After a cooldown period, allow a small number of health-check requests.
- If they succeed, gradually restore primary traffic.

These thresholds are illustrative and should be tuned using actual traffic and provider behavior.

**Production consideration:** In a horizontally scaled FastAPI deployment, circuit-breaker state should be coordinated or consistently managed across instances. Otherwise, one worker may consider the provider healthy while another considers it unavailable.

---

## 5. Fallback Models and Provider Routing

I would integrate at least one secondary provider or a smaller fallback model.

For example:

```
             User Request
                   |
                   v
              LLM Gateway
                   |
                   v
            Primary Provider
                   |
             Failure / Timeout
                   |
                   v
            Circuit Breaker
                   |
                   v
            Secondary Provider
                   |
                   v
             Fallback Model
```

A practical routing strategy:

| Request Type          | Preferred Model         | Fallback                            |
| --------------------- | ----------------------- | ----------------------------------- |
| Simple classification | Small model             | Another small model                 |
| Summarization         | Primary model           | Faster secondary model              |
| Complex reasoning     | Frontier model          | Capable secondary model             |
| Structured extraction | Schema-compatible model | Alternative structured-output model |

I would use a gateway such as LiteLLM or build a custom abstraction layer to manage multiple providers.

### Why is abstraction important?

Different providers have different:

- API request formats.
- Tool-calling formats.
- JSON schema support.
- Streaming implementations.
- Token usage formats.
- Error response structures.

I would define a common internal interface:

```
from typing import Protocol

class LLMProvider(Protocol):

    async def generate(
        self,
        messages: list,
        timeout: float
    ) -> dict:
        ...
```

Then implement provider-specific adapters:

```
class PrimaryProvider:

    async def generate(self, messages, timeout):
        # Primary provider API call
        pass


class SecondaryProvider:

    async def generate(self, messages, timeout):
        # Secondary provider API call
        pass
```

The application interacts with the common interface instead of being tightly coupled to one provider.

**Important:** Before switching providers, validate prompt compatibility, structured-output support, tool schemas, and response quality. A fallback model is not automatically equivalent to the primary model.

---

## 6. Timeouts and Load Shedding

One of the biggest mistakes is allowing requests to wait indefinitely for an LLM response.

I would configure:

- Connection timeout.
- Read timeout.
- Overall request deadline.
- Maximum retry attempts.
- Maximum concurrent LLM requests.

Example:

```
import httpx
import asyncio

client = httpx.AsyncClient(
    timeout=httpx.Timeout(
        connect=2.0,
        read=10.0,
        write=5.0,
        pool=2.0
    )
)

llm_semaphore = asyncio.Semaphore(100)

async def generate_response(payload):

    async with llm_semaphore:

        try:
            response = await asyncio.wait_for(
                client.post(
                    "https://provider.example.com/generate",
                    json=payload
                ),
                timeout=12
            )

            response.raise_for_status()

            return response.json()

        except asyncio.TimeoutError:
            return {
                "status": "degraded",
                "message": "AI service is temporarily unavailable."
            }
```

This is a simplified example. The semaphore is per Python process, so it does not enforce a global limit across multiple workers or replicas. For distributed concurrency control, use a centralized limiter or gateway.

### What is Load Shedding?

Load shedding means rejecting or degrading excess traffic instead of allowing the system to become overloaded.

For example:

- Prioritize premium or business-critical requests.
- Reject low-priority requests when capacity is exhausted.
- Return cached answers where safe.
- Use smaller models for simpler tasks.
- Temporarily disable expensive agent workflows.

A controlled failure is better than allowing the entire application to become unavailable.

---

## 7. Caching and Graceful Degradation

If the LLM provider is unavailable, we should not necessarily fail every request.

I would introduce caching for suitable requests.

For example:

```
         Incoming Query
                |
                v
           Cache Lookup
             /     \
          Hit       Miss
           |          |
           v          v
       Return      Call LLM
       Cached          |
                    Failure
                       |
                       v
                Check Stale Cache
                       |
                 -------------
                 |           |
               Found       Missing
                 |           |
                 v           v
            Stale Answer   Graceful
                           Error
```

Possible degradation strategies:

| Situation                    | Response                                         |
| ---------------------------- | ------------------------------------------------ |
| Cached answer available      | Return cached answer                             |
| Primary provider failing     | Use secondary provider                           |
| Complex model unavailable    | Use smaller model if suitable                    |
| All providers unavailable    | Return a controlled service-unavailable response |
| Non-critical background task | Queue for later processing                       |

For customer-specific or frequently changing information, I would avoid returning stale cached answers without validation.

For example, an order-status query should not return an old cached status simply because the LLM provider is unavailable.

---

## 8. Handling 429s at 200 Requests Per Second

At this traffic level, retries and rate limiting must be coordinated across the entire deployment.

I would implement:

1. Global RPM and TPM tracking.
2. Per-tenant rate limits.
3. Distributed concurrency limits.
4. Token-aware request admission.
5. Provider-specific request queues where appropriate.
6. Automatic traffic distribution across providers.

For example, if the primary provider supports only 100 requests per second, sending 200 requests per second continuously will create rate-limit failures.

Instead, route traffic according to available capacity.

A Redis-backed token bucket or centralized API gateway can coordinate rate limits across FastAPI replicas.

Also, I would avoid blindly retrying every 429. If the provider has reached its quota, retries should not create more traffic until capacity becomes available.

---

## 9. Monitoring and Observability

I would monitor the following metrics:

| Metric                | Why It Matters                            |
| --------------------- | ----------------------------------------- |
| HTTP 429 rate         | Detect provider rate limiting             |
| HTTP 503 rate         | Detect provider availability problems     |
| P95/P99 latency       | Identify performance degradation          |
| Timeout rate          | Detect hanging requests                   |
| Circuit breaker state | Understand provider health                |
| Fallback usage        | Measure dependency on secondary providers |
| Token consumption     | Track provider capacity and cost          |
| Cache hit rate        | Measure cache effectiveness               |
| In-flight requests    | Detect concurrency buildup                |

I would also configure alerts for abnormal error rates, latency spikes, and fallback-provider saturation.

---

## 10. Architect-Level Follow-Up Questions

**Q1. Should we retry HTTP 400 errors?**
Generally, no. They usually indicate invalid requests, unsupported parameters, or other permanent client-side problems.

**Q2. Why add jitter to exponential backoff?**
To prevent multiple application instances from retrying simultaneously and creating a retry storm.

**Q3. Can circuit breakers alone solve provider outages?**
No. They prevent repeated calls to an unhealthy provider, but we still need fallback routing, timeouts, and graceful degradation.

**Q4. What if both providers are unavailable?**
Return cached responses where safe, disable non-essential AI functionality, or return a controlled 503 response.

**Q5. How do you prevent fallback from increasing costs?**
Apply provider-specific budgets, token limits, concurrency limits, and model-routing policies.

**Q6. What is the risk of retrying an LLM request?**
It can increase latency and cost. If the original request succeeded but its response was lost, retrying may generate and bill another response. For tool-calling agents, duplicate side effects must also be prevented through idempotency.

---

## 11. Interview-Ready Answer

I would design the service with multiple resilience mechanisms instead of relying only on retries.

First, I would classify provider errors. HTTP 429 and selected 5xx errors are generally transient, while permanent 4xx errors should not be retried. For transient failures, I would use bounded exponential backoff with jitter and respect the provider's Retry-After header.

Second, I would introduce a circuit breaker. If the primary provider's error rate or latency crosses a defined threshold, the circuit would open and stop sending normal traffic to that provider. Requests would then be routed to a secondary provider or a smaller fallback model.

Third, I would implement a provider abstraction layer using a common interface so that the application is not tightly coupled to one LLM vendor. I would normalize differences in request formats, tool calling, structured outputs, streaming, and error handling.

I would also configure strict connection and read timeouts, an overall request deadline, and distributed concurrency limits. At 200 requests per second, uncontrolled retries and hanging requests can exhaust worker resources.

For graceful degradation, I would use cached responses where safe, smaller models for simpler requests, and load shedding when the system is overloaded. If all providers are unavailable, I would return a controlled error rather than allowing requests to accumulate indefinitely.

Finally, I would monitor provider error rates, P99 latency, timeout rates, circuit-breaker states, fallback usage, and token consumption.

My overall goal would be to isolate provider failures, protect backend capacity, and maintain as much application functionality as possible even when the primary LLM provider is unavailable.

### Key Takeaway

**Retries handle temporary failures. Circuit breakers isolate unhealthy providers. Fallback models maintain availability. Timeouts and load shedding protect your backend.**

The objective is not to guarantee that every AI request succeeds. It is to ensure that an LLM provider outage does not bring down the entire application.
