const axios = require('axios');
const cheerio = require('cheerio');
const { insertItem } = require('../models/database');
const { chunkItem } = require('./chunkingService');
const { generateEmbeddings } = require('./embeddingService');
const vectorStore = require('./vectorStore');
const { ValidationError } = require('../utils/errors');
const logger = require('../utils/logger');
const { URL } = require('url');

const MAX_NOTE_LENGTH = 10000;
const MAX_URL_LENGTH = 2048;
const MAX_RESPONSE_SIZE = 5 * 1024 * 1024;

const isPrivateIP = (hostname) => {
  if (!hostname || hostname === 'localhost') return true;
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)) {
    const parts = hostname.split('.').map(Number);
    if (parts[0] === 0) return true;
    if (parts[0] === 10) return true;
    if (parts[0] === 127) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] >= 224) return true;
  }
  if (hostname === '[::1]' || hostname === '::1') return true;
  if (hostname.startsWith('fc') || hostname.startsWith('fd')) return true;
  return false;
};

const validateUrlSafety = (urlString) => {
  let parsed;
  try {
    parsed = new URL(urlString);
  } catch {
    throw new ValidationError('Invalid URL format');
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new ValidationError('URL must use HTTP or HTTPS protocol');
  }

  if (isPrivateIP(parsed.hostname)) {
    throw new ValidationError('URL points to a private or restricted address');
  }

  if (urlString.length > MAX_URL_LENGTH) {
    throw new ValidationError(`URL exceeds maximum length of ${MAX_URL_LENGTH} characters`);
  }

  return parsed;
};

const fetchUrlContent = async (url) => {
  validateUrlSafety(url);
  logger.info('Fetching URL content', { url: url.substring(0, 200) });

  const response = await axios.get(url, {
    timeout: 10000,
    headers: { 'User-Agent': 'AIKnowledge/1.0' },
    maxRedirects: 3,
    maxContentLength: MAX_RESPONSE_SIZE,
    maxBodyLength: MAX_RESPONSE_SIZE,
    signal: AbortSignal.timeout(15000),
  });

  const contentType = response.headers['content-type'] || '';
  if (!contentType.includes('text/html')) {
    throw new ValidationError('URL does not point to an HTML page');
  }

  const $ = cheerio.load(response.data);
  $('script, style, noscript, iframe').remove();
  const text = $('body').text().replace(/\s+/g, ' ').trim();

  if (!text) {
    throw new ValidationError('URL page contains no readable content');
  }

  return { text, fetchedUrl: url };
};

const processItemVectors = async (item) => {
  try {
    const chunks = chunkItem(item);
    if (chunks.length === 0) return;

    logger.info('Vectorizing content', { itemId: item.id, chunkCount: chunks.length });

    const embeddings = await generateEmbeddings(chunks.map((c) => c.chunkText));

    const entries = chunks
      .map((chunk, i) => ({
        id: `item_${item.id}_chunk_${i}`,
        embedding: embeddings[i],
        metadata: {
          ...chunk.metadata,
          chunkText: chunk.chunkText,
          text: chunk.chunkText,
        },
      }))
      .filter((e) => e.embedding !== null);

    vectorStore.addVectors(entries);
  } catch (err) {
    if (err.isOperational) throw err;
    logger.error('Failed to process vectors', { itemId: item.id, error: err.message });
  }
};

const ingestNote = async (content) => {
  if (content.length > MAX_NOTE_LENGTH) {
    throw new ValidationError(`Note content exceeds maximum length of ${MAX_NOTE_LENGTH} characters`);
  }

  const metadata = JSON.stringify({
    sourceType: 'note',
    charCount: content.length,
    ingestedAt: new Date().toISOString(),
  });

  const item = insertItem('note', content, content, metadata);
  await processItemVectors(item);
  return item;
};

const ingestUrl = async (url) => {
  let fetched;
  try {
    fetched = await fetchUrlContent(url);
  } catch (err) {
    if (err.isOperational) throw err;
    throw new ValidationError(`Failed to fetch URL: ${err.message}`);
  }

  const metadata = JSON.stringify({
    sourceType: 'url',
    originalUrl: url,
    charCount: fetched.text.length,
    ingestedAt: new Date().toISOString(),
  });

  const item = insertItem('url', fetched.text, fetched.text, metadata);
  await processItemVectors(item);
  return item;
};

module.exports = { ingestNote, ingestUrl, validateUrlSafety, isPrivateIP };
