const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('../../../backend/models/authModel');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config();

// Set MONGO_URI explicitly for Azure Cosmos DB with MongoDB API
const MONGO_URI = 'mongodb+srv://nghiadoan369:WoW121315@database-app.mongocluster.cosmos.azure.com/chat-app-dev?tls=true&authMechanism=SCRAM-SHA-256&retrywrites=false&maxIdleTimeMS=120000';

console.log('Using MongoDB URI:', MONGO_URI);

// Get admin user details from command line arguments
const userName = process.argv[2] || 'Admin';
const email = process.argv[3] || 'admin@example.com';
const password = process.argv[4] || 'Admin@123';

// Admin user details
const adminUser = {
  userName,
  email,
  password,
  isAdmin: true
};

// Display usage information if help flag is provided
if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log('Usage: node createAdminUser.js [username] [email] [password]');
  console.log('');
  console.log('Examples:');
  console.log('  node createAdminUser.js                                    # Create default admin');
  console.log('  node createAdminUser.js "John Doe" admin@example.com P@ssw0rd  # Create custom admin');
  process.exit(0);
}

console.log('Creating admin user with the following details:');
console.log(`Username: ${adminUser.userName}`);
console.log(`Email: ${adminUser.email}`);
console.log(`Password: ${adminUser.password}`);

// Set mongoose connection options
mongoose.set('strictQuery', false);

// Mongoose connection config for Azure Cosmos DB
const connectWithRetry = async () => {
  console.log('MongoDB connection with retry');
  const options = {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    serverSelectionTimeoutMS: 50000,
    socketTimeoutMS: 45000,
    connectTimeoutMS: 50000,
    heartbeatFrequencyMS: 10000
  };

  return mongoose.connect(MONGO_URI, options);
};

// Connect to MongoDB with retry logic
connectWithRetry()
  .then(async () => {
    console.log('MongoDB connected successfully');
    
    try {
      // Check if admin user already exists
      const userExists = await User.findOne({ email: adminUser.email })
        .maxTimeMS(30000) // Set a timeout for this operation
        .exec();
      
      if (userExists) {
        console.log('Admin user already exists');
        await mongoose.connection.close();
        process.exit(0);
      }
      
      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(adminUser.password, salt);
      
      // Create new admin user
      const newAdmin = new User({
        userName: adminUser.userName,
        email: adminUser.email,
        password: hashedPassword,
        isAdmin: true,
        image: 'admin-default.png'
      });
      
      // Save admin user to database
      await newAdmin.save();
      console.log('Admin user created successfully');
      console.log(`Email: ${adminUser.email}`);
      console.log(`Password: ${adminUser.password}`);
      
    } catch (error) {
      console.error('Error creating admin user:', error.message || error);
    } finally {
      console.log('Closing MongoDB connection...');
      await mongoose.connection.close();
      console.log('MongoDB connection closed successfully');
      process.exit(0);
    }
  })
  .catch(err => {
    console.error('MongoDB connection error:', err.message || err);
    process.exit(1);
  });