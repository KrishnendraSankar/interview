# Introduction

REST API design is one of the most frequently discussed topics in senior backend interviews.

Interviewers rarely ask:

- What is REST?
- What is GET?

Instead, they ask questions such as:

- Why did you design your APIs this way?
- How do you make APIs scalable?
- How do you ensure APIs are backward compatible?
- How do you prevent duplicate resource creation?
- How do you design APIs for millions of users?
- Which HTTP status code would you return in this scenario?

This chapter focuses on designing production-grade REST APIs.

---

# Question 1

## Interview Question

**What makes a well-designed REST API?**

---

## Expected Interview Answer

A well-designed REST API should be:

- Resource-oriented.
- Consistent.
- Stateless.
- Easy to understand.
- Versionable.
- Secure.
- Idempotent where applicable.
- Properly documented.
- Backward compatible.
- Designed with standard HTTP semantics.

The API should focus on business resources rather than implementation details.

---

## Short Technical Explanation

Good REST APIs follow these principles:

- Resources instead of actions.
- Correct HTTP methods.
- Meaningful status codes.
- Consistent naming conventions.
- Predictable request and response formats.

---

## Example

Good

```
/users
/orders
/products
```

Bad

```
/getUsers
/createOrder
/deleteProduct
```

---

## Follow-up Questions

### Q1. Why should APIs be resource-oriented?

**Answer**

Resources represent business entities and make APIs easier to understand and maintain.

---

### Q2. Should URLs contain verbs?

**Answer**

Generally no. HTTP methods already express the action.

---

### Q3. Why is consistency important?

**Answer**

It reduces the learning curve and minimizes client-side errors.

---

## Senior-Level Tips

Design APIs around business domains, not around database tables or controller names.

---

# Question 2

## Interview Question

**Explain the difference between PUT and PATCH. When would you use each?**

---

## Expected Interview Answer

`PUT` replaces the entire resource.

`PATCH` updates only specific fields of a resource.

If the client intends to replace the complete object, `PUT` is appropriate.

If only a few fields need updating, `PATCH` is more efficient and avoids sending unnecessary data.

---

## Short Technical Explanation

PUT

```
Replace Entire Resource
```

PATCH

```
Update Selected Fields
```

---

## Example

PUT

```
{
    "name": "John",
    "email": "john@example.com",
    "age": 30
}
```

PATCH

```
{
    "email": "new@example.com"
}
```

---

## Follow-up Questions

### Q1. Is PUT idempotent?

**Answer**

Yes.

---

### Q2. Is PATCH always idempotent?

**Answer**

Not necessarily. It depends on how the API is implemented.

---

### Q3. Which method transfers less data?

**Answer**

PATCH.

---

## Senior-Level Tips

Use PATCH for partial updates, especially when resources contain many fields.

---

# Question 3

## Interview Question

**What is Idempotency? Why is it important in REST APIs?**

---

## Expected Interview Answer

An operation is idempotent if executing it multiple times produces the same final result as executing it once.

Examples:

- GET
- PUT
- DELETE

POST is generally not idempotent because repeated requests may create duplicate resources.

Idempotency is important for retries caused by network failures or client timeouts.

---

## Short Technical Explanation

Example:

```
DELETE /users/10

↓

Deleted

↓

DELETE /users/10

↓

Still Deleted
```

The final state remains unchanged.

---

## Follow-up Questions

### Q1. Is GET idempotent?

**Answer**

Yes.

---

### Q2. Is POST idempotent?

**Answer**

Generally no.

---

### Q3. Why is idempotency important?

**Answer**

It allows clients to safely retry requests without creating inconsistent state.

---

## Senior-Level Tips

Idempotency is critical in payment systems, order processing, and distributed applications.

---

# Question 4

## Interview Question

**How would you prevent duplicate order creation if a client retries the same POST request?**

---

## Expected Interview Answer

I would implement an **Idempotency Key**.

The client generates a unique key and sends it with the request.

The server stores the key along with the request result.

If the same key is received again, the server returns the previously generated response instead of creating another order.

---

## Short Technical Explanation

