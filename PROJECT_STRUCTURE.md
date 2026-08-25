# Project Structure

## Intelligent Document Search Engine

This is an npm-workspaces monorepo. Packages are dependency layers; apps are deployables.

```text
DocEngine/
├── packages/
│   ├── dsa/                 Pure DSA primitives (Layer 5). No framework or I/O dependencies.
│   │   ├── src/              HashMap, Trie, Heap, PriorityQueue, Graph, DoublyLinkedList,
│   │   │                     LruCache, binary search, posting-list set ops, SegmentTree, sorting.
│   │   └── tests/            One suite per structure — normal, empty, large, duplicate, boundary cases.
│   │
│   └── shared/               Zod schemas and types shared by the API and the web client.
│       └── src/schemas/      document, search, analytics, auth request/response contracts.
│
├── apps/
│   ├── api/                  Node.js + TypeScript + Fastify backend.
│   │   ├── src/
│   │   │   ├── config/       Environment loading and validation.
│   │   │   ├── db/            Postgres pool, migrations runner, repositories.
│   │   │   ├── domain/         Composition of DSA primitives into search/indexing/caching/analytics
│   │   │   │   ├── text/       Tokenization and normalization.
│   │   │   │   ├── parsing/    Content-type-specific text extraction (txt/md/json/csv/pdf/docx).
│   │   │   │   ├── indexing/   SearchIndex: document store + Trie + Inverted Index composition.
│   │   │   │   ├── search/     Boolean query parser, ranking, snippet extraction.
│   │   │   │   ├── graph/      Document relationship graph (BFS/DFS-backed).
│   │   │   │   ├── cache/      LRU-backed query cache.
│   │   │   │   └── analytics/  Segment-tree-backed search volume tracking.
│   │   │   ├── services/       Application services orchestrating domain + persistence.
│   │   │   ├── storage/        Object storage abstraction (local filesystem; S3-ready interface).
│   │   │   ├── routes/         Fastify route handlers, one file per resource.
│   │   │   ├── plugins/        Fastify plugins: auth (JWT), centralized error handling.
│   │   │   ├── middleware/     Request validation helpers.
│   │   │   ├── benchmark/      Naive vs. inverted-index vs. cached search benchmarks (FR-012).
│   │   │   ├── container.ts    Composition root wiring repositories into services.
│   │   │   ├── app.ts           Fastify instance construction and plugin/route registration.
│   │   │   └── server.ts        Process entry point.
│   │   ├── migrations/          SQL migrations, applied in filename order.
│   │   └── tests/               Domain-level unit tests (pure logic, no live database required).
│   │
│   └── web/                  React + TypeScript + Vite frontend.
│       └── src/
│           ├── api/           Typed fetch client and endpoint wrappers.
│           ├── components/    SearchBar, ResultsList, UploadForm, NavBar, ProtectedRoute.
│           ├── hooks/         useAuth, useDebouncedValue.
│           ├── pages/         Search, Upload, Document detail, Analytics, Login/Register.
│           └── styles/        Global stylesheet.
│
├── infra/                    Deployment-related assets beyond the per-app Dockerfiles.
├── docker-compose.yml        Postgres + API + web, for local end-to-end runs.
└── tsconfig.base.json        Shared strict TypeScript compiler configuration.
```

## Architectural boundary

The DSA layer (`packages/dsa`) must never import from `apps/api`, React, Postgres, or any
infrastructure package. Everything else composes on top of it. This keeps every algorithm
independently unit-testable and benchmarkable, per [ARCHITECTURE.md](ARCHITECTURE.md).

## Where to look for a given concern

| Concern | Location |
|---|---|
| A specific DSA implementation | `packages/dsa/src` |
| Request/response shape | `packages/shared/src/schemas` |
| How a query is parsed (AND/OR/NOT/prefix/phrase) | `apps/api/src/domain/search/query-parser.ts` |
| Ranking formula | `apps/api/src/domain/search/ranking.ts` |
| How the in-memory index is rebuilt after a restart | `apps/api/src/services/indexing.service.ts` |
| Authentication | `apps/api/src/plugins/auth.ts`, `apps/api/src/services/auth.service.ts` |
| Frontend routes | `apps/web/src/App.tsx` |
