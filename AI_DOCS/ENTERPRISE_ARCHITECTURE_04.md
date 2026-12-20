### Advanced RAG Architecture

**"Walk me through how you build a production-grade RAG (Retrieval-Augmented Generation) pipeline. Specifically, how do you approach document chunking, and how do you improve retrieval accuracy beyond basic cosine similarity?"**

- **Why ask this:** Moves beyond basic LangChain tutorials to test production realities.
- **What to look for:**
  - **Chunking strategies:** Discussing semantic chunking, recursive character splitting, and preserving document metadata, rather than arbitrary fixed-size chunking.
  - **Advanced Retrieval:** Implementing **Re-ranking models** (e.g., Cohere Rerank, Cross-Encoders) to re-order the top vector search results before passing them to the LLM's context window.
  - **Hybrid Search:** Combining dense vector search with sparse keyword search (BM25) to capture both semantic meaning and exact terminology.

# Topic: Advanced RAG Architecture — Building a Production-Grade RAG Pipeline

**Interview Question:**

"Walk me through how you build a production-grade RAG pipeline. Specifically, how do you approach document chunking, and how do you improve retrieval accuracy beyond basic cosine similarity?"

This is an architect-level question. The interviewer wants to know whether you understand the complete RAG lifecycle—not just how to connect an embedding model to a vector database.

A strong answer should cover:

1. Document ingestion and preprocessing.
2. Chunking strategies and their trade-offs.
3. Embedding generation and vector indexing.
4. Dense, sparse, and hybrid retrieval.
5. Re-ranking retrieved documents.
6. Context construction and LLM generation.
7. Evaluation, monitoring, and optimization.
8. Production concerns such as updates, duplicate ingestion, access control, and scaling.

The most important concept is:

> Retrieval quality depends on the entire pipeline. A powerful embedding model cannot compensate for poor document extraction, inappropriate chunking, missing metadata, or weak retrieval logic.

---

# 1. Overall Production RAG Architecture

Before discussing chunking, let's understand the complete architecture.

```
                  DOCUMENT SOURCES
             PDF / DOCX / HTML / Database
                         |
                         v
                 DOCUMENT INGESTION
                         |
                         v
                DOCUMENT EXTRACTION
                 - Text Extraction
                 - OCR
                 - Table Extraction
                 - Metadata Extraction
                         |
                         v
                  TEXT CLEANING
                         |
                         v
                  DOCUMENT CHUNKING
                 - Recursive Splitting
                 - Semantic Chunking
                 - Structure-Aware Chunking
                         |
                         v
                 METADATA ENRICHMENT
                         |
                         v
                 EMBEDDING GENERATION
                         |
                         v
                  VECTOR DATABASE
                         |
                         |
USER QUERY               |
    |                    |
    v                    |
QUERY PREPROCESSING      |
    |                    |
    v                    |
QUERY EMBEDDING          |
    |                    |
    +--------------------+
    |
    v
    HYBRID RETRIEVAL
    - Dense Vector Search
    - Sparse BM25 Search
    |
    v
    RESULT FUSION
    - Reciprocal Rank Fusion
    |
    v
    RE-RANKING
    - Cross-Encoder
    - Cohere Rerank
    |
    v
    CONTEXT CONSTRUCTION
    |
    v
    LLM GENERATION
    |
    v
    GROUNDING / CITATION VALIDATION
    |
    v
    FINAL RESPONSE
```

There are two major pipelines:

**Offline ingestion pipeline:** Processes documents, creates chunks and embeddings, and stores them in the vector database.

**Online query pipeline:** Processes user queries, retrieves relevant chunks, re-ranks them, and generates answers.

Separating these pipelines allows independent scaling and optimization.

---

# 2. Document Chunking — One of the Most Important RAG Decisions

Let's start with chunking.

Suppose we have a 100-page PDF containing company policies.

Should we generate one embedding for the entire PDF?

No.

Embedding the entire document creates several problems:

- The embedding represents too many different topics.
- Retrieval may return the document even when only one small section is relevant.
- The model may receive too much irrelevant context.
- Important details become difficult to identify.
- Large documents may exceed embedding model input limits.

Instead, we divide the document into smaller meaningful pieces called **chunks**.

Example:

Original document:

```
Company Employee Handbook

1. Annual Leave Policy

Employees are entitled to 20 days of paid annual leave
per calendar year. Employees must submit leave requests
at least 5 working days in advance.

2. Sick Leave Policy

Employees are entitled to 10 days of paid sick leave
per calendar year.

3. Work From Home Policy

Employees can work remotely up to 2 days per week.
```

Possible chunks:

```
Chunk 1:
Employees are entitled to 20 days of paid annual leave
per calendar year.

Chunk 2:
Employees must submit leave requests at least
5 working days in advance.

Chunk 3:
Employees are entitled to 10 days of paid sick leave
per calendar year.

Chunk 4:
Employees can work remotely up to 2 days per week.
```

Each chunk receives an embedding and is stored separately.

When a user asks:

"How many annual leave days are available?"

The retriever can find the chunk specifically related to annual leave.

## What Makes Chunking Difficult?

There is no universally correct chunk size.

Consider these two cases.

**Case A: Chunk too large**

```
Chunk Size: 5,000 tokens

Contains:
- Annual leave policy
- Sick leave policy
- Work from home policy
- Employee benefits
- Salary policy
```

Problem: The embedding may represent several unrelated topics.

**Case B: Chunk too small**

```
Chunk Size: 20 tokens

Chunk 1: Employees are entitled to 20 days.
Chunk 2: Of paid annual leave per calendar year.
```

Problem: Important contextual relationships are lost.

The goal is to create chunks that are:

- Semantically meaningful.
- Self-contained where possible.
- Small enough for precise retrieval.
- Large enough to preserve necessary context.

---

# 3. Chunking Strategies

There are several chunking strategies. In interviews, you should understand at least these four:

1. Fixed-size chunking.
2. Recursive character chunking.
3. Semantic chunking.
4. Structure-aware chunking.

## 3.1 Fixed-Size Chunking

This is the simplest strategy.

We divide text into chunks based on a predefined number of characters or tokens.

Example:

```
def fixed_size_chunking(
    text: str,
    chunk_size: int = 500
):

    chunks = []

    for i in range(0, len(text), chunk_size):

        chunk = text[i:i + chunk_size]

        chunks.append(chunk)

    return chunks
```

Usage:

```
text = """
Employees are entitled to 20 days of annual leave.
Employees receive 10 days of sick leave.
Employees can work remotely up to 2 days per week.
"""

chunks = fixed_size_chunking(
    text,
    chunk_size=50
)

for chunk in chunks:
    print(chunk)
    print("-----")
```

### Advantages

- Very easy to implement.
- Fast processing.
- Predictable chunk sizes.
- Useful for simple, uniformly structured text.

### Disadvantages

- Can split sentences in the middle.
- Can separate a heading from its content.
- Can break tables and paragraphs.
- Does not understand semantic boundaries.

**Interview point:** Fixed-size chunking is simple, but I would generally avoid relying on it alone for complex enterprise documents.

---

## 3.2 Recursive Character Text Splitting

This is a more practical general-purpose strategy.

Instead of splitting text arbitrarily, it tries to split using progressively smaller separators.

For example:

```
1. Paragraph boundary: \n\n
2. Line boundary: \n
3. Sentence boundary: .
4. Word boundary: space
5. Character boundary
```

The algorithm attempts to preserve larger meaningful units first.

If a paragraph is too large, it tries splitting by lines. If a line is still too large, it tries sentence boundaries, and so on.

### Install dependency

```
pip install langchain-text-splitters
```

### Implementation

```
from langchain_text_splitters import RecursiveCharacterTextSplitter


text = """
Company Employee Handbook

Annual Leave Policy

Employees are entitled to 20 days of paid annual leave
per calendar year.

Employees must submit leave requests at least
5 working days in advance.

Sick Leave Policy

Employees are entitled to 10 days of paid sick leave
per calendar year.
"""


splitter = RecursiveCharacterTextSplitter(
    chunk_size=200,
    chunk_overlap=30,
    separators=[
        "\n\n",
        "\n",
        ". ",
        " ",
        ""
    ]
)


chunks = splitter.split_text(text)


for index, chunk in enumerate(chunks):

    print(f"CHUNK {index + 1}")
    print(chunk)
    print("----------------")
```

