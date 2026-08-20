const { processQuery } = require('../services/queryService');

const query = async (req, res, next) => {
  try {
    const { question } = req.body;
    const result = await processQuery(question);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

module.exports = { query };
