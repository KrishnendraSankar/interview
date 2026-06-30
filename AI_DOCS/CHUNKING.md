# Topic: Chunking in Retrieval Augmented Generation (RAG)

> **Interview Importance:** ⭐⭐⭐⭐⭐ (Extremely High)

---

# Learning Objectives

After completing this chapter, you should be able to answer:

- What is Chunking?
- Why is Chunking required?
- What problems does Chunking solve?
- How does Chunking affect RAG accuracy?
- How do you determine the ideal chunk size?
- What is Chunk Overlap?
- What are the different Chunking techniques?
- Which Chunking technique should be used for different document types?
- How do companies implement Chunking in production?
- What are the common mistakes while Chunking?

---

# 1. Introduction

Chunking is one of the **most important steps** in a RAG pipeline.

Many people believe RAG consists only of:

```text
Documents
    ↓
Embeddings
    ↓
Vector DB
    ↓
LLM
```

This is incorrect.

A real RAG pipeline looks like:

```text
Raw Documents
       ↓
Document Parsing
       ↓
Cleaning
       ↓
Chunking ⭐
       ↓
Embedding Generation
       ↓
Vector Database
       ↓
Similarity Search
       ↓
LLM
```

Chunking is the bridge between raw documents and embeddings.

A poor chunking strategy can reduce retrieval accuracy dramatically, even when using the best LLM and embedding model.

---

# 2. What is Chunking?

Chunking is the process of dividing a large document into smaller, meaningful pieces called **chunks** before generating embeddings.

Instead of embedding an entire document, embeddings are generated for each chunk independently.

---

## Example

Original Document

```text
JWT Authentication

JWT consists of three parts...
...
(10 pages)

OAuth Authentication

OAuth is an authorization framework...
...
(12 pages)
```

After Chunking

```text
Chunk 1

JWT Introduction
```

```text
Chunk 2

JWT Structure
```

```text
Chunk 3

JWT Validation
```

```text
Chunk 4

OAuth Introduction
```

Each chunk receives its own embedding.

---

# 3. Why is Chunking Required?

There are several reasons.

---

## Reason 1: LLM Context Window is Limited

Suppose your PDF contains:

```text
2000 Pages
```

A model with a 128K-token context window still cannot process the entire document.

Therefore:

```text
Large Document

↓

Smaller Chunks

↓

Embeddings
```

---

## Reason 2: Better Semantic Search

Suppose a document contains:

```text
JWT

OAuth

Redis

Docker

Kubernetes

CI/CD
```

User asks:

> Explain JWT Signature.

If the entire document is embedded as one vector, the embedding represents all topics together.

The retrieval becomes less precise.

Smaller topic-specific chunks improve retrieval accuracy.

---

## Reason 3: Better Embeddings

Embedding models perform better when each chunk represents a single coherent topic.

Example

Good Chunk

```text
JWT Signature Verification
```

Poor Chunk

```text
JWT

Docker

Redis

Kubernetes

OAuth

React
```

The first chunk has a clear semantic focus.

---

## Reason 4: Lower Cost

Embedding one 100-page document is more expensive and less useful than embedding meaningful sections.

---

# 4. Chunking in the RAG Pipeline

```text
PDF

↓

OCR / Parsing

↓

Text Cleaning

↓

Chunking

↓

Embeddings

↓

Vector Database

↓

Similarity Search

↓

Retrieved Chunks

↓

LLM
```

---

# 5. What Makes a Good Chunk?

A good chunk should satisfy the following properties:

✔ Semantically coherent

✔ Self-contained

✔ Not too large

✔ Not too small

✔ Preserve context

✔ Easy to retrieve

---

# Example

Good

```text
JWT consists of:

Header

Payload

Signature
```

Poor

```text
JWT consists of:

Header

....

(next chunk)

Signature
```

Important information has been split.

---

# 6. Characteristics of a Good Chunk

A good chunk should:

- Represent one topic
- Preserve context
- Fit within the embedding model's limits
- Avoid cutting sentences midway
- Avoid mixing unrelated topics

---

# 7. How Chunk Size Affects Retrieval

### Very Small Chunks