```
Client

↓

POST + Idempotency Key

↓

Server Stores Key

↓

Retry

↓

Return Previous Response
```

---

## Follow-up Questions

### Q1. Where is the Idempotency Key usually sent?

**Answer**

Typically in an HTTP header.

---

### Q2. How long should the server keep the key?

**Answer**

Usually for a configurable period based on business requirements.

---

### Q3. Which systems commonly use Idempotency Keys?

**Answer**

Payment gateways, order management systems, and financial APIs.

---

## Senior-Level Tips

This is one of the most frequently asked design questions in fintech interviews.

---

# Question 5

## Interview Question

**How would you design pagination for an API serving millions of records?**

---

## Expected Interview Answer

For small datasets, offset-based pagination is acceptable.

For very large datasets, I would prefer cursor-based pagination because it performs better and avoids inconsistencies caused by concurrent inserts or deletes.

The API should also allow configurable page sizes with sensible limits.

---

## Short Technical Explanation

Offset Pagination

```
?page=5&limit=20
```

Cursor Pagination

```
?cursor=ABCD1234
```

---

## Follow-up Questions

### Q1. Which pagination method scales better?

**Answer**

Cursor-based pagination.

---

### Q2. Why is offset pagination slower?

**Answer**

The database may need to skip many rows before returning results.

---

### Q3. Which pagination method is easier to implement?

**Answer**

Offset pagination.

---

## Senior-Level Tips

Choose pagination based on dataset size and access patterns rather than always using one approach.

---

# Question 6

## Interview Question

**How would you design filtering, sorting, and searching in a REST API?**

---

## Expected Interview Answer

I would use query parameters.

Examples:

- Filtering

```
/users?status=ACTIVE
```

- Sorting

```
/users?sort=name
```

- Descending order

```
/users?sort=-createdAt
```

- Search

```
/users?search=john
```

Multiple query parameters can be combined to support flexible querying.

---

## Short Technical Explanation

Query parameters should remain predictable and consistently named across endpoints.

---

## Follow-up Questions

### Q1. Should filtering use query parameters?

**Answer**

Yes.

---

### Q2. Should search terms be placed in the request body for GET requests?

**Answer**

No. Query parameters are the preferred approach for GET requests.

---

### Q3. Can filtering and pagination be combined?

**Answer**

Yes. This is common in enterprise APIs.

---

## Senior-Level Tips

Maintain consistent query parameter names across all endpoints to improve developer experience.

---

# Question 7

## Interview Question

**How should API versioning be implemented?**

---

## Expected Interview Answer

API versioning allows new features to be introduced without breaking existing clients.

Common approaches include:

- URI versioning
- Header versioning
- Query parameter versioning

URI versioning is the most widely adopted because it is simple and easy to understand.

Example:

```
/api/v1/users
/api/v2/users
```

---

## Short Technical Explanation

Versioning enables gradual migration while maintaining backward compatibility.

---

## Follow-up Questions

### Q1. Why is API versioning needed?

**Answer**

To introduce breaking changes without affecting existing clients.

---

### Q2. Which versioning strategy is most common?

**Answer**

URI versioning.

---

### Q3. Should every minor change create a new version?

**Answer**

No. Only breaking changes generally require a new API version.

---

## Senior-Level Tips

Prefer backward-compatible changes whenever possible to reduce version proliferation.

---

# Question 8

## Interview Question

**Which HTTP status codes do you commonly use in REST APIs?**

---

## Expected Interview Answer

Common status codes include:

| Status | Usage                                        |
| ------ | -------------------------------------------- |
| 200    | Successful request                           |
| 201    | Resource created                             |
| 202    | Request accepted for asynchronous processing |
| 204    | Successful request with no response body     |
| 400    | Invalid request                              |
| 401    | Authentication required                      |
| 403    | Authenticated but not authorized             |
| 404    | Resource not found                           |
| 409    | Resource conflict                            |
| 422    | Validation failed (commonly used)            |
| 429    | Too many requests                            |
| 500    | Internal server error                        |

Choosing the correct status code improves API clarity and client behavior.

---

## Short Technical Explanation

Status codes communicate the outcome of the request independently of the response body.

