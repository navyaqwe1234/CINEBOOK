const mongoose = require('mongoose');

let mongoConnected = false;

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(
      process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cinebook',
      {
        serverSelectionTimeoutMS: 2500,
      }
    );
    mongoConnected = true;
    console.log(`[MongoDB Connected]: ${conn.connection.host}`);
    return true;
  } catch (error) {
    mongoConnected = false;
    console.warn(`[MongoDB Offline]: ${error.message}`);
    console.log('[LocalDB] Running with persistent local JSON database (backend/data/db.json)');
    return false;
  }
};

const isMongoConnected = () => mongoConnected && mongoose.connection.readyState === 1;

module.exports = connectDB;
module.exports.isMongoConnected = isMongoConnected;
