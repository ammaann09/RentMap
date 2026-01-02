const House = require('../models/House');
const Review = require('../models/Review');

exports.createHouse = async (req, res) => {
  try {
    const houseData = req.body;
    houseData.createdBy = req.user._id;
    
    // Validate coordinates
    if (houseData.location?.coordinates) {
      const [lng, lat] = houseData.location.coordinates;
      if (lng < -180 || lng > 180 || lat < -90 || lat > 90) {
        return res.status(400).json({ error: 'Invalid coordinates' });
      }
    }
    
    const house = new House(houseData);
    await house.save();
    
    res.status(201).json(house);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create house listing' });
  }
};

exports.getHouses = async (req, res) => {
  try {
    const {
      minPrice,
      maxPrice,
      minRating,
      maxDistance,
      latitude,
      longitude,
      restrictions,
      amenities,
      page = 1,
      limit = 20,
      sort = 'createdAt',
      order = 'desc'
    } = req.query;
    
    const query = {};
    
    // Price filter
    if (minPrice || maxPrice) {
      query.monthlyRent = {};
      if (minPrice) query.monthlyRent.$gte = Number(minPrice);
      if (maxPrice) query.monthlyRent.$lte = Number(maxPrice);
    }
    
    // Rating filter
    if (minRating) {
      query.averageRating = { $gte: Number(minRating) };
    }
    
    // Restrictions filter
    if (restrictions) {
      const restrictionList = restrictions.split(',');
      query['restrictions.type'] = { $in: restrictionList };
    }
    
    // Amenities filter
    if (amenities) {
      const amenitiesList = amenities.split(',');
      query.amenities = { $all: amenitiesList };
    }
    
    // Geo-spatial query for distance
    let houses;
    if (latitude && longitude && maxDistance) {
      houses = await House.aggregate([
        {
          $geoNear: {
            near: {
              type: 'Point',
              coordinates: [Number(longitude), Number(latitude)]
            },
            distanceField: 'distance',
            maxDistance: Number(maxDistance) * 1000, // Convert km to meters
            spherical: true,
            query: query
          }
        },
        { $sort: { distance: 1 } },
        { $skip: (page - 1) * limit },
        { $limit: Number(limit) }
      ]);
    } else {
      const sortOrder = order === 'desc' ? -1 : 1;
      houses = await House.find(query)
        .sort({ [sort]: sortOrder })
        .skip((page - 1) * limit)
        .limit(Number(limit));
    }
    
    const total = await House.countDocuments(query);
    
    res.json({
      houses,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch houses' });
  }
};

exports.getHouseById = async (req, res) => {
  try {
    const house = await House.findById(req.params.id)
      .populate('createdBy', 'username')
      .populate({
        path: 'reviews',
        populate: {
          path: 'user',
          select: 'username'
        }
      });
    
    if (!house) {
      return res.status(404).json({ error: 'House not found' });
    }
    
    res.json(house);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch house' });
  }
};

exports.searchHouses = async (req, res) => {
  try {
    const { query, latitude, longitude, maxDistance = 10 } = req.query;
    
    const searchQuery = {
      $or: [
        { title: { $regex: query, $options: 'i' } },
        { 'location.address.street': { $regex: query, $options: 'i' } },
        { 'location.address.city': { $regex: query, $options: 'i' } }
      ]
    };
    
    let houses;
    if (latitude && longitude) {
      houses = await House.aggregate([
        {
          $geoNear: {
            near: {
              type: 'Point',
              coordinates: [Number(longitude), Number(latitude)]
            },
            distanceField: 'distance',
            maxDistance: maxDistance * 1000,
            spherical: true,
            query: searchQuery
          }
        },
        { $limit: 50 }
      ]);
    } else {
      houses = await House.find(searchQuery).limit(50);
    }
    
    res.json(houses);
  } catch (error) {
    res.status(500).json({ error: 'Search failed' });
  }
};