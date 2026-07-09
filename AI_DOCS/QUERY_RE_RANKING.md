# Topic 1: Re-ranking in Retrieval Augmented Generation (RAG)

> **Interview Importance:** ⭐⭐⭐⭐⭐ (Extremely High)

> **Prerequisite:** Before studying this topic, you should already understand:
>
> - Embeddings
> - Similarity Search
> - ANN Search
> - Vector Databases
> - Chunking
> - Retrieval
> - Query Transformation

---

# 1. Introduction

When people first learn RAG, they usually think the workflow is:

```text
User Question
        │
        ▼
Embedding
        │
        ▼
Vector Database
        │
        ▼
Top 5 Chunks
        │
        ▼
LLM
```

This architecture works for simple demonstrations.

However, almost every **production RAG system** adds another step:

```text
User Question
        │
        ▼
Embedding
        │
        ▼
Vector Database
        │
        ▼
Top 50 Chunks
        │
        ▼
⭐ Re-ranking
        │
        ▼
Top 5 Chunks
        │
        ▼
LLM
```

The obvious question is:

> **Why do we need another step if the Vector Database has already returned the most similar chunks?**

That is exactly what this chapter explains.

---

# 2. First Understand the Problem

Suppose your company has documentation about:

- JWT
- OAuth
- API Security
- Authentication
- Authorization
- SSO
- Identity Management

A user asks:

```text
How does JWT Refresh Token work?
```

The embedding model converts the query into a vector.

The Vector Database compares that vector with millions of document embeddings.

Suppose it returns the following results.

| Rank | Retrieved Chunk         |
| ---- | ----------------------- |
| 1    | Introduction to JWT     |
| 2    | OAuth Authentication    |
| 3    | Refresh Token Lifecycle |
| 4    | API Security Overview   |
| 5    | JWT Header Structure    |

At first glance this looks fine.

But ask yourself:

**Which chunk actually answers the user's question?**

The question is specifically about:

```text
JWT Refresh Token
```

The best chunk is actually:

```text
Refresh Token Lifecycle
```

Yet it appears at Rank 3.

The Vector Database did not make a mistake.

It simply ranked documents using **vector similarity**, not deep understanding.

This is where Re-ranking becomes useful.

---

# 3. Why Does Vector Search Sometimes Return Imperfect Results?

To answer this, we need to understand how embeddings work.

Suppose these are the document embeddings:

```text
JWT Introduction

↓

Embedding A
```

```text
Refresh Token Lifecycle

↓

Embedding B
```

```text
OAuth

↓

Embedding C
```

The query

```text
How does JWT Refresh Token work?
```

is also converted into an embedding.

Now the Vector Database computes:

```text
Cosine Similarity
```

between:

```text
Query Embedding

and

Embedding A

Embedding B

Embedding C
```

The similarity scores might be:

| Document                | Cosine Similarity |
| ----------------------- | ----------------- |
| JWT Introduction        | 0.94              |
| OAuth Authentication    | 0.92              |
| Refresh Token Lifecycle | 0.91              |

Notice something important.

These numbers are **very close**.

Embedding models capture **general semantic similarity**, not fine-grained intent.

The model recognizes that all three documents discuss authentication.

It cannot always determine which one best answers the user's exact question.

---

# 4. An Analogy

Imagine you ask a librarian:

> "I want a book about Python decorators."

The librarian quickly walks through thousands of books and says:

> "These 20 books are about Python."

This is Retrieval.

The librarian did not carefully read every page.

Now another expert sits down and carefully checks each of those 20 books.

They say:

> "Book number 14 actually explains decorators best."

This is Re-ranking.

---

# 5. What is Re-ranking?

**Definition**

Re-ranking is the process of **re-evaluating the retrieved documents and arranging them again according to how well they answer the user's question.**

Notice the wording carefully.

Retrieval asks:

> Which documents are probably relevant?

Re-ranking asks:

> Among those retrieved documents, which ones are actually the best?

---

# 6. Retrieval vs Re-ranking

Many interview candidates confuse these two concepts.

Imagine there are **100 million documents**.

Retrieval answers:

```text
Search 100 million documents

↓

Return Top 50
```

