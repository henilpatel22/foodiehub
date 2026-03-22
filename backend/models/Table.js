const mongoose = require('mongoose');

const tableSchema = mongoose.Schema(
  {
    tableNumber: {
      type: Number,
      required: true,
      unique: true,
    },
    capacity: {
      type: Number,
      required: true,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    attributes: [String], // e.g., ['window', 'quiet', 'booth', 'romantic']
    zone: {
      type: String, // e.g., 'Main Hall', 'Patio', 'VIP'
      default: 'Main Hall',
    },
    coordinates: {
      x: Number, // For floor plan mapping
      y: Number,
    }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Table', tableSchema);
