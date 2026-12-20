### RAG vs. Fine-Tuning

**"We want our AI to sound exactly like our brand's unique marketing voice, but it also needs to answer questions about our live daily inventory. Would you use RAG, Fine-Tuning, or both? Explain your architecture."**

- **Why ask this:** Distinguishes senior engineers who know _when_ to use specific AI paradigms.
- **What to look for:**
  - **Fine-Tuning** should be proposed to teach the model the _style, tone, and format_ (the brand voice). They must state that fine-tuning is terrible for teaching a model new, dynamic facts.
  - **RAG** must be proposed to fetch the live daily inventory data.
  - **The optimal answer:** A hybrid approach. Fine-tune a smaller, cost-effective model for the brand voice, and use RAG to inject the live daily inventory context into the prompt.

# Chapter: RAG vs. Fine-Tuning — Designing a Hybrid GenAI Architecture

## 1. Interview Question

**"We want our AI to sound exactly like our brand's unique marketing voice, but it also needs to answer questions about our live daily inventory. Would you use RAG, Fine-Tuning, or both? Explain your architecture."**

### What the interviewer expects

This question tests whether you understand that RAG and fine-tuning solve different problems.

The ideal answer is a **hybrid architecture**:

- **Fine-tuning** teaches the model how to communicate: brand voice, tone, writing style, terminology, and response format.
- **RAG** supplies what the model needs to know at response time: current inventory, product availability, prices, and other frequently changing facts.
- **A live inventory API or database** remains the source of truth. RAG is useful for retrieving relevant product information, but transactional availability checks should query the authoritative inventory system.

The most important distinction:

> Fine-tuning changes model behavior. RAG changes the information available to the model at inference time.

We should not fine-tune a model every time inventory changes. That would be expensive, slow, difficult to maintain, and unreliable for frequently changing information.

---

# 2. Understanding RAG vs. Fine-Tuning

Before designing the architecture, let's understand what each approach actually does.

## 2.1 What is RAG?

RAG stands for Retrieval-Augmented Generation.

It retrieves relevant information from an external knowledge source and injects that information into the LLM prompt before generation.

For example, a user asks:

```
Is the Nike running shoe available in size 9?
```

The application:

1. Converts the query into an embedding if semantic retrieval is appropriate.
2. Retrieves relevant product information.
3. Checks live inventory through the inventory service.
4. Builds a prompt containing the retrieved context and live availability.
5. Sends the prompt to the LLM.
6. Returns a response in the brand's required voice.

Example context:

```
Product: Nike Running Shoe
Color: Black
Size: 9
Available quantity: 12
Price: $120
Last inventory update: 10:30 AM
```

The LLM uses this information to generate an answer.

### Important characteristics of RAG

- Does not require modifying model weights.
- Can use frequently updated information.
- Supports document retrieval and metadata filtering.
- Can provide source references.
- Knowledge can be updated independently of the model.
- Requires retrieval quality and freshness management.

## 2.2 What is Fine-Tuning?

Fine-tuning means taking a pretrained model and training it further on a curated dataset to improve its behavior for a particular task.

For brand voice, we could provide examples of:

- Marketing emails
- Product descriptions
- Social media posts
- Campaign copy
- Brand-approved responses
- Preferred terminology
- Tone and formatting conventions

Example training data:

**User input:**

```
Write a product description for a premium cotton T-shirt.
```

**Ideal brand response:**

```
Meet your new everyday essential.

Crafted from premium, breathable cotton,
this T-shirt brings effortless comfort
to every moment.

Simple. Timeless. Unmistakably you.
```

With enough high-quality examples, a fine-tuned model can learn to reproduce the desired style more consistently.

### Important characteristics of fine-tuning

- Modifies model weights.
- Can improve style and response consistency.
- Can teach task-specific behavior and output patterns.
- Requires curated training data.
- Requires training, evaluation, and model version management.
- Does not provide reliable access to live information.

**Fine-tuning is not a database update mechanism.**

If inventory changes from 12 units to 3 units, we should update the inventory database, not fine-tune the model.

---

# 3. RAG vs. Fine-Tuning: Comparison

| Dimension              | RAG                                         | Fine-Tuning                                                     |
| ---------------------- | ------------------------------------------- | --------------------------------------------------------------- |
| Primary purpose        | Supply external knowledge                   | Change model behavior                                           |
| Changes model weights  | No                                          | Yes                                                             |
| Learns brand voice     | Can imitate through prompting               | Can learn more consistent patterns                              |
| Handles live inventory | Yes, with live retrieval or API integration | Not reliably                                                    |
| Updates information    | Update external data source                 | Requires another training process for learned behavior          |
| Data source            | Database, documents, vector DB, APIs        | Curated training examples                                       |
| Training required      | No model fine-tuning required               | Yes                                                             |
| Explainability         | Can expose retrieved sources                | Harder to attribute a response to a particular training example |
| Best suited for        | Dynamic and external knowledge              | Style, task behavior, formatting                                |
| Operational complexity | Retrieval and data pipeline                 | Dataset, training, evaluation, deployment                       |

### Interview insight

A senior engineer should not say that RAG is always better than fine-tuning or vice versa.

The correct approach depends on the requirement.