Re-ranking answers:

```text
Take those 50

↓

Study them carefully

↓

Return Top 5
```

So the responsibilities are different.

| Retrieval                      | Re-ranking                              |
| ------------------------------ | --------------------------------------- |
| Searches millions of documents | Looks at only a few retrieved documents |
| Optimized for speed            | Optimized for accuracy                  |
| Uses ANN Search                | Uses deep neural models                 |
| Generates candidate documents  | Chooses the best candidates             |

---

# 7. Why Doesn't Re-ranking Search the Entire Database?

A common interview question is:

> **If Re-ranking is more accurate, why don't we use it for everything?**

Because it is extremely expensive.

Suppose you have:

```text
100 Million Documents
```

A re-ranking model must process:

```text
Question

+

Document
```

together.

For 100 million documents, it must perform:

```text
100 Million Forward Passes
```

for every user query.

This would take several seconds or even minutes.

Instead, we do:

```text
100 Million Documents

↓

Fast Retrieval

↓

Top 50 Documents

↓

Re-ranker

↓

Top 5 Documents
```

Now the expensive model evaluates only 50 documents instead of 100 million.

---

# 8. How Does Re-ranking Work Internally?

This is the heart of the topic.

Suppose Retrieval returned:

```text
Doc 1

Doc 2

Doc 3

Doc 4

Doc 5
```

Now the Re-ranking model evaluates **each document separately**.

For each document it creates an input like:

```text
Question:

How does JWT Refresh Token work?

Document:

JWT consists of Header Payload Signature...
```

The model predicts:

```text
Relevance Score = 0.72
```

Now it evaluates another document.

```text
Question:

How does JWT Refresh Token work?

Document:

Refresh Tokens are long-lived credentials...
```

Output:

```text
Relevance Score = 0.98
```

This process repeats for every retrieved document.

Finally:

```text
Sort by Score

↓

Highest Score First

↓

Send Top Documents to LLM
```

---

# 9. Why is Re-ranking More Accurate?

The answer lies in how the model reads the data.

Imagine the question:

```text
How does JWT Refresh Token work?
```

Document A

```text
JWT Header

JWT Payload

JWT Signature
```

Document B

```text
Refresh Token Rotation

Token Renewal

Expiration
```

The Re-ranking model reads:

```text
Question

AND

Document
```

together.

It understands that:

- the question asks specifically about Refresh Tokens
- Document B discusses Refresh Tokens directly

Therefore it assigns a higher relevance score.

This is much deeper reasoning than simple vector similarity.

---

# 10. Bi-Encoder vs Cross-Encoder

This is one of the most important interview topics.

---

## Bi-Encoder

A Bi-Encoder processes the question and document **independently**.

```text
Question

↓

Encoder

↓

Embedding Q
```

Document

```text
↓

Encoder

↓

Embedding D
```

Now compare:

```text
Embedding Q

vs

Embedding D
```

using cosine similarity.

Advantages:

- Extremely fast
- Scales to millions of documents

Disadvantages:

The question and document never "see" each other during encoding.

---

## Cross-Encoder

A Cross-Encoder works differently.

Instead of creating two embeddings,

it feeds both the question and the document into the Transformer **at the same time**.

Input:

```text
Question:

How does JWT Refresh Token work?

Document:

Refresh Tokens allow access tokens
to be renewed without forcing the user
to log in again.
```

The Transformer processes the entire pair.

Output:

```text
Relevance Score

0.98
```

This allows the model to understand relationships between words in the question and words in the document.

That is why Cross-Encoders are much more accurate.

---

# 11. Visual Comparison

## Bi-Encoder

```text
Question
     │
     ▼
Embedding

Document
     │
     ▼
Embedding

↓

Cosine Similarity
```

The model compares two vectors.

---

## Cross-Encoder

```text
Question

+

Document

↓

Transformer

↓

Relevance Score
```

The model directly predicts how relevant the document is.

---

# 12. Production Pipeline

A real enterprise pipeline usually looks like this:

```text
User Question
        │
        ▼
Query Transformation
        │
        ▼
Embedding Model
        │
        ▼
Hybrid Retrieval
(BM25 + Vector Search)
        │
        ▼
Top 50 Documents
        │
        ▼
Cross-Encoder Re-ranking
        │
        ▼
Top 5 Documents
        │
        ▼
Context Compression
        │
        ▼
LLM
        │
        ▼
Answer
```

Notice that:

- Retrieval is fast.
- Re-ranking is accurate.
- The LLM receives only the highest-quality context.

---

# 13. Real Enterprise Example

Suppose Microsoft has an internal AI assistant.

The company stores:

- Confluence pages
- GitHub repositories
- Jira tickets
- API documentation
- Design documents

Total:

```text
80 Million Chunks
```

An engineer asks:

```text
How does OAuth work in the Payment Service?
```

The pipeline is:

```text
Question

↓

Embedding

↓

Hybrid Retrieval

↓

Top 100 Chunks

↓

Cross Encoder

↓

Top 10 Chunks

↓

LLM

↓

Final Answer
```

Without Re-ranking,

the LLM might receive documents about:

- OAuth Overview
- API Authentication
- JWT

instead of the Payment Service implementation.

---

# 14. Python Implementation

Install:

```bash
pip install sentence-transformers
```

Example:

```python
from sentence_transformers import CrossEncoder

model = CrossEncoder(
    "cross-encoder/ms-marco-MiniLM-L-6-v2"
)

query = "How does JWT Refresh Token work?"

documents = [
    "JWT consists of Header, Payload and Signature.",
    "Refresh Tokens allow users to obtain new access tokens.",
    "Docker is a container platform."
]

pairs = [[query, doc] for doc in documents]

scores = model.predict(pairs)

ranked = sorted(
    zip(documents, scores),
    key=lambda x: x[1],
    reverse=True
)

for doc, score in ranked:
    print(score, doc)
```

The output will rank the Refresh Token document highest because it is the most relevant to the query.

---

# 15. Interview Questions

## Q1. Why do we need Re-ranking if Retrieval already returns similar documents?

**Answer**

Retrieval is optimized for speed and may return semantically similar but not optimally ranked documents. Re-ranking uses a more powerful model to evaluate the relationship between the query and each retrieved document, improving the final ranking before sending context to the LLM.

---

## Q2. Why is a Cross-Encoder more accurate than a Bi-Encoder?

**Answer**

A Bi-Encoder encodes the query and document independently, while a Cross-Encoder processes them together in a single Transformer. This allows the Cross-Encoder to model fine-grained interactions between the query and the document, resulting in better relevance estimation.

---

## Q3. Why don't we use a Cross-Encoder for retrieval?

**Answer**

A Cross-Encoder must evaluate every query-document pair individually, making it too slow for millions of documents. Therefore, fast retrieval methods first reduce the search space, and the Cross-Encoder is used only for re-ranking the retrieved candidates.

---

# Key Takeaways

```text
100 Million Documents

↓

Fast Retrieval

↓

Top 50 Documents

↓

Cross Encoder

↓

Top 5 Documents

↓

LLM
```

Remember:

- **Retrieval answers:** _Which documents might be relevant?_
- **Re-ranking answers:** _Which retrieved documents are actually the most relevant?_
- **Bi-Encoder = Speed**
- **Cross-Encoder = Accuracy**
- **Production RAG systems use both together.**

# Topic: Production Implementation of Re-ranking using LangChain, LlamaIndex, Haystack, Cohere Rerank, Jina AI, BGE Reranker and NVIDIA NIM

> **Interview Importance:** ⭐⭐⭐⭐⭐ (Very High)

> **Prerequisite**
>
> Before reading this chapter, you should already understand:
>
> - Embeddings
> - Vector Databases
> - Retrieval
> - Re-ranking
> - Bi-Encoder vs Cross-Encoder

---

# Learning Objectives

After completing this chapter, you should be able to answer:

- How is Re-ranking implemented in real-world RAG systems?
- Which Python libraries support Re-ranking?
- What are Cohere Rerank, BGE Reranker, Jina AI Reranker and NVIDIA NIM?
- When should each reranker be used?
- Which reranker is best for production?
- How does LangChain integrate rerankers?
- How does LlamaIndex integrate rerankers?
- What is the difference between a Retriever and a Reranker?

