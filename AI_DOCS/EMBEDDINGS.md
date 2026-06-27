# EMBEDDINGS

Overview

Embeddings are one of the most fundamental concepts in modern AI systems.

Almost every modern AI application uses embeddings, including:

- Large Language Models (LLMs)
- Retrieval Augmented Generation (RAG)
- Vector Databases
- Semantic Search
- Recommendation Systems
- AI Agents
- Document Search
- Question Answering Systems

A common interview question is:

> **What are embeddings, and why are they important in Generative AI?**

Understanding embeddings is essential because **Vector Databases do not store text—they store embeddings (vectors).**

---

# Where Embeddings Fit in the AI Pipeline

After tokenization, the processing pipeline becomes:

```text
Raw Text
    ↓
Tokenization
    ↓
Token IDs
    ↓
Embeddings
    ↓
Transformer
    ↓
LLM Output
```

Notice that the Transformer never processes raw text directly.

It processes **numerical vectors (embeddings).**

---

# What are Embeddings?

An **Embedding** is a numerical vector that represents the semantic meaning of data.

The data can be:

- Text
- Sentence
- Paragraph
- Image
- Audio
- Video
- Source Code

Instead of storing the actual text, AI models convert the text into a list of numbers that captures its meaning.

---

## Example

Sentence:

```text
I love cricket.
```

Embedding (illustrative only):

```text
[0.21, -0.45, 0.83, 0.12, 0.67, ...]
```

Another sentence:

```text
I enjoy playing cricket.
```

Embedding:

```text
[0.19, -0.43, 0.81, 0.15, 0.69, ...]
```

Notice that although the words are different, the vectors are very similar because the meanings are similar.

This is the key idea behind embeddings.

---

# Why Do We Need Embeddings?

Computers cannot understand human language.

For example:

```text
Apple is a good company.
```

Humans understand:

- Apple is a technology company.

A computer only sees characters:

```text
A
p
p
l
e
```

After tokenization:

```text
["Apple", "is", "a", "good", "company"]
```

These tokens still have no meaning.

Embeddings convert tokens into vectors that capture semantic relationships.

---

# From Tokens to Embeddings

Consider the sentence:

```text
I love AI.
```

The processing steps are:

```text
Sentence
    ↓
Tokenization
    ↓
["I", "love", "AI"]
    ↓
Token IDs
    ↓
[15, 220, 982]
    ↓
Embedding Layer
    ↓
[
 [0.31, 0.42, ...],
 [0.71, 0.11, ...],
 [0.28, 0.66, ...]
]
```

Each token is converted into a high-dimensional vector.

---

# What Information Does an Embedding Capture?

Embeddings capture semantic information rather than exact words.

For example:

```text
King
Queen
Prince
Princess
```

These words are semantically related.

Their embeddings will be located close together in vector space.

Similarly:

```text
Car
Vehicle
Automobile
```

will also have similar embeddings.

---

# Embedding Space

Imagine a multi-dimensional space where similar meanings are close together.

```text
                   Animal

                      Dog
                    /
                  Cat

        Tiger

--------------------------------------------

          Car
             \
           Vehicle
               \
             Automobile
```

Although this illustration uses two dimensions, real embeddings typically have hundreds or thousands of dimensions.

---

# Dimensions of an Embedding

An embedding is represented by many numerical values.

Example:

```text
[0.12, -0.44, 0.87, ..., 0.65]
```

The number of values is called the **embedding dimension**.

Common embedding dimensions include:

| Model                         | Dimension       |
| ----------------------------- | --------------- |
| OpenAI text-embedding-3-small | 1536            |
| OpenAI text-embedding-3-large | 3072            |
| Sentence Transformers         | 384 / 768       |
| BERT                          | 768             |
| Gemini Embeddings             | Model dependent |

Higher dimensions often capture richer semantic information but require more storage and computation.

---

# Similar Meaning → Similar Embeddings

Consider these sentences:

