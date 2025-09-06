const { pool } = require('../config/db');

// Create a new booking
exports.createBooking = async (req, res) => {
  try {
    const { guide_id, date, start_time, duration, group_size, total_amount, meeting_point, note } = req.body;
    const user_id = req.user.id;
    
    // Validate input
    if (!guide_id || !date || !start_time || !duration || !group_size || !total_amount || !meeting_point) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }
    
    // Calculate commission (10% of total amount)
    const commission = total_amount * 0.1;
    
    // Create booking
    const [result] = await pool.query(
      `INSERT INTO bookings 
       (user_id, guide_id, date, start_time, duration, group_size, total_amount, commission, meeting_point, note) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [user_id, guide_id, date, start_time, duration, group_size, total_amount, commission, meeting_point, note || null]
    );
    
    // Get the created booking
    const [bookings] = await pool.query(
      'SELECT * FROM bookings WHERE id = ?',
      [result.insertId]
    );
    
    if (bookings.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found after creation'
      });
    }
    
    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      booking: bookings[0]
    });
  } catch (error) {
    console.error('Booking creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during booking creation'
    });
  }
};

// Get user's bookings
exports.getUserBookings = async (req, res) => {
  try {
    const user_id = req.user.id;
    
    const [bookings] = await pool.query(
      `SELECT b.*, u.name as guide_name, u.email as guide_email
       FROM bookings b
       JOIN guides g ON b.guide_id = g.id
       JOIN users u ON g.user_id = u.id
       WHERE b.user_id = ?
       ORDER BY b.date DESC, b.start_time ASC`,
      [user_id]
    );
    
    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (error) {
    console.error('Get user bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching bookings'
    });
  }
};

// Get guide's bookings
exports.getGuideBookings = async (req, res) => {
  try {
    const user_id = req.user.id;
    
    // Get guide ID
    const [guides] = await pool.query(
      'SELECT id FROM guides WHERE user_id = ?',
      [user_id]
    );
    
    if (guides.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Guide profile not found'
      });
    }
    
    const guide_id = guides[0].id;
    
    const [bookings] = await pool.query(
      `SELECT b.*, u.name as tourist_name, u.email as tourist_email
       FROM bookings b
       JOIN users u ON b.user_id = u.id
       WHERE b.guide_id = ?
       ORDER BY b.date DESC, b.start_time ASC`,
      [guide_id]
    );
    
    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (error) {
    console.error('Get guide bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching bookings'
    });
  }
};