---

## Follow-up Questions

### Q1. When should 201 be returned?

**Answer**

When a new resource has been successfully created.

---

### Q2. When should 204 be used?

**Answer**

When the operation succeeds but there is no response body to return.

---

### Q3. When should 202 be used?

**Answer**

When the request is accepted for asynchronous processing but has not yet completed.

---

## Senior-Level Tips

Avoid returning HTTP 200 for every response. Use status codes that accurately reflect the outcome.

---

# Question 9

## Interview Question

**What are some common REST API design mistakes you've seen in enterprise applications?**

---

## Expected Interview Answer

Common mistakes include:

- Using verbs in URLs.
- Returning HTTP 200 for all responses.
- Exposing internal database IDs unnecessarily.
- Ignoring pagination.
- Returning excessively large payloads.
- Inconsistent response formats.
- Poor error messages.
- No API versioning.
- Lack of idempotency for critical operations.
- Inconsistent naming conventions.

These issues make APIs harder to use, maintain, and evolve.

---

## Short Technical Explanation

Good API design prioritizes consistency, scalability, and ease of integration.

---

## Follow-up Questions

### Q1. Why should APIs avoid returning huge payloads?

**Answer**

Large payloads increase response times, bandwidth usage, and memory consumption.

---

### Q2. Why are inconsistent response formats problematic?

**Answer**

They complicate client development and error handling.

---

### Q3. Why should URLs avoid implementation details?

**Answer**

URLs should represent business resources rather than internal architecture.

---

## Senior-Level Tips

API design decisions affect every client application, making consistency a long-term investment.

---

# Question 10 (Scenario-Based)

## Interview Question

A client requests an endpoint to create an order.

During periods of poor network connectivity, mobile applications often retry the request multiple times.

Users report duplicate orders being created.

How would you redesign the API?

---

## Expected Interview Answer

I would implement an idempotent order creation process using an **Idempotency Key**.

The client generates a unique key for each order request and includes it in the request header.

The server stores the key with the processed response. If the same request is retried with the same key, the server returns the original response instead of creating a new order.

Additionally, I would:

1. Use database constraints where appropriate.
2. Log duplicate request attempts.
3. Apply appropriate request validation.
4. Ensure retries are safe and predictable.

This approach prevents duplicate resource creation while allowing clients to retry requests confidently.

---

## Short Technical Explanation

```
Client

↓

POST /orders

↓

Idempotency Key

↓

Server Checks Existing Key

↓

Already Processed?

↓

Yes → Return Existing Response

No → Create Order
```

---

## Follow-up Questions

### Q1. Would database transactions alone solve duplicate orders?

**Answer**

Not necessarily. Transactions ensure consistency but do not prevent duplicate client retries.

---

### Q2. Can the client generate the Idempotency Key?

**Answer**

Yes. This is the most common approach.

---

### Q3. Should the server generate a new order for the same Idempotency Key?

**Answer**

No. It should return the previously stored result.

---

## Senior-Level Tips

When discussing idempotency, relate it to real-world systems such as payment processing, checkout flows, and financial transactions. This demonstrates practical experience.

---

# Chapter Summary

After completing this chapter, you should be able to explain:

- Principles of well-designed REST APIs.
- Resource-oriented URI design.
- Differences between PUT and PATCH.
- The concept and importance of idempotency.
- Implementing Idempotency Keys.
- Pagination strategies.
- Filtering, sorting, and searching.
- API versioning strategies.
- Correct use of HTTP status codes.
- Common REST API design mistakes.
- How to design resilient APIs for production systems.

# Chapter 10 – Advanced API Design for Enterprise Applications

**Target Audience:** Senior Full Stack Developer (10+ Years Experience)

---

# Introduction

Designing CRUD APIs is relatively straightforward. Designing APIs that remain scalable, maintainable, and reliable in large enterprise systems is much more challenging.

Senior interviews often focus on scenarios such as:

- How should an API return errors?
- How should bulk operations be handled?
- How do you support asynchronous processing?
- How do you prevent concurrent updates?
- How do you maintain backward compatibility?
- How do you design APIs that serve multiple client applications?

