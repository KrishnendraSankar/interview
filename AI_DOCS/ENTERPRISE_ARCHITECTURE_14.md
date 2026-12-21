### Context Window Exhaustion & Multi-Document Synthesis

**"Users upload 10 separate 100-page PDF contracts and ask: _'Find all conflicting indemnity clauses across these agreements.'_ Standard top-K RAG misses clauses, and stuffing all 1,000 pages into a single prompt is too slow and expensive. How do you architect this in Python?"**

- **Why ask this:** Tests architectural creativity when naive RAG breaks down on global, cross-document reasoning tasks.
- **What to look for:**
  - **Map-Reduce / Extraction-then-Synthesis:** Running parallel async extraction jobs (Map) over each document—or logical sections—to extract _only_ indemnity-related clauses with page/document citations into a structured list, then passing the condensed extractions to a reasoning model (Reduce) to detect conflicts.
  - **Hierarchical indexing / Document summaries:** Pre-computing section-level summaries or metadata tags during ingestion so the backend can route the query directly to relevant sections (e.g., "Indemnification" headers) instead of relying purely on flat chunk similarity.
  - **Prompt caching:** Leveraging provider-level prompt caching if users ask multiple follow-up questions against the same uploaded contract set to cut latency and input token costs.

# Context Window Exhaustion & Multi-Document Synthesis

## 1. The Core Problem

A user uploads 10 contracts, each containing 100 pages, and asks:

> Find all conflicting indemnity clauses across these agreements.

A traditional RAG pipeline often fails because:

- **Top-K retrieval is incomplete:** Similarity search may retrieve only a few indemnity clauses and miss important variations elsewhere.
- **Global reasoning is required:** A conflict may exist between clauses in two different contracts, even if neither clause is independently unusual.
- **Context limits:** Sending all 1,000 pages to the LLM creates high token costs, latency, and context-window pressure.
- **Citation accuracy:** Every finding must identify the source document, page, and clause.

I would use a **hierarchical, extraction-first Map-Reduce architecture**, rather than asking a single LLM to reason over all documents at once.

The key idea is:

**Extract relevant clauses from every document first; then compare the structured results across documents.**

## 2. Proposed Architecture

```
                  User Uploads 10 Contracts
                            |
                            v
                   FastAPI Upload API
                            |
                            v
                  Object Storage (PDFs)
                            |
                            v
                 Document Processing Queue
                            |
              +-------------+-------------+
              |             |             |
              v             v             v
          Contract 1    Contract 2    Contract 10
              |             |             |
              v             v             v
         PDF Parsing   PDF Parsing   PDF Parsing
              |             |             |
              v             v             v
        Section Detection / Hierarchical Indexing
              |             |             |
              v             v             v
       Indemnity Clause Extraction (Map Stage)
              |             |             |
              +-------------+-------------+
                            |
                            v
                Structured Clause Collection
                            |
                            v
                 Cross-Document Comparison
                       (Reduce Stage)
                            |
                            v
                  Conflict Classification
                            |
                            v
                  Evidence Verification
                            |
                            v
                 Final Answer with Citations
```

There are two important stages:

- **Map:** Independently extract indemnity clauses from every contract.
- **Reduce:** Compare all extracted clauses to identify conflicting obligations, exceptions, limits, and definitions.

## 3. Map Stage — Extract Clauses from Every Contract

I would not depend exclusively on vector similarity search. During ingestion, I would build a hierarchical representation of each contract:

```
Contract
  ├── Definitions
  ├── Payment Terms
  ├── Confidentiality
  ├── Indemnification
  │     ├── Third-party claims
  │     ├── Liability exclusions
  │     └── Indemnity limitations
  ├── Limitation of Liability
  └── Termination
```

### How to identify relevant sections

Use multiple signals:

1. Heading detection: `Indemnification`, `Hold Harmless`, `Defense and Indemnity`.
2. Keyword and phrase matching: `indemnify`, `defend`, `hold harmless`, `third-party claims`.
3. Semantic classification: identify relevant clauses even when they appear under unexpected headings.
4. Cross-reference detection: capture references to other sections that modify indemnity obligations.

This improves recall compared with retrieving only the top-K semantically similar chunks.

### Structured extraction schema

Instead of asking the LLM to return a free-form summary, require structured output:

```
from pydantic import BaseModel
from typing import Optional


class IndemnityClause(BaseModel):
    document_id: str
    document_name: str
    page_number: int
    section_number: Optional[str] = None

    indemnifying_party: str
    indemnified_party: str
    covered_claims: list[str]
    exclusions: list[str]
    liability_cap: Optional[str] = None
    conditions: list[str]
    clause_text: str
```

The original clause text is important. A summary alone may remove legally significant distinctions.

### Parallel extraction using asyncio

Each document can be processed independently. For a small number of contracts, async orchestration is sufficient; for large workloads, I would use Celery or another durable task queue.

