const Review = require('../models/Review');
const House = require('../models/House');

exports.createReview = async (req, res) => {
  try {
    const { houseId } = req.params;
    const reviewData = req.body;
    
    // Check if user already reviewed this house
    const existingReview = await Review.findOne({
      house: houseId,
      user: req.user._id
    });
    
    if (existingReview) {
      return res.status(400).json({ 
        error: 'You have already reviewed this property' 
      });
    }
    
    // Verify residency (simplified - in production would require verification)
    const house = await House.findById(houseId);
    if (!house) {
      return res.status(404).json({ error: 'House not found' });
    }
    
    // Check if user has this in previous residences
    const hasResidency = req.user.previousResidences.some(
      residence => residence.house.toString() === houseId && residence.verified
    );
    
    if (!hasResidency) {
      reviewData.isVerifiedResident = false;
    } else {
      reviewData.isVerifiedResident = true;
    }
    
    const review = new Review({
      ...reviewData,
      house: houseId,
      user: req.user._id
    });
    
    await review.save();
    
    res.status(201).json(review);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create review' });
  }
};

exports.getReviews = async (req, res) => {
  try {
    const { houseId } = req.params;
    const { sort = 'createdAt', order = 'desc', verifiedOnly } = req.query;
    
    const query = { house: houseId, status: 'active' };
    
    if (verifiedOnly === 'true') {
      query.isVerifiedResident = true;
    }
    
    const sortOrder = order === 'desc' ? -1 : 1;
    const reviews = await Review.find(query)
      .populate('user', 'username')
      .sort({ [sort]: sortOrder });
    
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
};

exports.updateReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    
    const review = await Review.findOne({
      _id: reviewId,
      user: req.user._id
    });
    
    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }
    
    // Only allow updating certain fields
    const allowedUpdates = ['content', 'pros', 'cons', 'issues', 'title'];
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        review[field] = req.body[field];
      }
    });
    
    await review.save();
    res.json(review);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update review' });
  }
};

exports.flagReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    
    // Check if user already flagged
    const review = await Review.findById(reviewId);
    
    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }
    
    // Increment report count
    review.reportCount += 1;
    
    // If report count exceeds threshold, flag for moderation
    if (review.reportCount >= 3) {
      review.isFlagged = true;
      review.status = 'flagged';
    }
    
    await review.save();
    
    // In production, would trigger moderation workflow
    if (review.isFlagged && req.user.role === 'moderator') {
      // Notify moderators
    }
    
    res.json({ message: 'Review flagged successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to flag review' });
  }
};