const { generateEmbedding } = require('./embeddingService');
const vectorStore = require('./vectorStore');
const { generateAnswer } = require('./llmService');
const { AppError } = require('../utils/errors');
const logger = require('../utils/logger');

const processQuery = async (question) => {
  if (vectorStore.size() === 0) {
    throw new AppError('No content has been ingested yet. Add notes or URLs before querying.', 400);
  }

  logger.info('Processing query', { questionLength: question.length });

  const queryEmbedding = await generateEmbedding(question);

  const results = vectorStore.search(queryEmbedding, 5);

  if (results.length === 0) {
    return {
      answer: 'No relevant content found for your question. Try rephrasing or ingesting more content.',
      sources: [],
    };
  }

  const context = results.map((r) => ({
    text: r.metadata.chunkText || r.metadata.text,
    itemId: r.metadata.itemId,
    sourceType: r.metadata.sourceType,
    sourceUrl: r.metadata.sourceUrl,
    score: r.score,
  }));

  const { answer, sources } = await generateAnswer(context, question);

  logger.info('Query processed', { sourcesFound: sources.length });

  return { answer, sources };
};

module.exports = { processQuery };
