# Architecture

## Intelligent Document Search Engine

---

# 1. Architecture Overview

The system follows a layered architecture with a clear separation between:

```text
Presentation
API
Business Logic
Search
Indexing
DSA
Persistence
Infrastructure
```

High-level architecture:

```text
                         ┌─────────────────────┐
                         │    React Client     │
                         └──────────┬──────────┘
                                    │
                              HTTPS / JSON
                                    │
                                    ▼
                         ┌─────────────────────┐
                         │    API Gateway      │
                         └──────────┬──────────┘
                                    │
                 ┌──────────────────┼──────────────────┐
                 ▼                  ▼                  ▼
          Document Service    Search Service     Analytics
                 │                  │                  │
                 ▼                  ▼                  ▼
          Document Parser      Query Parser      Metrics
                 │                  │
                 ▼                  ▼
             Tokenizer        Search Engine
                 │                  │
                 ▼                  ▼
               Trie           Inverted Index
                                    │
                                    ▼
                                  Set
                                    │
                                    ▼
                             Binary Search
                                    │
                                    ▼
                              Ranking Engine
                                    │
                                    ▼
                                  Heap
                                    │
                                    ▼
                               Top-K Results
```

---

# 2. Architectural Layers

## Layer 1 — Presentation

React application.

Responsibilities:

* Search
* Autocomplete
* Results
* Document browsing
* Analytics
* Algorithm visualization

---

# Layer 2 — API

Node.js + TypeScript.

Responsibilities:

* Authentication
* Authorization
* Request validation
* Rate limiting
* API routing
* Error handling

---

# Layer 3 — Application Services

Services orchestrate business operations.

```text
DocumentService
SearchService
IndexingService
RankingService
CacheService
AnalyticsService
```

---

# Layer 4 — Search Engine

The Search Engine coordinates the DSA components.

```text
Search Query
     ↓
Query Parser
     ↓
Inverted Index
     ↓
Set Operations
     ↓
Binary Search
     ↓
Ranking
     ↓
Top-K Heap
     ↓
Results
```

---

# Layer 5 — DSA Engine

The DSA package contains pure implementations.

```text
HashMap
Trie
Heap
Priority Queue
Graph
BFS
DFS
Doubly Linked List
LRU
Set
Binary Search
Segment Tree
Sorting
```

These implementations must remain independent of infrastructure.

---

# Layer 6 — Persistence

PostgreSQL stores durable metadata.

Example:

```text
documents
users
document_versions
search_history
analytics
index_metadata
```

The in-memory search indexes are derived state and can be rebuilt.

---

# Layer 7 — Object Storage

Original files are stored separately from metadata.

Development:

```text
Local filesystem
```

Production:

```text
S3-compatible storage
```

---

# 3. Document Upload Architecture

```text
Client
  │
  ▼
POST /documents
  │
  ▼
Authentication
  │
  ▼
Authorization
  │
  ▼
File Validation
  │
  ▼
Object Storage
  │
  ▼
Document Metadata
  │
  ▼
Indexing Queue
  │
  ▼
Index Worker
  │
  ├── Parse
  ├── Tokenize
  ├── Normalize
  ├── Update Trie
  └── Update Inverted Index
  │
  ▼
READY
```

---

# 4. Search Architecture

```text
User Query
    │
    ▼
API
    │
    ▼
Authentication
    │
    ▼
LRU Cache
    │
 ┌──┴──┐
 │     │
 HIT   MISS
 │     │
 ▼     ▼
Return Search Engine
       │
       ▼
  Query Parser
       │
       ▼
  Token Normalizer
       │
       ▼
 Inverted Index
       │
       ▼
 Boolean Filtering
       │
       ▼
 Binary Search
       │
       ▼
 Candidate Documents
       │
       ▼
 Ranking Engine
       │
       ▼
 Top-K Heap
       │
       ▼
 Results
       │
       ▼
 Update Cache
```

---

# 5. Autocomplete Architecture

```text
User types:

"kube"
   │
   ▼
API
   │
   ▼
Trie
   │
   ▼
Prefix Node
   │
   ▼
DFS / child traversal
   │
   ▼
Candidate Terms
   │
   ▼
Popularity Ranking
   │
   ▼
Suggestions
```

---

# 6. Related Document Architecture

```text
Document
   │
   ▼
Graph
   │
   ├── Shared keywords
   ├── References
   ├── Links
   ├── Category
   └── Project
   │
   ▼
BFS / DFS
   │
   ▼
Related Documents
```

---

# 7. Query Cache Architecture

```text
                  Search Query
                       │
                       ▼
                    HashMap
                   /        \
               HIT            MISS
                │               │
                ▼               ▼
             Result        Search Engine
                │               │
                │               ▼
                │             Result
                │               │
                └───────┬───────┘
                        ▼
                  LRU Cache
```

The LRU implementation:

```text
HashMap
    +
Doubly Linked List
```

provides:

```text
get() → O(1)
put() → O(1)
evict() → O(1)
```

---

# 8. Index Architecture

The search engine maintains several complementary structures.

## Document Map

```text
Document ID → Metadata
```

## Trie

```text
Prefix → Terms
```

## Inverted Index

```text
Term → Posting List
```

## Document Graph

```text
Document → Related Documents
```

These indexes provide different capabilities.

---

# 9. Data Flow

```text
                Document
                    │
                    ▼
                Parser
                    │
                    ▼
                Tokenizer
                    │
                    ▼
               Normalizer
                    │
          ┌─────────┼─────────┐
          ▼         ▼         ▼
        Trie      HashMap   Inverted
                              Index
                                │
                                ▼
                           Search Query
                                │
                                ▼
                              Ranking
                                │
                                ▼
                               Heap
                                │
                                ▼
                             Results
```

