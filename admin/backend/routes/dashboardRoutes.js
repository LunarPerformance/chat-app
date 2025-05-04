const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');

// Dashboard statistics routes
router.get('/statistics', dashboardController.getDashboardStatistics);
router.get('/user-statistics', dashboardController.getUserStatistics);
router.get('/message-statistics', dashboardController.getMessageStatistics);

module.exports = router;