```text
The cat is sleeping.
```

```text
A cat is taking a nap.
```

The wording is different.

The meaning is almost identical.

Therefore, their embeddings will be close together.

---

Now compare:

```text
The cat is sleeping.
```

and

```text
The stock market crashed today.
```

These have completely different meanings.

Their embeddings will be far apart.

---

# Why Are Embeddings Powerful?

Traditional keyword search looks for exact words.

Example:

Document:

```text
I purchased a new vehicle.
```

User searches:

```text
car
```

Keyword search may fail because "car" does not appear.

Embedding-based search succeeds because:

```text
car ≈ vehicle ≈ automobile
```

The semantic meanings are similar.

---

# Keyword Search vs Semantic Search

## Keyword Search

Query:

```text
car insurance
```

Matches:

```text
car insurance
```

May not match:

```text
vehicle insurance
```

---

## Semantic Search

Embeddings understand:

```text
car
≈
vehicle
≈
automobile
```

So all relevant documents can be retrieved.

---

# How Embeddings Are Generated

Embeddings are generated using pre-trained embedding models.

Examples include:

- OpenAI Embedding Models
- Sentence Transformers
- BERT
- E5
- BGE
- Jina Embeddings
- Cohere Embeddings

The process is:

```text
Text
    ↓
Tokenizer
    ↓
Token IDs
    ↓
Embedding Model
    ↓
Vector
```

The resulting vector is stored or used for similarity search.

---

# Embeddings in RAG

Suppose you have a PDF with 1,000 pages.

Pipeline:

```text
PDF
 ↓
Chunking
 ↓
Tokenization
 ↓
Embedding Generation
 ↓
Vector Database
```

Later, when a user asks a question:

```text
User Query
      ↓
Embedding Generation
      ↓
Vector Similarity Search
      ↓
Relevant Chunks Retrieved
      ↓
LLM Generates Answer
```

Without embeddings, semantic retrieval would not be possible.

---

# Embeddings in Vector Databases

Vector databases do not search text directly.

Instead, they compare vectors.

Example:

```text
User Query
      ↓
Embedding

[0.23, 0.81, ...]

        ↓

Compare Against

Document Embeddings

[0.22, 0.80, ...]
[0.91, 0.12, ...]
[0.25, 0.79, ...]
```

The database retrieves the most similar vectors.

---

# Enterprise Example

## Internal Company Documentation Search

Suppose a company has:

- Design documents
- API documentation
- Architecture diagrams
- Wiki pages

Pipeline:

```text
Documents
      ↓
Chunking
      ↓
Embeddings
      ↓
Vector Database
```

User asks:

```text
How does the authentication service work?
```

The query is embedded.

The Vector Database retrieves semantically related documents.

The LLM uses those documents to generate an accurate response.

---

# Interview Questions

## Question 1

What is an embedding?

### Sample Answer

An embedding is a numerical vector representation of data that captures its semantic meaning. Embeddings enable AI models to compare the meaning of text rather than relying on exact keyword matching.

---

## Question 2

Why are embeddings needed?

### Sample Answer

Computers cannot understand natural language directly. Embeddings convert text into numerical vectors that preserve semantic relationships, enabling tasks such as semantic search, recommendation systems, clustering, and Retrieval Augmented Generation.

---

## Question 3

Can two different sentences have similar embeddings?

### Sample Answer

Yes. If two sentences express similar meanings, their embeddings will be close together in vector space even if they use different words.

Example:

- "I bought a car."
- "I purchased an automobile."

These sentences are semantically similar and therefore have similar embeddings.

---

## Question 4

Are embeddings generated by the LLM?

### Sample Answer

Not necessarily. Many production systems use dedicated embedding models, which are optimized for generating vector representations. Although some LLMs can produce embeddings, embedding models are generally preferred for retrieval tasks because they are smaller, faster, and optimized for semantic similarity.

---

## Question 5

Where are embeddings used?

### Sample Answer

