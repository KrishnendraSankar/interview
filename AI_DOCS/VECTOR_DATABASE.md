# Topic : Vector Databases (Vector DB)

> **Interview Importance:** ⭐⭐⭐⭐⭐ (Very High)

---

# Learning Objectives

After completing this topic, you should be able to answer:

- What is a Vector Database?
- Why can't we use MySQL or MongoDB instead?
- What does a Vector Database actually store?
- How does a Vector Database work internally?
- What is the role of metadata?
- What are collections, namespaces, and indexes?
- How does data flow from a PDF into a Vector Database?
- Which Vector Database should be chosen for different use cases?

---

# 1. Introduction

After learning about:

- Tokenization
- Embeddings
- Similarity Search
- ANN Search

The next obvious question is:

> **Where are these embeddings stored?**

The answer is:

**Vector Database (Vector DB)**

A Vector Database is a specialized database designed to efficiently store, index, and search high-dimensional vectors (embeddings).

Unlike traditional databases that search structured data using exact matches or indexes, Vector Databases are optimized for **semantic similarity search**.

---

# Simple Definition

> **A Vector Database is a database specifically designed to store embeddings (vectors) and perform fast similarity searches using ANN algorithms such as HNSW or IVF.**

---

# Why Was a Vector Database Needed?

Traditional databases were designed for structured data.

Example:

```text
Customer Table

ID
Name
Email
Phone
```

Query:

```sql
SELECT * FROM customer
WHERE email='abc@gmail.com';
```

This is called **exact matching**.

---

Now consider a different problem.

Question:

```text
How can I secure my REST API?
```

Stored Document:

```text
JWT Authentication for Backend Services
```

There is no exact keyword match.

However, the meanings are similar.

Traditional databases cannot efficiently answer semantic questions.

This led to the need for Vector Databases.

---

# Traditional Database vs Vector Database

| Traditional Database   | Vector Database                      |
| ---------------------- | ------------------------------------ |
| Stores structured data | Stores vectors (embeddings)          |
| Exact matching         | Semantic similarity                  |
| SQL queries            | Vector similarity search             |
| B-Tree Index           | ANN Index (HNSW, IVF)                |
| WHERE Clause           | Nearest Neighbor Search              |
| Returns exact records  | Returns semantically similar records |

---

# What Does a Vector Database Store?

Many beginners think a Vector Database stores only vectors.

This is incorrect.

A Vector Database typically stores three things:

```text
Document

↓

Embedding

↓

Metadata
```

Example:

```text
Chunk

JWT is an authentication mechanism...
```

↓

Embedding

```text
[0.12, -0.81, 0.44, ...]
```

↓

Metadata

```json
{
  "document": "backend-guide.pdf",
  "page": 42,
  "author": "OpenAI",
  "category": "Authentication"
}
```

The actual storage unit is therefore:

```text
Embedding + Metadata + ID
```

---

# Internal Architecture of a Vector Database

A simplified architecture looks like this:

```text
                   User Query
                        │
                        ▼
               Embedding Model
                        │
                        ▼
                 Query Vector
                        │
                        ▼
              ANN Search Index
         (HNSW / IVF / PQ ...)
                        │
                        ▼
          Top-K Similar Embeddings
                        │
                        ▼
              Metadata Lookup
                        │
                        ▼
             Original Document Chunk
                        │
                        ▼
                      LLM
                        │
                        ▼
                  Final Answer
```

Notice an important point:

> **The Vector Database never generates the answer.**

Its only job is to retrieve the most relevant information.

---

# Components of a Vector Database

## 1. Embedding Storage

Stores numerical vectors.

Example:

```text
ID: 101

Embedding:

[0.21, -0.54, 0.88, ...]
```

---

## 2. Metadata Storage

Metadata helps filter search results.

Example:

```json
{
  "department": "Finance",
  "language": "English",
  "year": 2025
}
```

Without metadata, filtering becomes difficult.

---

## 3. ANN Index

