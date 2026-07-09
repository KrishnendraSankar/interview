# Topic: Retrieval in Retrieval Augmented Generation (RAG)

> **Interview Importance:** ⭐⭐⭐⭐⭐ (Extremely High)

---

# Learning Objectives

After completing this chapter, you should be able to answer:

- What is Retrieval?
- Why is Retrieval required?
- How does Retrieval work in a RAG system?
- What happens after a user asks a question?
- What are Dense Retrieval, Sparse Retrieval and Hybrid Retrieval?
- What is BM25?
- What is Semantic Search?
- How do production RAG systems retrieve information?
- What are the common retrieval challenges?
- How can retrieval quality be improved?

---

# 1. Introduction

Most people think Retrieval simply means:

> Search the Vector Database.

This is **incorrect**.

Retrieval is a complete process that determines **which information should be sent to the LLM**.

In a production RAG system, the quality of retrieval has a much greater impact on the final answer than the choice of LLM.

A simple rule to remember is:

```text
Poor Retrieval
       ↓
Poor Context
       ↓
Poor LLM Response
```

Even GPT-4, Claude, or Gemini cannot generate a correct answer if the retrieved context is irrelevant.

---

# 2. What is Retrieval?

Retrieval is the process of finding the most relevant information from a knowledge base based on a user's query.

It is the bridge between:

- User Question
- Knowledge Base
- Large Language Model

---

## Simple Definition

> **Retrieval is the process of selecting the most relevant document chunks from a knowledge base before sending them to the LLM for answer generation.**

---

# 3. Why is Retrieval Needed?

Suppose a company has:

- 10 million documents
- 500 million chunks
- 500 million embeddings

User asks:

> "How does JWT Refresh Token work?"

Should we send:

```text
500 Million Chunks
```

to the LLM?

Obviously not.

Instead:

```text
500 Million Chunks

↓

Retrieve Top 5

↓

LLM
```

Retrieval filters the knowledge base to only the most relevant information.

---

# 4. Complete Retrieval Pipeline

A production retrieval pipeline typically looks like this:

```text
User Question

↓

Query Preprocessing

↓

Query Embedding

↓

Retrieval

↓

Metadata Filtering

↓

Re-ranking

↓

Context Compression

↓

Top Chunks

↓

LLM

↓

Generated Answer
```

Many beginners think only the highlighted step exists:

```text
Embedding

↓

Vector Search
```

In reality, several optimization stages are involved.

---

# 5. Retrieval in a RAG Pipeline

Suppose we have already completed document ingestion.

```text
PDF

↓

Chunking

↓

Embeddings

↓

Vector Database
```

Now the user asks:

```text
How does OAuth work?
```

Pipeline:

```text
Question

↓

Embedding Model

↓

Query Embedding

↓

Vector Database

↓

Top 20 Chunks

↓

Re-ranking

↓

Top 5 Chunks

↓

LLM

↓

Final Answer
```

Notice:

The embedding model converts both:

- Documents
- User Query

into the same vector space.

---

# 6. Types of Retrieval

Modern RAG systems generally use three retrieval approaches:

```text
Retrieval

├── Sparse Retrieval

├── Dense Retrieval

└── Hybrid Retrieval
```

---

# 7. Sparse Retrieval

Sparse Retrieval is based on exact keyword matching.

Examples:

- TF-IDF
- BM25

Example:

Document:

```text
JWT Authentication Guide
```

Query:

```text
JWT Authentication
```

Matches:

✔ Yes

---

Query:

```text
Token Authentication
```

May not match.

Even though the meaning is similar.

---

## Advantages

✔ Fast

✔ Mature

✔ Works well for exact keywords

---

## Disadvantages

❌ Does not understand meaning

❌ Cannot handle synonyms

❌ Poor semantic understanding

---

## Enterprise Use Cases

- Search Engines
- SQL Search
- Log Search
- Legal Document Search

---

# 8. Dense Retrieval

Dense Retrieval uses embeddings instead of keywords.

Pipeline:

```text
Question

↓

Embedding

↓

Vector Search

↓

Similar Chunks
```