Embeddings are widely used in:

- Retrieval Augmented Generation (RAG)
- Vector Databases
- Semantic Search
- Recommendation Systems
- Duplicate Detection
- Clustering
- AI Agents
- Question Answering Systems

---

# Common Interview Mistakes

❌ Thinking embeddings store the original text.

❌ Assuming vectors are human-readable.

❌ Believing embeddings are only used in RAG.

❌ Confusing embeddings with token IDs.

❌ Thinking similar words always have identical embeddings.

---

# Embeddings vs Token IDs

| Token ID                   | Embedding                                      |
| -------------------------- | ---------------------------------------------- |
| Integer value              | High-dimensional numerical vector              |
| Represents a token index   | Represents semantic meaning                    |
| Generated by the tokenizer | Generated by the embedding model               |
| Used as model input        | Used for semantic understanding and similarity |

Example:

```text
Token:
Apple

Token ID:
2356

Embedding:
[0.14, -0.82, 0.67, ...]
```

---

# Key Takeaways

```text
Embeddings = Numerical vectors representing semantic meaning

Pipeline:

Text
 ↓
Tokenization
 ↓
Token IDs
 ↓
Embedding Model
 ↓
Vector
 ↓
Transformer / Vector Database

Similar Meaning
        ↓
Similar Vectors

Embeddings are used in:

- RAG
- Semantic Search
- Vector Databases
- Recommendation Systems
- AI Agents
```

---

# Quick Interview Revision

| Concept             | Description                                                   |
| ------------------- | ------------------------------------------------------------- |
| Embedding           | Numerical vector representing semantic meaning                |
| Embedding Model     | Model that converts data into vectors                         |
| Embedding Dimension | Number of values in a vector                                  |
| Semantic Similarity | Measuring similarity based on meaning rather than exact words |
| Vector Space        | Multi-dimensional space where embeddings are stored           |
| Semantic Search     | Searching based on meaning instead of keywords                |

---

# Important Note for Interviews

A very common interview question is:

> **If embeddings already capture semantic meaning, why do we need Vector Databases?**

The answer is:

> Embeddings are only vectors. They must be stored, indexed, and searched efficiently. Vector Databases provide optimized storage and similarity search algorithms (such as Approximate Nearest Neighbor search) to retrieve the most relevant embeddings quickly.

This naturally leads to the next topic.

---

# What to Learn Next

The next topic is:

```text
Embeddings
      ↓
How do we compare vectors?
      ↓
Similarity Search
      ↓
Cosine Similarity
      ↓
Euclidean Distance
      ↓
Dot Product
      ↓
Vector Databases
```

## Next Topic

**Similarity Search & Vector Similarity Metrics**

- Why vector comparison is needed
- Cosine Similarity
- Euclidean Distance
- Dot Product
- Manhattan Distance
- When each metric should be used
- How Vector Databases use these metrics

# Supplementary Topic: Types of Embeddings and How to Choose the Right Embedding Model

Before learning Vector Databases and Similarity Search, it is important to understand that **not all embeddings are the same**.

Different embedding models are trained for different purposes. Selecting the wrong embedding model can significantly reduce the quality of search results in applications such as Retrieval Augmented Generation (RAG).

---

# Types of Embeddings

Embeddings can be categorized based on the type of data they represent.

```text
                    Embeddings
                         │
     ┌───────────────────┼─────────────────────┐
     │                   │                     │
   Text              Image                Audio
     │                   │                     │
 Sentence          Vision Models       Speech Models
     │
     ├───────────────┐
     │               │
Document        Code Embeddings
```

The most common embedding types are described below.

---

# 1. Word Embeddings

Word embeddings represent **individual words** as numerical vectors.

Earlier NLP systems primarily used word embeddings.

Popular Models:

- Word2Vec
- GloVe
- FastText

Example:

```text
King
```

↓

```text
[0.23, 0.54, -0.81, ...]
```

Another word:

```text
Queen
```

↓

```text
[0.25, 0.58, -0.79, ...]
```

These vectors are close because the words have similar meanings.

### Advantages

- Lightweight
- Easy to train
- Good for traditional NLP tasks

### Limitations

Each word has only **one embedding**, regardless of context.

Example:

```text
Apple
```

Can mean:

- Fruit
- Technology company

Word embeddings cannot distinguish between these meanings.

---

# 2. Contextual Embeddings

Contextual embeddings generate different vectors depending on the surrounding text.

Popular Models:

- BERT
- RoBERTa
- DeBERTa

Example:

Sentence 1:

```text
Apple released a new iPhone.
```

Sentence 2:

```text
I ate an apple after lunch.
```

Although both contain the word "Apple", the generated embeddings are different because the contexts differ.

### Advantages

- Understands context
- Better semantic representation
- Higher accuracy

### Limitations

- Larger models
- Higher computation cost

---

# 3. Sentence Embeddings

Sentence embeddings represent an entire sentence as a single vector.

Popular Models:

- Sentence Transformers
- SBERT
- E5
- BGE

Example:

Sentence:

```text
I enjoy learning Generative AI.
```

↓

```text
[0.11, -0.45, 0.72, ...]
```

Sentence embeddings are widely used in:

- Semantic Search
- Vector Databases
- RAG
- Question Answering

---

# 4. Document Embeddings

Document embeddings represent an entire document using one vector.

Example:

```text
Research Paper
```

↓

```text
Embedding Vector
```

Applications:

- Document Retrieval
- Enterprise Search
- Legal Search
- Knowledge Base Search

In practice, very large documents are usually **chunked first**, and embeddings are generated for each chunk instead of the entire document.

---

# 5. Code Embeddings

These embeddings are specifically trained on programming languages.

Popular Models:

- CodeBERT
- GraphCodeBERT
- OpenAI Code Embeddings
- Jina Code Embeddings

Applications:

- Code Search
- Duplicate Code Detection
- AI Coding Assistants
- Internal Developer Portals

Example:

```python
def calculate_sum(a, b):
    return a + b
```

The embedding captures the meaning of the function rather than the exact syntax.

---

# 6. Image Embeddings

Image embeddings convert images into vectors.

Popular Models:

- CLIP
- ResNet
- Vision Transformer (ViT)

Applications:

- Image Search
- Face Recognition
- Product Recommendation
- Visual Similarity Search

---

# 7. Audio Embeddings

Audio embeddings represent speech or sounds.

Popular Models:

- Wav2Vec
- Whisper Encoder

Applications:

- Speaker Identification
- Speech Search
- Voice Authentication

---

# 8. Multimodal Embeddings

Multimodal embeddings map different data types into the same vector space.

Example:

```text
Image
      ↘
       Shared Vector Space
      ↗
Text
```

Popular Models:

- CLIP
- Gemini
- GPT-4o (internally uses multimodal representations)

Applications:

- Image Captioning
- Visual Question Answering
- Cross-modal Search

---

# Summary of Embedding Types

| Embedding Type       | Represents          | Common Applications  |
| -------------------- | ------------------- | -------------------- |
| Word Embedding       | Single word         | Traditional NLP      |
| Contextual Embedding | Word with context   | Modern NLP           |
| Sentence Embedding   | Sentence            | Semantic Search, RAG |
| Document Embedding   | Document            | Document Retrieval   |
| Code Embedding       | Source code         | Code Search          |
| Image Embedding      | Images              | Image Search         |
| Audio Embedding      | Audio               | Speech Processing    |
| Multimodal Embedding | Multiple modalities | Vision + Language AI |

---

# How to Choose the Right Embedding Model

Choosing an embedding model depends on the **type of data** and the **business problem**, not simply on the latest or largest model.

The following table provides general guidance.

