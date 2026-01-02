const express = require('express');
const router = express.Router();
const houseController = require('../controllers/houseController');
const reviewController = require('../controllers/reviewController');
const { auth, checkResidency } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

router.get('/', houseController.getHouses);
router.get('/search', houseController.searchHouses);
router.get('/:id', houseController.getHouseById);

// Protected routes
router.post('/', auth, houseController.createHouse);
router.post('/:houseId/reviews', auth, checkResidency, reviewController.createReview);
router.get('/:houseId/reviews', reviewController.getReviews);

// Image upload
router.post('/:id/images', auth, upload.array('images', 5), async (req, res) => {
  try {
    const house = await House.findById(req.params.id);
    if (!house) {
      return res.status(404).json({ error: 'House not found' });
    }
    
    // Upload to Cloudinary
    const uploadPromises = req.files.map(file => 
      uploadToCloudinary(file.buffer)
    );
    
    const results = await Promise.all(uploadPromises);
    
    // Add to house images
    results.forEach(result => {
      house.images.push({
        url: result.secure_url,
        publicId: result.public_id
      });
    });
    
    await house.save();
    
    res.json(house.images);
  } catch (error) {
    res.status(500).json({ error: 'Failed to upload images' });
  }
});

module.exports = router;