Example

Document:

```text
Vehicle Insurance
```

User asks:

```text
Car Insurance
```

Dense Retrieval understands:

```text
Car ≈ Vehicle
```

The document is retrieved.

---

## Advantages

✔ Understands semantics

✔ Handles synonyms

✔ Better retrieval quality

✔ Ideal for RAG

---

## Disadvantages

❌ Higher computation

❌ Requires embedding generation

---

## Enterprise Use Cases

- RAG
- Semantic Search
- AI Assistants
- Enterprise Search

---

# 9. Hybrid Retrieval

Hybrid Retrieval combines:

```text
Sparse Retrieval

+

Dense Retrieval
```

Example

Sparse Retrieval retrieves:

```text
JWT Authentication
```

Dense Retrieval retrieves:

```text
Token Authentication
```

The results are merged and ranked.

---

## Advantages

✔ Best overall retrieval quality

✔ Handles keywords and semantics

✔ Common in enterprise systems

---

## Disadvantages

More infrastructure.

Higher computational cost.

---

# Comparison

| Feature             | Sparse | Dense  | Hybrid      |
| ------------------- | ------ | ------ | ----------- |
| Uses Keywords       | ✅     | ❌     | ✅          |
| Uses Embeddings     | ❌     | ✅     | ✅          |
| Understands Meaning | ❌     | ✅     | ✅          |
| Handles Synonyms    | ❌     | ✅     | ✅          |
| Production RAG      | Rare   | Common | Very Common |

---

# 10. BM25

BM25 is one of the most widely used ranking algorithms in traditional information retrieval.

It improves keyword search by considering:

- Keyword frequency
- Document length
- Term rarity

Example

Query:

```text
OAuth Authentication
```

Documents containing both terms receive higher scores.

---

## Why BM25 is Still Important

Modern RAG systems often combine:

```text
BM25

+

Vector Search
```

because exact keyword matches remain valuable.

---

# 11. Dense Retrieval Using Embeddings

Pipeline

```text
Question

↓

Embedding Model

↓

Vector

↓

Similarity Search

↓

Nearest Chunks
```

Similarity is usually computed using:

- Cosine Similarity
- Dot Product

---

# 12. Top-K Retrieval

The Vector Database does not return every matching chunk.

Instead:

```text
Top K

K = 5

or

K = 10
```

Example

```text
Top 5 Chunks
```

Only those chunks are passed to the LLM.

---

## Choosing K

Small K

Advantages

✔ Faster

Problems

❌ Missing context

---

Large K

Advantages

✔ More information

Problems

❌ Token waste

❌ More cost

❌ More irrelevant chunks

---

Typical values:

```text
K = 3–10
```

depending on the application.

---

# 13. Metadata Filtering

Retrieval often includes metadata filtering.

Example

User asks:

```text
Python Authentication
```

Only search:

```json
{
  "language": "English",
  "department": "Backend"
}
```

Metadata filtering reduces irrelevant results.

---

# 14. Multi-Stage Retrieval

Production RAG systems rarely perform only one retrieval step.

Typical pipeline:

```text
Query

↓

BM25

↓

Vector Search

↓

Merge Results

↓

Re-ranker

↓

Top Chunks

↓

LLM
```

Each stage improves retrieval quality.

---

# 15. Enterprise Retrieval Architecture

```text
User

↓

API

↓

Query Processing

↓

Embedding

↓

Hybrid Retrieval

↓

Metadata Filter

↓

Re-ranking

↓

Context Compression

↓

LLM

↓

Answer
```

This architecture is widely used in enterprise GenAI applications.

---

# 16. Retrieval Challenges

Some common problems include:

### Low Recall

Relevant chunks are not retrieved.

---

### Low Precision

Too many irrelevant chunks are retrieved.

---

### Duplicate Chunks

Multiple retrieved chunks contain nearly identical information.

---

### Missing Context

Related chunks are not retrieved together.

---

### Noisy Documents

Poor OCR or badly formatted documents reduce retrieval quality.

---

# 17. Improving Retrieval Quality

