const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const bodyParser = require('body-parser');
const dbManager = require('./config/dbManager'); // Use our database manager
const adminAuthMiddleware = require('./middleware/adminAuthMiddleware');

// Import routes
const adminAuthRoutes = require('./routes/adminAuthRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const userManagementRoutes = require('./routes/userManagementRoutes');
const groupManagementRoutes = require('./routes/groupManagementRoutes');
const messageManagementRoutes = require('./routes/messageManagementRoutes');

const app = express();

// Load environment variables
dotenv.config({
  path: '../../backend/config/.env',
});

// Connect to MongoDB using our database manager
dbManager.connect()
  .then(() => {
    console.log('Admin backend successfully connected to MongoDB');
  })
  .catch(err => {
    console.error('Admin backend failed to connect to MongoDB:', err);
    process.exit(1);
  });

// Middleware
app.use(bodyParser.json());
app.use(cookieParser());
app.use(cors({
  origin: [ 'http://localhost:3001', 'http://192.168.1.30:31678/', 'http://localhost:5173'],
  credentials: true
}));

// Routes
app.use('/api/', adminAuthRoutes);
app.use('/api/dashboard', adminAuthMiddleware, dashboardRoutes);
app.use('/api/admin/users', adminAuthMiddleware, userManagementRoutes);
app.use('/api/admin/groups', adminAuthMiddleware, groupManagementRoutes);
app.use('/api/admin/messages', adminAuthMiddleware, messageManagementRoutes);

// Health check route
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'Admin backend is running',
    database: dbManager.isConnected ? 'connected' : 'disconnected'
  });
});

const port = process.env.ADMIN_PORT || 5000;

app.listen(port, () => {
  console.log(`Admin backend server running on port ${port}`);
});

module.exports = app;