const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const { isMongoConnected } = require('./config/db');

// Models
const User = require('./models/User');
const Movie = require('./models/Movie');
const City = require('./models/City');
const Theatre = require('./models/Theatre');
const Screen = require('./models/Screen');
const Show = require('./models/Show');
const Coupon = require('./models/Coupon');
const Review = require('./models/Review');
const localDb = require('./utils/localDb');
const {
  CITIES,
  MOVIES,
  THEATRES,
  SCREENS,
  COUPONS,
  INITIAL_REVIEWS,
  generateShowsForWindow,
} = require('./data/seedData');

dotenv.config();

const seedData = async () => {
  try {
    const connected = await connectDB();

    if (!connected || !isMongoConnected()) {
      console.log('ℹ️ MongoDB is offline. Resetting persistent LocalDB (.cinebook-data/db.json)...');
      localDb.resetStore();
      console.log('✅ LocalDB Seeded with BookMyShow Blockbusters & 72 Theatres!');
      process.exit(0);
    }

    console.log('🧹 Cleaning existing MongoDB records...');
    await Promise.all([
      User.deleteMany(),
      Movie.deleteMany(),
      City.deleteMany(),
      Theatre.deleteMany(),
      Screen.deleteMany(),
      Show.deleteMany(),
      Coupon.deleteMany(),
      Review.deleteMany(),
    ]);

    console.log('👤 Creating Default Admin and User accounts...');
    await User.create({
      _id: '660000000000000000000001',
      name: 'CineBook Admin',
      email: 'admin@cinebook.com',
      password: 'admin123',
      role: 'admin',
      phone: '+91 9876543210',
      loyaltyPoints: 500,
    });

    await User.create({
      _id: '660000000000000000000002',
      name: 'Demo User',
      email: 'demo@cinebook.com',
      password: 'demo123',
      role: 'user',
      phone: '+91 9123456789',
      loyaltyPoints: 250,
    });

    console.log('🌆 Seeding Cities...');
    await City.insertMany(CITIES);

    console.log('🎬 Seeding BookMyShow Blockbuster Movies...');
    await Movie.insertMany(MOVIES);

    console.log('🏛️ Seeding Theatres & Screens across all cities...');
    await Theatre.insertMany(THEATRES);
    await Screen.insertMany(SCREENS);

    console.log('🎫 Seeding Shows...');
    const shows = generateShowsForWindow(MOVIES, THEATRES, SCREENS);
    await Show.insertMany(shows);

    console.log('🏷️ Seeding Promo Coupons...');
    await Coupon.insertMany(COUPONS);

    console.log('⭐ Seeding Initial Reviews...');
    await Review.insertMany(INITIAL_REVIEWS);

    console.log('✅ Database Seeding Completed Successfully!');
    console.log('=================================================');
    console.log('🔑 Admin Login: admin@cinebook.com / admin123');
    console.log('🔑 User Login:  demo@cinebook.com  / demo123');
    console.log('=================================================');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding Error:', error);
    process.exit(1);
  }
};

seedData();