Example

```text
20 Tokens
```

Advantages

✔ Highly focused

Problems

❌ Context lost

❌ Too many chunks

❌ More embeddings

❌ Higher storage

---

### Very Large Chunks

Example

```text
3000 Tokens
```

Advantages

✔ More context

Problems

❌ Mixed topics

❌ Lower retrieval precision

❌ Higher embedding cost

---

### Balanced Chunk

Usually:

```text
300–800 Tokens
```

Provides a good balance between context and retrieval quality.

**Note:** There is **no universal chunk size**. The optimal size depends on:

- Document type
- Embedding model
- LLM context window
- Retrieval strategy
- User query patterns

We'll discuss recommended sizes for different document types later in this chapter.

---

# 8. Chunk Size vs Retrieval Quality

```text
Very Small Chunks
        ↓
High Precision
Low Context

----------------------------

Medium Chunks ⭐

Balanced

----------------------------

Very Large Chunks

High Context

Low Precision
```

---

# 9. Chunk Overlap

One of the biggest problems with chunking is losing context at chunk boundaries.

Example:

Chunk 1

```text
JWT consists of:

Header

Payload
```

Chunk 2

```text
Signature

Verification

Security
```

The relationship between "Payload" and "Signature" is lost.

---

## Solution

Chunk Overlap

```text
Chunk 1

Header

Payload

Signature
```

Chunk 2

```text
Payload

Signature

Verification

Security
```

The overlapping content preserves context.

---

## Advantages

✔ Better retrieval

✔ Better LLM understanding

✔ Less context loss

---

## Disadvantages

❌ More embeddings

❌ Increased storage

❌ Slightly higher indexing cost

---

# 10. Choosing Chunk Overlap

Typical overlap values:

| Chunk Size  | Suggested Overlap |
| ----------- | ----------------- |
| 200 Tokens  | 20–40 Tokens      |
| 500 Tokens  | 50–100 Tokens     |
| 1000 Tokens | 100–200 Tokens    |

A common guideline is:

```text
Overlap ≈ 10–20% of Chunk Size
```

Avoid excessive overlap, as it creates many duplicate embeddings and increases storage and retrieval costs.

---

# 11. Metadata for Each Chunk

Every chunk should carry metadata.

Example:

```json
{
  "document": "authentication.pdf",
  "page": 15,
  "section": "JWT",
  "chunk_id": 42,
  "author": "Engineering Team",
  "version": "2.1"
}
```

Metadata enables:

- Filtering
- Traceability
- Citation generation
- Version management

---

# Interview Questions

## Q1. Why do we need Chunking?

**Answer**

Chunking divides large documents into smaller, semantically meaningful units before generating embeddings. It improves retrieval accuracy, reduces embedding costs, respects LLM context limits, and enables more precise semantic search.

---

## Q2. Can we embed an entire PDF?

**Answer**

Technically yes, but it is usually not recommended. Large documents often contain multiple topics, resulting in poor semantic representations and reduced retrieval quality. Chunking allows each topic to have its own embedding.

---

## Q3. What is Chunk Overlap?

**Answer**

Chunk Overlap duplicates a portion of text between adjacent chunks to preserve context across chunk boundaries. It improves retrieval quality but increases storage and indexing costs.

---

## Q4. Does a larger chunk always produce better results?

**Answer**

No. Very large chunks often contain multiple unrelated topics, reducing retrieval precision. The ideal chunk size depends on the document type, embedding model, and retrieval requirements.

---

# Common Interview Mistakes

❌ Using a single chunking strategy for every document type.

❌ Choosing chunk sizes arbitrarily.

❌ Ignoring chunk overlap.

❌ Splitting paragraphs or code blocks in the middle.

❌ Forgetting to store metadata with chunks.

❌ Assuming chunking is only needed because of context-window limits.

---

# Key Takeaways

```text
Raw Document

↓

Chunking

↓

Meaningful Chunks

↓

Embeddings

↓

Vector Database

↓

Similarity Search

↓

LLM
```

Remember:

- Chunking directly impacts retrieval quality.
- Better chunks lead to better embeddings.
- Better embeddings lead to better search results.
- Better search results lead to better LLM responses.

