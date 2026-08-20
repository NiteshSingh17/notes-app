const MAX_VECTORS = 10000;
const vectors = new Map();
const itemChunks = new Map();

const cosineSimilarity = (a, b) => {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denominator = Math.sqrt(normA) * Math.sqrt(normB);
  if (denominator === 0) return 0;
  return dot / denominator;
};

const evictOldest = (count) => {
  let evicted = 0;
  for (const [id] of vectors) {
    if (evicted >= count) break;
    const meta = vectors.get(id)?.metadata;
    if (meta) {
      const chunkIds = itemChunks.get(meta.itemId);
      if (chunkIds) {
        chunkIds.delete(id);
        if (chunkIds.size === 0) itemChunks.delete(meta.itemId);
      }
    }
    vectors.delete(id);
    evicted++;
  }
};

const addVectors = (entries) => {
  if (vectors.size + entries.length > MAX_VECTORS) {
    const overflow = vectors.size + entries.length - MAX_VECTORS;
    evictOldest(overflow);
  }

  for (const { id, embedding, metadata } of entries) {
    vectors.set(id, { embedding, metadata });

    const itemId = metadata.itemId;
    if (!itemChunks.has(itemId)) {
      itemChunks.set(itemId, new Set());
    }
    itemChunks.get(itemId).add(id);
  }
};

const search = (queryEmbedding, topK = 5) => {
  const results = [];

  for (const [id, { embedding, metadata }] of vectors) {
    const score = cosineSimilarity(queryEmbedding, embedding);
    results.push({ id, score, metadata });
  }

  results.sort((a, b) => b.score - a.score);
  return results.slice(0, topK);
};

const removeByItemId = (itemId) => {
  const chunkIds = itemChunks.get(itemId);
  if (!chunkIds) return 0;

  let removed = 0;
  for (const id of chunkIds) {
    if (vectors.delete(id)) removed++;
  }
  itemChunks.delete(itemId);
  return removed;
};

const size = () => vectors.size;

module.exports = { addVectors, search, removeByItemId, size };