| Requirement                         | Recommended Approach                                |
| ----------------------------------- | --------------------------------------------------- |
| Brand voice                         | Fine-tuning or carefully designed prompting         |
| Current product inventory           | Live API/database retrieval                         |
| Product documentation               | RAG                                                 |
| Current product pricing             | Live API/database retrieval                         |
| Consistent JSON output              | Structured outputs, prompting, possibly fine-tuning |
| Product descriptions in brand style | Fine-tuned model + product context                  |
| New company policies                | RAG                                                 |
| Frequently changing facts           | RAG or direct API integration                       |

---

# 4. Recommended Architecture: Hybrid RAG + Fine-Tuning

For this requirement, I would use both approaches, but give each a clearly defined responsibility.

- Fine-tune a cost-effective model using approved brand content to learn the brand's communication style.
- Use RAG for product descriptions, specifications, marketing documentation, and other reference material.
- Query the live inventory service for exact stock quantities and availability.
- Pass all relevant information to the fine-tuned model to generate the final response.

## 4.1 High-Level Architecture

```
                    Customer
                       |
                       v
                 FastAPI Backend
                       |
                       v
                Request Processing
                       |
                       v
                 Intent Detection
                       |
             +---------+----------+
             |                    |
             v                    v
       Product Query          General Query
             |
             v
       Product Identification
             |
       +-----+----------------+
       |                      |
       v                      v
  Product RAG             Inventory API
       |                      |
       v                      v
 Product Details         Live Stock Data
       |                      |
       +----------+-----------+
                  |
                  v
           Context Builder
                  |
                  v
         Fine-Tuned LLM
         (Brand Voice Model)
                  |
                  v
          Response Validation
                  |
                  v
            Final Response
                  |
                  v
               Customer
```

The model is responsible for communicating the information naturally. It should not invent inventory quantities or independently determine whether stock exists.

## 4.2 Separate Knowledge from Behavior

I would maintain two separate data pipelines.

### Pipeline A: Fine-Tuning Pipeline

```
Brand Marketing Content
          |
          v
    Data Collection
          |
          v
    Data Cleaning
          |
          v
    Brand Voice Annotation
          |
          v
   Training Dataset
          |
          v
      Fine-Tuning
          |
          v
    Model Evaluation
          |
          v
  Versioned Model Deployment
```

This pipeline changes relatively infrequently.

### Pipeline B: Product and Inventory Pipeline

```
Product Database
       |
       +----------------------+
       |                      |
       v                      v
 Product Catalog         Inventory Database
       |                      |
       v                      v
 Document Processing     Live Inventory API
       |                      |
       v                      |
 Embedding Generation          |
       |                      |
       v                      |
   Vector Database             |
       |                      |
       +----------+-----------+
                  |
                  v
          Runtime Retrieval
```

The product catalog and inventory database have different update requirements.

- Product descriptions and specifications can be indexed in a vector database.
- Exact inventory quantities should be read from the authoritative inventory service.
- Price and promotional information should also be retrieved from authoritative sources when freshness matters.

This distinction is important because vector search is not the right mechanism for guaranteeing exact stock availability.

---

# 5. Designing the Fine-Tuning Dataset for Brand Voice

Let's understand how I would teach the model the brand's writing style.

Suppose a company wants the AI to communicate in a style that is:

- Premium
- Friendly
- Confident
- Concise
- Modern
- Not overly promotional

I would collect approved examples from the marketing team.

## 5.1 Dataset Preparation

Example source material:

```
Marketing Email 1
Marketing Email 2
Product Description 1
Product Description 2
Social Media Campaign 1
Customer Engagement Message 1
```

However, simply uploading all marketing documents is not enough.

I would curate high-quality input-output examples.

For instance:

```
{
  "messages": [
    {
      "role": "system",
      "content": "You are a marketing assistant for Brand X. Use a premium, friendly, concise and confident brand voice."
    },
    {
      "role": "user",
      "content": "Write a product description for a premium leather handbag."
    },
    {
      "role": "assistant",
      "content": "Designed for everyday elegance. Crafted from premium leather, this timeless handbag brings thoughtful details and effortless sophistication to every occasion."
    }
  ]
}
```

Another example:

```
{
  "messages": [
    {
      "role": "system",
      "content": "You are a marketing assistant for Brand X. Maintain a premium, friendly and confident tone."
    },
    {
      "role": "user",
      "content": "Write a short social media caption announcing a new collection."
    },
    {
      "role": "assistant",
      "content": "A fresh perspective on everyday style. Discover our latest collection, designed to make every moment feel exceptional."
    }
  ]
}
```

These examples teach the model how the brand communicates.

## 5.2 What Makes a Good Fine-Tuning Dataset?

I would focus on:

1. Quality rather than simply quantity.
2. Consistent brand-approved examples.
3. Multiple content types.
4. Diverse user instructions.
5. Consistent terminology.
6. Examples of what the brand should avoid.
7. Representative examples of the desired output length and formatting.

I would also remove:

- Duplicate examples
- Outdated marketing copy
- Contradictory brand guidelines
- Poor-quality content
- Unapproved promotional claims
- Personal or confidential information

### Important: Don't train on inventory snapshots

Suppose the training dataset contains:

```
Nike Running Shoe:
Available quantity: 100
```