### Understanding chunk overlap

Suppose:

```
Chunk 1:
Employees are entitled to 20 days of paid annual leave
per calendar year.

Chunk 2:
per calendar year. Employees must submit leave requests
at least 5 working days in advance.
```

Notice that the ending portion of Chunk 1 is repeated in Chunk 2.

This is called **chunk overlap**.

Why do we need it?

Because a relevant sentence may depend on information in the preceding or following sentence.

Overlap helps preserve some context across chunk boundaries.

### Choosing chunk size and overlap

These are starting points, not universal production defaults:

| Document Type           | Example Starting Chunk Size |       Overlap |
| ----------------------- | --------------------------: | ------------: |
| General text            |              500–800 tokens | 50–100 tokens |
| Technical documentation |              400–700 tokens | 50–100 tokens |
| Legal documents         |              300–600 tokens | 50–100 tokens |
| Research papers         |            500–1,000 tokens | 75–150 tokens |
| FAQ content             |    One question-answer unit |  Usually none |

**Important:** The LangChain splitter example uses character-based chunk sizing, not token-based sizing. In production, I would consider token-aware splitting when the embedding model has a strict token limit.

### Advantages

- Better boundary preservation than arbitrary fixed-size splitting.
- Easy to configure.
- Works well for many text documents.
- Supports overlap.

### Disadvantages

- It does not truly understand semantic meaning.
- It may still split related information.
- It does not automatically understand tables, headings, or document hierarchy.

---

## 3.3 Semantic Chunking

This is a more advanced strategy.

Instead of splitting text based only on character or token counts, semantic chunking uses the meaning of sentences to identify natural topic boundaries.

The basic idea:

1. Divide the document into sentences.
2. Generate embeddings for individual sentences.
3. Compare the semantic similarity of neighboring sentences.
4. Detect topic changes.
5. Create chunk boundaries around those changes.

### Example

Consider:

```
Sentence 1:
Employees receive 20 days of annual leave.

Sentence 2:
Leave requests must be submitted 5 days in advance.

Sentence 3:
Employees receive 10 days of sick leave.

Sentence 4:
Sick leave requires medical documentation.

Sentence 5:
Employees can work remotely 2 days per week.
```

Semantic chunking may create:

```
Chunk 1:
Employees receive 20 days of annual leave.
Leave requests must be submitted 5 days in advance.

Chunk 2:
Employees receive 10 days of sick leave.
Sick leave requires medical documentation.

Chunk 3:
Employees can work remotely 2 days per week.
```

The algorithm groups sentences that discuss related topics.

### Basic semantic chunking implementation

Let's implement a simplified version using sentence embeddings.

Install:

```
pip install sentence-transformers scikit-learn
```

Code:

```
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity


model = SentenceTransformer(
    "sentence-transformers/all-MiniLM-L6-v2"
)


def semantic_chunking(
    text: str,
    similarity_threshold: float = 0.45
):

    sentences = [
        sentence.strip()
        for sentence in text.split(".")
        if sentence.strip()
    ]

    if not sentences:
        return []

    embeddings = model.encode(sentences)

    chunks = []
    current_chunk = [sentences[0]]

    for i in range(1, len(sentences)):

        similarity = cosine_similarity(
            [embeddings[i - 1]],
            [embeddings[i]]
        )[0][0]

        if similarity < similarity_threshold:

            chunks.append(
                ". ".join(current_chunk) + "."
            )

            current_chunk = [sentences[i]]

        else:

            current_chunk.append(sentences[i])

    if current_chunk:

        chunks.append(
            ". ".join(current_chunk) + "."
        )

    return chunks
```

Usage:

```
text = """
Employees receive 20 days of annual leave.
Leave requests must be submitted 5 days in advance.
Employees receive 10 days of sick leave.
Sick leave requires medical documentation.
Employees can work remotely 2 days per week.
"""

chunks = semantic_chunking(text)

for chunk in chunks:
    print(chunk)
    print("------")
```

### Important limitations of this implementation

This is a teaching example, not a production-ready semantic chunker.

It has several limitations:

- Splitting on `"."` does not handle abbreviations or complex sentence boundaries.
- Comparing only adjacent sentences can miss broader topic relationships.
- The threshold is model- and dataset-dependent.
- It does not enforce maximum chunk token sizes.
- It can produce chunks that are too small or too large.

A production semantic chunker should combine semantic boundaries with maximum and minimum token limits, structural boundaries, and evaluation against real retrieval queries.

### Advantages

- Better preservation of topic boundaries.
- Can improve retrieval precision for topic-oriented documents.
- Useful when documents contain multiple distinct subjects.

### Disadvantages

- More expensive because sentence embeddings are required during ingestion.
- More computationally intensive.
- Requires threshold tuning.
- Can create inconsistent chunk sizes.

**Interview point:** Semantic chunking is not automatically better than recursive splitting. I would benchmark both on a representative query dataset before choosing one.

---

## 3.4 Structure-Aware Chunking

For enterprise RAG, this is often more important than using a sophisticated semantic chunking algorithm.

Real-world documents have structure:

- Headings and subheadings.
- Numbered sections.
- Tables.
- Bullet points.
- Questions and answers.
- Code blocks.
- Page numbers.
- Document versions.

A generic text splitter may destroy this structure.

Consider:

```
Employee Handbook

5. Leave Policy

5.1 Annual Leave

Employees receive 20 days of annual leave.

5.2 Sick Leave

Employees receive 10 days of sick leave.
```

A structure-aware chunker tries to preserve the heading hierarchy.

Instead of storing:

```
Employees receive 20 days of annual leave.
```

Store:

```
Employee Handbook
Section: Leave Policy
Subsection: Annual Leave

Employees receive 20 days of annual leave.
```

Why?

Suppose the user asks:

"What is the annual leave policy?"

The heading provides useful context to the embedding model and the LLM.

### Example implementation

```
def structure_aware_chunking(document):

    chunks = []

    current_section = None
    current_subsection = None

    for line in document.splitlines():

        line = line.strip()

        if not line:
            continue

        if line.startswith("## "):

            current_section = line.replace("## ", "")
            current_subsection = None

        elif line.startswith("### "):

            current_subsection = line.replace("### ", "")

        else:

            if current_section and current_subsection:

                content = (
                    f"Section: {current_section}\n"
                    f"Subsection: {current_subsection}\n"
                    f"Content: {line}"
                )

            elif current_section:

                content = (
                    f"Section: {current_section}\n"
                    f"Content: {line}"
                )

            else:

                content = line

            chunks.append(content)

    return chunks
```

This is a simplified Markdown example. For PDFs and DOCX files, I would first extract document structure using appropriate parsers rather than assuming headings are marked with Markdown syntax.

### What about tables?

Tables require special attention.

Original table:

| Leave Type   | Days |
| ------------ | ---: |
| Annual Leave |   20 |
| Sick Leave   |   10 |
| Casual Leave |    5 |

A plain text extractor might produce:

```
Leave Type Days Annual Leave 20 Sick Leave 10 Casual Leave 5
```

The relationship between columns is now ambiguous.

Instead, convert each row into a meaningful text representation:

```
Leave Policy Table:

Annual Leave: 20 days.
Sick Leave: 10 days.
Casual Leave: 5 days.
```

Or preserve the table as structured data and retrieve the relevant rows using a database or table-aware retrieval mechanism.

### Which chunking strategy would I choose?

| Strategy            | Best Use Case                                        |
| ------------------- | ---------------------------------------------------- |
| Fixed-size          | Simple, uniform text                                 |
| Recursive splitting | General-purpose documents                            |
| Semantic chunking   | Documents with frequent topic changes                |
| Structure-aware     | Policies, manuals, reports, technical documentation  |
| Table-aware         | Financial reports, structured data, tabular policies |

**My production approach:** I would use structure-aware extraction first, recursive splitting within sections second, and semantic boundaries where they provide measurable improvement.

I would not force every document into the same chunking strategy.

---

# 4. Preserve Metadata During Chunking

One common mistake in beginner RAG systems is storing only chunk text and its embedding.

In production, every chunk should retain useful metadata.

Example:

```
chunk = {
    "chunk_id": "doc_101_chunk_05",
    "document_id": "doc_101",
    "document_name": "employee_handbook.pdf",
    "page_number": 12,
    "section": "Leave Policy",
    "subsection": "Annual Leave",
    "content": "Employees receive 20 days of annual leave.",
    "department": "HR",
    "version": "2026",
    "effective_date": "2026-01-01",
    "access_groups": ["HR", "Employees"]
}
```

### Why is metadata important?

**1. Filtering**

Suppose the user asks:

"What is the HR leave policy?"

You can filter by:

```
{
    "department": "HR",
    "version": "2026"
}
```

This avoids retrieving unrelated documents.

**2. Authorization**

Suppose some documents are restricted to the HR department.

You can apply access-control filters before returning retrieved chunks.

The authorization decision must be based on the authenticated user's permissions, not on instructions generated by the LLM.

**3. Citations**

The backend can use:

- Document name.
- Page number.
- Section.
- Document URL.

To produce accurate citations.

**4. Document versioning**

Suppose the 2024 policy says 15 days of annual leave, while the 2026 policy says 20 days.

Metadata allows you to prioritize the current approved version.

### Recommended metadata structure

```
metadata = {
    "document_id": "doc_101",
    "chunk_id": "doc_101_chunk_05",
    "source": "employee_handbook.pdf",
    "page": 12,
    "section": "Leave Policy",
    "document_type": "policy",
    "department": "HR",
    "version": "2026",
    "effective_date": "2026-01-01",
    "tenant_id": "company_001",
    "access_groups": ["HR", "Employees"]
}
```

For a multi-tenant RAG application, tenant isolation is particularly important. Retrieval filters must prevent one tenant from accessing another tenant's documents.

---

# 5. Parent-Child Chunking: Improving Context Without Sacrificing Precision

This is a useful advanced RAG technique.

Suppose we have a large section:

```
Annual Leave Policy

Employees receive 20 days of paid annual leave.

Employees must submit leave requests at least
5 working days in advance.

Managers must approve leave requests.

Unused leave can be carried forward for up to
5 days, subject to company policy.
```

If we create one large chunk, retrieval may be less precise.

If we create very small chunks, we may lose context.

**Parent-child chunking** solves this trade-off.

The idea:

- Store a larger parent chunk containing the complete section.
- Create smaller child chunks for precise retrieval.
- Generate embeddings for the child chunks.
- When a child chunk matches, retrieve its parent for additional context.

Example:

```
PARENT CHUNK
--------------------------------
Annual Leave Policy

Employees receive 20 days of paid annual leave.

Employees must submit leave requests at least
5 working days in advance.

Managers must approve leave requests.

Unused leave can be carried forward for up to
5 days, subject to company policy.
--------------------------------

       |
       +-----------------------+
       |                       |
       v                       v

CHILD CHUNK 1             CHILD CHUNK 2
------------------       ------------------
Employees receive       Employees must submit
20 days of paid         leave requests at least
annual leave.           5 working days in advance.
------------------       ------------------

       |
       v

CHILD CHUNK 3             CHILD CHUNK 4
------------------       ------------------
Managers must approve   Unused leave can be
leave requests.         carried forward for
                        up to 5 days.
------------------       ------------------
```

Suppose the user asks:

"How many annual leave days do employees get?"

The vector database retrieves Child Chunk 1.

The application then fetches the corresponding parent chunk.

The LLM receives the full annual leave section, preserving additional context.

### Implementation concept

```
parent_store = {}

child_chunks = []


def add_parent_child_chunks(
    document_id: str,
    section: str,
    child_texts: list
):

    parent_id = f"{document_id}_parent"

    parent_store[parent_id] = section

    for index, text in enumerate(child_texts):

        child_chunks.append({
            "chunk_id": f"{document_id}_child_{index}",
            "parent_id": parent_id,
            "content": text
        })
```

After vector retrieval:

```
def expand_to_parent(retrieved_children):

    parent_ids = {
        child["parent_id"]
        for child in retrieved_children
    }

    return [
        parent_store[parent_id]
        for parent_id in parent_ids
    ]
```

This is a conceptual implementation; in a distributed production system, the parent store would normally be backed by a persistent database or document store rather than an in-memory dictionary.

### Advantages

- Precise retrieval through small child chunks.
- Better context through larger parent chunks.
- Less information loss at chunk boundaries.
- Useful for manuals, policies, and technical documentation.

### Disadvantages

- Requires storing parent-child relationships.
- Parent chunks can increase prompt size.
- Duplicate parent sections may need deduplication.
- More complex retrieval and context assembly.

**Interview point:** Parent-child retrieval is especially useful when small chunks improve search precision but the LLM needs a larger section to understand the answer.

---

# 6. Embedding Generation and Vector Database Indexing

Once chunks are created, we generate embeddings.

An embedding model converts text into a numerical vector.

For example:

```
"Employees receive 20 days of annual leave."
```

Might become an illustrative vector:

```
[0.12, -0.34, 0.87, 0.21, -0.56, ...]
```

The actual embedding dimension depends on the selected model.

### Basic implementation using Sentence Transformers

Install:

```
pip install sentence-transformers
```

Code:

```
from sentence_transformers import SentenceTransformer


model = SentenceTransformer(
    "sentence-transformers/all-MiniLM-L6-v2"
)


chunks = [
    "Employees receive 20 days of annual leave.",
    "Employees receive 10 days of sick leave.",
    "Employees can work remotely 2 days per week."
]


embeddings = model.encode(
    chunks,
    normalize_embeddings=True
)


for chunk, embedding in zip(chunks, embeddings):

    print("Text:", chunk)
    print("Vector dimensions:", len(embedding))
```

### Important production considerations

1. Use the same compatible embedding model for indexing and querying.
2. Record the embedding model name and version.
3. Store the vector dimension.
4. Re-embed documents when changing embedding models.
5. Batch embedding requests rather than sending one request per chunk.
6. Use stable chunk IDs for idempotent upserts.
7. Avoid indexing duplicate chunks unnecessarily.

**Important:** If you change your embedding model, you generally cannot compare new query embeddings with old document embeddings as though they belonged to the same vector space. Re-embedding or maintaining separate compatible indexes is necessary.

---

# 7. Advanced Retrieval: Why Cosine Similarity Alone Is Not Enough

Now we reach the second major part of the interview question.

Suppose our vector database contains these documents:

```
DOC_1:
The company provides 20 days of annual leave.

DOC_2:
Employees are entitled to 10 days of sick leave.

DOC_3:
Annual leave requests must be approved by managers.

DOC_4:
The leave management application supports leave requests.
```

The user asks:

```
How many vacation days can I take?
```

A dense vector search can retrieve semantically similar content even though the query uses "vacation" and the document uses "annual leave."

This is one of the strengths of embeddings.

However, cosine similarity has limitations.

### Limitation 1: Exact keyword matching

Suppose the user asks:

```
What is the error code ERR-1042?
```

The document contains:

```
ERR-1042: Database connection timeout.
```

A keyword search can match the exact identifier very effectively.

Dense vector search may not always rank this document first because identifiers and codes may have weak semantic representations.

### Limitation 2: Domain-specific terminology

Suppose a technical document contains:

```
PostgreSQL deadlock_detected exception.
```

The user asks:

```
Why am I getting deadlock_detected?
```

Exact keyword matching is useful here.

### Limitation 3: Similar meaning does not always mean relevant

Two documents may discuss similar subjects but answer different questions.

For example:

```
DOC_1:
Employees receive 20 days of annual leave.

DOC_2:
Employees must request annual leave 5 days in advance.
```

Both discuss annual leave, but only one answers:

"How many annual leave days do employees receive?"

### Solution

Instead of relying on cosine similarity alone, I would combine:

1. Dense vector retrieval.
2. Sparse keyword retrieval using BM25.
3. Hybrid result fusion.
4. Re-ranking using a cross-encoder.
5. Metadata filtering.
6. Query expansion or multi-query retrieval where appropriate.

---

# 8. Dense Retrieval vs Sparse Retrieval

Let's understand the difference.

## 8.1 Dense Vector Retrieval

Dense retrieval converts both the query and document chunks into embeddings.

It retrieves documents based on semantic similarity.

Example:

```
Query:
How many vacation days do employees get?

Document:
Employees receive 20 days of annual leave.
```

Even though the words differ, the semantic meaning is similar.

A typical similarity measure is cosine similarity:

