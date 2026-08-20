const express = require('express');
const router = express.Router();
const itemsController = require('../controllers/itemsController');
const { validateIngest } = require('../middleware/validate');

router.post('/ingest', validateIngest, itemsController.ingest);
router.get('/', itemsController.getItems);
router.delete('/:id', itemsController.deleteItem);

module.exports = router;
