const mongoose = require('mongoose');

const houseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      required: true
    },
    coordinates: {
      type: [Number],
      required: true,
      index: '2dsphere'
    },
    address: {
      street: String,
      city: String,
      state: String,
      country: String,
      zipCode: String
    }
  },
  monthlyRent: {
    type: Number,
    required: true,
    min: 0
  },
  images: [{
    url: String,
    publicId: String,
    caption: String
  }],
  owner: {
    name: String,
    contact: String,
    livesNearby: Boolean
  },
  restrictions: [{
    type: {
      type: String,
      enum: ['curfew', 'guests', 'pets', 'smoking', 'alcohol', 'cooking', 'other']
    },
    description: String,
    active: {
      type: Boolean,
      default: true
    }
  }],
  amenities: [{
    type: String,
    enum: ['water', 'electricity', 'wifi', 'parking', 'security', 'laundry', 'kitchen', 'ac']
  }],
  pros: [String],
  cons: [String],
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  totalReviews: {
    type: Number,
    default: 0
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

houseSchema.index({ location: '2dsphere' });
houseSchema.index({ monthlyRent: 1 });
houseSchema.index({ averageRating: -1 });

module.exports = mongoose.model('House', houseSchema);