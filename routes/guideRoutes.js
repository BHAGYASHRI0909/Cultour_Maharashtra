const express = require('express');
const { createProfile, setAvailability, listGuides, registerGuide, updateLicense } = require('../controllers/guideController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.get('/list', listGuides);
router.post('/register', registerGuide);

// Protected routes - only for guides
router.post('/profile', protect, authorize('guide'), createProfile);
router.post('/availability', protect, authorize('guide'), setAvailability);
router.post('/license', protect, authorize('guide'), updateLicense);

module.exports = router;