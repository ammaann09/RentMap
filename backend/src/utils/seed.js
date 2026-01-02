const mongoose = require('mongoose');
const House = require('../models/House');
const User = require('../models/User');
const Review = require('../models/Review');
require('dotenv').config();

const sampleHouses = [
  {
    title: 'Spacious 2BHK in Bangalore',
    description: 'Well-ventilated apartment with all amenities',
    location: {
      type: 'Point',
      coordinates: [77.5946, 12.9716],
      address: {
        street: 'MG Road',
        city: 'Bangalore',
        state: 'Karnataka',
        country: 'India',
        zipCode: '560001'
      }
    },
    monthlyRent: 25000,
    images: [
      {
        url: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&auto=format',
        caption: 'Living room'
      }
    ],
    owner: {
      name: 'Ramesh Kumar',
      contact: '+919876543210',
      livesNearby: true
    },
    restrictions: [
      {
        type: 'curfew',
        description: 'No entry after 10 PM',
        active: true
      },
      {
        type: 'guests',
        description: 'No overnight guests allowed',
        active: true
      }
    ],
    amenities: ['water', 'electricity', 'wifi', 'parking', 'security'],
    pros: ['Good location', '24/7 water supply', 'Friendly neighbors'],
    cons: ['Strict owner', 'No cooking allowed', 'Small kitchen'],
    averageRating: 4.2,
    totalReviews: 15,
    isVerified: true
  },
  {
    title: '1BHK near Delhi Metro',
    description: 'Newly renovated apartment',
    location: {
      type: 'Point',
      coordinates: [77.2090, 28.6139],
      address: {
        street: 'Connaught Place',
        city: 'Delhi',
        state: 'Delhi',
        country: 'India',
        zipCode: '110001'
      }
    },
    monthlyRent: 18000,
    owner: {
      name: 'Suresh Patel',
      contact: '+919876543211',
      livesNearby: false
    },
    restrictions: [
      {
        type: 'pets',
        description: 'No pets allowed',
        active: true
      }
    ],
    amenities: ['water', 'electricity', 'wifi', 'ac'],
    pros: ['Metro connectivity', 'Power backup', 'Spacious rooms'],
    cons: ['High electricity bill', 'Noisy area'],
    averageRating: 3.8,
    totalReviews: 8,
    isVerified: true
  }
];

const sampleUsers = [
  {
    username: 'john_doe',
    email: 'john@example.com',
    password: 'password123',
    role: 'user'
  },
  {
    username: 'jane_smith',
    email: 'jane@example.com',
    password: 'password123',
    role: 'user'
  }
];

async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to database');

    // Clear existing data
    await House.deleteMany({});
    await User.deleteMany({});
    await Review.deleteMany({});

    console.log('Cleared existing data');

    // Create users
    const createdUsers = [];
    for (const userData of sampleUsers) {
      const user = new User(userData);
      await user.save();
      createdUsers.push(user);
      console.log(`Created user: ${user.username}`);
    }

    // Create houses with reviews
    for (let i = 0; i < sampleHouses.length; i++) {
      const houseData = sampleHouses[i];
      const house = new House(houseData);
      await house.save();
      console.log(`Created house: ${house.title}`);

      // Add this house to user's previous residences
      if (createdUsers[i]) {
        createdUsers[i].previousResidences.push({
          house: house._id,
          fromDate: new Date('2023-01-01'),
          toDate: new Date('2023-12-31'),
          verified: true
        });
        await createdUsers[i].save();

        // Create sample review
        const review = new Review({
          house: house._id,
          user: createdUsers[i]._id,
          rating: house.averageRating,
          title: 'Good experience overall',
          content: 'I lived here for a year. The location is great but the owner is strict about timings.',
          pros: house.pros,
          cons: house.cons,
          issues: ['owner_behavior'],
          isVerifiedResident: true,
          residencyPeriod: {
            from: new Date('2023-01-01'),
            to: new Date('2023-12-31')
          }
        });
        await review.save();
        console.log(`Created review for: ${house.title}`);
      }
    }

    console.log('Database seeded successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();