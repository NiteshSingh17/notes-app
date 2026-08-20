const OpenAI = require('openai');
const { AppError } = require('../utils/errors');
const logger = require('../utils/logger');
const crypto = require('crypto');

let client = null;
const MAX_CACHE_SIZE = 1000;
const embeddingCache = new Map();

const evictOldest = () => {
  const firstKey = embeddingCache.keys().next().value;
  if (firstKey) embeddingCache.delete(firstKey);
};

const cacheGet = (key) => {
  if (embeddingCache.has(key)) {
    const value = embeddingCache.get(key);
    embeddingCache.delete(key);
    embeddingCache.set(key, value);
    return value;
  }
  return undefined;
};

const cacheSet = (key, value) => {
  if (embeddingCache.size >= MAX_CACHE_SIZE) {
    evictOldest();
  }
  embeddingCache.set(key, value);
};

const getClient = () => {
  if (!client) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey || apiKey === 'your_openai_api_key_here') {
      throw new AppError('OpenAI API key not configured. Set OPENAI_API_KEY in .env', 503);
    }
    const options = { apiKey, timeout: 30000 };
    if (process.env.OPENAI_BASE_URL) {
      options.baseURL = process.env.OPENAI_BASE_URL;
    }
    client = new OpenAI(options);
  }
  return client;
};

const getCacheKey = (text) => crypto.createHash('md5').update(text.trim()).digest('hex');

const generateEmbedding = async (text) => {
  if (!text || !text.trim()) {
    throw new AppError('Cannot generate embedding for empty text', 400);
  }

  const cacheKey = getCacheKey(text);
  const cached = cacheGet(cacheKey);
  if (cached) return cached;

  const openai = getClient();
  const response = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: text.trim(),
  });

  const embedding = response.data[0].embedding;
  cacheSet(cacheKey, embedding);
  return embedding;
};

const generateEmbeddings = async (texts) => {
  if (!Array.isArray(texts) || texts.length === 0) return [];

  const openai = getClient();
  const results = [];

  for (const text of texts) {
    if (!text || !text.trim()) {
      results.push(null);
      continue;
    }

    const cacheKey = getCacheKey(text);
    const cached = cacheGet(cacheKey);
    if (cached) {
      results.push(cached);
      continue;
    }

    try {
      const response = await openai.embeddings.create({
        model: 'text-embedding-3-small',
        input: text.trim(),
      });
      const embedding = response.data[0].embedding;
      cacheSet(cacheKey, embedding);
      results.push(embedding);
    } catch (err) {
      if (err.status === 429) {
        logger.warn('Rate limited on embedding, retrying after delay');
        await new Promise((resolve) => setTimeout(resolve, 1000));
        try {
          const retry = await openai.embeddings.create({
            model: 'text-embedding-3-small',
            input: text.trim(),
          });
          const embedding = retry.data[0].embedding;
          cacheSet(cacheKey, embedding);
          results.push(embedding);
        } catch (retryErr) {
          logger.error('Embedding retry failed', { error: retryErr.message });
          results.push(null);
        }
      } else {
        throw err;
      }
    }

    if (texts.length > 1) {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }

  return results;
};

const cacheSize = () => embeddingCache.size;

module.exports = { generateEmbedding, generateEmbeddings, cacheSize };
