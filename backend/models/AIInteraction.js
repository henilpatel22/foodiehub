const mongoose = require('mongoose');

const aiInteractionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    query: {
      type: String,
      required: true,
    },
    response: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['chat', 'recommendation', 'search', 'prediction'],
      required: true,
    },
    metadata: {
      type: Object, // Store any additional data like recommended items, predicted values, etc.
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('AIInteraction', aiInteractionSchema);
