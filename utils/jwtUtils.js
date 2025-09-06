const jwt = require('jsonwebtoken');
require('dotenv').config();

// Generate JWT token
exports.generateToken = (id, role) => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );
};