---

# 1. Introduction

In the previous chapter, we learned that Retrieval returns candidate documents.

Example:

```text
Question

↓

Vector Search

↓

Top 50 Chunks
```

The reranker then reorders those chunks.

```text
Top 50 Chunks

↓

Re-ranking

↓

Top 5 Chunks
```

The obvious question is:

> **How is this implemented in Python?**

The answer is:

Almost every modern RAG framework provides a **Retriever** abstraction.

Many of them also provide a **Reranker** abstraction.

---

# 2. General Production Pipeline

Regardless of the framework, the architecture remains the same.

```text
User Question

↓

Embedding Model

↓

Vector Database

↓

Retriever

↓

Top 50 Documents

↓

Reranker

↓

Top 5 Documents

↓

LLM
```

Notice that:

Retriever

≠

Reranker

They are two different components.

---

# 3. Retriever vs Reranker

This is one of the most common interview questions.

| Retriever                    | Reranker                     |
| ---------------------------- | ---------------------------- |
| Searches Vector DB           | Reorders retrieved documents |
| Uses embeddings              | Uses Cross-Encoder           |
| Optimized for speed          | Optimized for accuracy       |
| Searches millions of vectors | Processes tens of documents  |

Think of them as two different stages.

---

# 4. LangChain Architecture

LangChain separates retrieval and reranking.

Typical pipeline:

```text
VectorStore

↓

Retriever

↓

Documents

↓

Document Compressor

↓

Reranker

↓

LLM
```

Notice something interesting.

LangChain considers rerankers to be a type of **Document Compressor**.

Why?

Because after reranking,

many documents are discarded.

Only the most relevant ones remain.

---

# 5. LangChain with Cohere Rerank

Install

```bash
pip install langchain-cohere
```

Example

```python
from langchain_cohere import CohereRerank

reranker = CohereRerank(
    model="rerank-v3.5",
    top_n=5
)
```

Now combine with a retriever.

```python
documents = retriever.invoke(query)

reranked_docs = reranker.compress_documents(
    documents,
    query
)
```

Pipeline

```text
Retriever

↓

50 Docs

↓

Cohere Rerank

↓

Top 5
```

---

# 6. LangChain Contextual Compression Retriever

This is one of LangChain's most useful abstractions.

Instead of calling the reranker manually:

```python
from langchain.retrievers import ContextualCompressionRetriever

compression_retriever = ContextualCompressionRetriever(
    base_retriever=retriever,
    base_compressor=reranker
)

documents = compression_retriever.invoke(query)
```

Internally:

```text
Retriever

↓

Top 50

↓

Reranker

↓

Top 5
```

The developer simply calls:

```python
invoke()
```

---

# 7. LlamaIndex Architecture

LlamaIndex treats rerankers as **Node Postprocessors**.

Pipeline

```text
Retriever

↓

Nodes

↓

Node Postprocessor

↓

Reranker

↓

LLM
```

---

## Example

```python
from llama_index.postprocessor.cohere_rerank import CohereRerank
```

```python
reranker = CohereRerank(
    top_n=5
)

query_engine = index.as_query_engine(
    node_postprocessors=[
        reranker
    ]
)
```

Every retrieved node passes through the reranker.

---

# 8. Haystack

Haystack provides dedicated Ranker components.

Pipeline

```text
Retriever

↓

Ranker

↓

Prompt Builder

↓

LLM
```

Example

```python
from haystack.components.rankers import TransformersSimilarityRanker
```

Haystack integrates retrieval and reranking very naturally in pipeline definitions.

---

# 9. Cohere Rerank

One of the most widely used commercial rerankers.

Architecture

```text
Question

+

Documents

↓

Cohere API

↓

Relevance Scores
```

Example

```python
import cohere

client = cohere.Client(API_KEY)

response = client.rerank(
    model="rerank-v3.5",
    query="How does JWT work?",
    documents=[
        "JWT Introduction",
        "Refresh Tokens",
        "Docker"
    ]
)
```

Response

```text
Document 2

Score 0.98

↓

Rank 1
```

---

## Advantages

✔ Extremely accurate

