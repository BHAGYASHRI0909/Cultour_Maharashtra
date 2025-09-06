const nodemailer = require('nodemailer');
require('dotenv').config();

// Create transporter for sending emails
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: process.env.EMAIL_PORT === '465',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Send booking confirmation email
exports.sendBookingConfirmation = async (booking, tourist, guide) => {
  try {
    // Format date and time
    const formattedDate = new Date(booking.date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    
    const formattedTime = booking.start_time.slice(0, 5);
    
    // Email content
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: tourist.email,
      subject: 'CulTour Maharashtra - Booking Confirmation',
      html: `
        <h1>Booking Confirmation</h1>
        <p>Dear ${tourist.name},</p>
        <p>Your booking with guide <strong>${guide.name}</strong> has been confirmed.</p>
        <h2>Booking Details:</h2>
        <ul>
          <li><strong>Date:</strong> ${formattedDate}</li>
          <li><strong>Time:</strong> ${formattedTime}</li>
          <li><strong>Duration:</strong> ${booking.duration} hour(s)</li>
          <li><strong>Group Size:</strong> ${booking.group_size} people</li>
          <li><strong>Meeting Point:</strong> ${booking.meeting_point}</li>
          <li><strong>Total Amount:</strong> ₹${booking.total_amount}</li>
        </ul>
        <p>Please arrive at the meeting point 10 minutes before the scheduled time.</p>
        <p>Thank you for choosing CulTour Maharashtra!</p>
      `
    };
    
    // Send email
    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error('Email sending failed:', error);
    return false;
  }
};