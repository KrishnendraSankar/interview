### Multi-Tenant RAG & RBAC Enforcement

**"You are building a B2B enterprise search assistant where 500 companies upload confidential documents into a shared vector database. Within each company, HR documents should only be visible to HR managers, while engineering docs are visible to engineers. How do you architect retrieval so a prompt or retrieval bug can never leak unauthorized data?"**

- **Why ask this:** Tests whether the candidate relies on flimsy prompt instructions ("don't show HR docs") versus enforcing security at the infrastructure and query layer.
- **What to look for:**
  - **Pre-filtering, never post-filtering:** Enforcing `tenant_id` and `role_ids` / ACLs as mandatory metadata filters _inside_ the vector database query before similarity search executes (never retrieving top-K and filtering in Python afterward, which leaks data or returns empty results).
  - **Namespace / Collection isolation:** Discussing tradeoffs between dedicated indexes/namespaces per tenant (stronger isolation, easier deletion for GDPR) vs. shared collections with strict partition keys.
  - **Syncing permissions:** Addressing how permission changes in the source system (e.g., Google Drive or Okta) propagate to vector metadata—ideally via an async sync pipeline or by querying a live authorization service (like SpiceDB/Zanzibar) for document IDs before hydration.

# Multi-Tenant RAG & RBAC Enforcement

### Interview Question

**You are building a B2B enterprise search assistant where 500 companies upload confidential documents into a shared vector database. Within each company, HR documents should only be visible to HR managers, while engineering documents are visible to engineers. How do you architect retrieval so a prompt or retrieval bug can never leak unauthorized data?**

## 1. Core Principle: Security Must Be Enforced Outside the LLM

I would never rely on prompt instructions such as _"Do not reveal HR documents to engineers."_

The LLM is not an authorization system. Even if the prompt is manipulated or the model behaves unexpectedly, unauthorized documents must never reach its context.

I would enforce authorization at multiple layers:

1. Authentication identifies the user.
2. Authorization determines the user's tenant and permissions.
3. Vector database applies mandatory metadata filters before similarity search.
4. Backend validates access again before returning document content.
5. Audit logs record document access and retrieval decisions.

**Most important:** Unauthorized documents should never enter the LLM context.

## 2. High-Level Architecture

```
                 User Request
                      |
                      v
               FastAPI Backend
                      |
                      v
              Authentication
              (JWT / OAuth2)
                      |
                      v
              Authorization
           (Tenant ID + Roles)
                      |
                      v
              Query Embedding
                      |
                      v
          Vector Database Retrieval
                      |
             Mandatory Filters
          ------------------------
          tenant_id = company_123
          allowed_roles = user_roles
          ------------------------
                      |
                      v
              Authorized Chunks
                      |
                      v
               LLM Generation
                      |
                      v
                Final Response
```

The critical part is that tenant and permission filters are applied **inside the vector database query**, before similarity search results are returned.

---

## 3. Document Metadata Design

Every document chunk should contain security metadata.

For example:

```
{
  "chunk_id": "chunk_101",
  "document_id": "doc_501",
  "tenant_id": "company_123",
  "department": "HR",
  "allowed_roles": ["hr_manager", "admin"],
  "classification": "confidential",
  "content": "Employee salary policy..."
}
```

For an engineering document:

```
{
  "chunk_id": "chunk_102",
  "document_id": "doc_502",
  "tenant_id": "company_123",
  "department": "Engineering",
  "allowed_roles": ["engineer", "admin"],
  "classification": "internal",
  "content": "Engineering deployment guidelines..."
}
```

A user's authorization context might look like:

```
user_context = {
    "user_id": "user_101",
    "tenant_id": "company_123",
    "roles": ["engineer"]
}
```

This context must come from a trusted authentication and authorization layer, not from user input or LLM-generated arguments.

## 4. Pre-Filtering vs. Post-Filtering

This is one of the most important interview points.

### Incorrect: Post-Filtering

```
results = vector_db.search(
    query_embedding,
    top_k=10
)

authorized_results = [
    doc for doc in results
    if doc.metadata["tenant_id"] == user_tenant
]
```

Why is this dangerous?

