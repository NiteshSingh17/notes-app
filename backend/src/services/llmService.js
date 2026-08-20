const OpenAI = require('openai');
const { AppError } = require('../utils/errors');

let client = null;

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

const SYSTEM_PROMPT = `You are a helpful assistant that answers questions based on provided context.
Always base your answer on the context provided. If the context does not contain enough information
to answer the question, say so clearly. When you reference specific parts of the context,
mention the source reference numbers provided. Be concise and accurate.`;

const buildUserPrompt = (context, question) => {
  const contextBlock = context
    .map((item, i) => `[${i + 1}] (${item.sourceType}${item.sourceUrl ? ': ' + item.sourceUrl : ''})\n${item.text}`)
    .join('\n\n');

  return `Context:\n${contextBlock}\n\nQuestion: ${question}\n\nAnswer based on the context above. Reference sources using [1], [2], etc.`;
};

const generateAnswer = async (context, question) => {
  if (!context || context.length === 0) {
    return {
      answer: 'No relevant information found in your saved content to answer this question.',
      sources: [],
    };
  }

  const openai = getClient();
  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: buildUserPrompt(context, question) },
    ],
    temperature: 0.3,
    max_tokens: 1000,
  });

  const answer = response.choices[0].message.content;
  const sources = context.map((item) => ({
    itemId: item.itemId,
    sourceType: item.sourceType,
    sourceUrl: item.sourceUrl || null,
    chunkPreview: item.text.substring(0, 200) + (item.text.length > 200 ? '...' : ''),
    score: item.score,
  }));

  return { answer, sources };
};

module.exports = { generateAnswer };