After training, inventory changes to:

```
Nike Running Shoe:
Available quantity: 5
```

The model may still have learned the old fact.

Even worse, the model may generate the old quantity confidently.

Therefore, I would exclude frequently changing operational facts from the fine-tuning objective.

The training dataset should teach the model how to communicate product information, not memorize the current state of the product database.

## 5.3 Training and Evaluation

I would split the curated dataset into:

- Training data
- Validation data
- Test data

I would evaluate the fine-tuned model against the original base model.

Evaluation criteria:

| Metric                  | What We Evaluate                                               |
| ----------------------- | -------------------------------------------------------------- |
| Brand voice consistency | Does the output sound like the brand?                          |
| Tone                    | Is the output friendly, premium, or professional as required?  |
| Terminology             | Does it use approved brand vocabulary?                         |
| Formatting              | Does it follow the expected structure?                         |
| Instruction following   | Does it satisfy the user's request?                            |
| Factuality              | Does it avoid unsupported claims?                              |
| Output consistency      | Does it produce predictable responses across similar requests? |

I would also involve the marketing team in human evaluation because brand voice is partly subjective.

**One important architectural decision:** I would establish a prompting baseline before fine-tuning. If a carefully written system prompt and a small number of examples already achieve the desired brand consistency, fine-tuning may not justify its additional operational cost.

---

# 6. Implementing the Hybrid Architecture in Python

Let's design a simplified implementation using FastAPI, a vector database, an inventory service, and a fine-tuned model.

The following example uses provider-independent placeholders for model and database integrations. The architecture is more important than any particular vendor SDK.

## 6.1 Project Structure

```
genai_backend/
│
├── app/
│   ├── main.py
│   │
│   ├── api/
│   │   └── chat.py
│   │
│   ├── services/
│   │   ├── inventory_service.py
│   │   ├── product_retrieval.py
│   │   ├── context_builder.py
│   │   └── llm_service.py
│   │
│   ├── schemas/
│   │   └── chat.py
│   │
│   └── config.py
│
├── training/
│   ├── prepare_dataset.py
│   ├── train.py
│   └── evaluate.py
│
├── tests/
│   ├── test_inventory.py
│   ├── test_retrieval.py
│   └── test_brand_voice.py
│
└── requirements.txt
```

Install the basic dependencies:

```
pip install fastapi uvicorn httpx pydantic
```

Additional dependencies depend on the chosen LLM provider, embedding model, and vector database.

## 6.2 Define Request and Response Schemas

```
# schemas/chat.py

from pydantic import BaseModel, Field


class ProductChatRequest(BaseModel):
    product_id: str
    question: str = Field(min_length=3)


class ProductChatResponse(BaseModel):
    answer: str
    product_id: str
    available: bool | None
```

For simplicity, this example accepts a product ID. In a real application, the backend should also validate that the user is authorized to access the relevant product or tenant.

## 6.3 Inventory Service

The inventory service is responsible for retrieving current stock information.

```
# services/inventory_service.py

import httpx


INVENTORY_API_URL = "https://inventory.internal"


async def get_inventory(product_id: str):

    async with httpx.AsyncClient(
        timeout=3.0
    ) as client:

        response = await client.get(
            f"{INVENTORY_API_URL}/products/{product_id}/inventory"
        )

        response.raise_for_status()

        return response.json()
```

Example inventory response:

```
{
  "product_id": "P1001",
  "product_name": "Premium Cotton T-Shirt",
  "available_quantity": 12,
  "size": "L",
  "color": "Black",
  "price": 49.99,
  "currency": "USD",
  "last_updated": "2026-12-20T10:30:00Z"
}
```

In a real system, the inventory service should enforce the appropriate product, region, warehouse, and channel filters.

If the business requires a guaranteed availability decision, the service should expose an authoritative availability operation rather than relying on a potentially stale cached quantity.

## 6.4 Product RAG Retrieval Service

The product retrieval service fetches descriptive information.

```
# services/product_retrieval.py

async def retrieve_product_information(
    product_id: str,
    question: str,
):

    filters = {
        "product_id": product_id,
    }

    documents = await vector_db.search(
        query=question,
        filters=filters,
        top_k=5,
    )

    return documents
```

Example retrieved context:

```
Product: Premium Cotton T-Shirt

Material:
100% organic cotton.

Features:
- Breathable fabric
- Lightweight construction
- Regular fit
- Machine washable

Care:
Wash at 30 degrees.
```

Notice that the retrieval is filtered by product ID.

Without this filter, the vector database could return information about a different product.

## 6.5 Build the Combined Context

```
# services/context_builder.py

def build_product_context(
    product_info: list,
    inventory: dict,
):

    product_context = "\n".join(
        doc["content"]
        for doc in product_info
    )

    inventory_context = f"""
    Product ID: {inventory['product_id']}
    Product Name: {inventory['product_name']}
    Available Quantity: {inventory['available_quantity']}
    Size: {inventory['size']}
    Color: {inventory['color']}
    Price: {inventory['price']} {inventory['currency']}
    Last Updated: {inventory['last_updated']}
    """

    return f"""
    PRODUCT INFORMATION:

    {product_context}

    LIVE INVENTORY INFORMATION:

    {inventory_context}
    """
```