```
import asyncio


async def extract_from_document(document):
    sections = await get_relevant_sections(document)

    clauses = []

    for section in sections:
        result = await llm_extract_indemnity(section)

        if result:
            clauses.extend(result)

    return clauses


async def extract_all_documents(documents):
    semaphore = asyncio.Semaphore(5)

    async def process(document):
        async with semaphore:
            return await extract_from_document(document)

    results = await asyncio.gather(
        *(process(doc) for doc in documents),
        return_exceptions=True
    )

    clauses = []
    failures = []

    for document, result in zip(documents, results):
        if isinstance(result, Exception):
            failures.append(document["id"])
        else:
            clauses.extend(result)

    return clauses, failures
```

**Why use a semaphore?**

Without bounded concurrency, processing hundreds of documents could create too many simultaneous LLM requests, causing rate limits, high costs, and resource exhaustion.

For production, I would persist extraction results per document and section, so a failed document can be retried without repeating successful extraction work.

## 4. Reduce Stage — Detect Cross-Document Conflicts

After extraction, suppose we have 35 indemnity clauses from 10 contracts.

Instead of passing 1,000 pages to the LLM, we pass only the extracted clauses and their relevant metadata.

The comparison should consider:

| Dimension           | Example conflict                                                                              |
| ------------------- | --------------------------------------------------------------------------------------------- |
| Indemnifying party  | Contract A requires the vendor to indemnify the customer; Contract B reverses the obligation. |
| Covered claims      | One contract covers third-party IP claims; another excludes them.                             |
| Liability cap       | One agreement caps indemnity at contract value; another provides unlimited indemnity.         |
| Negligence          | One clause includes gross negligence; another excludes it.                                    |
| Defense obligations | One requires immediate defense; another requires prior approval.                              |
| Exceptions          | One agreement excludes indirect losses; another includes certain categories.                  |

A useful technique is to ask the LLM to classify each pair of clauses:

- Direct conflict
- Potential conflict
- Compatible obligations
- Different scope, not necessarily conflicting
- Insufficient information

**Important:** Different clauses are not automatically conflicting. Their applicability may depend on contract priority, governing definitions, amendments, or the parties involved.

### Example comparison code

```
async def compare_clause_groups(clauses):
    prompt = build_comparison_prompt(clauses)

    result = await llm_compare_clauses(
        prompt=prompt,
        response_schema=ConflictReport
    )

    return result
```

For a larger collection, avoid sending every clause in one enormous request. First group clauses by topic, party, or obligation type, compare within relevant groups, and then synthesize the findings.

For 35 clauses, pairwise comparison involves 595 possible pairs. In practice, metadata-based grouping and candidate generation can reduce unnecessary comparisons.

## 5. Hierarchical Indexing and Preprocessing

I would perform this work during document ingestion, not every time the user asks a question.

Store:

| Level    | Stored information                                   |
| -------- | ---------------------------------------------------- |
| Document | Document ID, parties, effective date, version        |
| Section  | Heading, section number, page range, section summary |
| Clause   | Clause type, parties, extracted text, page reference |
| Metadata | Topics, keywords, definitions, cross-references      |

For example:

```
{
  "document_id": "contract_001",
  "section": "12.2",
  "section_type": "indemnification",
  "page_start": 42,
  "page_end": 44,
  "topics": [
    "third_party_claims",
    "intellectual_property",
    "defense_obligations"
  ]
}
```

When a user asks about indemnity conflicts, the backend can directly retrieve sections tagged as indemnification-related.

This is more reliable than searching the entire document collection using only embedding similarity.

## 6. Prompt Caching for Follow-Up Questions

Suppose the user asks:

1. Find indemnity conflicts.
2. Compare liability caps.
3. Which agreement provides broader protection?
4. Summarize the obligations of each party.

The uploaded contracts and extracted clauses remain largely unchanged.

I would use two levels of caching:

- **Application-level caching:** Store extracted clauses and document summaries in PostgreSQL or Redis. Reuse them across follow-up questions.
- **Provider-level prompt caching:** Where supported, reuse stable prompt prefixes and repeated context to reduce input processing cost and latency.

A useful prompt structure is:

```
[Stable system instructions]
[Stable legal analysis instructions]
[Contract summaries and extracted clauses]
[Current user question]
```

Keep reusable content stable and place the changing question near the end.

Provider prompt caching is provider- and model-dependent. It does not replace application-level caching, and it generally does not mean that arbitrary previous responses are automatically reused.

## 7. Citation and Accuracy Validation

For legal document analysis, the final answer must be traceable to the source.

Every extracted clause should retain:

- Document ID and name
- Page number
- Section number
- Original clause text
- Document version or content hash

The final response should present findings like:

| Finding            | Contract A                          | Contract B                               | Assessment               |
| ------------------ | ----------------------------------- | ---------------------------------------- | ------------------------ |
| Indemnity cap      | Capped at annual fees, §12.2, p. 42 | Unlimited for IP claims, §9.1, p. 31     | Potential conflict       |
| Defense obligation | Immediate defense, §12.3, p. 43     | Defense subject to approval, §9.2, p. 32 | Procedural inconsistency |

