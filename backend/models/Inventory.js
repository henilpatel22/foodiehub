const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add an item name'],
      trim: true,
    },
    quantity: {
      type: Number,
      required: [true, 'Please add quantity'],
      default: 0,
    },
    unit: {
      type: String,
      required: [true, 'Please add unit (e.g., kg, liters, dozen)'],
    },
    minThreshold: {
      type: Number,
      required: [true, 'Please add minimum threshold for alerts'],
      default: 5,
    },
    category: {
      type: String,
      enum: ['vegetables', 'meat', 'dairy', 'spices', 'beverages', 'others'],
      default: 'others',
    },
    lastUpdatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Inventory', inventorySchema);
