const express = require('express');
const { createBooking, getUserBookings, getGuideBookings } = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Create booking - only for tourists
router.post('/', protect, authorize('tourist'), createBooking);

// Get user's bookings
router.get('/user/:id', protect, getUserBookings);

// Get guide's bookings
router.get('/guide/:id', protect, getGuideBookings);

module.exports = router;