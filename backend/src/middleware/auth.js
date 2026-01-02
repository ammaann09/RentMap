const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      throw new Error();
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      throw new Error();
    }

    req.user = user;
    req.token = token;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Please authenticate' });
  }
};

const checkResidency = async (req, res, next) => {
  try {
    const { houseId } = req.params;
    const user = req.user;
    
    const hasResidency = user.previousResidences.some(residence => 
      residence.house.toString() === houseId && residence.verified
    );
    
    if (!hasResidency) {
      return res.status(403).json({ 
        error: 'Only verified previous residents can review this property' 
      });
    }
    
    next();
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { auth, checkResidency };