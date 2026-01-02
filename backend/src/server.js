const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

// Simple data storage
let users = [];
let houses = [
  {
    id: 1,
    title: 'Spacious 2BHK in Bangalore',
    location: { coordinates: [77.5946, 12.9716] },
    monthlyRent: 25000,
    images: [{ url: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&auto=format' }],
    owner: { name: 'Ramesh Kumar', livesNearby: true },
    restrictions: [{ type: 'curfew', description: 'No entry after 10 PM' }],
    amenities: ['water', 'electricity', 'wifi'],
    pros: ['Good location', '24/7 water'],
    cons: ['Strict owner'],
    averageRating: 4.2,
    totalReviews: 15
  },
  {
    id: 2,
    title: '1BHK near Delhi Metro',
    location: { coordinates: [77.2090, 28.6139] },
    monthlyRent: 18000,
    images: [{ url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&auto=format' }],
    owner: { name: 'Suresh Patel', livesNearby: false },
    restrictions: [{ type: 'pets', description: 'No pets' }],
    amenities: ['water', 'electricity', 'ac'],
    pros: ['Metro nearby'],
    cons: ['Noisy area'],
    averageRating: 3.8,
    totalReviews: 8
  }
];
let reviews = [];
let nextId = 3;

// Auth check
const auth = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = users.find(u => u.id === decoded.userId);
    next();
  } catch {
    res.status(401).json({ error: 'Bad token' });
  }
};

// Routes
app.post('/api/auth/register', async (req, res) => {
  const { username, email, password } = req.body;
  const user = {
    id: nextId++,
    username,
    email,
    password: await bcrypt.hash(password, 10)
  };
  users.push(user);
  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET);
  res.json({ user: { id: user.id, username, email }, token });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email);
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: 'Wrong email/password' });
  }
  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET);
  res.json({ user: { id: user.id, username: user.username, email }, token });
});

app.get('/api/houses', (req, res) => {
  res.json({ houses });
});

app.get('/api/houses/:id', (req, res) => {
  const house = houses.find(h => h.id == req.params.id);
  if (!house) return res.status(404).json({ error: 'Not found' });
  res.json({ ...house, reviews: reviews.filter(r => r.houseId == req.params.id) });
});

app.post('/api/houses/:id/reviews', auth, (req, res) => {
  const review = {
    id: nextId++,
    houseId: Number(req.params.id),
    userId: req.user.id,
    username: req.user.username,
    ...req.body,
    createdAt: new Date()
  };
  reviews.push(review);
  res.json(review);
});

app.get('/api/houses/:id/reviews', (req, res) => {
  res.json(reviews.filter(r => r.houseId == req.params.id));
});

// Start
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server on port ${PORT}`));