---

# Quick Interview Revision

| Concept            | Description                                     |
| ------------------ | ----------------------------------------------- |
| Chunk              | A meaningful portion of a document              |
| Chunking           | Splitting documents into smaller semantic units |
| Chunk Size         | Number of tokens/characters per chunk           |
| Chunk Overlap      | Shared content between adjacent chunks          |
| Semantic Coherence | Keeping one topic together                      |
| Metadata           | Information stored alongside each chunk         |

---

# What's Next?

In the next part of this chapter, we will study the **different Chunking strategies** in depth.

We will cover:

- Fixed-size Chunking
- Recursive Chunking
- Sentence-based Chunking
- Paragraph-based Chunking
- Semantic Chunking
- Sliding Window Chunking
- Parent-Child Chunking
- Hierarchical Chunking
- Agentic (Dynamic) Chunking

For each technique, we'll discuss:

- How it works
- Advantages
- Disadvantages
- Python implementation
- Real-world use cases
- Interview questions
- Production recommendations

# Topic: Chunking Techniques, Selection Strategy & Production Best Practices

> **Interview Importance:** ⭐⭐⭐⭐⭐ (Extremely High)

---

# Learning Objectives

After completing this chapter, you should be able to answer:

- What are the different chunking techniques?
- Which chunking technique should be used for different document types?
- How do enterprise RAG systems chunk documents?
- What are the advantages and disadvantages of each chunking strategy?
- Can multiple chunking strategies be used together?
- How do LangChain and LlamaIndex implement chunking?

---

# 1. Introduction

One of the biggest misconceptions about RAG is:

> "There is one best chunking strategy."

This is **incorrect**.

The correct chunking strategy depends on:

- Document type
- Data structure
- User query patterns
- Embedding model
- LLM context window
- Business requirements

A production RAG application often uses **multiple chunking strategies** simultaneously.

Example:

```text
Application

├── PDF Documents
│      ↓
│  Recursive Chunking
│
├── Markdown Files
│      ↓
│  Header-based Chunking
│
├── Source Code
│      ↓
│  Function-based Chunking
│
├── Images
│      ↓
│  Vision Embeddings
│
└── Meeting Audio
       ↓
Speech-to-Text
       ↓
Timestamp Chunking
```

---

# 2. Fixed-Size Chunking

## Definition

The document is divided into chunks of a fixed number of:

- Characters
- Words
- Tokens

Example:

```text
Chunk Size = 500 Tokens

Document

↓

Chunk 1

↓

Chunk 2

↓

Chunk 3
```

---

## Advantages

✔ Very simple

✔ Fast

✔ Easy to implement

✔ Suitable for prototypes

---

## Disadvantages

❌ May split sentences

❌ May split paragraphs

❌ May split code

❌ Context loss

---

## Example

```
Sentence 1

Sentence 2

Sentence
```

Next chunk

```
3 continues...
```

Poor retrieval quality.

---

## Recommended Use Cases

- Quick Proof of Concept (POC)
- Simple blogs
- Small documents

---

# 3. Recursive Chunking ⭐

## Definition

Recursive chunking attempts to preserve document structure.

Instead of cutting blindly, it tries separators in order.

Typical separator hierarchy:

```text
Paragraph

↓

Heading

↓

Sentence

↓

Word

↓

Character
```

The algorithm first attempts to split at the largest meaningful boundary.

Only if necessary does it move to smaller separators.

---

## Example

```
Heading

Paragraph 1

Paragraph 2

Paragraph 3
```

Instead of splitting in the middle of a paragraph, it preserves complete paragraphs whenever possible.

---

## Advantages

✔ Preserves context

✔ Preserves paragraphs

✔ High retrieval quality

✔ Excellent general-purpose strategy

---

## Disadvantages

Slightly slower than fixed chunking.

---

## Recommended Use Cases

- PDFs
- Documentation
- Books
- Wiki pages
- Knowledge bases

---

# 4. Sentence-Based Chunking

## Definition

Each chunk consists of complete sentences.

Example

```
Sentence 1

Sentence 2

Sentence 3
```

