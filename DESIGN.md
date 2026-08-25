# System Design Document

## Intelligent Document Search Engine

---

# 1. Design Principles

The system follows these principles:

### DSA First

Core search operations must use explicit DSA implementations.

### Deterministic Core

The same input should produce the same search result ordering when system state is unchanged.

### Separation of Concerns

Document parsing, indexing, searching, ranking, caching, and analytics must remain independent modules.

### Observable Algorithms

Performance of individual algorithms must be measurable.

### Secure by Default

Uploaded files and search queries must be treated as untrusted input.

---

# 2. Core Components

```text
API Layer
    ↓
Document Service
    ↓
Indexing Service
    ↓
Search Service
    ↓
Ranking Service
    ↓
Cache
    ↓
Analytics
```

---

# 3. Document Lifecycle

```text
Upload
  ↓
Validate
  ↓
Store
  ↓
Parse
  ↓
Extract Text
  ↓
Tokenize
  ↓
Normalize
  ↓
Index
  ↓
Ready
```

Failure:

```text
Indexing Failed
      ↓
Mark document FAILED
      ↓
Preserve previous index
      ↓
Retry
```

---

# 4. Tokenization

Input:

```text
"Kubernetes Scheduler optimizes cluster resources."
```

Output:

```text
[
  "kubernetes",
  "scheduler",
  "optimizes",
  "cluster",
  "resources"
]
```

Normalization includes:

* Lowercase conversion
* Punctuation removal
* Whitespace normalization
* Optional stop-word removal
* Optional stemming

---

# 5. Index Design

## Document Store

```text
Map<DocumentId, DocumentMetadata>
```

## Trie

```text
Trie<string>
```

## Inverted Index

```text
Map<Term, PostingList>
```

Example:

```text
scheduler → [1, 5, 7, 12]
```

Posting lists should remain sorted.

---

# 6. Search Algorithm

Input:

```text
kubernetes scheduler
```

Processing:

```text
Query
 ↓
Tokenize
 ↓
Normalize
 ↓
Lookup posting lists
 ↓
Boolean filtering
 ↓
Binary search/intersection
 ↓
Candidate documents
 ↓
Calculate score
 ↓
Top-K Heap
 ↓
Results
```

---

# 7. Posting List Intersection

For:

```text
A = [1, 5, 8, 20]
B = [1, 5, 10, 20]
```

AND:

```text
A ∩ B
```

produces:

```text
[1, 5, 20]
```

For large sorted posting lists, a two-pointer intersection algorithm can be used.

---

# 8. Ranking

The initial score:

```text
score =
    keywordRelevance * 0.40
  + frequencyScore * 0.20
  + freshnessScore * 0.15
  + popularityScore * 0.15
  + metadataScore * 0.10
```

Weights must be configurable.

The ranking function must not depend on an LLM.

---

# 9. Top-K Design

Given:

```text
N = candidate documents
K = requested results
```

Use a Min Heap of size K.

Algorithm:

```text
for each candidate:
    calculate score

    if heap.size < K:
        push(candidate)

    else if candidate.score > heap.min.score:
        pop()
        push(candidate)
```

Complexity:

```text
O(N log K)
```

---

# 10. Autocomplete Design

Trie stores prefixes.

Example:

```text
k
└── u
    └── b
        └── e
            └── r
                └── n
                    └── e
                        └── t
                            └── e
```

Each terminal node may maintain:

```text
Term
Frequency
Popularity
```

Suggestions can be ranked using frequency.

---

# 11. Graph Design

Represent document relationships using adjacency lists.

```text
Map<DocumentId, Set<DocumentId>>
```

Example:

```text
Doc1 → Doc2, Doc3
Doc2 → Doc1, Doc4
Doc3 → Doc1
Doc4 → Doc2
```

BFS is used for shallow related-document discovery.

DFS can be used for deep exploration.

---

# 12. LRU Cache Design

The cache consists of:

```text
HashMap
+
Doubly Linked List
```

HashMap:

```text
Query → Node
```

Linked List:

```text
HEAD ⇄ Most Recent ⇄ ... ⇄ Least Recent ⇄ TAIL
```

Operations:

```text
get() → O(1)
put() → O(1)
eviction → O(1)
```

---

# 13. Segment Tree Design

Analytics data:

```text
timestamp → search count
```

Segment Tree supports:

```text
Range Sum
Range Minimum
Range Maximum
```

Example:

```text
GET /analytics/searches?from=10:00&to=11:00
```

The query can be served through a range query.

---

# 14. Error Handling

Errors must be categorized.

```text
400 → Invalid request
401 → Unauthenticated
403 → Unauthorized
404 → Resource not found
413 → File too large
415 → Unsupported file type
429 → Rate limited
500 → Internal error
```

The API should return a consistent response format.

---

# 15. Consistency

Document state:

```text
UPLOADING
INDEXING
READY
FAILED
DELETING
DELETED
```

Only `READY` documents should be returned by search.

---

# 16. Concurrency

Indexing should be asynchronous.

```text
Upload
  ↓
Create document
  ↓
Queue indexing job
  ↓
Return response
  ↓
Worker indexes document
```

Priority Queue determines processing order.

---

# 17. Testing Design

Testing layers:

```text
Unit
 ↓
DSA correctness
 ↓
Service tests
 ↓
Integration tests
 ↓
API tests
 ↓
Benchmark tests
 ↓
Load tests
```

Every DSA implementation must have:

* Normal cases
* Empty input
* Large input
* Duplicate input
* Boundary conditions
* Invalid input where applicable

---

# 18. Security Design

Security controls exist at every layer:

```text
Client
 ↓
Authentication
 ↓
Authorization
 ↓
Input Validation
 ↓
API Rate Limiting
 ↓
Document Validation
 ↓
Parser Isolation
 ↓
Indexing
 ↓
Storage
```

Uploaded files must never be trusted.

---

# 19. Performance Design

Performance must be measured at:

```text
Upload
Parsing
Indexing
Search
Ranking
Caching
Database
API
Frontend
```

Important metrics:

```text
p50
p95
p99
Throughput
CPU
Memory
Cache hit rate
Index size
```

---

# 20. Design Evolution

### Version 1

Single Node.js instance.

### Version 2

Background indexing workers.

### Version 3

Redis cache.

### Version 4

Distributed indexing.

### Version 5

Search shards.

```text
Query Coordinator
      │
 ┌────┼────┐
 ▼    ▼    ▼
S1   S2    S3
 │    │    │
 └────┼────┘
      ▼
 Global Top-K
```

