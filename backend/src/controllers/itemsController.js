const { ingestNote, ingestUrl } = require('../services/ingestionService');
const { getAllItems, getItemsPaginated, getItemById, deleteItemById } = require('../models/database');
const vectorStore = require('../services/vectorStore');
const { NotFoundError } = require('../utils/errors');

const ingest = async (req, res, next) => {
  try {
    const { type, content, url } = req.body;
    let item;

    if (type === 'note') {
      item = await ingestNote(content);
    } else {
      item = await ingestUrl(url);
    }

    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
};

const getItems = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
    const result = getItemsPaginated(page, limit);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

const deleteItem = (req, res, next) => {
  try {
    const { id } = req.params;
    const item = getItemById(id);
    if (!item) {
      throw new NotFoundError('Item not found');
    }

    vectorStore.removeByItemId(item.id);
    deleteItemById(item.id);

    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

module.exports = { ingest, getItems, deleteItem };
