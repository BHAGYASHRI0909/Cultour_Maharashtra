const express = require('express');
const { sendBookingConfirmation } = require('../controllers/emailController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Send booking confirmation email
router.post('/confirmation', protect, sendBookingConfirmation);

module.exports = router;