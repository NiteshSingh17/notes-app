const express = require('express');
const router = express.Router();
const queryController = require('../controllers/queryController');
const { validateQuery } = require('../middleware/validate');

router.post('/', validateQuery, queryController.query);

module.exports = router;