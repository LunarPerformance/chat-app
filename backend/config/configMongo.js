const mongoose = require('mongoose');
require('dotenv').config({ path: '.env' });

const connectDatabase = async () => {
  try {
    const databaseUrl = process.env.MONGO_URI;
    console.log(databaseUrl);
    if (!databaseUrl) {
      throw new Error('DATABASE_URI environment variable is not defined');
    }
    await mongoose.connect(databaseUrl, {
      serverSelectionTimeoutMS: 30000,
      connectTimeoutMS: 30000,
      socketTimeoutMS: 45000,
    });
    console.log('Database Connected');
  } catch (err) {
    console.log(err);
    process.exit(1);
  }
};

module.exports = connectDatabase;