| Use Case                             | Recommended Embedding Type        |
| ------------------------------------ | --------------------------------- |
| Chatbot with company documents       | Sentence Embeddings               |
| Retrieval Augmented Generation (RAG) | Sentence Embeddings               |
| PDF Search                           | Sentence Embeddings               |
| FAQ Search                           | Sentence Embeddings               |
| Product Recommendation               | Sentence or Multimodal Embeddings |
| Image Search                         | Image Embeddings                  |
| Code Search                          | Code Embeddings                   |
| Voice Search                         | Audio Embeddings                  |
| Enterprise Knowledge Base            | Sentence Embeddings               |
| Duplicate Document Detection         | Sentence or Document Embeddings   |

---

# How to Select an Embedding Model

When evaluating embedding models, consider the following criteria:

### 1. Data Type

Examples:

- Text
- Images
- Audio
- Source Code
- Mixed (Multimodal)

---

### 2. Task

Examples:

- Semantic Search
- Classification
- Clustering
- Recommendation
- Question Answering
- Retrieval Augmented Generation (RAG)

---

### 3. Language Support

Does the model support:

- English
- Hindi
- Bengali
- Japanese
- Multilingual content

For multilingual applications, choose multilingual embedding models.

---

### 4. Embedding Dimension

Higher-dimensional embeddings may provide richer representations but require:

- More storage
- More RAM
- More computation

Choose a dimension appropriate for your use case.

---

### 5. Retrieval Accuracy

Evaluate the model using metrics such as:

- Precision@K
- Recall@K
- MRR (Mean Reciprocal Rank)
- NDCG

For production systems, always benchmark multiple embedding models on your own dataset.

---

### 6. Inference Speed

For real-time applications, lower latency may be more important than marginal gains in accuracy.

---

### 7. Cost

Consider:

- API pricing
- Self-hosting costs
- GPU requirements
- Latency

The most expensive model is not always the best choice.

---

# Small Code Examples

## 1. Word2Vec (Traditional Word Embeddings)

```python
from gensim.models import Word2Vec

sentences = [
    ["i", "love", "ai"],
    ["i", "love", "python"],
    ["ai", "is", "powerful"]
]

model = Word2Vec(
    sentences,
    vector_size=100,
    window=5,
    min_count=1
)

print(model.wv["ai"])
```

---

## 2. Sentence Transformers (Recommended for RAG)

Install:

```bash
pip install sentence-transformers
```

Example:

```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("all-MiniLM-L6-v2")

text = "I am learning Generative AI."

embedding = model.encode(text)

print(embedding.shape)
print(embedding[:10])
```

---

## 3. Hugging Face BERT Embeddings

Install:

```bash
pip install transformers torch
```

Example:

```python
from transformers import AutoTokenizer, AutoModel
import torch

tokenizer = AutoTokenizer.from_pretrained("bert-base-uncased")
model = AutoModel.from_pretrained("bert-base-uncased")

text = "Embeddings are numerical representations."

inputs = tokenizer(text, return_tensors="pt")

with torch.no_grad():
    outputs = model(**inputs)

print(outputs.last_hidden_state.shape)
```

---

## 4. OpenAI Embeddings

Install:

```bash
pip install openai
```

Example:

```python
from openai import OpenAI

client = OpenAI()

response = client.embeddings.create(
    model="text-embedding-3-small",
    input="I am learning Retrieval Augmented Generation."
)

embedding = response.data[0].embedding

print(len(embedding))
print(embedding[:10])
```

---

# Interview Tip

One of the most common interview questions is:

> **Which embedding model would you choose for a Retrieval Augmented Generation (RAG) application?**

### Sample Answer

> For most production RAG systems, I would use a sentence embedding model because retrieval operates at the sentence or chunk level rather than individual words. The choice depends on factors such as language support, retrieval accuracy, latency, embedding dimension, deployment cost, and whether the model needs to be self-hosted or accessed through an API. I would benchmark multiple models on my own dataset before making a production decision.

# Tokenization vs Embeddings: How to Choose the Right Combination