↓

Chunk

```
Sentence 1
Sentence 2
Sentence 3
```

---

## Advantages

✔ Natural language preserved

✔ Easy to understand

---

## Disadvantages

Sentences vary greatly in length.

Some chunks become too large.

---

## Recommended Use Cases

- Articles
- Blogs
- News
- Essays

---

# 5. Paragraph-Based Chunking

Each paragraph becomes one chunk.

Example

```
Paragraph 1

↓

Chunk 1

Paragraph 2

↓

Chunk 2
```

---

## Advantages

✔ Preserves ideas

✔ High semantic quality

---

## Disadvantages

Large paragraphs may exceed token limits.

---

## Recommended Use Cases

- Books
- Technical Documentation
- Research Papers

---

# 6. Semantic Chunking ⭐⭐⭐

## Definition

Semantic Chunking groups text according to **meaning**, not position.

Instead of splitting every 500 tokens, the algorithm identifies where the topic changes.

Example

```
JWT

JWT Header

JWT Payload

JWT Signature

↓

One Chunk
```

Then

```
OAuth

Authorization Flow

↓

Second Chunk
```

Even if both topics appear on the same page, they become separate chunks.

---

## Advantages

✔ Highest retrieval quality

✔ Topic-aware

✔ Excellent for enterprise RAG

---

## Disadvantages

❌ Slower

❌ Requires additional embedding computations

❌ More complex

---

## Recommended Use Cases

- Enterprise Knowledge Bases
- Legal Documents
- Research Papers
- Product Documentation

---

# 7. Sliding Window Chunking

Instead of creating independent chunks:

```text
Chunk 1

1 2 3 4
```

Chunk 2

```text
3 4 5 6
```

Chunk 3

```text
5 6 7 8
```

The overlapping window preserves context.

---

## Advantages

✔ Better context

✔ Better retrieval

---

## Disadvantages

More duplicate chunks.

Higher storage.

---

## Recommended Use Cases

- Long conversations
- Books
- Storytelling
- Meeting transcripts

---

# 8. Parent-Child Chunking

A large parent chunk is divided into smaller child chunks.

Example

```
Entire Chapter

↓

Parent Chunk

↓

Child Chunk 1

↓

Child Chunk 2

↓

Child Chunk 3
```

Retrieval occurs using child chunks.

Context is provided using the parent chunk.

---

## Advantages

✔ Excellent retrieval

✔ Rich context

---

## Recommended Use Cases

- Enterprise RAG
- Long technical manuals
- API documentation

---

# 9. Hierarchical Chunking

Documents are chunked according to their structure.

Example

```
Book

↓

Chapter

↓

Section

↓

Subsection

↓

Paragraph
```

Each level maintains relationships with its parent.

---

## Recommended Use Cases

- Books
- Documentation
- Standards
- Policy documents

---

# 10. Header-Based Chunking

Ideal for Markdown, HTML and structured documentation.

Example

```markdown
# Authentication

## JWT

Content...

## OAuth

Content...
```

Each heading becomes a logical chunk.

---

## Advantages

✔ Preserves hierarchy

✔ Excellent for Markdown

✔ Works well for API documentation

---

# 11. Function/Class-Based Chunking

Used for source code.

Example

```python
class UserService:
```

↓

One Chunk

```python
def authenticate():
```

↓

Another Chunk

Never split inside a function.

---

## Advantages

✔ Maintains code semantics

✔ Better code retrieval

---

## Recommended Use Cases

- Git repositories
- API code
- Backend services

---

# 12. AST-Based Chunking

AST = Abstract Syntax Tree

Instead of splitting text,

the parser understands:

- Classes
- Functions
- Methods
- Imports
- Interfaces

This produces much higher-quality code chunks.

---

## Recommended Use Cases

- Large codebases
- AI coding assistants
- Internal code search

---

# 13. Table-Aware Chunking

Tables should **never** be split arbitrarily.

Example

| Name | Salary |
| ---- | ------ |
| A    | 50000  |
| B    | 60000  |

Keep the entire table together whenever possible.

Large tables may be divided into logical row groups while preserving headers.

