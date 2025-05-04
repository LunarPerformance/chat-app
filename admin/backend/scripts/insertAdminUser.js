const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const AdminModel = require('../models/admin');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables from the proper path
dotenv.config({
  path: path.resolve(__dirname, '../../../backend/config/.env')
});

// Get the MongoDB connection string
const MONGO_URI = process.env.MONGO_URI || 'mongodb+srv://nghiadoan369:WoW121315@database-app.mongocluster.cosmos.azure.com/chat-app-dev?tls=true&authMechanism=SCRAM-SHA-256&retrywrites=false&maxIdleTimeMS=120000';

console.log('Using MongoDB URI:', MONGO_URI);

// Get admin user details from command line arguments
const username = process.argv[2];
const password = process.argv[3];

// Show usage information if not enough arguments or help flag
if (!username || !password || process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log('Usage: node insertAdminUser.js <username> <password>');
  console.log('');
  console.log('Examples:');
  console.log('  node insertAdminUser.js admin Admin@123  # Create admin with specified credentials');
  process.exit(username && password ? 0 : 1);
}

console.log('Creating admin user with the following details:');
console.log(`Username: ${username}`);

// Mongoose connection config
const connectWithRetry = async () => {
  console.log('Connecting to MongoDB...');
  const options = {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    serverSelectionTimeoutMS: 30000,
    connectTimeoutMS: 30000,
    socketTimeoutMS: 45000,
  };

  return mongoose.connect(MONGO_URI, options);
};

// Connect to MongoDB with retry logic
connectWithRetry()
  .then(async () => {
    console.log('MongoDB connected successfully');
    
    try {
      // Check if admin user already exists
      const userExists = await AdminModel.findOne({ username })
        .maxTimeMS(30000)
        .exec();
      
      if (userExists) {
        console.log('Admin user already exists');
        console.log(`Username: ${username}`);
        await mongoose.connection.close();
        process.exit(0);
      }
      
      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      
      // Create new admin user
      const newAdmin = new AdminModel({
        username: username,
        password: hashedPassword,
        tokenSession: ''
      });
      
      // Save admin user to database
      await newAdmin.save();
      console.log('Admin user created successfully');
      console.log(`Username: ${username}`);
      console.log(`Password: [HIDDEN]`);
      
    } catch (error) {
      console.error('Error creating admin user:', error.message || error);
    } finally {
      console.log('Closing MongoDB connection...');
      await mongoose.connection.close();
      console.log('MongoDB connection closed');
      process.exit(0);
    }
  })
  .catch(err => {
    console.error('MongoDB connection error:', err.message || err);
    process.exit(1);
  });