This chapter covers these advanced API design topics.

# Question 1

## Interview Question

**Should every API in an enterprise application return the same response structure? Why?**

---

## Expected Interview Answer

Yes. Enterprise APIs should follow a consistent response structure.

Consistency helps:

- Frontend developers.
- Mobile applications.
- API consumers.
- Logging systems.
- Monitoring platforms.

A common structure includes:

- Success indicator
- Data
- Message
- Error information
- Metadata (optional)

This simplifies client-side development because every API follows the same contract.

---

## Short Technical Explanation

A consistent response format improves readability, reduces client-side conditional logic, and simplifies API documentation.

---

## Example

Success

```
{
    "success": true,
    "message": "User created successfully.",
    "data": {
        "id": 101,
        "name": "John"
    }
}
```

Error

```
{
    "success": false,
    "message": "Validation failed.",
    "errors": [
        {
            "field": "email",
            "message": "Email is required."
        }
    ]
}
```

---

## Follow-up Questions

### Q1. Should every API return exactly the same fields?

**Answer**

Core fields should remain consistent, while `data` can vary depending on the endpoint.

---

### Q2. Why is consistency important?

**Answer**

It reduces client-side complexity and improves maintainability.

---

### Q3. Should internal exception messages be returned?

**Answer**

No. Only user-friendly error messages should be exposed.

---

## Senior-Level Tips

Define a standard API contract early in a project and follow it consistently across all services.

---

# Question 2

## Interview Question

**How should validation errors be returned from an API?**

---

## Expected Interview Answer

Validation responses should clearly identify each invalid field.

Instead of returning a generic message, the API should return field-level validation details.

This allows frontend applications to display meaningful messages to users.

---

## Short Technical Explanation

Preferred response:

```
{
    "success": false,
    "message": "Validation failed.",
    "errors": [
        {
            "field": "email",
            "message": "Invalid email format."
        },
        {
            "field": "password",
            "message": "Password is required."
        }
    ]
}
```

---

## Follow-up Questions

### Q1. Should validation stop after the first error?

**Answer**

Usually no. Returning all validation errors improves the user experience.

---

### Q2. Which status code is commonly used?

**Answer**

400 Bad Request or 422 Unprocessable Entity, depending on the API design.

---

### Q3. Should stack traces be included?

**Answer**

No.

---

## Senior-Level Tips

Returning all validation errors in one response reduces unnecessary client-server round trips.

---

# Question 3

## Interview Question

**How would you design a Bulk API?**

---

## Expected Interview Answer

A Bulk API processes multiple resources within a single request.

Instead of sending hundreds of individual requests, the client submits a collection of records.

The API should:

- Validate each record independently.
- Support partial success where appropriate.
- Return processing results for each item.
- Execute operations efficiently using batching.

---

## Short Technical Explanation

Example

```
POST /users/bulk
```

Request

```
[
    {
        "name": "John"
    },
    {
        "name": "Alice"
    }
]
```

---

## Follow-up Questions

### Q1. Why use Bulk APIs?

**Answer**

To reduce network overhead and improve performance.

---

### Q2. Should one invalid record fail the entire request?

**Answer**

It depends on the business requirement. Many enterprise APIs allow partial success.

---

### Q3. Are Bulk APIs suitable for importing data?

**Answer**

Yes.

---

## Senior-Level Tips

Clearly define whether bulk operations are atomic or allow partial success.

---

# Question 4

## Interview Question

**How should an API return partial success?**

---

## Expected Interview Answer

When processing multiple records, some operations may succeed while others fail.

Instead of failing the entire request, the API can return results for each item.

This provides clients with complete visibility into which operations succeeded and which failed.

---

## Short Technical Explanation

Example response

```
{
    "success": true,
    "results": [
        {
            "id": 1,
            "status": "SUCCESS"
        },
        {
            "id": 2,
            "status": "FAILED",
            "reason": "Duplicate email."
        }
    ]
}
```

---

## Follow-up Questions

### Q1. Is partial success suitable for financial transactions?

**Answer**

Usually no. Financial operations often require atomic transactions.

---

### Q2. Where is partial success commonly used?