Retrieval quality depends on many factors.

Improve it by:

✔ Better chunking

✔ Better embedding models

✔ Hybrid retrieval

✔ Metadata filtering

✔ Re-ranking

✔ Query rewriting

✔ Good document preprocessing

✔ Removing duplicate chunks

---

# 18. Retrieval vs Search

Many people use these terms interchangeably.

They are related but not identical.

| Search                     | Retrieval                             |
| -------------------------- | ------------------------------------- |
| Finds matching documents   | Finds the most relevant context       |
| Can be keyword-based       | Usually semantic or hybrid            |
| Often returns many results | Returns optimized context for the LLM |

---

# Enterprise Example

Suppose a company has:

- API Documentation
- Design Documents
- Jira Tickets
- Wiki Pages
- GitHub Repositories

User asks:

> "How is JWT implemented in our payment service?"

Pipeline:

```text
Question

↓

Embedding

↓

Hybrid Retrieval

↓

Metadata Filter

↓

Top 20 Chunks

↓

Re-ranking

↓

Top 5 Chunks

↓

LLM

↓

Answer
```

The answer is generated using only the retrieved context.

---

# Interview Questions

## Q1. What is Retrieval in RAG?

**Answer**

Retrieval is the process of selecting the most relevant document chunks from a knowledge base before passing them to the LLM. It ensures that the model receives accurate and relevant context for answer generation.

---

## Q2. What is the difference between Sparse and Dense Retrieval?

**Answer**

Sparse Retrieval relies on keyword matching algorithms such as BM25, whereas Dense Retrieval uses embedding vectors to find semantically similar documents. Dense Retrieval understands meaning, while Sparse Retrieval focuses on exact terms.

---

## Q3. What is Hybrid Retrieval?

**Answer**

Hybrid Retrieval combines Sparse Retrieval and Dense Retrieval. It leverages the strengths of both approaches by considering exact keyword matches as well as semantic similarity, resulting in higher retrieval accuracy.

---

## Q4. Why is Retrieval important?

**Answer**

LLMs have limited context windows and cannot process an entire knowledge base. Retrieval selects only the most relevant information, reducing cost, improving response quality, and minimizing hallucinations.

---

## Q5. Is Retrieval the same as Vector Search?

**Answer**

No.

Vector Search is only one component of the retrieval pipeline. A production retrieval system may also include query preprocessing, metadata filtering, BM25 search, re-ranking, and context compression.

---

# Common Interview Mistakes

❌ Thinking Retrieval means only Vector Search.

❌ Ignoring metadata filtering.

❌ Assuming BM25 is obsolete.

❌ Using Dense Retrieval for every problem without evaluation.

❌ Retrieving too many chunks.

❌ Ignoring chunk quality while optimizing retrieval.

---

# Key Takeaways

```text
Knowledge Base

↓

Chunking

↓

Embeddings

↓

Vector Database

↓

Retrieval

↓

Relevant Chunks

↓

LLM

↓

Generated Answer
```

Remember:

- Retrieval quality is often more important than the choice of LLM.
- Modern enterprise RAG systems typically use Hybrid Retrieval.
- Retrieval is a multi-stage pipeline, not a single Vector Search operation.

---

# Quick Interview Revision

| Concept            | Description                                      |
| ------------------ | ------------------------------------------------ |
| Retrieval          | Selecting relevant chunks for the LLM            |
| Sparse Retrieval   | Keyword-based retrieval (BM25, TF-IDF)           |
| Dense Retrieval    | Embedding-based semantic retrieval               |
| Hybrid Retrieval   | Combination of sparse and dense retrieval        |
| Top-K              | Number of retrieved chunks                       |
| Metadata Filtering | Restrict retrieval using metadata                |
| Recall             | Percentage of relevant chunks retrieved          |
| Precision          | Percentage of retrieved chunks that are relevant |

---

# What's Next?

The next topic is one of the most important optimization techniques in enterprise RAG systems:

# **Query Transformation & Query Optimization**

We will cover:

- Why user queries are often poor
- Query Rewriting
- Query Expansion
- Multi-Query Retrieval
- Hypothetical Document Embeddings (HyDE)
- Step-back Prompting
- Self-Query Retrieval
- Query Decomposition
- When to use each technique
- Production architecture and interview questions

# Supplementary Topic: Python Implementation of Query Transformation in RAG

> **Interview Importance:** ⭐⭐⭐⭐⭐

---

# Introduction

In a production RAG system, query transformation is **not** implemented manually.

Instead, frameworks such as:

- LangChain
- LlamaIndex
- Haystack
- DSPy
- LangGraph (for workflows)

provide reusable components.

Internally, most query transformations use an LLM to generate an improved query before retrieval.

Typical pipeline:

```text
User Question

↓

LLM

↓

Improved Query

↓

Embedding

↓

Vector Database

↓

Retrieved Documents
```

---

# 1. Query Rewriting

## Objective

Convert a vague or poorly written query into a clearer search query.

---

## Example Prompt

User:

```text
How login works?
```

LLM Prompt:

```text
Rewrite the following user question to improve semantic retrieval.

Question:

How login works?

Return only the rewritten question.
```

Possible Output:

```text
How does JWT-based user authentication work?
```

---

## LangChain Implementation

```python
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate

llm = ChatOpenAI(model="gpt-4.1-mini")

prompt = ChatPromptTemplate.from_template("""
Rewrite the following user query so that it is
better suited for semantic retrieval.

Return only the rewritten query.

Question:
{query}
""")

chain = prompt | llm

response = chain.invoke(
    {
        "query": "How login works?"
    }
)

print(response.content)
```

---

# 2. Query Expansion

## Objective

Generate related search terms.

Example:

```text
OAuth
```

↓

```text
OAuth

Authorization

Access Token

Refresh Token

OIDC
```

---

## Python Example

```python
from langchain_openai import ChatOpenAI

llm = ChatOpenAI(model="gpt-4.1-mini")

prompt = """
Generate search keywords and related concepts
for the following query.

Return them as a Python list.

Query:

OAuth Authentication
"""

response = llm.invoke(prompt)

print(response.content)
```

Possible Output

```python
[
 "OAuth",
 "Authorization",
 "OpenID Connect",
 "Access Token",
 "Refresh Token",
 "Identity Provider"
]
```

The generated terms can be searched individually or merged into a hybrid retrieval query.

---

# 3. Multi-Query Retrieval

Instead of generating one search query,

generate multiple search perspectives.

---

## LangChain Built-in Support

```bash
pip install langchain
```

Example

```python
from langchain.retrievers.multi_query import MultiQueryRetriever

multi_retriever = MultiQueryRetriever.from_llm(
    retriever=vectordb.as_retriever(),
    llm=llm
)

docs = multi_retriever.invoke(
    "Explain JWT authentication."
)
```

Internally, the LLM may generate:

```text
How JWT works

JWT authentication

JSON Web Token

Bearer authentication

Token validation
```

Each query performs retrieval.

The retrieved documents are merged.

---

# 4. HyDE (Hypothetical Document Embeddings)

Pipeline

```text
Question

↓

LLM

↓

Generate Hypothetical Answer

↓

Embedding

↓

Vector Search
```

---

## Python Example

```python
from langchain_openai import ChatOpenAI

llm = ChatOpenAI(model="gpt-4.1-mini")

question = "Explain JWT."

hyde_prompt = f"""
Write a detailed technical answer
to the following question.

Question:

{question}
"""

hypothetical_doc = llm.invoke(hyde_prompt)

print(hypothetical_doc.content)
```

Next

```python
embedding = embedding_model.embed_query(
    hypothetical_doc.content
)
```

Instead of embedding:

```text
Explain JWT
```

we embed:

```text
Generated Explanation
```

This generally produces a richer semantic representation.

---

# 5. Query Decomposition

Question

```text
Compare JWT and OAuth.
```

↓

Generated

```text
What is JWT?

What is OAuth?

JWT vs OAuth

When should JWT be used?
```

---

## Python Example

