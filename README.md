Intelligent Document Search Engine

A high-performance, DSA-driven document search engine built with Node.js + TypeScript + React.

The project demonstrates how fundamental Data Structures and Algorithms can be combined to solve a real-world search problem rather than being implemented as isolated examples.

The system supports document ingestion, indexing, full-text search, autocomplete, Boolean queries, result ranking, Top-K retrieval, related-document discovery, query caching, analytics, benchmarking, and algorithm visualization.

## Getting Started

Prerequisites: Node.js 20+, Docker (for Postgres).

```bash
npm install

# start Postgres
docker compose up -d postgres

# apply migrations
cp apps/api/.env.example apps/api/.env
npm run migrate --workspace apps/api

# run the API and web app
npm run dev:api
npm run dev:web
```

The API listens on `http://localhost:4000`, the web app on `http://localhost:5173`.

Other useful commands:

```bash
npm test                              # run all test suites
npm run typecheck                     # typecheck every workspace
npm run lint                          # lint every workspace
npm run benchmark --workspace apps/api  # naive vs. inverted-index vs. cached search benchmark
docker compose up --build             # run the full stack (Postgres + API + web) in containers
```

See [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) for the repository layout.

1. Project Vision

The goal is to build a search engine from the ground up where the core search functionality is powered by custom DSA implementations.

Instead of relying entirely on Elasticsearch, PostgreSQL Full-Text Search, or other search engines, this project implements the core algorithms internally.

The central idea is:

Every DSA must solve a real problem inside the system.

For example:

Problem	Solution
Fast document lookup	HashMap
Autocomplete	Trie
Full-text search	Inverted Index
AND / OR / NOT queries	Set
Fast posting-list lookup	Binary Search
Top-K results	Heap
Task prioritization	Priority Queue
Related documents	Graph
Graph traversal	BFS / DFS
Fast repeated queries	LRU Cache
O(1) LRU operations	HashMap + Doubly Linked List
Range analytics	Segment Tree
Result ordering	Sorting
2. Problem Statement

A naive search engine can search documents like this:

Query
  ↓
Scan Document 1
  ↓
Scan Document 2
  ↓
Scan Document 3
  ↓
...
  ↓
Return Results

For a large document collection, this approach becomes expensive.

This project instead builds an index:

Documents
    ↓
Tokenizer
    ↓
Indexer
    ↓
┌──────────────┬──────────────┬───────────────┐
│    HashMap   │     Trie     │ Inverted Index│
└──────────────┴──────────────┴───────────────┘
                       ↓
                 Search Engine
                       ↓
              Filtering + Ranking
                       ↓
                    Heap
                       ↓
                  Top-K Results
3. Core Features
Document Management
Upload documents
Parse supported document formats
Extract text and metadata
Store document metadata
Delete documents
Re-index documents
Document version tracking
Search
Single-word search
Multi-word search
Phrase search
AND queries
OR queries
NOT queries
Prefix search
Metadata filtering
Ranked results
Top-K retrieval
Autocomplete

Trie-based prefix matching:

kub
 ├── kubernetes
 ├── kubernetes scheduler
 ├── kubernetes cluster
 └── kubectl
Related Documents

Documents are represented as a graph based on relationships such as:

Shared keywords
References
Links
Same category
Same project
Similar metadata

Traversal is performed using BFS and DFS.

Query Cache

Frequently executed queries are cached using an LRU cache.

HashMap
    +
Doubly Linked List
    ↓
O(1) Cache Operations
Analytics

Track:

Search volume
Search latency
Cache hit ratio
Cache miss ratio
Most searched queries
Index size
Documents indexed
Search result counts
4. DSA Coverage
HashMap

Used for:

Document lookup
Metadata lookup
Word statistics
Index management
LRU cache

Expected average complexity:

Lookup   O(1)
Insert   O(1)
Delete   O(1)
Trie

Used for:

Autocomplete
Prefix search
Search suggestions

Complexity:

O(L + K)

where L is query length and K is returned suggestions.

Inverted Index

Core search structure:

"kubernetes" → [1, 2, 5, 9]
"scheduler"  → [1, 5, 7]

This avoids scanning every document.

Set

Used for:

AND
OR
NOT
Heap

Used for Top-K ranking.

Instead of sorting all results:

O(N log N)

maintain a heap of size K:

O(N log K)
Priority Queue

Used for:

Indexing jobs
Search tasks
Background processing
High-priority operations
Graph

Used to model document relationships.

BFS / DFS

Used for:

Related documents
Relationship traversal
Dependency exploration
Connected components
Doubly Linked List

Used as the ordering structure for the LRU cache.

LRU Cache

Implemented using:

HashMap + Doubly Linked List

with O(1) average cache operations.

Binary Search

Used for sorted posting lists.

Segment Tree

Used for range-based analytics.

Sorting

Used for ranking when a full sort is appropriate.

5. Technology Stack
Backend
Node.js
TypeScript
Fastify
Zod
Vitest
Frontend
React
TypeScript
Vite
Recharts
React Flow
Database
PostgreSQL
Storage
Local filesystem for development
S3-compatible object storage for production
Infrastructure
Docker
Docker Compose
Observability
Prometheus
Structured logging
OpenTelemetry
6. High-Level Architecture
                    React Web Application
                             │
                             ▼
                      Node.js API Layer
                             │
             ┌───────────────┼───────────────┐
             ▼               ▼               ▼
       Document Service  Search Service  Analytics
             │               │               │
             ▼               ▼               ▼
         Document         Query Parser   Segment Tree
          Parser                │
             │                  ▼
             ▼            Inverted Index
            Trie                │
                                ▼
                              Sets
                                │
                                ▼
                          Ranking Engine
                                │
                                ▼
                               Heap
                                │
                                ▼
                           Top-K Results
7. Performance Goals

Initial targets:

Operation	Target
Document lookup	O(1) average
Trie prefix lookup	O(L + K)
Cache lookup	O(1) average
Posting-list lookup	O(log N)
Top-K ranking	O(N log K)
BFS / DFS	O(V + E)
Range query	O(log N)

Actual latency targets should be established through benchmark testing rather than assumed.

8. Security

The system must implement:

Authentication
Authorization
Input validation
File type validation
File size limits
Path traversal protection
Malicious document handling
Query sanitization
Rate limiting
API abuse protection
Secure document access
Encryption in transit
Encryption at rest
Audit logging
Secret management
Resource limits

The search engine must never execute uploaded document content as code.

9. Development Phases
Phase 1

Core DSA implementations.

Phase 2

Document parsing and indexing.

Phase 3

Search engine.

Phase 4

Ranking and Top-K.

Phase 5

LRU cache.

Phase 6

Document graph and related documents.

Phase 7

Analytics.

Phase 8

React dashboard.

Phase 9

Performance benchmarking.

Phase 10

Security hardening and production deployment.

10. Engineering Principle

The system should prioritize:

Correctness
    ↓
Algorithmic efficiency
    ↓
Performance
    ↓
Security
    ↓
Scalability
    ↓
Developer experience

AI/LLM functionality may be added later for optional semantic features or explanations, but deterministic search and ranking remain the authoritative system behavior.

11. Project Status

Status: Architecture / Initial Implementation

The project is intended to evolve from a single-node DSA-driven search engine into an optionally distributed search platform.

12. Repository Documentation
README.md
PRD.md
DESIGN.md
PROJECT_STRUCTURE.md
ARCHITECTURE.md

Each document covers a different aspect of the system.