## Overview

A common misconception is that we independently choose:

- Tokenization Technique
- Embedding Technique

In reality, **the tokenizer is tightly coupled with the embedding model**.

For example:

```text
OpenAI Embeddings
        ↓
Uses OpenAI Tokenizer (BPE)

BERT
        ↓
Uses WordPiece

Llama
        ↓
Uses SentencePiece

Sentence Transformers
        ↓
Uses the tokenizer of its underlying Transformer model
```

You **should never mix tokenizers and embedding models**.

---

# Relationship Between Tokenization and Embeddings

The complete pipeline is:

```text
Raw Text
      ↓
Tokenizer
      ↓
Tokens
      ↓
Token IDs
      ↓
Embedding Model
      ↓
Embeddings
```

The embedding model has been trained using a specific tokenizer.

Changing the tokenizer changes the token IDs and therefore changes the input seen by the model, resulting in degraded performance.

---

# Which Tokenizer is Used by Different Embedding Models?

| Embedding Model       | Tokenization Algorithm                 |
| --------------------- | -------------------------------------- |
| Word2Vec              | Word-based Tokenization                |
| GloVe                 | Word-based Tokenization                |
| FastText              | Character + Subword                    |
| BERT                  | WordPiece                              |
| RoBERTa               | Byte Pair Encoding (BPE)               |
| GPT Embeddings        | Byte Pair Encoding (BPE)               |
| Sentence Transformers | Same tokenizer as the base Transformer |
| E5                    | WordPiece (based on BERT variants)     |
| BGE                   | WordPiece (BERT-based)                 |
| Llama Embeddings      | SentencePiece                          |
| T5 Embeddings         | SentencePiece                          |
| CLIP (Text Encoder)   | BPE                                    |
| CodeBERT              | WordPiece                              |

---

# Mapping Between Tokenization and Embedding Techniques

| Tokenization           | Best Suited Embedding Models         | Typical Use Cases           |
| ---------------------- | ------------------------------------ | --------------------------- |
| Word Tokenization      | Word2Vec, GloVe                      | Traditional NLP             |
| Character Tokenization | Character CNN/RNN Models             | OCR, Morphological Analysis |
| Subword (BPE)          | GPT, RoBERTa, OpenAI Embeddings      | LLMs, Semantic Search       |
| WordPiece              | BERT, Sentence Transformers, E5, BGE | Classification, RAG         |
| SentencePiece          | Llama, T5, Multilingual Models       | LLMs, Translation           |
| Byte-Level BPE         | GPT-2, GPT-3, GPT-4 Family           | Generative AI               |

---

# Which Combination Should You Choose?

## Scenario 1: Traditional NLP

Problem:

```text
Spam Detection
```

Recommended:

```text
Word Tokenization
        +
Word2Vec / FastText
```

---

## Scenario 2: Text Classification

Problem:

```text
Sentiment Analysis
```

Recommended:

```text
WordPiece
      +
BERT
```

---

## Scenario 3: Retrieval Augmented Generation (RAG)

Problem:

```text
Company Knowledge Base Search
```

Recommended:

```text
Tokenizer:
Provided by Sentence Transformer

Embedding:
Sentence Transformer
or
OpenAI Embeddings
or
BGE
or
E5
```

Do **not** replace the tokenizer with another algorithm.

---

## Scenario 4: GPT-based Applications

Problem:

```text
Chatbot
```

Recommended:

```text
Byte Pair Encoding
        +
GPT Embeddings
```

---

## Scenario 5: Llama-based Applications

Problem:

```text
Private On-Prem LLM
```

Recommended:

```text
SentencePiece
        +
Llama Embeddings
```

---

## Scenario 6: Code Search

Problem:

```text
Search Python Functions
```

Recommended:

```text
WordPiece
      +
CodeBERT
```

---

## Scenario 7: Image Search

Problem:

```text
Find Similar Images
```

Recommended:

```text
Vision Encoder
      +
Image Embeddings
```

No text tokenizer is involved for images.

---

# How to Determine the Proper Tokenization and Embedding Method

The selection process should always begin with the **business problem**, not the tokenizer.

```text
Business Problem
        ↓
Type of Data
        ↓
Task
        ↓
Model Family
        ↓
Tokenizer (Automatically Determined)
```

---

## Step 1: Identify the Data Type

Examples:

- Text
- PDF
- Source Code
- Images
- Audio
- Video

| Data Type   | Recommended Embedding |
| ----------- | --------------------- |
| Text        | Sentence Embeddings   |
| Source Code | Code Embeddings       |
| Images      | Image Embeddings      |
| Audio       | Audio Embeddings      |
| Mixed       | Multimodal Embeddings |

---

## Step 2: Identify the Business Task

Examples:

| Task            | Recommended Model                                   |
| --------------- | --------------------------------------------------- |
| Semantic Search | Sentence Transformer                                |
| RAG             | Sentence Transformer / OpenAI Embeddings / BGE / E5 |
| Classification  | BERT                                                |
| Translation     | T5 / NLLB                                           |
| Chatbot         | GPT Embeddings                                      |
| Code Search     | CodeBERT                                            |

---

## Step 3: Check Language Support

If the application contains:

- English
- Hindi
- Bengali
- Japanese

choose a multilingual embedding model.

---

## Step 4: Evaluate Performance

Compare models using:

- Precision@K
- Recall@K
- MRR
- NDCG
- Latency
- Cost

Always benchmark on your own dataset.

---

## Step 5: Use the Model's Native Tokenizer

This is a critical rule.

```text
Embedding Model
        ↓
Use Its Native Tokenizer
```

Examples:

```text
BERT
 ↓
WordPiece

GPT
 ↓
BPE

Llama
 ↓
SentencePiece
```

Never substitute a different tokenizer.

---

# Decision Tree

```text
What is my data?
        │
        ├── Text
        │      │
        │      ├── Classification
        │      │         ↓
        │      │      BERT
        │      │
        │      ├── Semantic Search
        │      │         ↓
        │      │  Sentence Transformer
        │      │
        │      ├── RAG
        │      │         ↓
        │      │ OpenAI / BGE / E5
        │      │
        │      └── Chatbot
        │                ↓
        │            GPT Embeddings
        │
        ├── Code
        │       ↓
        │   CodeBERT
        │
        ├── Image
        │       ↓
        │     CLIP
        │
        └── Audio
                ↓
            Wav2Vec
```

---

# Real-World Production Examples

## Enterprise Knowledge Base

Documents:

- PDF
- Word Documents
- Wiki Pages

Recommended:

```text
Sentence Transformer
        +
Native Tokenizer
```

---

## GitHub Code Search

Documents:

- Java
- Python
- TypeScript

Recommended:

```text
CodeBERT
      +
WordPiece
```

---

## ChatGPT-like Assistant

Recommended:

```text
OpenAI Embeddings
        +
OpenAI BPE Tokenizer
```

---

# Interview Questions

## Question 1

Can we use any tokenizer with any embedding model?

### Sample Answer

No. Embedding models are trained with a specific tokenizer. Using a different tokenizer changes the token IDs and results in embeddings that do not align with the model's training, leading to poor performance.

---

## Question 2

How do you choose the right embedding model?

### Sample Answer

I first identify the business problem and the data type, then choose an embedding model designed for that task. Finally, I use the tokenizer provided by that model. I also evaluate candidate models on my own dataset using retrieval metrics such as Precision@K, Recall@K, and latency before deploying to production.

---

# Key Takeaways

```text
✔ Start with the business problem.

✔ Choose the embedding model.

✔ Use the tokenizer that belongs to that model.

✔ Never mix tokenizers and embedding models.

✔ Benchmark multiple embedding models on your own data.

✔ The best embedding model depends on the task, not on popularity.
```
