/**
 * Booking script for CulTour Maharashtra
 */

document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in and is a tourist
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
        return;
    }
    
    const user = getCurrentUser();
    if (user.role !== 'tourist') {
        window.location.href = 'index.html';
        return;
    }
    
    // Handle booking form submission
    const bookingForm = document.getElementById('booking-form');
    if (bookingForm) {
        bookingForm.addEventListener('submit', handleBookingSubmission);
        
        // Calculate total amount when inputs change
        const dateInput = document.getElementById('booking-date');
        const startTimeInput = document.getElementById('start-time');
        const durationInput = document.getElementById('duration');
        const groupSizeInput = document.getElementById('group-size');
        
        if (dateInput && startTimeInput && durationInput && groupSizeInput) {
            [dateInput, startTimeInput, durationInput, groupSizeInput].forEach(input => {
                input.addEventListener('change', calculateTotalAmount);
            });
        }
    }
});

// Calculate total amount based on guide hourly rate and booking duration
function calculateTotalAmount() {
    const guideId = document.getElementById('guide-id')?.value;
    const duration = document.getElementById('duration')?.value;
    const groupSize = document.getElementById('group-size')?.value;
    const hourlyRateElement = document.getElementById('guide-hourly-rate');
    const totalAmountElement = document.getElementById('total-amount');
    
    if (!guideId || !duration || !groupSize || !hourlyRateElement || !totalAmountElement) {
        return;
    }
    
    const hourlyRate = parseFloat(hourlyRateElement.dataset.rate || 0);
    const totalAmount = hourlyRate * parseInt(duration);
    
    totalAmountElement.textContent = formatCurrency(totalAmount);
    document.getElementById('booking-total-amount').value = totalAmount;
}

async function handleBookingSubmission(e) {
    e.preventDefault();
    
    // Get form data
    const guideId = document.getElementById('guide-id').value;
    const date = document.getElementById('booking-date').value;
    const startTime = document.getElementById('start-time').value;
    const duration = document.getElementById('duration').value;
    const groupSize = document.getElementById('group-size').value;
    const meetingPoint = document.getElementById('meeting-point').value;
    const note = document.getElementById('booking-note').value;
    const totalAmount = document.getElementById('booking-total-amount').value;
    
    // Basic validation
    if (!guideId || !date || !startTime || !duration || !groupSize || !meetingPoint || !totalAmount) {
        showError('Please fill in all required fields');
        return;
    }
    
    try {
        // Disable submit button
        const submitButton = document.querySelector('button[type="submit"]');
        submitButton.disabled = true;
        submitButton.textContent = 'Processing...';
        
        // Prepare booking data
        const bookingData = {
            guide_id: parseInt(guideId),
            date,
            start_time: startTime,
            duration: parseInt(duration),
            group_size: parseInt(groupSize),
            meeting_point: meetingPoint,
            note,
            total_amount: parseFloat(totalAmount)
        };
        
        // Send booking request
        const response = await bookingAPI.createBooking(bookingData);
        
        if (response.success) {
            // Show success popup
            showBookingConfirmation(response.booking || bookingData);
            
            // Send confirmation email
            await sendBookingConfirmationEmail(response.booking || bookingData);
            
            // Redirect to booking confirmation page after a delay
            setTimeout(() => {
                window.location.href = 'booking-confirmation.html?id=' + (response.booking?.id || '');
            }, 3000);
        } else {
            showError(response.message || 'Booking failed');
            submitButton.disabled = false;
            submitButton.textContent = 'Book Now';
        }
    } catch (error) {
        showError(error.message || 'An error occurred during booking');
        
        // Re-enable submit button
        const submitButton = document.querySelector('button[type="submit"]');
        submitButton.disabled = false;
        submitButton.textContent = 'Book Now';
    }
}

// Send booking confirmation email
async function sendBookingConfirmationEmail(booking) {
    try {
        const user = getCurrentUser();
        
        // Prepare email data
        const emailData = {
            to: user.email,
            subject: 'Your Tour Booking Confirmation',
            bookingDetails: {
                name: user.name,
                date: formatDate(booking.date),
                day: new Date(booking.date).toLocaleDateString('en-US', { weekday: 'long' }),
                time: formatTime(booking.start_time),
                duration: booking.duration + ' hour(s)',
                meetingPoint: booking.meeting_point,
                totalAmount: formatCurrency(booking.total_amount),
                paymentStatus: 'Pending'
            }
        };
        
        // In a real application, this would make an API call to send the email
        console.log('Sending booking confirmation email:', emailData);
        
        // For demo purposes, we'll just simulate a successful email send
        return true;
    } catch (error) {
        console.error('Error sending confirmation email:', error);
        return false;
    }
}

// Show booking confirmation popup
function showBookingConfirmation(booking) {
    // Create popup element
    const popup = document.createElement('div');
    popup.className = 'fixed top-0 left-0 w-full h-full flex items-center justify-center bg-black bg-opacity-50 z-50';
    popup.innerHTML = `
        <div class="bg-white rounded-lg p-8 max-w-md w-full mx-4">
            <div class="text-center">
                <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
                    <svg class="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                    </svg>
                </div>
                <h3 class="text-lg leading-6 font-medium text-gray-900 mb-2">Booking Confirmed!</h3>
                <p class="text-sm text-gray-500 mb-4">Your tour has been successfully booked.</p>
                <div class="text-left bg-gray-50 p-4 rounded mb-4">
                    <p class="text-sm mb-1"><strong>Date:</strong> ${formatDate(booking.date)}</p>
                    <p class="text-sm mb-1"><strong>Time:</strong> ${formatTime(booking.start_time)}</p>
                    <p class="text-sm mb-1"><strong>Duration:</strong> ${booking.duration} hour(s)</p>
                    <p class="text-sm mb-1"><strong>Meeting Point:</strong> ${booking.meeting_point}</p>
                    <p class="text-sm mb-1"><strong>Total Amount:</strong> ${formatCurrency(booking.total_amount)}</p>
                    <p class="text-sm"><strong>Payment Status:</strong> Pending</p>
                </div>
                <p class="text-sm text-gray-500">A confirmation email has been sent to your registered email address.</p>
            </div>
        </div>
    `;
    
    // Add to document
    document.body.appendChild(popup);
    
    // Remove after delay
    setTimeout(() => {
        document.body.removeChild(popup);
    }, 3000);
}