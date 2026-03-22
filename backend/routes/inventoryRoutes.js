const express = require('express');
const router = express.Router();
const {
  getInventory,
  updateInventoryItem,
  addInventoryItem,
} = require('../controllers/inventoryController');
const { protect, staff, admin } = require('../middleware/authMiddleware');

router.get('/', protect, staff, getInventory);
router.post('/', protect, admin, addInventoryItem);
router.put('/:id', protect, staff, updateInventoryItem);

module.exports = router;