```python
prompt = """
Break the following question into
multiple independent questions.

Question:

Compare JWT and OAuth.

Return only the questions.
"""

response = llm.invoke(prompt)

print(response.content)
```

Each generated question is then retrieved independently.

---

# 6. Self-Query Retrieval

One of the most impressive LangChain features.

Instead of retrieving everything,

the LLM extracts metadata filters.

---

Suppose metadata:

```python
{
 "department":"Backend",
 "year":2025
}
```

User asks

```text
Authentication documents after 2024
```

LLM generates

```python
{
 "query":"Authentication",

 "filter":
 {
   "year":">2024"
 }
}
```

---

## LangChain Implementation

```python
from langchain.retrievers.self_query.base import SelfQueryRetriever
```

```python
retriever = SelfQueryRetriever.from_llm(
    llm,
    vectorstore,
    document_content_description,
    metadata_field_info
)
```

Now

```python
docs = retriever.invoke(
    "Authentication documents after 2024"
)
```

The framework automatically creates metadata filters.

---

# 7. Step-back Prompting

Question

```text
Explain JWT Signature.
```

Prompt

```text
Generate a broader question that helps answer
the user's question.
```

Generated

```text
How does JWT authentication work?
```

Retrieve using the broader question.

---

# 8. Query Routing

Enterprise systems often have multiple knowledge bases.

Instead of searching everything,

an LLM classifies the query.

Example

```python
prompt = """
Which knowledge base should answer
this question?

Options:

HR

Finance

Engineering

Question:

How do I deploy Kubernetes?
"""
```

Output

```text
Engineering
```

Now retrieve only from:

```text
Engineering Vector Database
```

---

# 9. LlamaIndex Query Transformation

LlamaIndex provides built-in query transformation utilities.

Example

```python
from llama_index.core.indices.query.query_transform import HyDEQueryTransform
```

```python
hyde = HyDEQueryTransform()

query_bundle = hyde.run(
    "Explain JWT."
)
```

LlamaIndex automatically:

- Generates hypothetical text
- Creates embeddings
- Performs retrieval

---

# 10. Production Pipeline

```text
User Question

↓

Query Rewrite

↓

Query Expansion

↓

Generate Metadata Filter

↓

Generate Multiple Queries

↓

Hybrid Retrieval

↓

Merge Results

↓

Re-rank

↓

LLM
```

Each stage improves retrieval quality.

---

# Real Enterprise Example

Suppose a company has:

- 20 million Confluence pages
- GitHub repositories
- Jira tickets
- Slack history
- API documentation

Employee asks

```text
How is OAuth implemented?
```

Pipeline

```text
Question

↓

Rewrite

↓

Expand

↓

Generate

OAuth

OIDC

Access Token

Refresh Token

↓

Hybrid Retrieval

↓

Metadata Filter

↓

Top 50 Results

↓

Cross-Encoder Re-ranking

↓

Top 10 Results

↓

LLM

↓

Answer
```

This is much more effective than sending the original user query directly to the Vector Database.

---

# Which Framework Should You Use?

| Requirement           | LangChain             | LlamaIndex    |
| --------------------- | --------------------- | ------------- |
| Query Rewriting       | Manual Prompt / Chain | Manual Prompt |
| Multi-Query Retrieval | ✅ Built-in           | Manual        |
| Self-Query Retrieval  | ✅ Built-in           | Limited       |
| HyDE                  | Manual                | ✅ Built-in   |
| Query Routing         | Manual / LangGraph    | Manual        |
| Metadata Filtering    | ✅ Excellent          | ✅ Excellent  |

---

# Interview Tip

One common interview question is:

> **How would you implement Query Rewriting in a production RAG application?**

### Sample Answer

> I would place a query transformation layer before retrieval. Using an LLM through frameworks such as LangChain or LlamaIndex, I would rewrite ambiguous queries into more descriptive ones while preserving their intent. Depending on the application, I might also apply query expansion, multi-query retrieval, or HyDE. The transformed query would then be embedded and used for hybrid retrieval from the vector database. This generally improves retrieval precision and recall compared to embedding the original user query directly.
