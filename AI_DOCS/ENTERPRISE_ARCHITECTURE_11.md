### Idempotency & Crash Recovery in Long-Running Agents

**"An autonomous research agent runs a 6-step workflow that scrapes websites, calls an LLM 4 times, updates a CRM via API, and sends a Slack notification. If the Python worker crashes on step 5 (after updating the CRM) and restarts, how do you prevent duplicate CRM writes and wasted LLM spend?"**

- **Why ask this:** Tests whether the candidate treats AI workflows as durable distributed systems rather than fragile in-memory scripts.
- **What to look for:**
  - **Durable execution / checkpointing:** Persisting the output of each step to a state store (PostgreSQL, Redis, or using a durable execution engine like Temporal or LangGraph checkpointers) so retries resume from step 5 instead of re-running steps 1–4.
  - **Idempotency keys:** Generating deterministic idempotency keys per workflow run + step when calling external mutating APIs (CRM, Slack) so retries are safe.
  - **Dead-letter queues (DLQs):** Moving persistently failing agent runs to a DLQ for inspection instead of infinite retry loops that burn through token budgets.

# Idempotency & Crash Recovery in Long-Running Agents

### Interview Question

**An autonomous research agent runs a 6-step workflow that scrapes websites, calls an LLM 4 times, updates a CRM via API, and sends a Slack notification. If the Python worker crashes on step 5 (after updating the CRM) and restarts, how do you prevent duplicate CRM writes and wasted LLM spend?**

## 1. Understand the Problem

This is a distributed systems problem, not just an AI problem.

Imagine this workflow:

```
Step 1: Scrape websites
Step 2: Extract relevant information using LLM
Step 3: Summarize findings using LLM
Step 4: Generate recommendations using LLM
Step 5: Update CRM
Step 6: Send Slack notification
```

Suppose the worker successfully updates the CRM in step 5 but crashes before saving its progress.

When the worker restarts, it may assume step 5 was never completed and execute it again.

This can cause:

- Duplicate CRM records or updates.
- Duplicate Slack notifications.
- Repeated LLM calls and unnecessary token costs.
- Inconsistent workflow state.

**My solution would combine durable execution, checkpointing, idempotency keys, and controlled retries.**

## 2. High-Level Architecture

```
             FastAPI Request
                    |
                    v
             Workflow Engine
                    |
                    v
             PostgreSQL State
                    |
                    v
              Step Execution
                    |
          ---------------------
          |         |         |
        Step 1    Step 2    Step 3
        Scrape     LLM       LLM
          |         |         |
          ---------------------
                    |
                    v
              Save Checkpoint
                    |
                    v
                Step 4
                 LLM
                    |
                    v
              Save Checkpoint
                    |
                    v
                Step 5
              Update CRM
                    |
                    v
             Idempotency Check
                    |
                    v
             Save Completion
                    |
                    v
                Step 6
             Slack Notification
                    |
                    v
             Workflow Completed
```

The important principle is that every completed step must be persisted before the workflow moves forward.

---

## 3. Durable Execution and Checkpointing

I would maintain workflow state in PostgreSQL instead of keeping everything in Python memory.

Example workflow state:

```
{
  "workflow_id": "workflow_101",
  "status": "running",
  "current_step": 5,
  "completed_steps": [
    "scrape",
    "extract",
    "summarize",
    "recommendations"
  ],
  "step_results": {
    "scrape": "result_1",
    "extract": "result_2",
    "summarize": "result_3",
    "recommendations": "result_4"
  }
}
```

When the worker crashes, another worker loads this state and identifies which steps are already completed.

It resumes from the first incomplete step rather than starting from step 1.

### Example PostgreSQL schema

```
CREATE TABLE agent_workflows (
    workflow_id UUID PRIMARY KEY,
    status VARCHAR(30),
    current_step INTEGER,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE workflow_steps (
    id BIGSERIAL PRIMARY KEY,
    workflow_id UUID REFERENCES agent_workflows(workflow_id),
    step_name VARCHAR(100),
    status VARCHAR(30),
    input JSONB,
    output JSONB,
    idempotency_key VARCHAR(255) UNIQUE,
    updated_at TIMESTAMP DEFAULT NOW(),

    UNIQUE(workflow_id, step_name)
);
```

Each step should have a status such as:

- `PENDING`
- `RUNNING`
- `COMPLETED`
- `FAILED`