- Unauthorized documents have already been retrieved.
- Sensitive data may accidentally enter logs, traces, caches, or intermediate processing.
- Relevant authorized documents may be excluded because unauthorized results occupied the top-K positions.
- A later coding mistake could send unauthorized content to the LLM.

### Correct: Pre-Filtering

Apply access-control filters as part of the vector database query itself.

Conceptual Qdrant example:

```
from qdrant_client.models import (
    Filter,
    FieldCondition,
    MatchValue,
    MatchAny
)

async def search_documents(
    query_embedding,
    tenant_id: str,
    roles: list[str]
):
    access_filter = Filter(
        must=[
            FieldCondition(
                key="tenant_id",
                match=MatchValue(value=tenant_id)
            ),
            FieldCondition(
                key="allowed_roles",
                match=MatchAny(any=roles)
            )
        ]
    )

    results = await qdrant_client.query_points(
        collection_name="enterprise_documents",
        query=query_embedding,
        query_filter=access_filter,
        limit=10
    )

    return results.points
```

Here, the vector database filters documents by tenant and role before returning similarity results.

**Note:** This is illustrative Qdrant code. The exact query syntax depends on the client version and schema. Production implementations should also enforce document-level ACLs, classification rules, and deny-by-default behavior.

---

## 5. Shared Collection vs. Dedicated Collection

There are two common approaches.

| Approach                        | Description                                                  | Advantages                                                         | Disadvantages                                            |
| ------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------ | -------------------------------------------------------- |
| Shared collection               | All tenants use one collection with mandatory tenant filters | Lower infrastructure cost, easier centralized management           | Requires strict isolation and careful filter enforcement |
| Dedicated collection per tenant | Each company has its own collection or namespace             | Stronger isolation, easier tenant-specific deletion and management | Higher operational overhead and infrastructure cost      |

### My approach

For 500 companies, I would initially consider a shared collection with strict tenant-level pre-filtering, provided the vector database supports reliable filtering and the security requirements permit it.

For highly regulated or sensitive enterprise customers, I would offer dedicated collections or indexes.

Regardless of the approach, I would enforce tenant isolation in the backend rather than trusting the client to select the correct collection.

---

## 6. Handling Permission Changes

Suppose an employee changes departments:

- Previously: `hr_manager`
- Now: `engineer`

If the vector database still contains the old permissions, the employee might continue retrieving HR documents.

I would solve this through an asynchronous permission synchronization pipeline.

```
      Identity Provider
       (Okta / Google)
              |
              v
       Permission Change
              |
              v
        Event / Webhook
              |
              v
       Background Worker
              |
              v
       Update Document ACLs
              |
              v
        Vector Database
```

For example:

1. A permission change occurs in Okta.
2. A webhook publishes an event.
3. A background worker identifies affected documents.
4. It updates their ACL metadata in the vector database.
5. The system invalidates relevant authorization caches.

However, asynchronous synchronization introduces a potential delay.

For highly sensitive documents, I would not rely exclusively on eventually consistent vector metadata.

### Stronger approach: Live Authorization Check

Use a centralized authorization service such as Zanzibar-style systems or SpiceDB.

The retrieval process becomes:

1. Retrieve candidate document IDs using tenant-scoped vector search.
2. Ask the authorization service which candidate IDs the user can access.
3. Hydrate only authorized document content.
4. Send authorized content to the LLM.

This is a second authorization check, not a replacement for pre-filtering.

For strict security, the authorization service should evaluate the latest permissions, and document content must not be hydrated before authorization succeeds.

---

## 7. FastAPI Implementation: Enforcing Authorization

A simplified example:

```
from fastapi import Depends, HTTPException

async def search(
    query: str,
    user=Depends(get_authenticated_user)
):
    # Trusted identity context
    tenant_id = user.tenant_id
    roles = user.roles

    if not tenant_id or not roles:
        raise HTTPException(
            status_code=403,
            detail="Access denied"
        )

    embedding = await generate_embedding(query)

    # Mandatory access filters inside vector DB
    documents = await search_documents(
        query_embedding=embedding,
        tenant_id=tenant_id,
        roles=roles
    )

    # Optional live authorization check
    authorized_documents = await authorize_documents(
        user_id=user.id,
        document_ids=[
            doc.payload["document_id"]
            for doc in documents
        ]
    )

    # Only authorized content reaches the LLM
    context = [
        doc for doc in documents
        if doc.payload["document_id"] in authorized_documents
    ]

    return await generate_answer(query, context)
```

