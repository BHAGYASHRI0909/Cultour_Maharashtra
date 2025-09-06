const { pool } = require('../config/db');

// Create or update guide profile
exports.createProfile = async (req, res) => {
  try {
    const { region, tour_categories, hourly_rate, max_group_size, languages, description } = req.body;
    const userId = req.user.id;
    
    // Validate input
    if (!region || !tour_categories || !hourly_rate || !max_group_size || !languages) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }
    
    // Check if guide profile already exists
    const [existingGuide] = await pool.query(
      'SELECT * FROM guides WHERE user_id = ?',
      [userId]
    );
    
    if (existingGuide.length > 0) {
      // Update existing profile
      await pool.query(
        `UPDATE guides 
         SET region = ?, tour_categories = ?, hourly_rate = ?, 
             max_group_size = ?, languages = ?, description = ? 
         WHERE user_id = ?`,
        [region, tour_categories, hourly_rate, max_group_size, languages, description, userId]
      );
      
      return res.status(200).json({
        success: true,
        message: 'Guide profile updated successfully'
      });
    }
    
    // Create new profile
    const [result] = await pool.query(
      `INSERT INTO guides 
       (user_id, region, tour_categories, hourly_rate, max_group_size, languages, description) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, region, tour_categories, hourly_rate, max_group_size, languages, description]
    );
    
    res.status(201).json({
      success: true,
      message: 'Guide profile created successfully',
      guideId: result.insertId
    });
  } catch (error) {
    console.error('Guide profile creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during profile creation'
    });
  }
};

// Set guide availability
exports.setAvailability = async (req, res) => {
  try {
    const { weekday, start_time, end_time } = req.body;
    const userId = req.user.id;
    
    // Validate input
    if (!weekday || !start_time || !end_time) {
      return res.status(400).json({
        success: false,
        message: 'Please provide weekday, start time and end time'
      });
    }
    
    // Get guide ID
    const [guides] = await pool.query(
      'SELECT id FROM guides WHERE user_id = ?',
      [userId]
    );
    
    if (guides.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Guide profile not found. Please create a profile first'
      });
    }
    
    const guideId = guides[0].id;
    
    // Check if availability already exists for this weekday
    const [existingAvailability] = await pool.query(
      'SELECT * FROM availability WHERE guide_id = ? AND weekday = ?',
      [guideId, weekday]
    );
    
    if (existingAvailability.length > 0) {
      // Update existing availability
      await pool.query(
        'UPDATE availability SET start_time = ?, end_time = ? WHERE guide_id = ? AND weekday = ?',
        [start_time, end_time, guideId, weekday]
      );
      
      return res.status(200).json({
        success: true,
        message: 'Availability updated successfully'
      });
    }
    
    // Create new availability
    await pool.query(
      'INSERT INTO availability (guide_id, weekday, start_time, end_time) VALUES (?, ?, ?, ?)',
      [guideId, weekday, start_time, end_time]
    );
    
    res.status(201).json({
      success: true,
      message: 'Availability set successfully'
    });
  } catch (error) {
    console.error('Set availability error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during availability setting'
    });
  }
};

// Update guide license information
exports.updateLicense = async (req, res) => {
  try {
    const { license_number, license_authority, license_issue_date, license_expiry_date } = req.body;
    const userId = req.user.id;
    
    // Validate input
    if (!license_number || !license_authority || !license_issue_date || !license_expiry_date) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all license information'
      });
    }
    
    // Get guide profile
    const [guides] = await pool.query(
      'SELECT * FROM guides WHERE user_id = ?',
      [userId]
    );
    
    if (guides.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Guide profile not found. Please create a profile first'
      });
    }
    
    // Update license information
    await pool.query(
      `UPDATE guides 
       SET license_number = ?, license_authority = ?, 
           license_issue_date = ?, license_expiry_date = ? 
       WHERE user_id = ?`,
      [license_number, license_authority, license_issue_date, license_expiry_date, userId]
    );
    
    res.status(200).json({
      success: true,
      message: 'License information updated successfully'
    });
  } catch (error) {
    console.error('License update error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during license update'
    });
  }
};

// List guides with filters
exports.listGuides = async (req, res) => {
  try {
    const { region, category, language, date } = req.query;
    
    let query = `
      SELECT g.*, u.name, u.email, 
             GROUP_CONCAT(DISTINCT a.weekday ORDER BY FIELD(a.weekday, 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday') SEPARATOR ', ') as available_days
      FROM guides g
      JOIN users u ON g.user_id = u.id
      LEFT JOIN availability a ON g.id = a.guide_id
      WHERE 1=1
    `;
    
    const queryParams = [];
    
    // Apply filters
    if (region) {
      query += ' AND g.region = ?';
      queryParams.push(region);
    }
    
    if (category) {
      query += ' AND g.tour_categories LIKE ?';
      queryParams.push(`%${category}%`);
    }
    
    if (language) {
      query += ' AND g.languages LIKE ?';
      queryParams.push(`%${language}%`);
    }
    
    // Group by guide ID
    query += ' GROUP BY g.id';
    
    // Execute query
    const [guides] = await pool.query(query, queryParams);
    
    // If date is provided, filter guides available on that day
    if (date) {
      const dateObj = new Date(date);
      const weekday = dateObj.toLocaleDateString('en-US', { weekday: 'long' });
      
      const filteredGuides = [];
      
      for (const guide of guides) {
        const [availability] = await pool.query(
          'SELECT * FROM availability WHERE guide_id = ? AND weekday = ?',
          [guide.id, weekday]
        );
        
        if (availability.length > 0) {
          // Check if guide has any bookings on this date that might conflict
          const [bookings] = await pool.query(
            'SELECT * FROM bookings WHERE guide_id = ? AND date = ?',
            [guide.id, date]
          );
          
          guide.availability = availability;
          guide.bookings = bookings;
          filteredGuides.push(guide);
        }
      }
      
      return res.status(200).json({
        success: true,
        count: filteredGuides.length,
        data: filteredGuides
      });
    }
    
    res.status(200).json({
      success: true,
      count: guides.length,
      data: guides
    });
  } catch (error) {
    console.error('List guides error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching guides'
    });
  }
};

// Register guide with profile in one step
exports.registerGuide = async (req, res) => {
  try {
    const { 
      name, email, password, 
      region, tour_categories, hourly_rate, 
      max_group_size, languages, description,
      age, nationality, contact, gender
    } = req.body;
    
    // Validate input for user registration
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email and password'
      });
    }
    
    // Validate input for guide profile
    if (!region || !tour_categories || !hourly_rate || !max_group_size || !languages) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all guide profile fields'
      });
    }
    
    // Start a transaction
    const connection = await pool.getConnection();
    await connection.beginTransaction();
    
    try {
      // Check if user already exists
      const [existingUser] = await connection.query(
        'SELECT * FROM users WHERE email = ?',
        [email]
      );
      
      if (existingUser.length > 0) {
        await connection.rollback();
        connection.release();
        return res.status(400).json({
          success: false,
          message: 'Email already registered'
        });
      }
      
      // Hash password
      const bcrypt = require('bcrypt');
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      
      // Create user with guide role and additional fields
      let query, params;
      
      if (age || nationality || contact || gender) {
        query = 'INSERT INTO users (name, email, password, role, age, nationality, contact, gender) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';
        params = [name, email, hashedPassword, 'guide', age || null, nationality || null, contact || null, gender || null];
      } else {
        query = 'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)';
        params = [name, email, hashedPassword, 'guide'];
      }
      
      const [userResult] = await connection.query(query, params);
      const userId = userResult.insertId;
      
      // Create guide profile
      const [guideResult] = await connection.query(
        `INSERT INTO guides 
         (user_id, region, tour_categories, hourly_rate, max_group_size, languages, description) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [userId, region, tour_categories, hourly_rate, max_group_size, languages, description]
      );
      
      // Generate JWT token
      const { generateToken } = require('../utils/jwtUtils');
      const token = generateToken(userId, 'guide');
      
      // Commit transaction
      await connection.commit();
      connection.release();
      
      // Prepare user object for response
      const user = {
        id: userId,
        name,
        email,
        role: 'guide'
      };
      
      // Add additional fields if provided
      if (age) user.age = age;
      if (nationality) user.nationality = nationality;
      if (contact) user.contact = contact;
      if (gender) user.gender = gender;
      
      res.status(201).json({
        success: true,
        message: 'Guide registered successfully',
        token,
        user,
        guideId: guideResult.insertId
      });
    } catch (error) {
      // Rollback transaction on error
      await connection.rollback();
      connection.release();
      throw error;
    }
  } catch (error) {
    console.error('Guide registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during guide registration'
    });
  }
};