I would persist the output of expensive LLM calls so completed steps don't need to run again.

---

## 4. Idempotency Keys for External API Calls

Checkpointing alone does not completely solve the problem.

Consider this sequence:

1. Worker sends a CRM update.
2. CRM successfully updates the record.
3. Worker crashes before saving `COMPLETED` in PostgreSQL.
4. Worker restarts and retries the CRM update.

The application cannot know from its local database alone whether the CRM operation succeeded.

This is where idempotency keys become important.

Generate a deterministic key for every external operation:

```
import uuid

def generate_idempotency_key(
    workflow_id: str,
    step_name: str
):
    return str(
        uuid.uuid5(
            uuid.NAMESPACE_URL,
            f"{workflow_id}:{step_name}"
        )
    )
```

Use that key when calling the CRM:

```
async def update_crm(
    workflow_id: str,
    customer_data: dict
):
    key = generate_idempotency_key(
        workflow_id,
        "crm_update"
    )

    response = await crm_client.post(
        "/customers/update",
        json=customer_data,
        headers={
            "Idempotency-Key": key
        }
    )

    response.raise_for_status()

    return response.json()
```

If the same request is retried, a CRM API that supports idempotency can recognize the key and avoid repeating the operation.

**Important:** An idempotency key only works if the external API actually supports and correctly implements it. Otherwise, use a deterministic upsert, an external-operation ledger, or reconciliation logic.

---

## 5. Preventing Duplicate LLM Calls and Token Costs

LLM calls are expensive, so I would checkpoint their outputs.

For example:

```
async def execute_llm_step(
    workflow_id: str,
    step_name: str,
    prompt: str
):
    existing = await get_step_result(
        workflow_id,
        step_name
    )

    if existing and existing.status == "COMPLETED":
        return existing.output

    result = await call_llm(prompt)

    await save_step_result(
        workflow_id=workflow_id,
        step_name=step_name,
        output=result,
        status="COMPLETED"
    )

    return result
```

When the workflow restarts, completed LLM steps return their stored outputs instead of calling the model again.

### Important crash scenario

There is still a small failure window:

```
LLM successfully generates response
              |
              v
Worker crashes before saving response
              |
              v
Workflow retries LLM call
```

The second LLM call may generate another response and incur additional cost.

This cannot generally be eliminated through local checkpointing alone because the model provider and PostgreSQL do not share a transaction.

I would reduce this risk using:

- Provider-supported request identifiers or idempotency where available.
- Persisting responses immediately.
- A durable execution engine.
- Token budgets and maximum retry limits.
- Reusing results whenever their completion was successfully recorded.

The goal is to avoid unnecessary repeated calls, not to promise exactly-once LLM execution.

---

## 6. Dead-Letter Queue (DLQ)

What happens if the CRM API keeps failing?

I would not retry indefinitely.

For example:

```
          Workflow Failure
                 |
                 v
           Retry Policy
                 |
         ----------------
         |              |
       Retry          Max Attempts
         |              |
         v              v
      Success          DLQ
                        |
                        v
                  Manual Inspection
```

A practical retry policy:

| Failure                  | Action                                 |
| ------------------------ | -------------------------------------- |
| Network timeout          | Retry with backoff                     |
| HTTP 429                 | Respect Retry-After                    |
| HTTP 503                 | Retry with exponential backoff         |
| HTTP 400                 | Usually permanent failure; investigate |
| Authentication failure   | Stop and alert                         |
| Maximum retries exceeded | Move to DLQ                            |

The DLQ should contain:

- Workflow ID.
- Failed step.
- Input and relevant execution metadata.
- Error details.
- Retry count.
- Last execution timestamp.

For AI workflows, I would also enforce a maximum token budget per workflow so repeated failures cannot create unlimited LLM costs.

---

## 7. Using Temporal or LangGraph

For production agent workflows, I would consider a durable execution framework rather than building all recovery logic manually.

### Temporal

Temporal is particularly useful for long-running workflows involving external APIs, retries, timers, and human approvals.

It persists workflow execution history and can replay workflow logic after worker failures.

External API calls should be implemented as activities with appropriate retry policies and idempotency controls.

### LangGraph

LangGraph supports:

- Persistent graph state.
- Checkpointing.
- Workflow resumption.
- Interrupts and human approval.
- Stateful multi-step agent execution.

