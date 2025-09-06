const express = require('express');
const { getAllBookings, getStats } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Admin only routes
router.get('/bookings', protect, authorize('admin'), getAllBookings);
router.get('/stats', protect, authorize('admin'), getStats);

module.exports = router;