\\[ \\text{Similarity}(A,B) = \\frac{A \\cdot B}{\\|A\\|\\|B\\|} \\]Higher cosine similarity generally means the vectors point in more similar directions.

### Advantages

- Understands semantic similarity.
- Handles synonyms and paraphrasing.
- Useful for natural-language questions.
- Can retrieve relevant documents even when wording differs.

### Disadvantages

- May miss exact identifiers.
- Can struggle with rare technical terms.
- Similarity does not guarantee relevance.
- Results depend heavily on embedding model quality.

---

## 8.2 Sparse Retrieval — BM25

BM25 is a traditional keyword-based information retrieval algorithm.

Unlike dense retrieval, it does not depend on semantic embeddings.

It considers factors such as:

- Term frequency.
- Inverse document frequency.
- Document length normalization.

Example:

Query:

```
ERR-1042 database timeout
```

Document:

```
ERR-1042: Database connection timeout.
```

BM25 can rank this document highly because the exact terms overlap.

### Install dependency

```
pip install rank-bm25
```

### Implementation

```
from rank_bm25 import BM25Okapi


documents = [
    "Employees receive 20 days of annual leave.",
    "Employees receive 10 days of sick leave.",
    "Annual leave requests must be approved by managers.",
    "ERR-1042 indicates a database connection timeout."
]


tokenized_documents = [
    document.lower().split()
    for document in documents
]


bm25 = BM25Okapi(tokenized_documents)


query = "ERR-1042 database timeout"

tokenized_query = query.lower().split()


scores = bm25.get_scores(tokenized_query)


ranked_results = sorted(
    zip(documents, scores),
    key=lambda item: item[1],
    reverse=True
)


for document, score in ranked_results:

    print(f"Score: {score:.4f}")
    print(document)
    print("----------------")
```

### Advantages

- Strong for exact keyword matching.
- Useful for product codes, error codes, names, and technical terminology.
- Does not require an embedding model.
- Efficient for many search workloads.

### Disadvantages

- Does not naturally understand synonyms.
- May miss semantically equivalent wording.
- Requires appropriate tokenization and indexing.
- Basic whitespace tokenization is insufficient for many production languages and domain-specific corpora.

For production BM25, I would use a search engine or vector database that provides a mature sparse retrieval implementation.

---

# 9. Hybrid Search — Combining Dense and Sparse Retrieval

This is one of the most important advanced RAG concepts.

Hybrid search combines:

- Dense vector retrieval for semantic meaning.
- Sparse retrieval for exact keyword matching.

Example:

```
User Query:
What does ERR-1042 mean?
```

Dense retrieval may return:

```
DOC_1:
The application has a database connectivity issue.
```

BM25 may return:

```
DOC_2:
ERR-1042 indicates a database connection timeout.
```

Combining the two retrieval methods gives us a better chance of finding the correct document.

### Architecture

```
                   USER QUERY
                       |
             +---------+---------+
             |                   |
             v                   v
       DENSE SEARCH          SPARSE SEARCH
       Vector Search           BM25
             |                   |
             v                   v
       Top 20 Results       Top 20 Results
             |                   |
             +---------+---------+
                       |
                       v
                 RESULT FUSION
                       |
                       v
                COMBINED RESULTS
                       |
                       v
                   RE-RANKER
                       |
                       v
                TOP RELEVANT CHUNKS
                       |
                       v
                  LLM CONTEXT
```

There are several ways to combine the results.

One popular method is **Reciprocal Rank Fusion (RRF)**.

---

# 10. Reciprocal Rank Fusion (RRF)

Imagine we have two retrieval systems.

Dense search:

| Document | Rank |
| -------- | ---: |
| DOC_A    |    1 |
| DOC_B    |    2 |
| DOC_C    |    3 |

BM25 search:

| Document | Rank |
| -------- | ---: |
| DOC_C    |    1 |
| DOC_A    |    2 |
| DOC_D    |    3 |

How do we combine them?

We could add raw similarity scores, but dense and sparse scores are on different scales and may not be directly comparable.

RRF combines the rankings instead of directly adding their raw scores.

The formula is:

\\[ RRF(d) = \\sum\_{r \\in R} \\frac{1}{k + rank\_r(d)} \\]Where:

- \\(d\\) = document.
- \\(R\\) = retrieval systems.
- \\(rank_r(d)\\) = document's rank in a retrieval system.
- \\(k\\) = smoothing constant, often 60.

### Example calculation

For DOC_A:

```
Dense rank = 1
BM25 rank = 2
```

Its RRF score is:

\\[ \\frac{1}{60+1} + \\frac{1}{60+2} \\]For DOC_C:

```
Dense rank = 3
BM25 rank = 1
```

Its RRF score is:

\\[ \\frac{1}{60+3} + \\frac{1}{60+1} \\]The documents that rank highly across multiple retrieval systems receive stronger combined scores.

### Python implementation

```
from collections import defaultdict


def reciprocal_rank_fusion(
    ranked_lists: list,
    k: int = 60
):

    scores = defaultdict(float)

    for ranked_list in ranked_lists:

        for rank, document_id in enumerate(
            ranked_list,
            start=1
        ):

            scores[document_id] += (
                1 / (k + rank)
            )

    return sorted(
        scores.items(),
        key=lambda item: item[1],
        reverse=True
    )
```

Usage:

```
dense_results = [
    "DOC_A",
    "DOC_B",
    "DOC_C"
]

bm25_results = [
    "DOC_C",
    "DOC_A",
    "DOC_D"
]


combined_results = reciprocal_rank_fusion(
    [
        dense_results,
        bm25_results
    ]
)


for document_id, score in combined_results:

    print(document_id, score)
```

### Why RRF is useful

- Combines different retrieval systems.
- Does not require their raw scores to be calibrated.
- Can improve recall by combining complementary search methods.
- Relatively simple to implement.

**Interview point:** I would typically retrieve candidates independently from dense and sparse search, fuse their rankings using RRF, and then apply a re-ranking model.

---

# 11. Re-Ranking: Improving Retrieval Precision

Hybrid search improves candidate retrieval, but it still may return irrelevant documents.

This is where re-ranking becomes important.

A typical vector search pipeline works like this:

```
Query
  |
  v
Vector Database
  |
  v
Top 10 Chunks
  |
  v
LLM
```

The problem is that the top 10 vector results are not necessarily the 10 most relevant results.

Instead, introduce a re-ranking stage:

```
Query
  |
  v
Dense + Sparse Retrieval
  |
  v
Top 50 Candidate Chunks
  |
  v
Re-Ranking Model
  |
  v
Top 5-10 Relevant Chunks
  |
  v
LLM
```

### What is a re-ranking model?

A re-ranker evaluates the relevance of a query-document pair.

Instead of independently embedding the query and document and comparing vectors, a cross-encoder processes both together.

Example:

```
Query:
How many annual leave days are available?

Document A:
Employees receive 20 days of paid annual leave.

Document B:
Employees must submit annual leave requests 5 days in advance.

Document C:
Employees receive 10 days of paid sick leave.
```

The re-ranker scores each query-document pair.

Illustrative scores:

| Document   | Relevance Score |
| ---------- | --------------: |
| Document A |            0.98 |
| Document B |            0.61 |
| Document C |            0.12 |

The final ranking becomes:

```
1. Document A
2. Document B
3. Document C
```

The LLM receives the most relevant results first.

### Why not use a cross-encoder for the entire document database?

Because it is computationally expensive.

A cross-encoder processes the query and each candidate document together. If you have 100,000 documents, scoring all 100,000 for every query can be expensive and slow.

Therefore:

- Vector search and BM25 perform candidate retrieval.
- The cross-encoder re-ranks only a smaller candidate set.

This is a two-stage retrieval architecture.

---

# 12. Implementing Re-Ranking Using Cross-Encoders

We can use Sentence Transformers for a practical example.

Install:

```
pip install sentence-transformers
```

Code:

```
from sentence_transformers import CrossEncoder


reranker = CrossEncoder(
    "cross-encoder/ms-marco-MiniLM-L-6-v2"
)


query = "How many annual leave days are available?"


documents = [
    "Employees receive 20 days of paid annual leave.",

    "Employees must submit annual leave requests "
    "5 days in advance.",

    "Employees receive 10 days of paid sick leave."
]


pairs = [
    (query, document)
    for document in documents
]


scores = reranker.predict(pairs)


ranked_documents = sorted(
    zip(documents, scores),
    key=lambda item: item[1],
    reverse=True
)


for document, score in ranked_documents:

    print("Score:", float(score))
    print("Document:", document)
    print("----------------")
```

