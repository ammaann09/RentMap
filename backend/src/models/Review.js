const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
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
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  content: {
    type: String,
    required: true,
    trim: true,
    maxlength: 2000
  },
  pros: [String],
  cons: [String],
  issues: [{
    type: String,
    enum: ['deposit', 'owner_behavior', 'utilities', 'neighbors', 'maintenance', 'security', 'hygiene', 'other']
  }],
  ownerResponse: {
    content: String,
    respondedAt: Date
  },
  isVerifiedResident: {
    type: Boolean,
    default: false
  },
  helpfulCount: {
    type: Number,
    default: 0
  },
  reportCount: {
    type: Number,
    default: 0
  },
  isFlagged: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['active', 'pending', 'removed', 'flagged'],
    default: 'active'
  },
  residencyPeriod: {
    from: Date,
    to: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

reviewSchema.index({ house: 1, user: 1 }, { unique: true });
reviewSchema.index({ house: 1, rating: 1 });
reviewSchema.index({ createdAt: -1 });

reviewSchema.post('save', async function() {
  const House = mongoose.model('House');
  const reviews = await this.constructor.find({ 
    house: this.house, 
    status: 'active' 
  });
  
  const averageRating = reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length;
  
  await House.findByIdAndUpdate(this.house, {
    averageRating: Math.round(averageRating * 10) / 10,
    totalReviews: reviews.length
  });
});

module.exports = mongoose.model('Review', reviewSchema);