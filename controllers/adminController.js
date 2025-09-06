const { pool } = require('../config/db');

// Get all bookings for admin
exports.getAllBookings = async (req, res) => {
  try {
    const [bookings] = await pool.query(
      `SELECT b.*, 
              t.name as tourist_name, t.email as tourist_email,
              g.name as guide_name, g.email as guide_email,
              gp.region, gp.hourly_rate
       FROM bookings b
       JOIN users t ON b.user_id = t.id
       JOIN guides gp ON b.guide_id = gp.id
       JOIN users g ON gp.user_id = g.id
       ORDER BY b.date DESC, b.start_time ASC`
    );
    
    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (error) {
    console.error('Admin get all bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching bookings'
    });
  }
};

// Get platform statistics for admin
exports.getStats = async (req, res) => {
  try {
    // Get total platform commission
    const [commissionResult] = await pool.query(
      'SELECT SUM(commission) as total_commission FROM bookings'
    );
    
    const totalCommission = commissionResult[0].total_commission || 0;
    
    // Get per-guide commission and booking count
    const [guideStats] = await pool.query(
      `SELECT g.id as guide_id, u.name as guide_name, u.email,
              COUNT(b.id) as booking_count,
              SUM(b.commission) as total_commission,
              SUM(b.total_amount) as total_earnings
       FROM guides g
       JOIN users u ON g.user_id = u.id
       LEFT JOIN bookings b ON g.id = b.guide_id
       GROUP BY g.id
       ORDER BY total_commission DESC`
    );
    
    // Get total users count by role
    const [userStats] = await pool.query(
      `SELECT role, COUNT(*) as count
       FROM users
       GROUP BY role`
    );
    
    // Get recent bookings
    const [recentBookings] = await pool.query(
      `SELECT b.*, 
              t.name as tourist_name,
              g.name as guide_name,
              gp.region
       FROM bookings b
       JOIN users t ON b.user_id = t.id
       JOIN guides gp ON b.guide_id = gp.id
       JOIN users g ON gp.user_id = g.id
       ORDER BY b.created_at DESC
       LIMIT 5`
    );
    
    res.status(200).json({
      success: true,
      data: {
        totalCommission,
        guideStats,
        userStats,
        recentBookings
      }
    });
  } catch (error) {
    console.error('Admin get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching statistics'
    });
  }
};