This creates a single context containing both static product knowledge and live inventory information.

For production, I would also attach source metadata, timestamps, and freshness information.

## 6.6 Fine-Tuned LLM Service

The LLM service uses the fine-tuned model.

```
# services/llm_service.py

from openai import AsyncOpenAI

client = AsyncOpenAI()

FINE_TUNED_MODEL = "YOUR_FINE_TUNED_MODEL_ID"


async def generate_brand_response(
    question: str,
    context: str,
):

    response = await client.chat.completions.create(
        model=FINE_TUNED_MODEL,
        messages=[
            {
                "role": "system",
                "content": """
                Follow the brand's established voice.

                Use a premium, friendly, concise,
                and confident tone.

                Answer using only the supplied
                product and inventory information.

                Do not invent prices, stock quantities,
                product specifications, or availability.

                If required information is missing,
                clearly state that it could not be verified.
                """
            },
            {
                "role": "user",
                "content": f"""
                PRODUCT CONTEXT:
                {context}

                CUSTOMER QUESTION:
                {question}
                """
            }
        ],
        max_completion_tokens=400,
    )

    return response.choices[0].message.content
```

The fine-tuned model provides the learned brand style, while the runtime context provides current facts.

The system prompt remains useful even after fine-tuning. Fine-tuning does not remove the need for runtime instructions, grounding, or validation.

## 6.7 FastAPI Endpoint

```
# api/chat.py

from fastapi import APIRouter, HTTPException

from app.schemas.chat import (
    ProductChatRequest,
    ProductChatResponse,
)

from app.services.inventory_service import get_inventory

from app.services.product_retrieval import (
    retrieve_product_information,
)

from app.services.context_builder import (
    build_product_context,
)

from app.services.llm_service import (
    generate_brand_response,
)


router = APIRouter()


@router.post(
    "/product-chat",
    response_model=ProductChatResponse,
)
async def product_chat(
    request: ProductChatRequest,
):

    try:

        # 1. Fetch live inventory
        inventory = await get_inventory(
            request.product_id
        )

        # 2. Retrieve product knowledge
        product_info = await retrieve_product_information(
            product_id=request.product_id,
            question=request.question,
        )

        # 3. Build context
        context = build_product_context(
            product_info=product_info,
            inventory=inventory,
        )

        # 4. Generate brand-style response
        answer = await generate_brand_response(
            question=request.question,
            context=context,
        )

        return ProductChatResponse(
            answer=answer,
            product_id=request.product_id,
            available=(
                inventory["available_quantity"] > 0
            ),
        )

    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Product information is temporarily unavailable",
        )
```

Application entry point:

```
# main.py

from fastapi import FastAPI
from app.api.chat import router

app = FastAPI()

app.include_router(router)
```

Run:

```
uvicorn app.main:app --reload
```

Example request:

```
POST /product-chat
Content-Type: application/json
```

```
{
  "product_id": "P1001",
  "question": "Is this T-shirt available in black, size L?"
}
```

Possible response:

```
{
  "answer": "Your everyday essential is ready to find its place in your wardrobe. The black Premium Cotton T-Shirt in size L currently has 12 units available. Discover effortless comfort in every wear.",
  "product_id": "P1001",
  "available": true
}
```

This demonstrates the desired behavior:

- Product facts come from retrieval.
- Inventory comes from the live inventory service.
- The fine-tuned model generates the response in the brand voice.

### Important production improvements

The example needs additional safeguards:

- Validate inventory response schemas.
- Handle inventory timeouts separately from vector database failures.
- Do not generate availability claims if inventory cannot be verified.
- Enforce tenant and product access controls.
- Add retrieval confidence thresholds.
- Record the inventory timestamp used for the response.
- Limit context tokens.
- Add response validation and observability.
- Avoid returning internal service exceptions to customers.

---

# 7. Should Inventory Be Stored in a Vector Database?

This is an important architect-level follow-up.

My answer would be: **Not necessarily. I would not use a vector database as the authoritative source for live inventory.**

Consider the following product data:

```
{
  "product_id": "P1001",
  "product_name": "Premium Cotton T-Shirt",
  "description": "Premium organic cotton T-shirt",
  "available_quantity": 12,
  "price": 49.99
}
```

Different fields have different retrieval requirements.

| Data                   | Recommended Storage                     |
| ---------------------- | --------------------------------------- |
| Product description    | Vector database or product database     |
| Product specifications | Product database and/or vector database |
| Product images         | Object storage                          |
| Product reviews        | Database or search index                |
| Current stock quantity | Inventory database/service              |
| Current price          | Pricing service/database                |
| Marketing guidelines   | Document store and vector database      |
| Brand voice examples   | Fine-tuning dataset                     |

### Why not use vector search for exact inventory?

Imagine a customer asks:

```
How many black T-shirts in size L are available?
```

A vector database might retrieve a semantically similar product document, but semantic similarity does not guarantee that the quantity is current.

For exact operational facts, I prefer a structured lookup:

```
SELECT available_quantity
FROM inventory
WHERE product_id = :product_id
  AND size = :size
  AND color = :color;
```

The inventory service should apply business rules such as:

- Warehouse or location
- Sales channel
- Reserved stock
- Available-to-promise quantity
- Inventory synchronization status

