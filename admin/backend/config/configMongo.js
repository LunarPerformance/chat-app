const mongoose = require('mongoose');
const path = require('path');
const dotenv = require('dotenv');

// Load environment variables from the right path
dotenv.config({
  path: path.resolve(__dirname, '../../../backend/config/.env'),
});

const connectDatabase = async () => {
  try {
    const databaseUrl = process.env.MONGO_URI;
    console.log('Admin backend - MongoDB URI:', databaseUrl);
    
    if (!databaseUrl) {
      throw new Error('MONGO_URI environment variable is not defined');
    }
    
    await mongoose.connect(databaseUrl, {
      serverSelectionTimeoutMS: 30000,
      connectTimeoutMS: 30000,
      socketTimeoutMS: 45000,
    });
    
  } catch (err) {
    process.exit(1);
  }
};

module.exports = connectDatabase;