✔ No infrastructure

✔ Simple API

---

## Disadvantages

❌ Paid API

❌ Internet required

❌ Sensitive data leaves your infrastructure

---

# 10. BGE Reranker

Developed by:

```text
BAAI
```

One of the most popular open-source rerankers.

Model

```text
BAAI/bge-reranker-large
```

Example

```python
from sentence_transformers import CrossEncoder

model = CrossEncoder(
    "BAAI/bge-reranker-large"
)
```

Usage

```python
scores = model.predict(pairs)
```

Advantages

✔ Open source

✔ Excellent accuracy

✔ Self-hostable

✔ Popular in enterprise deployments

---

## When should you use BGE?

Use BGE when:

- Data privacy is important
- Self-hosting is required
- You have GPU infrastructure
- You want to avoid API costs

---

# 11. Jina AI Reranker

Jina AI provides optimized reranking APIs.

Pipeline

```text
Question

↓

Jina API

↓

Top Documents
```

Advantages

✔ Excellent multilingual support

✔ Optimized latency

✔ Strong retrieval performance

---

Recommended for

- Multilingual RAG
- Enterprise Search
- Large Knowledge Bases

---

# 12. NVIDIA NIM Reranking

NVIDIA NIM provides containerized inference microservices.

Instead of calling an external API:

```text
Application

↓

Local NVIDIA NIM

↓

Reranker
```

Advantages

✔ Self-hosted

✔ GPU optimized

✔ Enterprise deployment

✔ High throughput

---

Recommended for

- Large enterprises
- On-premise deployments
- GPU clusters

---

# 13. CrossEncoder using Sentence Transformers

Most open-source rerankers are implemented using:

```python
CrossEncoder
```

Example

```python
from sentence_transformers import CrossEncoder

model = CrossEncoder(
    "cross-encoder/ms-marco-MiniLM-L-6-v2"
)

pairs = [
    [
        query,
        document
    ]
]

scores = model.predict(pairs)
```

This is one of the simplest ways to implement reranking.

---

# 14. Popular Reranking Models

| Model                 | Open Source        | API           | Self-host                  |
| --------------------- | ------------------ | ------------- | -------------------------- |
| BGE Large             | ✅                 | ❌            | ✅                         |
| BGE Base              | ✅                 | ❌            | ✅                         |
| Cohere Rerank         | ❌                 | ✅            | ❌                         |
| Jina Reranker         | API + OSS variants | ✅            | Limited (depends on model) |
| CrossEncoder MS MARCO | ✅                 | ❌            | ✅                         |
| NVIDIA NIM            | ✅                 | Local Service | ✅                         |

---

# 15. Which One Should You Choose?

## Learning

Use

```text
CrossEncoder

or

BGE
```

Easy to understand.

Runs locally.

---

## Startup

Use

```text
Cohere
```

Reason

No infrastructure.

Simple deployment.

---

## Enterprise

Use

```text
BGE

or

NVIDIA NIM
```

Reason

Privacy.

Scalability.

Self-hosting.

---

## Multilingual Search

Use

```text
Jina AI
```

Reason

Excellent multilingual performance.

---

## Large Internal Knowledge Base

Use

```text
BGE Large

+

Hybrid Retrieval
```

---

# 16. Complete Enterprise Pipeline

```text
User Question

↓

Query Rewrite

↓

Embedding Model

↓

Hybrid Retrieval

↓

Top 100 Chunks

↓

BGE Reranker

↓

Top 10 Chunks

↓

Context Compression

↓

LLM

↓

Answer
```

Notice

Embedding Model

↓

Retriever

↓

Reranker

↓

LLM

are four independent components.

---

# 17. Performance Considerations

Every reranker introduces additional latency.

Typical workflow:

```text
Retrieve

100 Documents

↓

Rerank 100 Documents

↓

Keep 10 Documents
```

If you retrieve:

```text
1000 Documents
```

The reranker becomes expensive.

Therefore,

choose an appropriate candidate set.

Common values:

```text
Top 20

Top 50

Top 100
```

---

# 18. Real Enterprise Example

Suppose an organization has:

- 50 Million PDF chunks
- 30 Million GitHub files
- 10 Million Jira tickets