### A more robust architecture

I would actually use three complementary techniques:

| Requirement                               | Technology                    |
| ----------------------------------------- | ----------------------------- |
| Brand voice                               | Fine-tuned LLM                |
| Product knowledge and descriptive content | RAG                           |
| Exact live inventory                      | Structured API/database query |

This is more reliable than forcing every type of information through a vector database.

---

# 8. Fine-Tuning: Practical Training Pipeline

An interviewer may ask how you would actually fine-tune the model.

Let's break that down.

## 8.1 Prepare the Training Data

For a supervised fine-tuning workflow, create a JSONL file with one training example per line.

Example:

```
{"messages":[{"role":"system","content":"You are Brand X's marketing assistant. Use a premium, friendly voice."},{"role":"user","content":"Write a short description for a cotton shirt."},{"role":"assistant","content":"Everyday comfort, thoughtfully designed. Discover the softness of premium cotton in a timeless silhouette made for effortless style."}]}
{"messages":[{"role":"system","content":"You are Brand X's marketing assistant. Use a premium, friendly voice."},{"role":"user","content":"Write a promotional message for a new collection."},{"role":"assistant","content":"A new expression of everyday elegance. Explore our latest collection and find the pieces that feel unmistakably yours."}]}
```

File:

```
training_data.jsonl
```

Validate the dataset before uploading:

- Every record follows the required schema.
- All examples are relevant to the intended task.
- No conflicting brand voices are present.
- No live inventory values are embedded as facts.
- Training and validation sets do not contain duplicated examples.

## 8.2 Fine-Tuning Workflow

The exact training API depends on the provider and supported models.

The general workflow is:

```
Prepare JSONL Dataset
        |
        v
Validate Dataset
        |
        v
Upload Training File
        |
        v
Upload Validation File
        |
        v
Create Fine-Tuning Job
        |
        v
Monitor Training
        |
        v
Evaluate Fine-Tuned Model
        |
        v
Deploy Versioned Model
```

For a provider that supports supervised fine-tuning, the conceptual Python workflow looks like this:

```
from openai import OpenAI

client = OpenAI()

# Upload training dataset
training_file = client.files.create(
    file=open("training_data.jsonl", "rb"),
    purpose="fine-tune",
)

# Create fine-tuning job
job = client.fine_tuning.jobs.create(
    training_file=training_file.id,
    model="SUPPORTED_BASE_MODEL",
)

print(job.id)
```

This is an illustrative provider-specific example. Fine-tuning eligibility, supported base models, file requirements, and API parameters must be checked for the selected provider.

Once training finishes, the provider supplies a fine-tuned model identifier. That identifier can be configured in the application.

```
FINE_TUNED_MODEL = "ft:your-model:brand-x-version-1"
```

I would not hard-code this identifier throughout the application. It should be managed through configuration so that we can switch model versions without changing application code.

## 8.3 Model Versioning and Rollback

Suppose the company changes its brand guidelines.

We train a new model:

```
brand-model-v1
brand-model-v2
brand-model-v3
```

I would maintain a model registry or deployment configuration:

```
MODEL_CONFIG = {
    "brand_voice": {
        "production": "brand-model-v2",
        "previous": "brand-model-v1",
    }
}
```

Before promoting a new version, evaluate it against the existing production model.

If the new version performs poorly, roll back to the previous version.

I would also use a canary rollout:

```
90% traffic -> brand-model-v2
10% traffic -> brand-model-v3
```

Compare:

- Brand voice evaluation
- Response quality
- Latency
- Token consumption
- Cost
- User feedback

This prevents a model update from unexpectedly degrading the customer experience.

---

# 9. When Would I Use Prompt Engineering Instead of Fine-Tuning?

This is another common senior-level question.

Fine-tuning is not automatically necessary just because the company wants a particular writing style.

I would start with prompt engineering.

For example:

```
BRAND_PROMPT = """
You are a marketing assistant for Brand X.

Brand personality:
- Premium
- Friendly
- Modern
- Confident

Writing rules:
- Use concise sentences.
- Avoid aggressive sales language.
- Avoid exaggerated claims.
- Focus on product benefits.
- Use a natural, conversational tone.

Avoid:
- Excessive emojis.
- Generic marketing phrases.
- Overly formal language.
"""
```

I would test this prompt against representative marketing requests.

If the results are sufficiently consistent, prompt engineering may be enough.

If the application needs highly consistent brand behavior across many content types, and prompt-only results are inadequate, fine-tuning becomes more attractive.

### Decision table

| Situation                                     | Recommended Approach              |
| --------------------------------------------- | --------------------------------- |
| Small number of style instructions            | Prompt engineering                |
| A few approved writing examples               | Few-shot prompting                |
| Large collection of consistent brand examples | Consider fine-tuning              |
| Frequently changing factual information       | RAG or API integration            |
| Exact current stock quantity                  | Live inventory API                |
| Strict output structure                       | Structured outputs and validation |
| Consistent style across many workflows        | Fine-tuning may help              |

### Important consideration: Fine-tuning a smaller model

A smaller, fine-tuned model can be an effective cost optimization strategy.

For example:

```
Large General-Purpose Model
            |
            v
Fine-Tuned Smaller Model
            |
            v
Brand-Specific Response Generation
```