---

# 10. Persistence vs In-Memory State

Persistent state:

```text
PostgreSQL
 ├── Documents
 ├── Users
 ├── Metadata
 └── Search Analytics
```

Derived state:

```text
Memory
 ├── Trie
 ├── Inverted Index
 ├── Document Graph
 └── LRU Cache
```

The system must be able to rebuild derived indexes from persistent data.

---

# 11. Failure Handling

If indexing fails:

```text
Document
   ↓
INDEXING
   ↓
ERROR
   ↓
FAILED
```

Existing indexes remain untouched.

For re-indexing:

```text
Old Index
   +
New Index
   ↓
Atomic Swap
```

This prevents partially updated search indexes from becoming visible.

---

# 12. Security Architecture

```text
                    Client
                      │
                    HTTPS
                      │
                      ▼
                Authentication
                      │
                      ▼
                Authorization
                      │
                      ▼
               Input Validation
                      │
                      ▼
                Rate Limiting
                      │
                      ▼
               Document Service
                      │
          ┌───────────┴───────────┐
          ▼                       ▼
     File Validation         Query Validation
          │                       │
          ▼                       ▼
      Safe Storage           Search Engine
```

Security controls include:

* Authentication
* RBAC
* Tenant isolation
* Input validation
* File validation
* Maximum file size
* MIME verification
* Filename sanitization
* Path traversal protection
* Rate limiting
* Query length limits
* Resource limits
* Audit logging
* Secure secrets
* TLS
* Encryption at rest

---

# 13. Performance Architecture

Performance is optimized at multiple levels.

## Algorithm Level

```text
HashMap → O(1)
Trie → O(L + K)
Binary Search → O(log N)
Heap Top-K → O(N log K)
BFS / DFS → O(V + E)
LRU → O(1)
Segment Tree → O(log N)
```

## Application Level

* Query caching
* Batch indexing
* Async processing
* Worker queues
* Connection pooling

## Infrastructure Level

* Horizontal API scaling
* Object storage
* Database indexes
* Read replicas
* Search sharding in future versions

---

# 14. Observability

The system should expose metrics for:

```text
HTTP request latency
Search latency
Indexing latency
Parser latency
Ranking latency
Cache hit ratio
Cache miss ratio
Documents indexed
Index size
Search throughput
Error rate
CPU
Memory
```

Search latency should be broken down:

```text
Total Search
 ├── Query Parsing
 ├── Index Lookup
 ├── Filtering
 ├── Ranking
 ├── Top-K
 └── Response Serialization
```

This allows bottlenecks to be identified rather than measuring only total request time.

---

# 15. Scalability Architecture

Initial:

```text
                    Node.js
                       │
          ┌────────────┼────────────┐
          ▼            ▼            ▼
       Search       Indexing     Analytics
```

Future:

```text
                     Load Balancer
                          │
             ┌────────────┼────────────┐
             ▼            ▼            ▼
          API-1         API-2        API-3
             │            │            │
             └────────────┼────────────┘
                          │
                    Search Coordinator
                          │
               ┌──────────┼──────────┐
               ▼          ▼          ▼
             Shard-1    Shard-2    Shard-3
               │          │          │
               └──────────┼──────────┘
                          ▼
                     Global Top-K
```

---

# 16. Future Semantic Search

The deterministic search engine can later be extended with embeddings.

```text
                    Query
                      │
             ┌────────┴────────┐
             ▼                 ▼
       Keyword Search     Vector Search
             │                 │
             └────────┬────────┘
                      ▼
                 Hybrid Ranking
                      │
                      ▼
                  Final Results
```

LLMs or embedding models must remain optional components.

The deterministic search system remains the authoritative fallback.

---

# 17. Architecture Principles

The system must maintain these boundaries:

```text
React
  ↓
API
  ↓
Services
  ↓
Search / Indexing
  ↓
DSA
```

The DSA layer must not depend on:

```text
React
Node HTTP
PostgreSQL
Redis
Kubernetes
Cloud providers
```

This allows every algorithm to be:

* Unit tested
* Benchmarked
* Reused
* Compared
* Visualized

---

# 18. Final System

```text
                         ┌───────────────────┐
                         │   React Frontend  │
                         └─────────┬─────────┘
                                   │
                                   ▼
                         ┌───────────────────┐
                         │   Node.js API     │
                         └─────────┬─────────┘
                                   │
          ┌────────────────────────┼────────────────────────┐
          ▼                        ▼                        ▼
     Documents                 Search                   Analytics
          │                        │                        │
          ▼                        ▼                        ▼
       Parser                  Query Parser           Segment Tree
          │                        │
          ▼                        ▼
      Tokenizer             Inverted Index
          │                        │
     ┌────┴────┐                   ▼
     ▼         ▼                  Set
   Trie     HashMap                │
     │         │                   ▼
     │         │             Binary Search
     │         │                   │
     │         └──────────┐        ▼
     │                    │    Ranking
     │                    │        │
     │                    │        ▼
     │                    │       Heap
     │                    │        │
     │                    │        ▼
     │                    │     Top-K
     │                    │
     │                    ▼
     │                 LRU Cache
     │                    │
     └──────────────┐     │
                    ▼     ▼
                   Graph
                 /      \
               BFS      DFS
                 \      /
                  ▼    ▼
              Related Docs
```

The resulting system demonstrates how **multiple DSA techniques can form the foundation of a complete, production-oriented software system** rather than existing as isolated algorithm implementations.

