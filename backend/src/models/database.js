const Database = require('better-sqlite3');
const path = require('path');
const logger = require('../utils/logger');

const dbPath = path.join(__dirname, '..', '..', 'data.sqlite');
let db;

const getDb = () => {
  if (!db) {
    db = new Database(dbPath);
    db.pragma('journal_mode = WAL');
  }
  return db;
};

const closeDb = () => {
  if (db) {
    db.close();
    db = null;
    logger.info('Database connection closed');
  }
};

const initializeDatabase = async () => {
  const database = getDb();

  database.exec(`
    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      content TEXT NOT NULL,
      raw_content TEXT,
      metadata TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  logger.info('Database initialized');
};

const insertItem = (type, content, rawContent, metadata) => {
  const database = getDb();
  const stmt = database.prepare(
    'INSERT INTO items (type, content, raw_content, metadata) VALUES (?, ?, ?, ?)'
  );
  const result = stmt.run(type, content, rawContent, metadata);
  logger.info('Item inserted', { id: result.lastInsertRowid, type });
  return { id: result.lastInsertRowid, type, content, raw_content: rawContent, metadata, created_at: new Date().toISOString() };
};

const getAllItems = () => {
  const database = getDb();
  return database.prepare('SELECT * FROM items ORDER BY created_at DESC').all();
};

const getItemsPaginated = (page = 1, limit = 20) => {
  const database = getDb();
  const offset = (page - 1) * limit;
  const items = database.prepare('SELECT * FROM items ORDER BY created_at DESC LIMIT ? OFFSET ?').all(limit, offset);
  const total = database.prepare('SELECT COUNT(*) as count FROM items').get().count;
  return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
};

const getItemById = (id) => {
  const database = getDb();
  return database.prepare('SELECT * FROM items WHERE id = ?').get(id);
};

const deleteItemById = (id) => {
  const database = getDb();
  const result = database.prepare('DELETE FROM items WHERE id = ?').run(id);
  logger.info('Item deleted', { id, affected: result.changes });
  return result.changes > 0;
};

module.exports = { getDb, closeDb, initializeDatabase, insertItem, getAllItems, getItemsPaginated, getItemById, deleteItemById };