For example:

```
from langgraph.checkpoint.postgres.aio import (
    AsyncPostgresSaver
)

checkpointer = AsyncPostgresSaver(
    connection_pool
)

graph = builder.compile(
    checkpointer=checkpointer
)

config = {
    "configurable": {
        "thread_id": "workflow_101"
    }
}

result = await graph.ainvoke(
    initial_state,
    config=config
)
```

The checkpointer persists graph state, allowing the workflow to resume from saved execution state.

**My choice:** For complex business workflows with strict durability requirements, I would lean toward Temporal. For graph-based AI agents with branching, tool execution, and conversational state, LangGraph is a strong option.

Neither framework automatically makes external side effects exactly-once. Idempotency is still required.

---

## 8. Production-Level Improvements

| Problem                              | Solution                                   |
| ------------------------------------ | ------------------------------------------ |
| Worker crashes                       | Durable checkpoints                        |
| Duplicate CRM writes                 | Idempotency keys and deterministic upserts |
| Repeated LLM costs                   | Persist completed LLM outputs              |
| Duplicate Slack messages             | Idempotency support or notification ledger |
| Infinite retries                     | Bounded retries and DLQ                    |
| Concurrent workers execute same step | Database locking or atomic step claiming   |
| Partial workflow failure             | Resume from the last completed checkpoint  |
| Unexpected LLM spending              | Per-workflow token and cost budgets        |

One additional concern is **concurrent execution**.

If two workers pick up the same workflow simultaneously, both may execute the same step.

I would use atomic database updates, row-level locking, or distributed workflow ownership to ensure only one worker owns a particular execution at a time.

---

## 9. Architect-Level Follow-Up Questions

**Q1. Does checkpointing guarantee exactly-once execution?**
No. It enables recovery from saved state, but external side effects can still be repeated if a crash happens between the external operation and checkpoint persistence.

**Q2. What if the CRM does not support idempotency keys?**
Use deterministic record identifiers, upserts, an external-operation ledger, and reconciliation against the CRM before retrying.

**Q3. Can we guarantee exactly-once execution across PostgreSQL and an external API?**
Not through a normal local database transaction. Use idempotent operations, durable state, and reconciliation to achieve effectively-once business outcomes.

**Q4. Why not simply use Redis for checkpoints?**
Redis is useful for fast state and coordination, but PostgreSQL offers durable relational state, transactions, constraints, and easier auditability. The choice depends on persistence and recovery requirements.

**Q5. What happens if Slack succeeds but the worker crashes before recording completion?**
The notification may be sent twice on retry. Use a notification ledger and provider-supported deduplication where available. Otherwise, reconcile delivery status or accept that exactly-once notification delivery cannot be guaranteed.

**Q6. How do you prevent repeated LLM calls after a restart?**
Persist each completed LLM step's output and return that output when the workflow resumes.

---

## 10. Interview-Ready Answer

I would treat the agent as a durable distributed workflow rather than a single Python process.

First, I would persist workflow state and the output of every completed step in PostgreSQL or use a durable execution framework such as Temporal or LangGraph with checkpointing. If a worker crashes, the workflow can resume from the last successfully persisted step instead of repeating the entire process.

Second, I would implement deterministic idempotency keys for external operations. For example, the CRM update key could be generated using the workflow ID and step name. If the worker crashes after the CRM update but before saving completion, retrying with the same key allows the CRM to recognize the duplicate operation, provided its API supports idempotency.

Third, I would checkpoint every expensive LLM response. This prevents completed LLM steps from being executed again after a restart. However, there is still a small failure window if the LLM responds successfully but the worker crashes before persisting the response, so I would also use token budgets and bounded retries.

For failures, I would implement exponential backoff, maximum retry attempts, and a dead-letter queue for workflows that repeatedly fail.

I would also protect against multiple workers executing the same workflow simultaneously using database locking or atomic step claiming.

The key principle is that workflow state must be durable, expensive operations must be reusable, and external side effects must be idempotent wherever possible. This provides reliable recovery and effectively-once business outcomes without assuming that distributed operations can be executed exactly once.

### Key Takeaway

**Checkpointing prevents unnecessary re-execution. Idempotency prevents duplicate side effects. DLQs prevent infinite retries.**

For long-running AI agents, design for crashes and retries from the beginning—not as an afterthought.
