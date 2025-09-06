const bcrypt = require('bcrypt');
const { pool } = require('../config/db');
const { generateToken } = require('../utils/jwtUtils');

// Register a new user
exports.register = async (req, res) => {
  try {
    const { name, email, password, role, age, nationality, contact, gender } = req.body;
    
    // Validate input
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email and password'
      });
    }
    
    // Validate role
    if (role && !['tourist', 'guide'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Role must be either tourist or guide'
      });
    }
    
    // Check if user already exists
    const [existingUser] = await pool.query(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    
    if (existingUser.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered'
      });
    }
    
    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    // Create user with additional fields if provided
    let query, params;
    
    if (age || nationality || contact || gender) {
      query = 'INSERT INTO users (name, email, password, role, age, nationality, contact, gender) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';
      params = [name, email, hashedPassword, role || 'tourist', age || null, nationality || null, contact || null, gender || null];
    } else {
      query = 'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)';
      params = [name, email, hashedPassword, role || 'tourist'];
    }
    
    // Execute query
    const [result] = await pool.query(query, params);
    
    // Generate JWT token
    const token = generateToken(result.insertId, role || 'tourist');
    
    // Prepare user object for response
    const user = {
      id: result.insertId,
      name,
      email,
      role: role || 'tourist'
    };
    
    // Add additional fields if provided
    if (age) user.age = age;
    if (nationality) user.nationality = nationality;
    if (contact) user.contact = contact;
    if (gender) user.gender = gender;
    
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during registration'
    });
  }
};

// Login user
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }
    
    // Check if user exists
    const [users] = await pool.query(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    
    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }
    
    const user = users[0];
    
    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }
    
    // Generate JWT token
    const token = generateToken(user.id, user.role);
    
    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
};