The cross-encoder returns relevance scores. These scores are ranking signals, not necessarily calibrated probabilities.

### Advantages

- Often improves retrieval precision.
- Considers the query and document jointly.
- Can distinguish between closely related documents.
- Useful when top vector results contain near-duplicates or semantically similar but irrelevant content.

### Disadvantages

- Adds inference latency.
- Requires additional compute.
- More expensive than simple vector similarity.
- Usually needs to be applied to a limited candidate set.

**Interview point:** I use vector search for fast candidate retrieval and a cross-encoder for more accurate final ranking.

---

# 13. Cohere Rerank: Using a Dedicated Re-Ranking API

Instead of hosting a cross-encoder, we can use a managed re-ranking service such as Cohere Rerank.

The architecture is the same:

```
User Query
    |
    v
Hybrid Search
    |
    v
Top 30 Candidate Documents
    |
    v
Cohere Rerank API
    |
    v
Top 5 Documents
    |
    v
LLM
```

### Install

```
pip install cohere
```

### Example

```
import cohere
import os


co = cohere.ClientV2(
    api_key=os.environ["COHERE_API_KEY"]
)


query = "How many annual leave days are available?"


documents = [
    "Employees receive 20 days of paid annual leave.",

    "Employees must submit annual leave requests "
    "5 days in advance.",

    "Employees receive 10 days of paid sick leave."
]


response = co.rerank(
    model="YOUR_AVAILABLE_RERANK_MODEL",
    query=query,
    documents=documents,
    top_n=2
)


for result in response.results:

    print("Index:", result.index)
    print("Relevance:", result.relevance_score)
    print("Document:", documents[result.index])
```

Here:

- `query` is the user's question.
- `documents` are candidate chunks from retrieval.
- `top_n` determines how many ranked results to return.
- `relevance_score` is the model's ranking score.

The exact available model identifier and API interface should be checked against the Cohere SDK version you deploy.

### Cross-Encoder vs Cohere Rerank

| Factor                 | Self-Hosted Cross-Encoder          | Cohere Rerank                               |
| ---------------------- | ---------------------------------- | ------------------------------------------- |
| Hosting                | Your infrastructure                | Managed API                                 |
| Infrastructure control | High                               | Lower                                       |
| Operational effort     | Higher                             | Lower                                       |
| Latency                | Depends on hardware and load       | Depends on API and network                  |
| Cost                   | Compute and operations             | API usage                                   |
| Data handling          | Can remain within your environment | Requires sending candidate text to provider |
| Customization          | Depends on model and deployment    | Depends on provider capabilities            |

For sensitive enterprise documents, data residency and third-party processing requirements should be considered before using an external reranking API.

---

# 14. Other Advanced Retrieval Techniques

Hybrid search and re-ranking are important, but there are several other techniques worth understanding.

## 14.1 Query Expansion

Sometimes users ask questions using terminology that differs from the documents.

Example:

```
Original Query:
How much vacation can I take?
```

Your knowledge base uses:

```
Annual leave entitlement.
```

We can expand the query into related terms:

```
How much vacation can I take?
Annual leave entitlement.
Paid leave allowance.
Number of annual leave days.
```

Then retrieve using the expanded queries.

### Implementation concept

```
def expand_query(question: str):

    response = client.chat.completions.create(
        model="YOUR_MODEL",
        messages=[
            {
                "role": "system",
                "content": """
                Generate three alternative search queries
                that preserve the original meaning.

                Return only the queries, one per line.
                """
            },
            {
                "role": "user",
                "content": question
            }
        ]
    )

    alternatives = (
        response.choices[0].message.content.splitlines()
    )

    return [question] + alternatives
```

You can retrieve documents for all queries and combine their results using RRF.

**When useful:** Domain-specific terminology, short queries, and questions with multiple possible interpretations.

**Limitation:** Query expansion can introduce terms that change the original intent. Validate that expanded queries preserve the user's meaning.

---

## 14.2 Multi-Query Retrieval

Multi-query retrieval is related to query expansion, but the goal is to retrieve relevant information from multiple perspectives.

Example:

Original question:

```
How does the company handle employee leave?
```

Generated queries:

```
1. What are the annual leave entitlements?
2. What is the sick leave policy?
3. How are leave requests approved?
4. What is the process for carrying forward unused leave?
```

Each query retrieves its own candidate set.

The backend merges the results, removes duplicates, and re-ranks them.

This is particularly useful for broad questions that require multiple pieces of evidence.

However, generating many queries increases retrieval cost and latency. I would use it selectively rather than for every request.

---

## 14.3 HyDE — Hypothetical Document Embeddings

HyDE stands for **Hypothetical Document Embeddings**.

This technique is useful when the user's query is very short or structurally different from the documents in the knowledge base.

The process:

1. Receive the user query.
2. Ask an LLM to generate a hypothetical answer or document.
3. Generate an embedding of that hypothetical text.
4. Search the vector database using that embedding.
5. Retrieve actual documents from the knowledge base.
6. Generate the final answer using actual retrieved evidence.

Example:

```
User Query:
How do I configure database connection pooling?
```

The LLM generates a hypothetical technical explanation:

```
Database connection pooling maintains a reusable
collection of database connections to reduce the
overhead of creating new connections...
```

We embed this hypothetical text and use it to retrieve relevant technical documentation.

**Important:** The hypothetical text is only a retrieval aid. It must never be treated as factual evidence in the final answer.

Advantages:

- Can improve retrieval for difficult natural-language questions.
- Helps bridge differences between query wording and document wording.

Disadvantages:

- Adds an LLM call.
- Adds latency and cost.
- A misleading hypothetical answer can negatively affect retrieval.

---

## 14.4 Maximum Marginal Relevance (MMR)

Another important problem is duplicate retrieval.

Suppose the vector database returns:

```
Chunk 1: Employees receive 20 days of annual leave.
Chunk 2: Annual leave entitlement is 20 days.
Chunk 3: The annual leave policy provides 20 days.
Chunk 4: Employees receive 10 days of sick leave.
```

The first three chunks contain almost identical information.

Passing all three to the LLM wastes context.

MMR attempts to balance:

- Relevance to the query.
- Diversity among selected documents.

Conceptually:

\\[ MMR = \\lambda \\cdot Similarity(Query, Document) - (1-\\lambda) \\cdot Redundancy(Document, Selected) \\]Where:

- A higher \\(\\lambda\\) emphasizes relevance.
- A lower \\(\\lambda\\) gives more importance to diversity.

### When to use MMR?

Use it when:

- Retrieved chunks are highly repetitive.
- Questions require multiple perspectives.
- You want to reduce redundant context.
- Documents contain overlapping content.

**Important:** MMR is not a replacement for relevance ranking. A diverse set of irrelevant documents is still a bad retrieval result.

---

## 14.5 Metadata Filtering

Suppose a multi-tenant enterprise RAG system contains:

```
Tenant A:
- HR policies
- Finance reports

Tenant B:
- HR policies
- Technical documents
```

A user from Tenant A must never retrieve documents belonging to Tenant B.

Apply metadata filters during retrieval:

```
filters = {
    "tenant_id": "tenant_a",
    "department": "HR",
    "version": "2026"
}
```

This can improve both relevance and security.

I would distinguish two types of filters:

**Business filters:**

- Department.
- Document type.
- Version.
- Effective date.
- Language.

**Security filters:**

- Tenant ID.
- User permissions.
- Access groups.
- Document classification.

Security filters must be derived from authenticated backend identity and enforced by the retrieval service. Never let the user or LLM freely choose a tenant or authorization filter.

---

# 15. Putting Advanced Retrieval Together

Let's combine the techniques into a production-style retrieval strategy.

Suppose a user asks:

```
What is the annual leave entitlement, and how
far in advance should I submit my request?
```

This question requires two facts.

A basic vector search might return only one chunk.

An improved pipeline could work as follows:

```
User Query
    |
    v
Query Understanding
    |
    v
Query Expansion (Optional)
    |
    v
Metadata Filtering
    |
    +----------------------+
    |                      |
    v                      v
Dense Retrieval       Sparse Retrieval
    |                      |
    v                      v
Top 30 Results        Top 30 Results
    |                      |
    +----------+-----------+
               |
               v
          RRF Fusion
               |
               v
        Top 30 Candidates
               |
               v
          Cross-Encoder
               |
               v
        Top 5-10 Results
               |
               v
         Parent Expansion
               |
               v
      Deduplication / MMR
               |
               v
       Context Construction
               |
               v
          LLM Generation
```

The exact ordering of parent expansion and MMR depends on the retrieval design. For example, I might first re-rank child chunks, expand selected children to their parent sections, and then deduplicate overlapping parent sections.

The important point is to avoid filling the LLM context window with redundant or irrelevant text.

---

# 16. Evaluating Retrieval Accuracy

This is a very important senior-level interview topic.

An interviewer may ask:

**"How do you know that hybrid search and re-ranking actually improve retrieval accuracy?"**

The answer is: evaluate them using a representative dataset, not intuition.

Create a test dataset:

```
test_dataset = [
    {
        "query": "How many annual leave days are available?",
        "relevant_chunks": ["DOC_101"]
    },
    {
        "query": "How many sick leave days are available?",
        "relevant_chunks": ["DOC_102"]
    },
    {
        "query": "How far in advance should leave be requested?",
        "relevant_chunks": ["DOC_103"]
    }
]
```

Run your retrieval pipeline against each query and compare the returned chunks with the expected relevant chunks.

### Important retrieval metrics

| Metric      | What It Measures                                          |
| ----------- | --------------------------------------------------------- |
| Precision@K | How many retrieved results are relevant                   |
| Recall@K    | How many relevant results were retrieved                  |
| MRR         | How highly the first relevant result is ranked            |
| NDCG@K      | Quality of ranking, accounting for graded relevance       |
| Hit Rate@K  | Whether at least one relevant result appears in the top K |

### Precision@K

Suppose we retrieve 5 documents, and 3 are relevant.

\\[ Precision@5 = \\frac{3}{5} = 0.60 \\]

### Recall@K

Suppose 4 documents are relevant in the entire corpus, but we retrieve 3 of them in the top 5.

\\[ Recall@5 = \\frac{3}{4} = 0.75 \\]

### Mean Reciprocal Rank (MRR)

Suppose the first relevant document appears at rank 2.

\\[ RR = \\frac{1}{2} = 0.5 \\]MRR averages reciprocal ranks across queries.

### NDCG

NDCG is particularly useful when relevance is graded rather than binary.

For example:

```
Highly relevant: 3
Relevant:        2
Partially relevant: 1
Irrelevant:      0
```

It rewards systems that rank highly relevant documents above less relevant ones.

### Practical evaluation approach

Compare these configurations:

| Experiment | Retrieval Strategy                          |
| ---------- | ------------------------------------------- |
| A          | Dense vector search only                    |
| B          | BM25 only                                   |
| C          | Hybrid search with RRF                      |
| D          | Hybrid search + cross-encoder               |
| E          | Hybrid + reranking + MMR                    |
| F          | Hybrid + reranking + parent-child retrieval |

Record:

- Recall@5.
- Recall@10.
- Precision@5.
- MRR.
- NDCG@10.
- Retrieval latency.
- Total API and infrastructure cost.

Choose the configuration that provides the best balance of retrieval quality, latency, and cost.

### Important distinction

Retrieval evaluation and answer evaluation are different.

**Retrieval evaluation:** Did we find the correct evidence?

**Generation evaluation:** Did the LLM produce a correct, grounded answer using that evidence?

A system can have excellent retrieval but still generate an incorrect answer. Likewise, a good LLM cannot reliably answer questions if the retriever fails to find the necessary information.

---

# 17. Production-Grade Ingestion Pipeline

Let's now look at how I would implement document ingestion in a real Python backend.

A production ingestion pipeline should not be a single function that reads a PDF, splits it, generates embeddings, and inserts everything into a vector database.

It should be a controlled, resumable pipeline.

### Recommended architecture

```
             DOCUMENT UPLOAD
                    |
                    v
             OBJECT STORAGE
                    |
                    v
             DOCUMENT METADATA DB
                    |
                    v
              INGESTION QUEUE
                    |
                    v
             EXTRACTION WORKER
                    |
                    v
             CLEANING WORKER
                    |
                    v
             CHUNKING WORKER
                    |
                    v
             EMBEDDING WORKER
                    |
                    v
             VECTOR DB UPSERT
                    |
                    v
             INGESTION STATUS UPDATE
```

### Why use separate workers?

Consider 100,000 documents.

PDF extraction might be CPU-intensive, embedding generation might be network-bound, and vector database insertion might be I/O-bound.

These stages have different resource requirements.

I would scale them independently when workload measurements justify it.

For example:

| Worker     | Responsibility         | Scaling Strategy                     |
| ---------- | ---------------------- | ------------------------------------ |
| Extraction | PDF parsing, OCR       | CPU and memory                       |
| Chunking   | Cleaning and splitting | CPU and memory                       |
| Embedding  | Embedding API calls    | Provider rate limits and concurrency |
| Indexing   | Vector upserts         | Database throughput                  |

Use a durable task queue such as Celery or another workflow system for long-running ingestion jobs.

A stage should persist its output and enqueue the next stage rather than keeping the entire document pipeline in one long-running HTTP request.

### Important production considerations

**1. Idempotency**

Suppose the embedding worker successfully inserts 500 chunks but crashes before updating the job status.

When the task retries, you don't want 500 duplicate vectors.

Use deterministic IDs:

```
chunk_id = f"{document_id}_{chunk_index}"
```

Use upsert rather than blindly inserting duplicate records.

**2. Document versioning**

When a document changes, identify its version or content hash.

```
import hashlib


def calculate_document_hash(content: bytes):

    return hashlib.sha256(content).hexdigest()
```

This allows you to detect unchanged documents and avoid unnecessary reprocessing.

**3. Atomic document updates**

Avoid exposing a partially indexed new document version.

One approach is to build a new document version in a staging state, validate indexing, and then atomically switch the active version or retrieval pointer.

**4. Deletion**

When a source document is deleted, remove or deactivate its associated chunks and vectors.

Deleting only the original PDF while leaving its vectors searchable creates stale and potentially unauthorized results.

**5. Failure recovery**

Persist the processing state:

```
UPLOADED
EXTRACTED
CHUNKED
EMBEDDED
INDEXED
FAILED
```

This allows the ingestion workflow to resume from the last successfully completed stage.

---

# 18. A Practical Advanced RAG Retrieval Implementation

Let's combine dense retrieval, BM25, RRF, and cross-encoder re-ranking in one simplified Python example.

This example runs locally using Sentence Transformers and BM25. It demonstrates the retrieval logic without requiring a hosted vector database.

### Install dependencies

```
pip install sentence-transformers rank-bm25 numpy
```

### Complete code

