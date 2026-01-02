const mongoose = require('mongoose');

const ratingSchema = new mongoose.Schema({
  house: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'House',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  value: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  category: {
    type: String,
    enum: ['overall', 'location', 'safety', 'cleanliness', 'owner', 'value', 'amenities'],
    default: 'overall'
  }
}, {
  timestamps: true
});

ratingSchema.index({ house: 1, user: 1, category: 1 }, { unique: true });

module.exports = mongoose.model('Rating', ratingSchema);