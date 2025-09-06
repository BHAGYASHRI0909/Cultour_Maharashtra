const nodemailer = require('nodemailer');
require('dotenv').config();

// Create transporter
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
exports.sendBookingConfirmation = async (req, res) => {
  try {
    const { to, subject, bookingDetails } = req.body;
    
    // Validate input
    if (!to || !subject || !bookingDetails) {
      return res.status(400).json({
        success: false,
        message: 'Please provide recipient email, subject, and booking details'
      });
    }
    
    // Generate HTML content
    const htmlContent = generateBookingConfirmationTemplate(bookingDetails);
    
    // Send email
    const mailOptions = {
      from: process.env.EMAIL_FROM || '"CulTour Maharashtra" <noreply@cultourmaharashtra.com>',
      to,
      subject,
      html: htmlContent
    };
    
    // Check if email configuration is available
    if (!process.env.EMAIL_HOST || !process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.log('Email configuration not available. Would have sent:', mailOptions);
      
      return res.status(200).json({
        success: true,
        message: 'Email would have been sent (email configuration not available)',
        demo: true
      });
    }
    
    // Send email
    await transporter.sendMail(mailOptions);
    
    res.status(200).json({
      success: true,
      message: 'Booking confirmation email sent successfully'
    });
  } catch (error) {
    console.error('Email sending error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during email sending'
    });
  }
};

// Generate email template for booking confirmation
function generateBookingConfirmationTemplate(bookingDetails) {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
        <div style="background-color: #ed8936; padding: 15px; text-align: center; border-radius: 5px 5px 0 0;">
            <h1 style="color: white; margin: 0;">Booking Confirmation</h1>
        </div>
        
        <div style="padding: 20px;">
            <p>Dear ${bookingDetails.name},</p>
            
            <p>Thank you for booking a tour with CulTour Maharashtra. Your booking has been confirmed!</p>
            
            <div style="background-color: #f7fafc; padding: 15px; border-radius: 5px; margin: 20px 0;">
                <h3 style="margin-top: 0;">Tour Details</h3>
                <p><strong>Date:</strong> ${bookingDetails.date} (${bookingDetails.day})</p>
                <p><strong>Time:</strong> ${bookingDetails.time}</p>
                <p><strong>Duration:</strong> ${bookingDetails.duration}</p>
                <p><strong>Meeting Point:</strong> ${bookingDetails.meetingPoint}</p>
                <p><strong>Total Amount:</strong> ${bookingDetails.totalAmount}</p>
                <p><strong>Payment Status:</strong> ${bookingDetails.paymentStatus}</p>
            </div>
            
            <p>Please arrive at the meeting point 15 minutes before the scheduled time. Don't forget to bring comfortable shoes, water, and a camera!</p>
            
            <p>If you have any questions or need to make changes to your booking, please contact us at support@cultourmaharashtra.com or call +91 98765 43210.</p>
            
            <p>We look forward to showing you the best of Maharashtra!</p>
            
            <p>Best regards,<br>The CulTour Maharashtra Team</p>
        </div>
        
        <div style="background-color: #f7fafc; padding: 15px; text-align: center; font-size: 12px; color: #718096; border-radius: 0 0 5px 5px;">
            <p>&copy; 2023 CulTour Maharashtra. All rights reserved.</p>
        </div>
    </div>
  `;
}