---

## Recommended Use Cases

- Financial Reports
- Excel
- CSV
- PDF Tables

---

# 14. Question-Answer Chunking

Example

```
Question

↓

Answer
```

Entire pair becomes one chunk.

---

## Recommended Use Cases

- FAQ
- Support portals
- Help centers

---

# 15. Timestamp Chunking

Used for audio.

Example

```
00:00–00:30

↓

Chunk
```

```
00:30–01:00

↓

Chunk
```

---

## Recommended Use Cases

- Podcasts
- Meetings
- Lectures

---

# 16. Scene-Based Chunking

Used for videos.

Example

```
Scene 1

↓

Chunk

Scene 2

↓

Chunk
```

Usually combined with transcript chunking.

---

# Choosing the Correct Chunking Strategy

| Data Type            | Recommended Chunking               | Why                                               |
| -------------------- | ---------------------------------- | ------------------------------------------------- |
| Short Text           | Fixed-size                         | Simple and efficient                              |
| Long Articles        | Recursive + Paragraph              | Preserves context                                 |
| Books                | Hierarchical + Recursive           | Maintains chapter structure                       |
| Research Papers      | Section-based + Recursive          | Keeps logical sections together                   |
| PDF Documents        | Recursive + Semantic               | Preserves document flow and topics                |
| Markdown (.md)       | Header-based + Recursive           | Preserves heading hierarchy                       |
| HTML                 | DOM/Header-based                   | Retains document structure                        |
| API Documentation    | Header + Parent-Child              | Groups endpoints and explanations                 |
| Wiki Pages           | Recursive                          | Handles mixed content effectively                 |
| FAQ                  | Question-Answer                    | Keeps each Q&A intact                             |
| Meeting Notes        | Heading + Timestamp                | Maintains agenda and chronology                   |
| Chat Conversations   | Conversation-turn + Sliding Window | Preserves dialogue flow                           |
| Emails               | Thread-based                       | Keeps conversation history together               |
| Legal Contracts      | Clause-based                       | Clauses are independent legal units               |
| Medical Records      | Section-based                      | Separates diagnosis, history, treatment           |
| Policy Documents     | Hierarchical                       | Maintains section references                      |
| Large Codebase       | AST + Function/Class               | Preserves code semantics                          |
| Small Code Files     | Function/Class                     | Easy and effective                                |
| SQL Scripts          | Statement-based                    | Keeps queries complete                            |
| JSON                 | Object-based                       | Preserves object boundaries                       |
| YAML                 | Section-based                      | Maintains configuration hierarchy                 |
| XML                  | Element-based                      | Keeps XML tree intact                             |
| CSV                  | Row-group Chunking                 | Maintains row relationships                       |
| Excel                | Table-aware                        | Preserves headers and tables                      |
| Financial Reports    | Table-aware + Recursive            | Handles text and tables together                  |
| Pointwise Notes      | Heading + Bullet-group             | Preserves related bullet points                   |
| Images               | Region-based + Vision Embeddings   | Images require visual features, not text chunking |
| Scanned PDFs         | OCR → Recursive                    | Convert to text before chunking                   |
| Audio                | Speech-to-Text → Timestamp         | Preserves temporal context                        |
| Video                | Scene + Transcript                 | Combines visual and textual information           |
| Multimodal Documents | Hybrid Chunking                    | Different strategies for different content types  |

---

# Can We Use Multiple Chunking Strategies?

**Yes.**

This is exactly how enterprise RAG systems are built.

Example:

```text
Company Knowledge Base

├── Markdown
│      ↓
│ Header Chunking
│
├── PDFs
│      ↓
│ Recursive Chunking
│
├── Code
│      ↓
│ AST Chunking
│
├── Images
│      ↓
│ Vision Embeddings
│
├── Excel
│      ↓
│ Table-aware Chunking
│
└── Audio
       ↓
Timestamp Chunking
```

Each data type follows the strategy best suited to its structure.

---

# Production Best Practices

✅ Parse the document before chunking.

✅ Preserve document structure whenever possible.

✅ Keep chunks semantically coherent.

✅ Store rich metadata (page number, section, heading, file path, version).

