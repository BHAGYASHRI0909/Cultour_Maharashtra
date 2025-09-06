/**
 * Email utilities for CulTour Maharashtra
 */

// Send booking confirmation email
async function sendBookingConfirmationEmail(booking, user) {
    try {
        // Prepare email data
        const emailData = {
            to: user.email,
            subject: 'Your Tour Booking Confirmation - CulTour Maharashtra',
            bookingDetails: {
                name: user.name,
                date: formatDate(booking.date),
                day: new Date(booking.date).toLocaleDateString('en-US', { weekday: 'long' }),
                time: formatTime(booking.start_time),
                duration: booking.duration + ' hour(s)',
                meetingPoint: booking.meeting_point,
                totalAmount: formatCurrency(booking.total_amount),
                paymentStatus: booking.is_paid ? 'Paid' : 'Pending'
            }
        };
        
        // In a real application, this would make an API call to send the email
        console.log('Sending booking confirmation email:', emailData);
        
        // For demo purposes, we'll simulate an API call
        const response = await fetch('/api/emails/confirmation', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(emailData)
        }).catch(() => {
            // If the API call fails, we'll just log it and continue
            console.log('Email API not available, but would have sent:', emailData);
            return { ok: true };
        });
        
        return response.ok;
    } catch (error) {
        console.error('Error sending confirmation email:', error);
        return false;
    }
}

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