The ANN index enables fast retrieval.

Examples:

- HNSW
- IVF
- PQ

The index is built on top of embeddings.

---

## 4. Collection

A collection is similar to a table in SQL.

Example:

```text
Collection

Employee Documents
```

Another collection:

```text
Product Manuals
```

Each collection has its own vectors and indexes.

---

## 5. Namespace

Some Vector Databases support namespaces.

Think of them as logical partitions inside a collection.

Example:

```text
Company Documents

├── HR

├── Finance

├── Legal

└── Engineering
```

This helps isolate different datasets.

---

# Data Flow in a RAG System

Suppose we upload a PDF.

Pipeline:

```text
PDF

↓

Text Extraction

↓

Chunking

↓

Embedding Generation

↓

Vector Database
```

During querying:

```text
User Question

↓

Embedding Generation

↓

Vector Search

↓

Top-K Chunks

↓

LLM

↓

Final Answer
```

Notice that embeddings are generated **twice**:

- Once during document ingestion
- Again when the user asks a question

This is one of the most common interview questions.

---

# CRUD Operations in a Vector Database

Just like SQL databases, Vector Databases support CRUD operations.

---

## Insert

```text
Chunk

↓

Embedding

↓

Store Vector
```

---

## Read

```text
Query

↓

Embedding

↓

Similarity Search

↓

Retrieve Chunks
```

---

## Update

Suppose documentation changes.

```text
Delete Old Vector

↓

Generate New Embedding

↓

Insert Updated Vector
```

---

## Delete

Delete by:

- ID
- Metadata filter
- Namespace
- Collection

---

# Metadata Filtering

One powerful feature is combining vector search with metadata filters.

Example:

User asks:

> Authentication process

But only wants documents from:

```text
Department = Backend
```

Query:

```text
Semantic Search

+

Metadata Filter
```

Result:

Only Backend authentication documents.

---

# Why Not Use MySQL or MongoDB?

Technically, vectors can be stored in MySQL or MongoDB.

Example:

```json
{
  "embedding": [0.12, 0.45, ...]
}
```

However, these databases are **not optimized** for vector similarity search.

Problems include:

- No ANN indexing
- Slow similarity computation
- Poor scalability
- High latency

Production AI systems therefore use dedicated Vector Databases.

---

# Popular Vector Databases

| Vector Database | Type               | Highlights                                         |
| --------------- | ------------------ | -------------------------------------------------- |
| Pinecone        | Managed Cloud      | Fully managed, easy to use                         |
| Milvus          | Open Source        | Highly scalable, enterprise-ready                  |
| Qdrant          | Open Source        | Fast, metadata filtering, Rust-based               |
| Weaviate        | Open Source        | GraphQL support, hybrid search                     |
| ChromaDB        | Open Source        | Lightweight, ideal for local development           |
| FAISS           | Library (not a DB) | High-performance similarity search library         |
| LanceDB         | Open Source        | Embedded vector database for local AI applications |

---

# Which Vector Database Should You Choose?

| Scenario                       | Recommended Choice |
| ------------------------------ | ------------------ |
| Learning                       | ChromaDB           |
| Local AI Application           | ChromaDB / LanceDB |
| Enterprise Self-hosted         | Milvus / Qdrant    |
| Cloud Production               | Pinecone           |
| Large-scale Distributed System | Milvus             |
| Research                       | FAISS              |

---

# Example: Enterprise Knowledge Base

Company Data:

- HR Policies
- Architecture Documents
- API Documentation
- Meeting Notes
- Product Manuals

Pipeline:

```text
Company Documents

↓

Chunking

↓

Embeddings

↓

Vector Database
```

Employee asks:

> What is our leave policy?

The system:

```text
Question

↓

Embedding

↓

Vector Search

↓

Top 5 Chunks

↓

LLM

↓

Answer
```

The Vector Database retrieves the relevant chunks.

The LLM generates the response.

---

# Common Misconceptions

### Misconception 1