However, I would benchmark it against a larger model with brand prompting.

A smaller model is useful only if it meets the required standards for:

- Writing quality
- Instruction following
- Factual grounding
- Context handling
- Latency
- Cost

I would not assume fine-tuning automatically makes a smaller model equivalent to a more capable model.

---

# 10. Advanced Scenario: Inventory Changes While the LLM Is Generating

Suppose the inventory service reports:

```
Available quantity: 2
```

But while the LLM is generating its response, another customer purchases both items.

The model may respond:

```
Great news! Two units are available.
```

But by the time the customer sees the response, the stock is zero.

How would I handle this?

**I would distinguish between displaying availability and guaranteeing availability.**

For a simple informational question, the application can return:

```
According to the latest inventory check,
two units were available.
Availability may change before checkout.
```

For a purchase or reservation operation, I would not rely on the LLM's response.

I would implement a transactional inventory operation:

```
Customer Request
      |
      v
Check Availability
      |
      v
Reserve Inventory
      |
      v
Reservation Confirmed?
      |
   +--+--+
   |     |
  YES    NO
   |     |
   v     v
Confirm  Explain
Purchase Updated
```

The inventory service should handle concurrency using an appropriate transactional or reservation mechanism.

For example:

```
async def reserve_inventory(
    product_id: str,
    quantity: int,
):

    result = await inventory_service.reserve(
        product_id=product_id,
        quantity=quantity,
    )

    if not result["success"]:
        return {
            "success": False,
            "message": "Requested quantity is unavailable.",
        }

    return {
        "success": True,
        "reservation_id": result["reservation_id"],
    }
```

The LLM can communicate the reservation result in the brand's voice, but it should not make the reservation decision itself.

**Architectural principle:** The LLM generates language; deterministic business services enforce business rules.

---

# 11. Advanced Scenario: The Brand Changes Its Marketing Voice

Suppose the company changes its brand guidelines from:

```
Formal, premium, professional
```

to:

```
Friendly, conversational, youthful
```

Would you use RAG or fine-tuning?

**Answer:**

It depends on the degree of change.

If the change is minor, I would first update the system prompt or retrieve the latest brand guidelines.

If the company wants a substantial and consistently different writing style across many use cases, I would prepare a new fine-tuning dataset and train a new model version.

I would then:

1. Evaluate the new model against the updated guidelines.
2. Run side-by-side comparisons.
3. Conduct human review with the marketing team.
4. Deploy gradually.
5. Retain the previous version for rollback.

I would not fine-tune for every small wording or campaign change.

---

# 12. Advanced Scenario: The Model Produces Incorrect Inventory Information

Suppose the inventory service returns:

```
{
  "available_quantity": 0
}
```

But the model responds:

```
Great news! We currently have 10 units available.
```

What could be wrong?

Possible causes:

1. The model has learned outdated inventory information.
2. The prompt contains conflicting context.
3. Retrieved documents contain old inventory snapshots.
4. The context builder incorrectly combines multiple product records.
5. The model ignores the provided inventory context.
6. The application does not validate the generated answer.

### My solution

I would introduce a structured response contract.

Instead of allowing the LLM to independently determine inventory availability, I would have the backend own the factual fields.

For example:

```
response_data = {
    "product_id": inventory["product_id"],
    "available_quantity": inventory["available_quantity"],
    "available": inventory["available_quantity"] > 0,
}
```

The LLM generates only the customer-facing message based on those verified values.

The backend validates the response and returns the authoritative availability fields separately.

For critical claims, I would also test that generated text does not contradict structured data.

A stronger alternative is to generate the marketing copy separately and compose the exact inventory statement deterministically in the backend.

---

# 13. RAG vs. Fine-Tuning: Common Architectural Mistakes

| Mistake                                          | Why It Is Wrong                                 | Better Approach                                   |
| ------------------------------------------------ | ----------------------------------------------- | ------------------------------------------------- |
| Fine-tuning with daily inventory snapshots       | Facts become stale                              | Live inventory API                                |
| Using RAG for brand voice alone                  | Style may be inconsistent                       | Prompting or fine-tuning                          |
| Storing all inventory as vector embeddings       | Semantic retrieval is not an exact stock lookup | Structured database query                         |
| Fine-tuning for every marketing campaign         | Unnecessary training overhead                   | Prompt or retrieve campaign-specific instructions |
| Assuming fine-tuning prevents hallucinations     | Fine-tuning does not guarantee factual accuracy | Grounding and validation                          |
| Sending every product document to the LLM        | Wastes tokens                                   | Targeted retrieval and reranking                  |
| Trusting the LLM to reserve stock                | LLM output is not a transaction                 | Inventory reservation API                         |
| Assuming RAG always provides current information | Indexes can become stale                        | Freshness checks and authoritative sources        |

---

# 14. Architect-Level Follow-Up Interview Questions

## Q1. If fine-tuning can teach brand voice, why not use it for product knowledge as well?

**Answer:**

Fine-tuning can teach patterns and help a model learn domain-specific terminology, but it is not a reliable mechanism for frequently changing facts.

Product inventory, pricing, and availability change continuously.