The backend should verify that cited page and section references exist in the original extracted document. The LLM should not invent citations.

For high-impact legal conclusions, label findings as potential conflicts and require qualified legal review rather than presenting the model's interpretation as a definitive legal opinion.

## 8. Production Considerations

- **Partial failures:** If one contract fails extraction, report incomplete coverage rather than claiming all contracts were analyzed.
- **Idempotency:** Use document ID, version, and section ID to avoid duplicate extraction.
- **Checkpointing:** Persist completed extraction results so crashed workers can resume.
- **Token optimization:** Send extracted clauses, not entire documents, to the synthesis model.
- **Context limits:** Split large clause collections into groups and perform hierarchical synthesis.
- **Versioning:** Re-extract clauses when a contract is amended or replaced.
- **Evaluation:** Test clause extraction recall, citation accuracy, and conflict-classification precision against lawyer-reviewed examples.
- **Security:** Enforce tenant and document permissions before retrieval and synthesis.

## 9. Architect-Level Follow-Up Questions

**Q1. Why not use standard top-K RAG?**
Top-K retrieval optimizes relevance, not completeness. It can miss clauses that are less semantically similar but legally important. For exhaustive comparison, extraction across all relevant sections is more appropriate.

**Q2. What if indemnity clauses are spread across multiple sections?**
Use heading detection, keyword matching, semantic classification, and cross-reference resolution. Also inspect limitation-of-liability and definitions sections because they can modify indemnity obligations.

**Q3. What if the extracted clauses exceed the context window?**
Group clauses by obligation type or party, compare groups independently, and synthesize their conflict reports in another stage. This is hierarchical Map-Reduce.

**Q4. How do you prevent missing a clause during extraction?**
Measure extraction recall against a manually annotated evaluation dataset. Combine deterministic section detection with semantic classification and verify that all candidate sections were processed.

**Q5. Would you use LangGraph?**
Yes, if the workflow requires durable execution, retries, checkpoints, human review, and multi-stage synthesis. For a simple pipeline, asyncio with a task queue may be sufficient.

**Q6. How would you handle amended contracts?**
Version documents using content hashes. Reprocess changed documents and invalidate their extraction and summary caches. Preserve historical versions for auditability.

**Q7. How do you reduce hallucinations in the final comparison?**
Require structured conflict reports with references to original clause IDs. Verify citations against stored source text and distinguish direct conflicts from potential inconsistencies.

## 10. Interview-Ready Answer

I would solve this using a hierarchical Map-Reduce architecture rather than traditional top-K RAG.

The problem with standard RAG is that similarity search retrieves the most relevant chunks, but it does not guarantee that every indemnity clause across all contracts will be retrieved. Since the requirement is to identify all potential conflicts, missing even one relevant clause can produce an incomplete analysis.

My approach has four stages.

**First, document preprocessing and hierarchical indexing.**

When users upload contracts, I parse each PDF, identify sections and headings, and classify them into categories such as indemnification, limitation of liability, confidentiality, and termination.

I store document metadata, section summaries, page references, and clause classifications. This allows the system to locate indemnity-related sections without searching every page at query time.

**Second, parallel clause extraction — the Map stage.**

I process each contract independently using asynchronous workers. Each worker extracts indemnity clauses and converts them into a structured schema containing the indemnifying party, indemnified party, covered claims, exclusions, liability caps, original clause text, document ID, and page number.

I use bounded concurrency with asyncio or Celery to control LLM requests and avoid rate limits. Extraction results are persisted so failed documents can be retried without reprocessing successful ones.

**Third, cross-document comparison — the Reduce stage.**

Instead of passing all 1,000 pages to the LLM, I pass only the extracted clauses.

The reasoning model compares them across dimensions such as indemnity scope, liability limits, covered claims, negligence exclusions, and defense obligations.

For larger datasets, I group clauses by topic or obligation type, compare them independently, and then perform a final synthesis over the comparison results.

I also distinguish direct conflicts from potential inconsistencies because two different clauses are not necessarily contradictory.

**Fourth, citation validation and final response.**

Every finding must reference the original contract, section, and page number. I validate those references against the stored source documents before presenting the result.

For follow-up questions, I reuse extracted clauses and summaries through application-level caching. I can also use provider-level prompt caching for repeated context where supported.

In production, I would add checkpointing, idempotent extraction, document versioning, token budgets, extraction-recall evaluation, and tenant-level access controls.

The main architectural principle is that I would not ask one LLM to understand all 1,000 pages simultaneously. I would distribute extraction across documents, reduce the information into structured evidence, and perform global reasoning only on that condensed evidence.

### Key Takeaway

**Traditional RAG retrieves relevant information; Map-Reduce extraction aims for comprehensive coverage before global reasoning.**

For large-document synthesis:

- Map = Extract relevant evidence from every document.
- Reduce = Compare extracted evidence across documents.
- Hierarchical indexing = Find relevant sections efficiently.
- Caching = Reuse extracted information across follow-up questions.
- Citation validation = Make every conclusion traceable to its source.