✅ Avoid splitting tables, code blocks, or legal clauses.

✅ Use token-based chunk sizing instead of character count for LLM applications.

✅ Benchmark retrieval quality using your own data.

✅ Combine chunking strategies when appropriate.

---

# Interview Questions

## Q1. Is there a single best chunking strategy?

**Answer**

No. The best chunking strategy depends on the document type, retrieval requirements, and application. Production systems often combine multiple chunking strategies.

---

## Q2. Which chunking strategy would you choose for a large codebase?

**Answer**

I would use AST-based or Function/Class-based chunking because it preserves the logical structure of the code. Splitting code in the middle of a function reduces retrieval quality and may produce syntactically invalid chunks.

---

## Q3. Which chunking strategy is best for Markdown documentation?

**Answer**

Header-based chunking combined with recursive chunking. Markdown already contains a hierarchical structure using headings, which should be preserved during chunking.

---

## Q4. Why shouldn't tables be split arbitrarily?

**Answer**

Splitting tables can separate headers from rows or break relationships between columns, leading to incorrect retrieval and poor LLM responses. Table-aware chunking preserves the integrity of tabular data.

---

## Q5. Why is semantic chunking considered superior?

**Answer**

Semantic chunking groups content based on meaning rather than fixed size. This results in more coherent chunks and improves retrieval accuracy, although it requires additional computation.

---

# Common Interview Mistakes

❌ Using fixed-size chunking for every document.

❌ Splitting code inside functions.

❌ Breaking Markdown headings from their content.

❌ Ignoring metadata.

❌ Splitting tables row by row without headers.

❌ Assuming OCR output is ready for embedding without cleaning.

❌ Forgetting that multimodal documents require different strategies for text, images, and tables.

---

# Key Takeaways

```text
There is NO universal chunking strategy.

Choose chunking based on:

Document Type
        +
Document Structure
        +
Retrieval Requirements
        +
LLM Context Window
        +
Embedding Model

↓

Generate Semantic Chunks

↓

Generate Embeddings

↓

Store in Vector Database

↓

Retrieve Relevant Chunks

↓

LLM Generates Accurate Answer
```

---

# Quick Interview Revision

| Technique      | Best Use Case                 |
| -------------- | ----------------------------- |
| Fixed-size     | Simple documents, POCs        |
| Recursive      | General-purpose RAG           |
| Sentence       | Articles and blogs            |
| Paragraph      | Technical documentation       |
| Semantic       | Enterprise RAG                |
| Sliding Window | Conversations and books       |
| Parent-Child   | Large technical manuals       |
| Hierarchical   | Books and policies            |
| Header-based   | Markdown, HTML, API docs      |
| Function/Class | Source code                   |
| AST            | Large codebases               |
| Table-aware    | CSV, Excel, Financial reports |
| Timestamp      | Audio                         |
| Scene-based    | Video                         |
| Hybrid         | Multimodal applications       |

---

# What's Next?

Now that we understand how to prepare documents for retrieval, the next step is to understand **Retrieval itself**.

The next chapter will cover:

# **Retrieval in RAG**

Topics include:

- What is Retrieval?
- Dense Retrieval
- Sparse Retrieval
- Hybrid Retrieval
- Lexical Search (BM25)
- Vector Search
- Query Transformation
- Query Expansion
- Multi-Query Retrieval
- Re-ranking
- Context Compression
- Production Retrieval Pipelines

# Supplementary Topic: Chunking Implementation using LangChain & LlamaIndex with Real Enterprise Examples

---

# 1. Chunking in LangChain

LangChain provides several built-in text splitters (chunkers).

Commonly used ones are:

| Text Splitter                  | Best For                       |
| ------------------------------ | ------------------------------ |
| CharacterTextSplitter          | Simple text                    |
| RecursiveCharacterTextSplitter | General purpose (Most Popular) |
| TokenTextSplitter              | Token-based chunking           |
| MarkdownHeaderTextSplitter     | Markdown files                 |
| PythonCodeTextSplitter         | Python code                    |
| HTMLHeaderTextSplitter         | HTML documents                 |
| RecursiveJsonSplitter          | JSON documents                 |