**Answer**

Bulk imports, notifications, and batch updates.

---

### Q3. Should clients retry only failed records?

**Answer**

Yes.

---

## Senior-Level Tips

Always clarify whether the operation should be atomic or partially successful.

---

# Question 5

## Interview Question

**How would you design an API for a long-running operation?**

---

## Expected Interview Answer

Long-running operations should not keep HTTP connections open.

Instead:

1. Accept the request.
2. Return **202 Accepted**.
3. Create a background job.
4. Return a Job ID.
5. Allow clients to check job status through another endpoint.

---

## Short Technical Explanation

```
Client

↓

POST /reports

↓

202 Accepted

↓

Job ID

↓

Background Worker

↓

GET /jobs/{id}
```

---

## Example

Request

```
POST /reports
```

Response

```
{
    "jobId": "12345",
    "status": "PENDING"
}
```

---

## Follow-up Questions

### Q1. Why not wait until the report is generated?

**Answer**

It increases response time and risks request timeouts.

---

### Q2. Which status code should be returned?

**Answer**

202 Accepted.

---

### Q3. How does the client know when processing finishes?

**Answer**

By polling a status endpoint or receiving a callback/webhook.

---

## Senior-Level Tips

Use asynchronous APIs for operations that may take several seconds or minutes to complete.

---

# Question 6

## Interview Question

**How would you design a File Upload API?**

---

## Expected Interview Answer

The API should:

- Accept multipart/form-data.
- Validate file type and size.
- Scan files if required.
- Store the file securely.
- Return metadata rather than the file itself.
- Support streaming for large uploads.

---

## Short Technical Explanation

```
Client

↓

Upload File

↓

Validation

↓

Storage

↓

Metadata Response
```

---

## Follow-up Questions

### Q1. Should large files be loaded entirely into memory?

**Answer**

No. They should be streamed.

---

### Q2. Should uploaded filenames be trusted?

**Answer**

No. Generate secure server-side filenames.

---

### Q3. Should MIME types be validated?

**Answer**

Yes.

---

## Senior-Level Tips

Always validate both file size and content type to reduce security risks.

---

# Question 7

## Interview Question

**What is Optimistic Locking?**

---

## Expected Interview Answer

Optimistic Locking prevents users from accidentally overwriting each other's changes.

Each record contains a version number or timestamp.

When updating a resource, the client sends the expected version.

If the stored version differs, the update is rejected.

---

## Short Technical Explanation

```
User A

Version 5

↓

Update

↓

Version becomes 6

↓

User B still has Version 5

↓

Update Rejected
```

---

## Follow-up Questions

### Q1. Which applications commonly use Optimistic Locking?

**Answer**

Banking systems, inventory management, and collaborative editing applications.

---

### Q2. Why is it called "optimistic"?

**Answer**

Because it assumes conflicts are rare and checks only during updates.

---

### Q3. Which status code is commonly returned for version conflicts?

**Answer**

409 Conflict.

---

## Senior-Level Tips

Optimistic Locking is often preferred in web applications because it avoids long-held database locks.

---

# Question 8

## Interview Question

**What are ETags and Conditional Requests?**

---

## Expected Interview Answer

An ETag is a unique identifier representing a specific version of a resource.

Clients can include the ETag in subsequent requests.

If the resource has not changed, the server can return **304 Not Modified**, reducing bandwidth.

ETags can also support optimistic concurrency using the `If-Match` header.

---

## Short Technical Explanation

```
GET /users/10

↓

ETag: "v25"

↓

Next Request

If-None-Match: "v25"

↓

304 Not Modified
```

---

## Follow-up Questions

### Q1. Why use ETags?

**Answer**

To reduce unnecessary data transfer and support cache validation.

---

### Q2. Which status code indicates the cached resource is still valid?

**Answer**

304 Not Modified.

---

### Q3. Can ETags help prevent lost updates?

**Answer**

Yes, when combined with conditional update headers such as `If-Match`.

---

## Senior-Level Tips

ETags improve both performance and concurrency control, making them valuable in enterprise APIs.

---

# Question 9

## Interview Question

