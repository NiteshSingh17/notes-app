const validateIngest = (req, res, next) => {
  const { type, content, url } = req.body;

  if (!type) {
    return res.status(400).json({ error: 'Type is required' });
  }

  if (!['note', 'url'].includes(type)) {
    return res.status(400).json({ error: 'Type must be note or url' });
  }

  if (type === 'note') {
    if (!content) {
      return res.status(400).json({ error: 'Content is required for notes' });
    }
    if (typeof content !== 'string') {
      return res.status(400).json({ error: 'Content must be a string' });
    }
    if (content.trim().length === 0) {
      return res.status(400).json({ error: 'Content cannot be empty' });
    }
    if (content.length > 10000) {
      return res.status(400).json({ error: 'Note content exceeds maximum length of 10000 characters' });
    }
  }

  if (type === 'url') {
    if (!url) {
      return res.status(400).json({ error: 'URL is required for url type' });
    }
    if (typeof url !== 'string') {
      return res.status(400).json({ error: 'URL must be a string' });
    }
    try {
      const parsed = new URL(url);
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        return res.status(400).json({ error: 'URL must use HTTP or HTTPS protocol' });
      }
    } catch {
      return res.status(400).json({ error: 'Invalid URL format' });
    }
  }

  next();
};

const validateQuery = (req, res, next) => {
  const { question } = req.body;

  if (!question) {
    return res.status(400).json({ error: 'Question is required' });
  }

  if (typeof question !== 'string') {
    return res.status(400).json({ error: 'Question must be a string' });
  }

  if (question.trim().length === 0) {
    return res.status(400).json({ error: 'Question cannot be empty' });
  }

  if (question.length > 1000) {
    return res.status(400).json({ error: 'Question exceeds maximum length of 1000 characters' });
  }

  next();
};

module.exports = { validateIngest, validateQuery };
