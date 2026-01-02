const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { auth } = require('../middleware/auth');

router.put('/:reviewId', auth, reviewController.updateReview);
router.post('/:reviewId/flag', auth, reviewController.flagReview);
router.post('/:reviewId/helpful', auth, async (req, res) => {
  try {
    const review = await Review.findById(req.params.reviewId);
    review.helpfulCount += 1;
    await review.save();
    res.json({ helpfulCount: review.helpfulCount });
  } catch (error) {
    res.status(500).json({ error: 'Failed to mark as helpful' });
  }
});

module.exports = router;