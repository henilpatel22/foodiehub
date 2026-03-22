const Table = require('../models/Table');

// @desc    Get all tables
// @route   GET /api/tables
// @access  Public
const getTables = async (req, res) => {
  try {
    const tables = await Table.find({}).sort({ tableNumber: 1 });
    res.json(tables);
  } catch (error) {
    res.status(res.statusCode ? res.statusCode : 500).json({ message: error.message });
  }
};

// @desc    Create a table
// @route   POST /api/tables
// @access  Private/Admin
const createTable = async (req, res) => {
  try {
    const { tableNumber, capacity, isAvailable, attributes, zone, coordinates } = req.body;

    const tableExists = await Table.findOne({ tableNumber });

    if (tableExists) {
      res.status(400);
      throw new Error('Table number already exists');
    }

    const table = await Table.create({
      tableNumber,
      capacity,
      isAvailable: isAvailable !== undefined ? isAvailable : true,
      attributes,
      zone,
      coordinates,
    });

    res.status(201).json(table);
  } catch (error) {
    res.status(res.statusCode ? res.statusCode : 500).json({ message: error.message });
  }
};

// @desc    Update a table
// @route   PUT /api/tables/:id
// @access  Private/Admin
const updateTable = async (req, res) => {
  try {
    const { tableNumber, capacity, isAvailable, attributes, zone, coordinates } = req.body;

    const table = await Table.findById(req.params.id);

    if (table) {
      table.tableNumber = tableNumber || table.tableNumber;
      table.capacity = capacity || table.capacity;
      table.isAvailable = isAvailable !== undefined ? isAvailable : table.isAvailable;
      table.attributes = attributes || table.attributes;
      table.zone = zone || table.zone;
      table.coordinates = coordinates || table.coordinates;

      const updatedTable = await table.save();
      res.json(updatedTable);
    } else {
      res.status(404);
      throw new Error('Table not found');
    }
  } catch (error) {
    res.status(res.statusCode ? res.statusCode : 500).json({ message: error.message });
  }
};

// @desc    Delete a table
// @route   DELETE /api/tables/:id
// @access  Private/Admin
const deleteTable = async (req, res) => {
  try {
    const table = await Table.findById(req.params.id);

    if (table) {
      await table.deleteOne();
      res.json({ message: 'Table removed' });
    } else {
      res.status(404);
      throw new Error('Table not found');
    }
  } catch (error) {
    res.status(res.statusCode ? res.statusCode : 500).json({ message: error.message });
  }
};

module.exports = {
  getTables,
  createTable,
  updateTable,
  deleteTable,
};
