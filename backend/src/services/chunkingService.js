const DEFAULT_CHUNK_SIZE = 500;
const DEFAULT_OVERLAP = 50;

const chunkText = (text, chunkSize = DEFAULT_CHUNK_SIZE, overlap = DEFAULT_OVERLAP) => {
  if (!text || typeof text !== 'string') return [];
  if (text.length <= chunkSize) return [text];

  const words = text.split(/\s+/);
  const chunks = [];
  let start = 0;

  while (start < words.length) {
    const end = Math.min(start + chunkSize, words.length);
    chunks.push(words.slice(start, end).join(' '));
    if (end === words.length) break;
    start += chunkSize - overlap;
  }

  return chunks;
};

const chunkItem = (item) => {
  const text = item.content || item.raw_content || '';
  if (!text.trim()) return [];

  let metadata;
  try {
    metadata = JSON.parse(item.metadata || '{}');
  } catch {
    metadata = {};
  }

  const chunks = chunkText(text);

  return chunks.map((chunk, index) => ({
    chunkText: chunk,
    metadata: {
      itemId: item.id,
      chunkIndex: index,
      sourceType: metadata.sourceType || 'unknown',
      totalChunks: chunks.length,
      sourceUrl: metadata.originalUrl || null,
      ingestedAt: metadata.ingestedAt || new Date().toISOString(),
    },
  }));
};

module.exports = { chunkText, chunkItem };
