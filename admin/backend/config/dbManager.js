const mongoose = require('mongoose');
const path = require('path');
const dotenv = require('dotenv');

// Load environment variables from the proper path
dotenv.config({
  path: path.resolve(__dirname, '../../../backend/config/.env'),
});

// Connection options
const connectionOptions = {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 30000,
  connectTimeoutMS: 30000,
  socketTimeoutMS: 45000,
};

// MongoDB URI from environment variables
const MONGO_URI = process.env.MONGO_URI;

// Create and manage the database connection
class DatabaseManager {
  constructor() {
    this.connection = null;
    this.models = {};
    this.isConnected = false;
  }

  async connect() {
    try {
      if (!MONGO_URI) {
        throw new Error('MONGO_URI environment variable is not defined');
      }

      console.log('Admin backend - Connecting to MongoDB...');
      
      if (!this.connection) {
        this.connection = await mongoose.connect(MONGO_URI, connectionOptions);
        this.isConnected = true;
        console.log('Admin backend - Successfully connected to MongoDB');
      }
      
      return this.connection;
    } catch (error) {
      console.error('Admin backend - MongoDB connection error:', error);
      throw error;
    }
  }

  getConnection() {
    return this.connection;
  }

  getModel(name, schema) {
    // If model already exists, return it
    if (this.models[name]) {
      return this.models[name];
    }
    
    // Otherwise create a new model
    const model = mongoose.model(name, schema);
    this.models[name] = model;
    return model;
  }
}

// Create singleton instance
const dbManager = new DatabaseManager();

module.exports = dbManager;