Updating these facts through fine-tuning would require repeated training and deployment. It would also make it difficult to guarantee that the model is using the latest information.

I would use RAG for descriptive product knowledge and structured API calls for live operational information.

## Q2. Can RAG teach a model a brand's writing style?

**Answer:**

RAG can retrieve brand guidelines and example marketing content and include them in the prompt.

This can improve style consistency without fine-tuning.

However, the model still needs to interpret and follow those examples on every request. Fine-tuning can be more appropriate when consistent style reproduction is a core requirement across many tasks.

I would benchmark prompting and fine-tuning before selecting the final solution.

## Q3. What happens if the fine-tuned model is unable to understand the retrieved inventory context?

**Answer:**

I would investigate the model's instruction-following capability and the structure of the supplied context.

I would use a clear context format, structured data, explicit instructions, and response validation.

If the smaller fine-tuned model consistently fails, I would consider a more capable model or a two-stage approach where deterministic backend logic handles inventory facts and the model handles only customer-facing language.

## Q4. Can we fine-tune a model using RAG-generated responses?

**Answer:**

It is possible to use carefully reviewed RAG-generated examples as part of a training dataset, but I would not automatically train on all generated responses.

The generated content may contain hallucinations, outdated facts, or inconsistent style.

I would validate the outputs, remove dynamic facts, and obtain appropriate human approval before adding examples to the fine-tuning dataset.

## Q5. What is the difference between fine-tuning and continued pretraining?

**Answer:**

Fine-tuning generally trains a pretrained model on task-specific examples to improve its behavior.

Continued pretraining exposes the model to additional domain-specific text using a language-modeling objective, helping it adapt to a domain's language and terminology.

For a marketing brand voice, supervised fine-tuning with high-quality input-output examples is usually a more direct starting point.

## Q6. Would you fine-tune an embedding model for this use case?

**Answer:**

Not initially.

I would start with a general-purpose embedding model and evaluate its retrieval quality against our product catalog.

If product terminology, domain-specific language, or retrieval performance requires improvement, I would consider fine-tuning or adapting the embedding model using relevant query-document pairs.

Fine-tuning the generation model and adapting the embedding model are separate decisions.

## Q7. How would you prevent RAG from retrieving inventory information belonging to another product?

**Answer:**

I would use structured metadata filters such as product ID, tenant ID, region, and product category.

I would also validate the retrieved product identifiers before using the content.

For exact inventory information, I would query the inventory service using the validated product ID rather than relying on semantic retrieval.

## Q8. What if the product catalog is updated but the vector database is not?

**Answer:**

I would build an event-driven indexing pipeline.

When a product description changes, the product service publishes an update event. A background worker processes the document, generates a new embedding, and updates the vector database.

I would use version numbers, idempotent upserts, retries, and indexing status tracking.

For information requiring immediate consistency, I would retrieve it directly from the source database rather than waiting for vector indexing.

## Q9. How would you select between a small fine-tuned model and a large general-purpose model?

**Answer:**

I would compare them using a representative evaluation dataset.

I would measure:

- Brand voice consistency
- Factual accuracy
- Instruction following
- Response latency
- Token consumption
- Cost per successful response

If the smaller fine-tuned model meets the quality requirements at a lower operating cost, I would prefer it for that task.

For complex reasoning or requests outside its capability, I would route to a more capable model.

## Q10. What if a user asks a question that requires both marketing knowledge and live inventory?

**Answer:**

I would retrieve the relevant product marketing information and query live inventory in parallel if both operations are independent.

Then I would combine the results into a structured context and pass it to the fine-tuned model.

For example:

```
Marketing information:
Premium organic cotton, breathable fabric.

Live inventory:
12 units available in size L.

Customer question:
Describe this product and tell me whether
size L is available.
```

The model generates a brand-consistent response, while the inventory service remains authoritative for availability.

## Q11. How would you evaluate whether fine-tuning actually improved brand voice?

**Answer:**

I would compare the base model and fine-tuned model using the same evaluation prompts.

I would measure tone consistency, vocabulary, formatting, instruction following, and human preference.

I would also evaluate factual grounding separately to ensure that improved style does not come at the expense of accuracy.

## Q12. Would you use one fine-tuned model for all marketing activities?

**Answer:**

Not necessarily.

If the company has substantially different brand requirements for social media, customer support, product descriptions, and executive communications, I would first evaluate whether one model can handle all these tasks using task-specific instructions.

If the styles or output requirements are significantly different, I might use separate fine-tuned models or a shared model with specialized adapters, depending on the provider and deployment architecture.

I would avoid maintaining multiple models unless the quality improvement justifies the additional cost and operational complexity.

---

# 15. Rapid-Fire Interview Revision

