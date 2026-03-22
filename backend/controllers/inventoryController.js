const Inventory = require('../models/Inventory');

// @desc    Get all inventory items
// @route   GET /api/inventory
// @access  Private/Staff
const getInventory = async (req, res) => {
  try {
    const inventory = await Inventory.find({}).populate('lastUpdatedBy', 'name');
    res.json(inventory);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update inventory item
// @route   PUT /api/inventory/:id
// @access  Private/Staff
const updateInventoryItem = async (req, res) => {
  try {
    const { quantity, unit, minThreshold } = req.body;
    const item = await Inventory.findById(req.params.id);

    if (item) {
      item.quantity = quantity !== undefined ? quantity : item.quantity;
      item.unit = unit || item.unit;
      item.minThreshold = minThreshold !== undefined ? minThreshold : item.minThreshold;
      item.lastUpdatedBy = req.user._id;

      const updatedItem = await item.save();
      res.json(updatedItem);
    } else {
      res.status(404).json({ message: 'Inventory item not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add new inventory item
// @route   POST /api/inventory
// @access  Private/Admin
const addInventoryItem = async (req, res) => {
  try {
    const { name, quantity, unit, minThreshold, category } = req.body;
    const item = new Inventory({
      name,
      quantity,
      unit,
      minThreshold,
      category,
      lastUpdatedBy: req.user._id,
    });

    const createdItem = await item.save();
    res.status(201).json(createdItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getInventory,
  updateInventoryItem,
  addInventoryItem,
};