The most widely used splitter in production is:

> **RecursiveCharacterTextSplitter**

---

# 2. Recursive Character Text Splitter

Install:

```bash
pip install langchain langchain-text-splitters
```

Example:

```python
from langchain_text_splitters import RecursiveCharacterTextSplitter

text = """
JWT Authentication consists of three parts.

Header
Payload
Signature

JWT is widely used for stateless authentication.
"""

splitter = RecursiveCharacterTextSplitter(
    chunk_size=100,
    chunk_overlap=20
)

chunks = splitter.split_text(text)

for i, chunk in enumerate(chunks):
    print(f"Chunk {i+1}")
    print(chunk)
    print("-" * 40)
```

### Parameters

```python
chunk_size=100
```

Maximum size of each chunk.

```python
chunk_overlap=20
```

Number of overlapping characters.

---

# 3. Token-Based Chunking

Instead of counting characters, split using tokens.

Example:

```python
from langchain_text_splitters import TokenTextSplitter

splitter = TokenTextSplitter(
    chunk_size=200,
    chunk_overlap=40
)

chunks = splitter.split_text(text)
```

Recommended when working with LLMs because context windows are measured in **tokens**, not characters.

---

# 4. Markdown Chunking

Ideal for README.md files and documentation.

Example Markdown

```markdown
# Authentication

## JWT

Content...

## OAuth

Content...
```

Implementation:

```python
from langchain_text_splitters import MarkdownHeaderTextSplitter

headers = [
    ("#", "Header1"),
    ("##", "Header2"),
]

splitter = MarkdownHeaderTextSplitter(headers)

chunks = splitter.split_text(markdown_text)
```

Each heading becomes an individual chunk.

---

# 5. HTML Chunking

Useful for websites.

```python
from langchain_text_splitters import HTMLHeaderTextSplitter
```

The splitter preserves:

- Headings
- Sections
- HTML hierarchy

instead of splitting randomly.

---

# 6. Python Code Chunking

```python
from langchain_text_splitters import PythonCodeTextSplitter

splitter = PythonCodeTextSplitter(
    chunk_size=500,
    chunk_overlap=50
)

chunks = splitter.split_text(code)
```

The splitter tries to preserve:

- Classes
- Functions
- Methods

instead of breaking code in the middle.

---

# 7. JSON Chunking

```python
from langchain_text_splitters import RecursiveJsonSplitter

splitter = RecursiveJsonSplitter(max_chunk_size=500)

chunks = splitter.split_json(json_data)
```

Useful for:

- API responses
- Configuration files
- Large JSON datasets

---

# 8. Chunking in LlamaIndex

LlamaIndex uses the concept of **Node Parsers**.

Instead of "Text Splitters",

LlamaIndex creates:

```text
Documents

↓

Nodes

↓

Embeddings

↓

Index
```

Each node is equivalent to a chunk.

---

## Sentence Splitter

```bash
pip install llama-index
```

Example:

```python
from llama_index.core.node_parser import SentenceSplitter

splitter = SentenceSplitter(
    chunk_size=512,
    chunk_overlap=50
)

nodes = splitter.get_nodes_from_documents(documents)
```

---

# 9. Semantic Splitter

LlamaIndex also supports semantic chunking.

Example:

```python
from llama_index.core.node_parser import SemanticSplitterNodeParser
```

Instead of splitting after a fixed number of tokens, it detects topic boundaries and creates semantically coherent chunks.

---

# 10. Hierarchical Parser

Useful for books and long technical documentation.

Example:

```python
from llama_index.core.node_parser import HierarchicalNodeParser
```

Produces:

```text
Chapter

↓

Section

↓

Paragraph

↓

Sentence
```

Each level retains parent-child relationships.

---

# LangChain vs LlamaIndex

| Feature                    | LangChain                  | LlamaIndex                    |
| -------------------------- | -------------------------- | ----------------------------- |
| Recursive Chunking         | ✅                         | ✅                            |
| Token Chunking             | ✅                         | ✅                            |
| Semantic Chunking          | Limited (via integrations) | ✅ Built-in                   |
| Hierarchical Chunking      | Manual                     | ✅                            |
| Parent-Child Relationships | Manual                     | ✅                            |
| Best For                   | Workflow orchestration     | Document indexing & retrieval |