Developer asks:

```text
How is OAuth implemented in Payment Service?
```

Pipeline

```text
Question

↓

Query Rewrite

↓

Hybrid Retrieval

↓

Top 100

↓

BGE Reranker

↓

Top 10

↓

LLM

↓

Answer
```

The reranker removes:

- Generic OAuth documents
- Authentication overviews
- Unrelated API documentation

and promotes the documents specifically related to the **Payment Service**.

---

# 19. Interview Questions

## Q1. How is reranking implemented in LangChain?

**Answer**

LangChain implements reranking using **Document Compressors** and the **ContextualCompressionRetriever**. The base retriever first retrieves candidate documents, and the compressor (often a reranker such as Cohere Rerank or a Cross-Encoder) filters and reorders them before passing them to the LLM.

---

## Q2. How does LlamaIndex support reranking?

**Answer**

LlamaIndex treats rerankers as **Node Postprocessors**. Retrieved nodes are passed through postprocessors, which score and reorder them before they are included in the final response.

---

## Q3. Why is BGE popular?

**Answer**

BGE provides high retrieval accuracy, is open source, supports self-hosting, and integrates well with Python frameworks such as Sentence Transformers, LangChain, and LlamaIndex. It is a common choice for enterprise deployments where privacy and cost control are important.

---

## Q4. When would you choose Cohere Rerank instead of BGE?

**Answer**

I would choose Cohere Rerank when I want a fully managed service with minimal infrastructure. For organizations that need quick deployment and are comfortable sending data to a cloud API, Cohere offers excellent performance with simple integration. If data privacy or on-premise deployment is required, I would prefer BGE or another self-hosted reranker.

---

## Q5. Is the embedding model the same as the reranking model?

**Answer**

No.

The embedding model generates vector representations for retrieval.

The reranking model, typically a Cross-Encoder, evaluates the relevance of query-document pairs. These models are optimized for different tasks and are usually separate components in a production RAG pipeline.

---

# Common Interview Mistakes

❌ Confusing the Retriever with the Reranker.

❌ Assuming LangChain automatically reranks retrieved documents without additional configuration.

❌ Believing every reranker generates embeddings.

❌ Using a reranker directly on millions of documents instead of first retrieving a candidate set.

❌ Assuming cloud APIs are always preferable to self-hosted models.

---

# Key Takeaways

```text
User Question
        │
        ▼
Embedding Model
        │
        ▼
Retriever
        │
        ▼
Top 50 Documents
        │
        ▼
Reranker
(Cross-Encoder)
        │
        ▼
Top 5 Documents
        │
        ▼
LLM
```

Remember:

- **Retriever = Fast candidate selection**
- **Reranker = Accurate relevance scoring**
- **Embedding Model ≠ Reranker**
- **Cross-Encoders are the standard choice for reranking**
- **LangChain, LlamaIndex, and Haystack all support reranking, but expose it through different abstractions**

---

# Quick Interview Revision

| Concept       | Description                                                  |
| ------------- | ------------------------------------------------------------ |
| Retriever     | Retrieves candidate documents from a vector store            |
| Reranker      | Reorders retrieved documents by relevance                    |
| LangChain     | Uses Document Compressors and ContextualCompressionRetriever |
| LlamaIndex    | Uses Node Postprocessors                                     |
| Haystack      | Uses Ranker components within pipelines                      |
| Cohere Rerank | Managed cloud reranking API                                  |
| BGE Reranker  | Open-source, self-hostable Cross-Encoder                     |
| Jina AI       | Strong multilingual reranking options                        |
| NVIDIA NIM    | Self-hosted GPU-optimized inference microservices            |

---

# What's Next?

After retrieval and reranking, there is still one important challenge:

> **The reranked documents may still exceed the LLM's context window, and some chunks may contain redundant or irrelevant information.**

The next topic is:

# **Context Compression & Context Optimization**

We will cover:

- Why context compression is required
- Token budget management
- Removing redundant information
- Lost-in-the-Middle problem
- Context packing strategies
- LangChain Contextual Compression Retriever
- LlamaIndex response synthesizers
- Production implementations and best practices

```

```
