# AI Knowledge

A RAG (Retrieval-Augmented Generation) web app that lets you save notes and URLs, then ask questions over your content using AI.

## Setup

### Prerequisites
- Node.js 18+
- OpenAI API key

### Backend
```bash
cd backend
npm install
cp .env.example .env   # add your OPENAI_API_KEY
npm start              # runs on http://localhost:3001
```

### Frontend
```bash
cd frontend
npm install
npm run dev            # runs on http://localhost:5173
```

## API

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/items/ingest` | Add a note or URL |
| `GET` | `/api/items` | List saved items (supports `?page=&limit=`) |
| `DELETE` | `/api/items/:id` | Delete an item |
| `POST` | `/api/query` | Ask a question over saved content |
| `GET` | `/health` | Health check |

### POST /api/items/ingest
```json
{ "type": "note", "content": "Your note text" }
{ "type": "url", "url": "https://example.com" }
```

### POST /api/query
```json
{ "question": "What is RAG?" }
```
Response:
```json
{ "answer": "...", "sources": [{ "itemId": 1, "sourceType": "note", "chunkPreview": "..." }] }
```

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `PORT` | No | `3001` | Backend server port |
| `OPENAI_API_KEY` | Yes | — | OpenAI API key for embeddings + LLM |
| `LOG_LEVEL` | No | `info` | Winston log level |

## Architecture

```
frontend (React + Vite + Tailwind)
    ↓ proxy /api
backend (Express + SQLite)
    ↓
    ├── ingestionService → chunkingService → embeddingService → vectorStore
    └── queryService → embeddingService → vectorStore → llmService
```

## How It Works

1. **Ingest**: You add a note or URL. The backend fetches/cleans the content, chunks it into ~500-word segments with 50-word overlap, generates OpenAI embeddings, and stores vectors in memory.

2. **Query**: You ask a question. The backend embeds it, finds the top 5 most similar chunks via cosine similarity, passes them as context to GPT-4o-mini, and returns the answer with cited sources.

3. **Delete**: Removing an item cleans up both the database record and its associated vectors.


# Design Decisions & Tradeoffs

## Chunking Strategy

**Choice:** Fixed-size word-boundary chunking — 500 words with 50-word overlap.

**Why:**
- Simple to implement and reason about
- Word-boundary aware (never breaks mid-word)
- 500 words (~3500 chars) fits well within OpenAI's embedding context window
- 50-word overlap prevents losing context at chunk boundaries

**Tradeoffs:**
- Does not respect document structure (paragraphs, sections) — a semantic chunker would be better for structured content
- Fixed size means short documents get one chunk, long documents get many — adaptive sizing based on content type would improve relevance
- Overlap adds ~10% token cost but meaningfully improves retrieval at boundaries

**What breaks at scale:**
- In-memory vector store means vectors are lost on restart
- Linear cosine similarity search is O(n) per query — at 100k+ chunks this becomes slow
- No deduplication — re-ingesting the same content doubles vectors

**Production changes:**
- Use a dedicated vector database (Pinecone, Weaviate, pgvector)
- Switch to semantic chunking (split on paragraph/section boundaries)
- Add embedding deduplication via content hashing
- Batch embedding API calls for efficiency

## Vector Store

**Choice:** In-memory JavaScript Map with cosine similarity.

**Why:**
- Zero external dependencies
- Instant lookups for small datasets
- Sufficient for single-user, single-server use case
- Easy to implement and debug

**Tradeoffs:**
- No persistence — vectors lost on server restart (must re-ingest)
- No indexing — linear scan for every query
- Memory bound — limited by available RAM
- No multi-server support

**Production changes:**
- Use SQLite with pgvector extension for persistence
- Or a managed vector service (Pinecone, Weaviate)
- Add approximate nearest neighbor (ANN) indexing for speed
- Implement vector TTL and cleanup

## LLM Choice

**Choice:** GPT-4o-mini for answer generation, text-embedding-3-small for embeddings.

**Why:**
- GPT-4o-mini is cost-effective for RAG answers
- text-embedding-3-small offers good performance at low cost
- Both are well-tested OpenAI models

**Tradeoffs:**
- Vendor lock-in to OpenAI
- API costs scale with usage
- Latency depends on OpenAI's infrastructure
- No fallback if API is down

**Production changes:**
- Add model fallback (try GPT-4o-mini, fall back to GPT-3.5-turbo)
- Consider local embeddings (Sentence Transformers) to reduce API calls
- Add response caching for repeated questions
- Implement streaming for better UX on long answers