---

# Enterprise Example 1

## Company Documentation Chatbot

Documents

- HR Policy
- API Documentation
- Architecture Documents
- Wiki Pages

Pipeline

```text
PDF

↓

Recursive Chunking

↓

Embeddings

↓

Vector Database
```

Reason:

- Preserves paragraphs
- Maintains context
- Works well with mixed document structures

---

# Enterprise Example 2

## Internal GitHub Copilot

Repository

```text
Backend

Frontend

Infrastructure

Tests
```

Pipeline

```text
Git Repository

↓

AST Parsing

↓

Function/Class Chunking

↓

Embeddings

↓

Vector Database
```

Reason:

Developers usually search for:

- Functions
- Classes
- APIs

Not arbitrary lines of code.

---

# Enterprise Example 3

## Legal AI Assistant

Input

```text
5000-page legal contract
```

Pipeline

```text
Contract

↓

Clause Detection

↓

Clause-Based Chunking

↓

Embeddings

↓

Vector Database
```

Reason:

Legal clauses must never be split.

Splitting clauses changes their legal meaning.

---

# Enterprise Example 4

## Medical Knowledge Assistant

Documents

- Diagnosis
- Prescription
- Symptoms
- Lab Reports

Pipeline

```text
Medical Records

↓

Section-Based Chunking

↓

Embeddings
```

Reason:

Patient history, diagnosis, and treatment should remain separate sections.

---

# Enterprise Example 5

## Financial Report Search

Documents

- Annual Reports
- Balance Sheets
- Income Statements

Pipeline

```text
PDF

↓

Table Detection

↓

Table-aware Chunking

↓

Embeddings
```

Reason:

Rows and columns must remain together to preserve financial relationships.

---

# Enterprise Example 6

## Customer Support Chatbot

Documents

- FAQs
- Troubleshooting Guides
- User Manuals

Pipeline

```text
FAQs

↓

Question-Answer Chunking

↓

Embeddings
```

Reason:

Each question must stay paired with its corresponding answer.

---

# Enterprise Example 7

## Meeting Intelligence Platform

Input

```text
2-hour meeting recording
```

Pipeline

```text
Audio

↓

Speech-to-Text

↓

Speaker Identification

↓

Timestamp Chunking

↓

Embeddings
```

Reason:

Users often ask:

> "What did Alice say about deployment?"

Timestamp-based chunking preserves the conversation flow and speaker context.

---

# Enterprise Example 8

## Multimodal RAG

Input

```text
PDF

+

Images

+

Tables

+

Charts
```

Pipeline

```text
PDF

├── Text
│      ↓
│ Recursive Chunking
│
├── Tables
│      ↓
│ Table-aware Chunking
│
├── Images
│      ↓
│ Vision Embeddings
│
└── Captions
       ↓
Semantic Chunking

↓

Hybrid Vector Database
```

Different content types require different chunking strategies.

---

# Production Best Practices

Most enterprise AI systems follow these principles:

✅ Parse documents before chunking.

✅ Use token-based chunk sizes rather than character counts.

✅ Preserve document structure whenever possible.

✅ Use Recursive Chunking as the default strategy for general documents.

✅ Use specialized chunkers for Markdown, code, tables, and JSON.

✅ Store rich metadata with every chunk.

✅ Benchmark retrieval quality on your own data before deploying.

---

# Interview Tips

One of the most common interview questions is:

> **If you are building an enterprise RAG system that ingests PDFs, Markdown files, Git repositories, Excel files, and meeting recordings, would you use one chunking strategy for everything?**

### Sample Answer

> No. Different document types have different structures and retrieval requirements. I would use recursive chunking for PDFs, header-based chunking for Markdown, function or AST-based chunking for source code, table-aware chunking for spreadsheets, and timestamp-based chunking for audio transcripts. In production systems, it is common to combine multiple chunking strategies within the same ingestion pipeline to maximize retrieval accuracy.