| Question                                       | Short Answer                                                                               |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------ |
| What is RAG?                                   | Retrieval-Augmented Generation; retrieves external information and supplies it to an LLM.  |
| What is fine-tuning?                           | Further training a pretrained model to improve task-specific behavior.                     |
| Does RAG modify model weights?                 | No.                                                                                        |
| Does fine-tuning modify model weights?         | Yes.                                                                                       |
| Which is better for live inventory?            | A live inventory API or structured database query.                                         |
| Which is better for brand voice?               | Fine-tuning, or prompting when that is sufficient.                                         |
| Can fine-tuning teach new facts?               | It can learn facts from training data, but it is unsuitable for frequently changing facts. |
| Can RAG improve brand consistency?             | Yes, by retrieving brand guidelines and examples.                                          |
| What is hybrid RAG?                            | Combining retrieval with generation, potentially using a fine-tuned generator.             |
| Should inventory be stored in a vector DB?     | Not as the authoritative source for exact stock quantities.                                |
| What is a fine-tuning dataset?                 | Curated examples used to train the model for a particular behavior.                        |
| What is model versioning?                      | Managing model releases and supporting evaluation and rollback.                            |
| What is continued pretraining?                 | Additional language-model training on domain-specific text.                                |
| What is an embedding model?                    | A model that converts text or other data into vector representations.                      |
| Should every brand change trigger fine-tuning? | No. Prompt or RAG updates may be sufficient.                                               |
| How do you prevent stale inventory answers?    | Query the authoritative inventory service at runtime.                                      |
| How do you guarantee stock reservation?        | Use a transactional inventory reservation service.                                         |
| Can a fine-tuned model hallucinate?            | Yes. Fine-tuning does not eliminate hallucinations.                                        |

---

# 16. Final Architecture Recommendation

For the given business requirement, I would choose the following:

| Layer                 | Recommended Technology                     | Responsibility                                   |
| --------------------- | ------------------------------------------ | ------------------------------------------------ |
| Backend               | FastAPI                                    | API and orchestration                            |
| Product database      | PostgreSQL                                 | Structured product information                   |
| Inventory service     | PostgreSQL-backed service or inventory API | Live availability                                |
| Vector database       | Qdrant, pgvector, or another vector store  | Product descriptions and documentation           |
| Embedding model       | Suitable embedding model                   | Semantic retrieval                               |
| Generator             | Smaller fine-tuned LLM                     | Brand-consistent communication                   |
| Cache                 | Redis                                      | Frequently requested, safely cacheable responses |
| Background processing | Celery or another task queue               | Product indexing and model-related workflows     |
| Observability         | OpenTelemetry and an LLM tracing platform  | Latency, usage, cost, and debugging              |

### Request execution

```
1. Customer sends a product question.

2. FastAPI identifies the product and request intent.

3. Product information is retrieved using RAG.

4. Current availability and price are retrieved
   from authoritative backend services.

5. Context builder combines the results.

6. Fine-tuned model generates the response
   in the brand's voice.

7. Backend validates critical factual fields.

8. Response is returned to the customer.
```

### The most important design decision

I would keep three responsibilities separate:

- **Knowledge retrieval:** What information is relevant?
- **Business logic:** What is actually true right now?
- **Language generation:** How should we communicate that information?

This separation makes the system easier to update, test, scale, and maintain.

# 17. Interview-Ready Answer

Use this version when the interviewer expects a concise but architect-level explanation.

I would use a hybrid approach combining RAG and fine-tuning because they solve two different requirements.

**1. Fine-Tuning for Brand Voice**

I would fine-tune a cost-effective language model using curated examples of the company's approved marketing content, including product descriptions, promotional emails, social media posts, and brand communications.

The goal is to teach the model the company's tone, vocabulary, writing style, and response format.

I would evaluate the fine-tuned model against the original model to ensure that it consistently follows the brand guidelines.

However, I would not use fine-tuning to teach the model daily inventory information because that information changes frequently. Fine-tuned knowledge can become outdated and requires additional training to update.

**2. RAG for Product Knowledge**

I would implement a RAG pipeline using a vector database such as Qdrant or pgvector.

Product descriptions, specifications, features, and marketing documentation would be indexed as embeddings.

When a customer asks a question, the application retrieves relevant product information and includes it in the LLM prompt.

This allows us to update product knowledge independently of the language model.

**3. Live Inventory Through Backend APIs**

For exact inventory quantities, availability, and current pricing, I would integrate directly with the authoritative inventory and pricing services.

I would not depend on vector similarity search for exact stock information because inventory changes frequently and requires accurate structured lookups.

The backend would retrieve the current inventory information at request time.

**4. Hybrid Architecture**

My request flow would look like this:

- The customer sends a product-related question.
- FastAPI identifies the product and query intent.
- RAG retrieves relevant product descriptions and specifications.
- The inventory service retrieves current stock and pricing information.
- The backend combines the retrieved information into a structured context.
- The fine-tuned model generates a response using the brand's established voice.
- The backend validates critical factual information and returns the response.

**5. Production Considerations**

I would also implement model versioning, fine-tuning dataset evaluation, vector index versioning, inventory freshness checks, caching, token tracking, and distributed tracing.

For transactional operations such as reserving inventory or purchasing a product, I would use deterministic backend services rather than allowing the LLM to make those decisions.

**Conclusion:**

I would use fine-tuning to teach the model how to communicate, RAG to provide relevant product knowledge, and live backend APIs to supply accurate operational information.

This hybrid architecture gives us consistent brand communication without sacrificing the accuracy and freshness of business data.

**Remember this distinction for interviews:**

- Fine-tuning = Teach the model how to respond.
- RAG = Give the model relevant information.
- APIs and databases = Provide authoritative, current business facts.

This is the key architectural reasoning behind the hybrid solution.