```
import numpy as np

from collections import defaultdict

from rank_bm25 import BM25Okapi

from sentence_transformers import (
    SentenceTransformer,
    CrossEncoder
)


# ---------------------------------
# 1. Sample Document Chunks
# ---------------------------------

documents = [
    {
        "chunk_id": "DOC_101",
        "content": (
            "Employees receive 20 days of "
            "paid annual leave."
        )
    },
    {
        "chunk_id": "DOC_102",
        "content": (
            "Employees receive 10 days of "
            "paid sick leave."
        )
    },
    {
        "chunk_id": "DOC_103",
        "content": (
            "Employees must submit annual "
            "leave requests 5 days in advance."
        )
    },
    {
        "chunk_id": "DOC_104",
        "content": (
            "ERR-1042 indicates a database "
            "connection timeout."
        )
    },
    {
        "chunk_id": "DOC_105",
        "content": (
            "Managers are responsible for "
            "approving employee leave requests."
        )
    }
]


# ---------------------------------
# 2. Load Embedding Model
# ---------------------------------

embedding_model = SentenceTransformer(
    "sentence-transformers/all-MiniLM-L6-v2"
)


# ---------------------------------
# 3. Generate Document Embeddings
# ---------------------------------

texts = [
    doc["content"]
    for doc in documents
]


document_embeddings = embedding_model.encode(
    texts,
    normalize_embeddings=True
)


# ---------------------------------
# 4. Initialize BM25
# ---------------------------------

tokenized_documents = [
    text.lower().split()
    for text in texts
]


bm25 = BM25Okapi(tokenized_documents)


# ---------------------------------
# 5. Dense Retrieval
# ---------------------------------

def dense_retrieval(
    query: str,
    top_k: int = 3
):

    query_embedding = embedding_model.encode(
        query,
        normalize_embeddings=True
    )

    scores = np.dot(
        document_embeddings,
        query_embedding
    )

    ranked_indices = np.argsort(scores)[::-1][:top_k]

    return [
        documents[index]["chunk_id"]
        for index in ranked_indices
    ]


# ---------------------------------
# 6. Sparse Retrieval
# ---------------------------------

def sparse_retrieval(
    query: str,
    top_k: int = 3
):

    tokenized_query = query.lower().split()

    scores = bm25.get_scores(
        tokenized_query
    )

    ranked_indices = np.argsort(scores)[::-1][:top_k]

    return [
        documents[index]["chunk_id"]
        for index in ranked_indices
    ]


# ---------------------------------
# 7. Reciprocal Rank Fusion
# ---------------------------------

def reciprocal_rank_fusion(
    ranked_lists,
    k: int = 60
):

    scores = defaultdict(float)

    for ranked_list in ranked_lists:

        for rank, document_id in enumerate(
            ranked_list,
            start=1
        ):

            scores[document_id] += (
                1 / (k + rank)
            )

    return sorted(
        scores.items(),
        key=lambda item: item[1],
        reverse=True
    )


# ---------------------------------
# 8. Cross-Encoder Re-Ranking
# ---------------------------------

reranker = CrossEncoder(
    "cross-encoder/ms-marco-MiniLM-L-6-v2"
)


def rerank_documents(
    query: str,
    candidate_ids: list,
    top_k: int = 3
):

    document_map = {
        doc["chunk_id"]: doc
        for doc in documents
    }

    candidates = [
        document_map[doc_id]
        for doc_id in candidate_ids
    ]

    pairs = [
        (query, doc["content"])
        for doc in candidates
    ]

    scores = reranker.predict(pairs)

    ranked = sorted(
        zip(candidates, scores),
        key=lambda item: item[1],
        reverse=True
    )

    return [
        {
            "chunk_id": doc["chunk_id"],
            "content": doc["content"],
            "rerank_score": float(score)
        }
        for doc, score in ranked[:top_k]
    ]


# ---------------------------------
# 9. Complete Retrieval Pipeline
# ---------------------------------

def retrieve(
    query: str,
    top_k: int = 3
):

    dense_results = dense_retrieval(
        query,
        top_k=5
    )

    sparse_results = sparse_retrieval(
        query,
        top_k=5
    )

    fused_results = reciprocal_rank_fusion(
        [
            dense_results,
            sparse_results
        ]
    )

    candidate_ids = [
        document_id
        for document_id, score in fused_results
    ]

    final_results = rerank_documents(
        query,
        candidate_ids,
        top_k=top_k
    )

    return final_results


# ---------------------------------
# 10. Execute
# ---------------------------------

if __name__ == "__main__":

    query = (
        "How many vacation days do employees get?"
    )

    results = retrieve(query)

    for result in results:

        print("\nChunk ID:", result["chunk_id"])

        print("Content:", result["content"])

        print("Rerank Score:", result["rerank_score"])
```

### What does this implementation demonstrate?

| Step             | Implementation             |
| ---------------- | -------------------------- |
| Dense retrieval  | Sentence Transformers      |
| Sparse retrieval | BM25                       |
| Result fusion    | Reciprocal Rank Fusion     |
| Re-ranking       | Cross-Encoder              |
| Final output     | Top-ranked document chunks |

### What would change in production?

I would replace the in-memory document collection with:

- PostgreSQL + pgvector, Qdrant, Weaviate, Pinecone, or another suitable vector database for dense retrieval.
- OpenSearch or Elasticsearch for BM25 and hybrid search, or a vector database that supports both dense and sparse retrieval.
- Persistent document metadata storage.
- A managed or self-hosted re-ranking model.
- Tenant-aware metadata filters.
- Batched ingestion and asynchronous embedding generation.
- Retrieval evaluation and observability.

This example also uses whitespace tokenization for BM25 and a local embedding model. A production implementation should use suitable tokenization for its language and domain, and benchmark its embedding and re-ranking models against actual queries.

---

# 19. How I Would Optimize the Pipeline in Production

The interviewer may ask:

**"You have millions of chunks. How do you make this architecture scalable?"**

I would consider the following optimizations.

| Area                 | Optimization                                     |
| -------------------- | ------------------------------------------------ |
| Document extraction  | Parallel workers and incremental processing      |
| Chunking             | Structure-aware splitting and bounded processing |
| Embeddings           | Batch API requests and bounded concurrency       |
| Vector storage       | Batch upserts and appropriate indexes            |
| Dense retrieval      | ANN indexing such as HNSW or IVF                 |
| Sparse retrieval     | Inverted indexes and optimized BM25              |
| Hybrid retrieval     | RRF or calibrated score fusion                   |
| Re-ranking           | Re-rank only top 20–100 candidates               |
| Context construction | Deduplication, parent expansion, token budgeting |
| Caching              | Cache repeated query results where safe          |
| Updates              | Content hashes and idempotent upserts            |
| Multi-tenancy        | Tenant-aware filtering and access control        |

### ANN indexing

A basic vector search may compare the query against every stored vector.

For millions of vectors, exact nearest-neighbor search can become expensive.

Approximate Nearest Neighbor (ANN) indexing reduces search time by avoiding exhaustive comparisons.

Common approaches include:

- HNSW.
- IVF.
- Product Quantization.

The trade-off is between retrieval accuracy, memory consumption, indexing time, and query latency.

For example, HNSW is widely used for approximate nearest-neighbor search and is often a good starting point for low-latency vector retrieval.

### Re-ranking candidate count

Suppose we retrieve 100 candidates and run a cross-encoder over all 100.

This may be acceptable for some applications, but it can become expensive under high traffic.

I would benchmark different configurations:

```
Configuration A:
Dense + BM25 -> Top 20 -> Rerank -> Top 5

Configuration B:
Dense + BM25 -> Top 50 -> Rerank -> Top 5

Configuration C:
Dense + BM25 -> Top 100 -> Rerank -> Top 5
```

Then compare:

- Recall before re-ranking.
- NDCG after re-ranking.
- End-to-end latency.
- Cost per query.

The best candidate count depends on corpus size, query complexity, model performance, and latency requirements.

---

# 20. Scenario-Based Architect-Level Interview Questions

These questions are particularly important because interviewers often move from theory to real production problems.

### Q1. Your RAG system retrieves relevant documents, but the LLM still gives incorrect answers. What would you investigate?

**Answer:**

I would investigate the entire pipeline:

1. Whether document extraction preserved the original content.
2. Whether chunking separated important contextual information.
3. Whether retrieval returned the correct chunks.
4. Whether the re-ranking model placed relevant chunks at the top.
5. Whether context construction removed important information.
6. Whether the LLM followed the grounding instructions.

I would also evaluate retrieval quality separately from generation quality.

### Q2. Why would you choose semantic chunking over recursive splitting?

**Answer:**

Semantic chunking identifies topic boundaries using sentence embeddings, while recursive splitting uses structural separators such as paragraphs and sentences.

I would consider semantic chunking when documents contain frequent topic changes and retrieval evaluation shows that recursive splitting produces poor results.

However, semantic chunking adds embedding cost and processing complexity, so I would benchmark both.

### Q3. Your vector search retrieves the correct document, but the answer is still incomplete. What would you do?

**Answer:**

I would investigate whether the relevant information is distributed across multiple chunks. I might increase the candidate count, use parent-child retrieval, query expansion, or multi-query retrieval. I would also check whether context construction is truncating important information.

### Q4. When would you use hybrid search instead of dense vector search?

**Answer:**

I would use hybrid search when the knowledge base contains exact identifiers, product codes, error messages, technical terminology, or domain-specific keywords.

Dense retrieval captures semantic meaning, while BM25 captures lexical matching. Combining them improves coverage across different query types.

### Q5. Why do you need RRF when you already have dense and sparse scores?

**Answer:**