> The Vector Database understands English.

❌ Incorrect.

It only compares vectors.

---

### Misconception 2

> The Vector Database generates responses.

❌ Incorrect.

The LLM generates responses.

---

### Misconception 3

> A Vector Database replaces SQL.

❌ Incorrect.

Most production systems use both:

```text
SQL Database

+

Vector Database
```

Each serves a different purpose.

---

# Typical Production Architecture

```text
                User
                  │
                  ▼
              API Server
                  │
       ┌──────────┴──────────┐
       ▼                     ▼
SQL / NoSQL DB         Vector Database
(User Data)            (Embeddings)
       │                     │
       └──────────┬──────────┘
                  ▼
             Retrieved Data
                  │
                  ▼
             Large Language Model
                  │
                  ▼
             Final Response
```

This hybrid architecture is common in enterprise GenAI applications.

---

# Interview Questions

## Q1. What is a Vector Database?

**Answer**

A Vector Database is a specialized database designed to store high-dimensional embeddings and perform efficient similarity searches using ANN indexing algorithms such as HNSW or IVF. It is commonly used in Retrieval Augmented Generation (RAG), semantic search, and recommendation systems.

---

## Q2. Why not use MySQL for embeddings?

**Answer**

Although MySQL can store vectors as arrays or JSON, it is not optimized for similarity search. It lacks specialized ANN indexing, making searches over millions of vectors slow and inefficient.

---

## Q3. What does a Vector Database store?

**Answer**

A Vector Database typically stores:

- Embeddings (vectors)
- Metadata
- Unique IDs
- ANN Indexes

Some databases may also store the original text or maintain references to external storage.

---

## Q4. Can a Vector Database generate answers?

**Answer**

No.

Its responsibility is only to retrieve relevant embeddings and associated data.

The Large Language Model generates the final response.

---

## Q5. Why is metadata important?

**Answer**

Metadata allows filtering search results based on attributes such as department, language, date, user, or document type, improving retrieval accuracy and reducing irrelevant results.

---

# Common Interview Mistakes

❌ Thinking a Vector Database replaces an LLM.

❌ Thinking vectors are stored without metadata.

❌ Assuming Vector Databases are only used in RAG.

❌ Confusing FAISS with a full-fledged Vector Database.

❌ Assuming SQL databases cannot store vectors (they can, but they are not optimized for vector search).

---

# Key Takeaways

```text
Raw Text
      ↓
Chunking
      ↓
Embedding Model
      ↓
Embeddings
      ↓
Vector Database
      │
      ├── Stores Embeddings
      ├── Stores Metadata
      ├── Builds ANN Index
      └── Performs Similarity Search
      ↓
Relevant Chunks
      ↓
LLM
      ↓
Generated Answer
```

Remember:

- **LLM = Generates answers**
- **Embedding Model = Converts text into vectors**
- **Vector Database = Stores and retrieves vectors**
- **ANN Index = Makes retrieval fast**

---

# Quick Interview Revision

| Concept         | Description                                        |
| --------------- | -------------------------------------------------- |
| Vector Database | Stores embeddings and performs similarity search   |
| Embedding       | Numerical representation of semantic meaning       |
| Metadata        | Additional information used for filtering          |
| Collection      | Similar to a table in SQL                          |
| Namespace       | Logical partition within a collection              |
| ANN Index       | Data structure for fast vector search              |
| CRUD            | Create, Read, Update, Delete operations on vectors |

---

# What's Next?

Now that you understand:

- Embeddings
- Similarity Search
- ANN
- Vector Databases

the next logical question is:

> **How do documents actually get converted into embeddings before being stored?**

That process starts with one of the most critical concepts in RAG systems:

# **Chunking**

We will cover:

- Why chunking is required
- Fixed-size chunking
- Semantic chunking
- Recursive chunking
- Sliding window chunking
- Chunk overlap
- Parent-child chunking
- Chunk size selection
- Common mistakes in chunking
- Production best practices

```

```