In production, I would also:

- Fail closed if the authorization service is unavailable.
- Derive tenant identity from verified authentication claims.
- Validate document-level permissions, not just roles.
- Ensure cache keys include tenant and authorization context.
- Prevent unauthorized content from entering logs and traces.
- Apply the same authorization rules to citations and document downloads.

---

## 8. Important Production Security Considerations

| Risk                          | Mitigation                                                                       |
| ----------------------------- | -------------------------------------------------------------------------------- |
| Cross-tenant data leakage     | Mandatory tenant filters on every retrieval                                      |
| Role-based data leakage       | ACL filters before similarity search                                             |
| Stale permissions             | Event-driven ACL synchronization and live authorization checks                   |
| Prompt injection              | Treat retrieved documents as untrusted data, not instructions                    |
| Cache leakage                 | Include tenant and authorization context in cache keys                           |
| Unauthorized citations        | Validate access before returning document references                             |
| Permission service failure    | Fail closed; do not return unverified documents                                  |
| Accidental unrestricted query | Centralize retrieval behind a secured service; prohibit direct unfiltered access |

### One particularly important point: Cache Security

A common mistake is caching search results using only the query:

```
cache_key = f"search:{query}"
```

This could allow one user to receive another user's cached results.

Instead:

```
cache_key = (
    f"search:{tenant_id}:"
    f"{user_id}:"
    f"{permission_version}:"
    f"{query_hash}"
)
```

The cache must also be invalidated when relevant permissions change.

---

## 9. Architect-Level Follow-Up Questions

**Q1. Why is post-filtering insufficient?**
Because unauthorized documents have already entered application memory and may leak through logs, caches, or downstream processing. It can also reduce retrieval quality.

**Q2. Can tenant ID come from the frontend request?**
No. It must come from verified authentication claims or a trusted server-side identity mapping.

**Q3. What happens if the permission synchronization worker fails?**
For sensitive access, I would use live authorization checks and fail closed. I would also monitor synchronization lag and retry failed events.

**Q4. Is role-based access control sufficient?**
Not always. Some documents require user-specific permissions, groups, ownership, or explicit deny rules. I would support document-level ACLs.

**Q5. How do you prevent unauthorized data from entering the LLM context?**
Apply mandatory pre-filters, perform a live authorization check where required, and hydrate only authorized documents.

**Q6. How would you test tenant isolation?**
Create users across multiple tenants and roles, then test cross-tenant searches, role escalation, revoked permissions, cache reuse, and unauthorized citations. Verify that unauthorized content never reaches the LLM input.

---

## 10. Interview-Ready Answer

I would implement security at the retrieval and authorization layers rather than relying on LLM prompt instructions.

First, every document chunk stored in the vector database would contain metadata such as tenant ID, document ID, department, allowed roles, and classification.

When a user sends a query, the FastAPI backend authenticates the user and obtains their tenant ID and roles from trusted authentication claims or a centralized authorization service.

I would then generate the query embedding and perform vector similarity search with mandatory metadata filters for tenant ID and permissions. These filters must execute inside the vector database before similarity search results are returned. I would never retrieve unrestricted top-K results and filter them afterward.

For permission management, I would integrate with identity providers such as Okta or Google Workspace. Permission changes would trigger asynchronous events to update document ACL metadata. For highly sensitive documents, I would additionally use a centralized authorization service such as SpiceDB to validate access against the latest permissions before retrieving document content.

For tenant isolation, I would start with a shared collection using strict tenant filters, while offering dedicated collections or indexes for customers requiring stronger isolation.

I would also secure caching by including tenant and authorization context in cache keys, validate access to citations, audit retrieval decisions, and fail closed if authorization cannot be verified.

The most important principle is that unauthorized documents must never reach the LLM context. The LLM should only receive content that the backend has already authorized.

### Key Takeaway

**Authentication identifies the user. Authorization determines what they can access. Vector database pre-filtering restricts retrieval. Live ACL validation protects against stale permissions.**

The LLM should never be responsible for deciding whether a user is allowed to see a document.