**How do you maintain backward compatibility when evolving an API?**

---

## Expected Interview Answer

I avoid breaking existing clients whenever possible.

Strategies include:

- Adding optional fields instead of changing existing ones.
- Avoiding changes to response structures.
- Versioning only when necessary.
- Deprecating endpoints gradually.
- Providing migration documentation.
- Supporting old and new versions during transition.

---

## Short Technical Explanation

Breaking changes should be introduced carefully to avoid disrupting existing consumers.

---

## Follow-up Questions

### Q1. Is adding a new optional field a breaking change?

**Answer**

Generally no.

---

### Q2. Is renaming a response property a breaking change?

**Answer**

Yes.

---

### Q3. Should deprecated APIs be removed immediately?

**Answer**

No. Clients should be given sufficient time to migrate.

---

## Senior-Level Tips

Backward compatibility is often more valuable than introducing cleaner designs that break existing integrations.

---

# Question 10 (Scenario-Based)

## Interview Question

Your team is building an API to import **500,000 customer records**.

Requirements:

- Fast processing.
- Client should not wait for completion.
- Invalid records should be reported.
- Import should be resumable after failures.

How would you design the API?

---

## Expected Interview Answer

I would design an asynchronous import workflow:

1. Client uploads the file.
2. API validates the file format.
3. Return **202 Accepted** with an Import ID.
4. Store the import request.
5. Process records in background workers using batches.
6. Record progress and failed records.
7. Expose an endpoint to check import status.
8. Allow clients to download an error report for failed records.
9. Resume processing from the last successful batch if interrupted.

This design improves scalability, reliability, and user experience.

---

## Short Technical Explanation

```
Upload File

↓

Validate

↓

202 Accepted

↓

Queue

↓

Batch Processing

↓

Status API

↓

Error Report
```

---

## Follow-up Questions

### Q1. Why not process all 500,000 records during the HTTP request?

**Answer**

It would likely exceed request timeouts and reduce server availability.

---

### Q2. Why process records in batches?

**Answer**

To control memory usage, improve throughput, and simplify recovery.

---

### Q3. How would you support resumable imports?

**Answer**

Persist processing progress and restart from the last completed batch.

---

## Senior-Level Tips

For large data imports, discuss asynchronous processing, batching, retry mechanisms, progress tracking, and resumability. These are key indicators of enterprise experience.

---

# Chapter Summary

After completing this chapter, you should be able to explain:

- Standard API response structures.
- Designing validation error responses.
- Bulk and batch API design.
- Partial success handling.
- Long-running asynchronous APIs.
- File upload API design.
- Optimistic Locking.
- ETags and conditional requests.
- Backward compatibility strategies.
- Enterprise-scale import API design.

---

# Enterprise API Design Cheat Sheet

| Topic              | Recommendation                                                   |
| ------------------ | ---------------------------------------------------------------- |
| Response Format    | Standardize across all APIs                                      |
| Validation Errors  | Return field-level details                                       |
| Bulk Operations    | Support batching and partial success where appropriate           |
| Long-Running Tasks | Return 202 Accepted with Job ID                                  |
| File Upload        | Stream large files and validate content                          |
| Optimistic Locking | Use version numbers or timestamps                                |
| Caching            | Support ETags and conditional requests                           |
| API Evolution      | Prefer backward-compatible changes                               |
| Imports            | Process asynchronously with progress tracking                    |
| Error Handling     | Keep client messages simple, log detailed diagnostics internally |

---

# Key Interview Takeaways

- Enterprise APIs should provide consistent response formats and clear validation errors.
- Bulk APIs improve efficiency but require careful decisions about atomicity and partial success.
- Long-running operations should be asynchronous, returning `202 Accepted` and exposing job status endpoints.
- Stream large file uploads and validate file content securely.
- Use Optimistic Locking and ETags to prevent lost updates and reduce unnecessary network traffic.
- Maintain backward compatibility by avoiding breaking changes whenever possible.
- Large-scale import workflows should use background processing, batching, retry mechanisms, and resumable execution.
- Senior engineers justify API design choices based on scalability, reliability, maintainability, and user experience.