Dense similarity scores and BM25 scores are not necessarily on comparable scales. RRF combines the rankings rather than directly adding raw scores, making it a convenient fusion method without requiring score calibration.

### Q6. What is the difference between a bi-encoder and a cross-encoder?

**Answer:**

A bi-encoder independently generates embeddings for queries and documents, allowing fast vector search.

A cross-encoder processes the query and document together to calculate their relevance. It generally provides more precise ranking but is computationally more expensive.

### Q7. Why not use a cross-encoder for all documents?

**Answer:**

Because it requires scoring every query-document pair. That becomes expensive for large collections. I first retrieve a smaller candidate set using dense and sparse search, then apply the cross-encoder to re-rank those candidates.

### Q8. Your documents contain many duplicate or overlapping chunks. How would you solve this?

**Answer:**

I would introduce deduplication during ingestion and use MMR or similar diversity-aware selection during retrieval. I would also consider parent-child chunking to reduce redundant context.

### Q9. What happens when the source document is updated?

**Answer:**

I would detect changes using document hashes or version metadata. Then I would re-extract, re-chunk, re-embed, and upsert the new version. I would deactivate or delete stale chunks while ensuring that partially indexed versions are not exposed to users.

### Q10. How would you handle a question requiring information from multiple documents?

**Answer:**

I would use hybrid retrieval with a sufficiently large candidate set, query decomposition or multi-query retrieval when necessary, and result fusion. After re-ranking, I would construct context containing evidence from multiple relevant documents and ask the LLM to synthesize the answer with citations.

### Q11. How do you choose the chunk size?

**Answer:**

I consider document structure, embedding model limits, expected query complexity, and retrieval evaluation results. I would test multiple chunk sizes and overlap configurations and compare Recall@K, Precision@K, NDCG, and latency.

I would not use one universal chunk size for every document type.

### Q12. What is the difference between chunk overlap and parent-child retrieval?

**Answer:**

Chunk overlap repeats a small portion of adjacent text to preserve context across chunk boundaries.

Parent-child retrieval stores small chunks for precise retrieval but fetches a larger parent section when a child matches.

Both preserve context, but parent-child retrieval provides more explicit control over retrieval granularity.

### Q13. What if BM25 retrieves an exact keyword match that is irrelevant?

**Answer:**

I would combine BM25 with dense retrieval and apply a cross-encoder re-ranker. The re-ranker evaluates the actual relationship between the query and candidate document rather than relying only on keyword overlap.

### Q14. How would you prevent retrieval from returning documents belonging to another tenant?

**Answer:**

I would apply mandatory tenant and authorization filters derived from the authenticated user's identity. These filters would be enforced inside the retrieval backend, not generated or controlled by the LLM.

I would also test tenant isolation explicitly.

### Q15. What is HyDE, and when would you use it?

**Answer:**

HyDE generates a hypothetical document or answer from the user's query and embeds that generated text for retrieval. It can improve retrieval when the query wording differs significantly from the document wording. However, the hypothetical text is only a retrieval aid and must not be treated as factual evidence.

### Q16. How do you evaluate whether re-ranking is actually helping?

**Answer:**

I compare retrieval performance before and after re-ranking using metrics such as MRR, NDCG@K, Precision@K, and Recall@K. I also measure the additional latency and infrastructure cost.

### Q17. What if the correct answer exists in the knowledge base but is not retrieved?

**Answer:**

I would investigate extraction quality, chunk boundaries, embedding model selection, query wording, metadata filters, and retrieval parameters. I would also evaluate whether hybrid search, query expansion, or a higher candidate count improves recall.

### Q18. Would you always use semantic chunking, hybrid search, and re-ranking?

**Answer:**

No. Every additional component adds complexity, latency, or cost. I would establish a baseline using structure-aware or recursive chunking and dense retrieval, then introduce hybrid search, re-ranking, or semantic chunking only when evaluation demonstrates measurable improvements.

---

# 21. Final Interview-Ready Answer

If the interviewer asks the original question, you can answer like this:

For a production-grade RAG application, I divide the architecture into two major pipelines: document ingestion and query retrieval.

In the ingestion pipeline, I first extract content from PDFs, DOCX files, HTML pages, and other sources. I preserve document structure, including headings, tables, page numbers, and metadata.

For chunking, I don't rely exclusively on arbitrary fixed-size splitting. I generally prefer structure-aware chunking combined with recursive text splitting. For documents containing frequent topic changes, I may use semantic chunking. I also consider chunk overlap and parent-child retrieval to preserve context while maintaining retrieval precision.

After chunking, I generate embeddings in batches and store the vectors along with metadata such as document ID, page number, section, version, tenant ID, and access permissions.

For the retrieval pipeline, I don't rely exclusively on cosine similarity. I generally prefer hybrid search, combining dense vector retrieval with sparse keyword retrieval using BM25. Dense retrieval captures semantic meaning, while BM25 is effective for exact keywords, technical terms, and identifiers.

I combine the results using Reciprocal Rank Fusion, which merges rankings without requiring dense and sparse scores to be directly comparable.

Next, I apply a re-ranking model, such as a cross-encoder or Cohere Rerank, to score the relationship between the user query and retrieved document chunks. This helps improve precision by moving the most relevant chunks to the top.

I then construct the final context using techniques such as deduplication, parent-child expansion, and token budgeting. The context is passed to the LLM for answer generation, followed by grounding and citation validation.

Finally, I evaluate the system using Recall@K, Precision@K, MRR, and NDCG. I separately monitor retrieval quality, answer correctness, latency, and cost.

From a production perspective, I also consider asynchronous ingestion, batch embedding generation, idempotent vector upserts, document versioning, metadata filtering, tenant isolation, and monitoring.

My overall approach is to optimize the complete retrieval pipeline rather than assuming that a better embedding model or cosine similarity alone will solve retrieval accuracy.

---

# 22. Quick Revision — Concepts You Must Remember

| Concept                  | Interview Explanation                                             |
| ------------------------ | ----------------------------------------------------------------- |
| Fixed-size chunking      | Splits text using a predefined size                               |
| Recursive splitting      | Splits using progressively smaller structural separators          |
| Semantic chunking        | Uses semantic similarity to identify topic boundaries             |
| Structure-aware chunking | Preserves headings, sections, tables, and document hierarchy      |
| Chunk overlap            | Repeats adjacent text to preserve boundary context                |
| Parent-child retrieval   | Searches small chunks and fetches larger parent context           |
| Metadata enrichment      | Adds source, page, section, version, and access information       |
| Dense retrieval          | Retrieves using semantic embeddings                               |
| Sparse retrieval         | Retrieves using lexical matching such as BM25                     |
| Hybrid search            | Combines dense and sparse retrieval                               |
| RRF                      | Combines ranked results from multiple retrieval systems           |
| Re-ranking               | Reorders candidate documents based on query relevance             |
| Cross-encoder            | Scores query-document pairs jointly                               |
| MMR                      | Balances relevance and diversity                                  |
| Query expansion          | Generates alternative search terms                                |
| Multi-query retrieval    | Retrieves from multiple query formulations                        |
| HyDE                     | Uses hypothetical document embeddings for retrieval               |
| ANN                      | Approximate nearest-neighbor search for scalable vector retrieval |
| Recall@K                 | Measures how many relevant documents were retrieved               |
| NDCG@K                   | Measures ranking quality with graded relevance                    |

## The Five Most Important Things to Remember

If you remember only five things for this interview question, remember these:

1. **Chunking:** Preserve semantic and document structure; don't blindly split every document into fixed-size text.
2. **Metadata:** Store document IDs, page numbers, sections, versions, and authorization information with every chunk.
3. **Hybrid Search:** Combine dense embeddings and BM25 to capture both semantic meaning and exact terminology.
4. **Re-ranking:** Use a cross-encoder or Cohere Rerank to improve the ordering of retrieved candidates.
5. **Evaluation:** Measure Recall@K, Precision@K, MRR, and NDCG rather than assuming a more complicated pipeline is automatically better.

**Architect-level insight:** The objective of a production RAG system is not to retrieve the largest number of documents. It is to retrieve the smallest, most relevant, sufficiently complete set of evidence that allows the LLM to generate a correct and grounded answer.

---

**Next topic:** Send the next interview question, and we'll continue with the same practical, architecture-focused format.
