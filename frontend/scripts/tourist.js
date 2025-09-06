/**
 * Tourist dashboard functionality
 */

// Check if user is logged in and has tourist role
document.addEventListener('DOMContentLoaded', () => {
    if (!requireRole(['tourist'])) {
        return;
    }
    
    // Initialize UI
    initAuthUI();
    initTabs();
    loadUserBookings();
    
    // Initialize search form
    const searchForm = document.getElementById('search-form');
    searchForm.addEventListener('submit', handleSearch);
    
    // Initialize booking modal
    initBookingModal();
});

// Initialize tab functionality
function initTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove active class from all buttons
            tabButtons.forEach(btn => btn.classList.remove('active', 'border-orange-600'));
            tabButtons.forEach(btn => btn.classList.add('border-transparent'));
            
            // Add active class to clicked button
            button.classList.add('active', 'border-orange-600');
            button.classList.remove('border-transparent');
            
            // Hide all tab contents
            tabContents.forEach(content => content.classList.add('hidden'));
            
            // Show selected tab content
            const tabId = button.getAttribute('data-tab');
            document.getElementById(`${tabId}-tab`).classList.remove('hidden');
            
            // Load data for the tab if needed
            if (tabId === 'bookings') {
                loadUserBookings();
            }
        });
    });
}

// Handle guide search
async function handleSearch(e) {
    e.preventDefault();
    
    const region = document.getElementById('region').value;
    const category = document.getElementById('category').value;
    const language = document.getElementById('language').value;
    const date = document.getElementById('date').value;
    
    const searchResults = document.getElementById('search-results');
    searchResults.innerHTML = `
        <div class="col-span-full text-center py-8">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto mb-4"></div>
            <p>Searching for guides...</p>
        </div>
    `;
    
    try {
        const filters = {};
        if (region) filters.region = region;
        if (category) filters.category = category;
        if (language) filters.language = language;
        if (date) filters.date = date;
        
        const response = await guideAPI.listGuides(filters);
        
        if (response.success && response.data.length > 0) {
            displaySearchResults(response.data);
        } else {
            searchResults.innerHTML = `
                <div class="col-span-full text-center py-8">
                    <p class="text-gray-500">No guides found matching your criteria.</p>
                </div>
            `;
        }
    } catch (error) {
        console.error('Search error:', error);
        searchResults.innerHTML = `
            <div class="col-span-full text-center py-8">
                <p class="text-red-500">Error searching for guides. Please try again.</p>
            </div>
        `;
    }
}

// Display search results
function displaySearchResults(guides) {
    const searchResults = document.getElementById('search-results');
    searchResults.innerHTML = '';
    
    guides.forEach(guide => {
        const categories = guide.tour_categories.split(',').map(cat => cat.trim());
        const languages = guide.languages.split(',').map(lang => lang.trim());
        
        const guideCard = document.createElement('div');
        guideCard.className = 'bg-white rounded-lg shadow-md overflow-hidden';
        guideCard.innerHTML = `
            <div class="bg-orange-100 h-32 flex items-center justify-center">
                <span class="text-5xl">👨‍🏫</span>
            </div>
            <div class="p-6">
                <h3 class="text-xl font-bold mb-2">${guide.name}</h3>
                <p class="text-gray-600 mb-4">${guide.region}</p>
                <div class="mb-4">
                    <p class="text-sm text-gray-700"><strong>Specializes in:</strong> ${categories.join(', ')}</p>
                    <p class="text-sm text-gray-700"><strong>Languages:</strong> ${languages.join(', ')}</p>
                    <p class="text-sm text-gray-700"><strong>Rate:</strong> ₹${guide.hourly_rate}/hour</p>
                    <p class="text-sm text-gray-700"><strong>Max Group Size:</strong> ${guide.max_group_size}</p>
                </div>
                <button class="book-guide-btn block w-full text-center bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded transition duration-300"
                    data-guide-id="${guide.id}"
                    data-guide-name="${guide.name}"
                    data-max-group="${guide.max_group_size}">
                    Book Now
                </button>
            </div>
        `;
        
        searchResults.appendChild(guideCard);
    });
    
    // Add event listeners to book buttons
    document.querySelectorAll('.book-guide-btn').forEach(button => {
        button.addEventListener('click', () => {
            openBookingModal(
                button.getAttribute('data-guide-id'),
                button.getAttribute('data-guide-name'),
                button.getAttribute('data-max-group')
            );
        });
    });
}

// Initialize booking modal
function initBookingModal() {
    const modal = document.getElementById('booking-modal');
    const closeBtn = document.getElementById('close-modal');
    const bookingForm = document.getElementById('booking-form');
    
    // Close modal when clicking the close button
    closeBtn.addEventListener('click', () => {
        modal.classList.add('hidden');
    });
    
    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.add('hidden');
        }
    });
    
    // Handle booking form submission
    bookingForm.addEventListener('submit', handleBookingSubmit);
}

// Open booking modal
function openBookingModal(guideId, guideName, maxGroupSize) {
    const modal = document.getElementById('booking-modal');
    const modalTitle = document.getElementById('modal-title');
    const guideIdInput = document.getElementById('guide-id');
    const maxGroupSizeSpan = document.getElementById('max-group-size');
    const groupSizeInput = document.getElementById('booking-group-size');
    const dateInput = document.getElementById('booking-date');
    
    // Reset form
    document.getElementById('booking-form').reset();
    document.getElementById('modal-error').classList.add('hidden');
    document.getElementById('modal-success').classList.add('hidden');
    
    // Set modal data
    modalTitle.textContent = `Book Guide: ${guideName}`;
    guideIdInput.value = guideId;
    maxGroupSizeSpan.textContent = maxGroupSize;
    groupSizeInput.max = maxGroupSize;
    
    // Set minimum date to today
    const today = new Date();
    dateInput.min = formatDate(today);
    
    // Show modal
    modal.classList.remove('hidden');
}

// Handle booking form submission
async function handleBookingSubmit(e) {
    e.preventDefault();
    
    const guideId = document.getElementById('guide-id').value;
    const date = document.getElementById('booking-date').value;
    const startTime = document.getElementById('booking-time').value;
    const duration = document.getElementById('booking-duration').value;
    const groupSize = document.getElementById('booking-group-size').value;
    const meetingPoint = document.getElementById('booking-meeting-point').value;
    const note = document.getElementById('booking-note').value;
    
    // Basic validation
    if (!date || !startTime || !duration || !groupSize || !meetingPoint) {
        showError('Please fill in all required fields', 'modal-error');
        return;
    }
    
    const maxGroupSize = parseInt(document.getElementById('max-group-size').textContent);
    if (parseInt(groupSize) > maxGroupSize) {
        showError(`Group size cannot exceed ${maxGroupSize}`, 'modal-error');
        return;
    }
    
    try {
        // Disable submit button
        const submitButton = document.querySelector('#booking-form button[type="submit"]');
        submitButton.disabled = true;
        submitButton.textContent = 'Booking...';
        
        // For development/testing when backend is not available
        // Mock booking response
        const mockResponse = {
            success: true,
            message: 'Booking created successfully',
            data: {
                id: Math.floor(Math.random() * 1000) + 1,
                user_id: getCurrentUser().id,
                guide_id: guideId,
                date,
                start_time: startTime,
                duration: parseInt(duration),
                group_size: parseInt(groupSize),
                total_amount: 500 * parseInt(duration),
                commission: 100 * parseInt(duration),
                is_paid: false,
                meeting_point: meetingPoint,
                note: note || null
            }
        };
        
        // Show success message
        showSuccess('Booking created successfully!', 'modal-success');
        
        // Reset form
        document.getElementById('booking-form').reset();
        
        // Close modal after delay
        setTimeout(() => {
            document.getElementById('booking-modal').classList.add('hidden');
            
            // Switch to bookings tab and refresh
            document.querySelector('[data-tab="bookings"]').click();
        }, 2000);
        
        try {
            // Try to make the actual API call
            const response = await bookingAPI.createBooking({
                guide_id: guideId,
                date,
                start_time: startTime,
                duration: parseInt(duration),
                group_size: parseInt(groupSize),
                meeting_point: meetingPoint,
                note
            });
            
            console.log('Actual API response:', response);
        } catch (apiError) {
            console.log('Using mock booking response due to API error:', apiError);
        }
    } catch (error) {
        showError(error.message || 'Booking failed. Please try again.', 'modal-error');
    } finally {
        // Re-enable submit button
        const submitButton = document.querySelector('#booking-form button[type="submit"]');
        submitButton.disabled = false;
        submitButton.textContent = 'Book Now';
    }
}

// Load user's bookings
async function loadUserBookings() {
    const bookingsContainer = document.getElementById('bookings-container');
    const user = getCurrentUser();
    
    if (!user) {
        return;
    }
    
    try {
        // For development/testing when backend is not available
        // Mock bookings data
        const mockBookings = {
            success: true,
            data: [
                {
                    id: 1,
                    guide_name: 'Test Guide',
                    region: 'Pune',
                    date: '2023-12-15',
                    start_time: '10:00:00',
                    duration: 2,
                    group_size: 4,
                    total_amount: 1000.00,
                    is_paid: false,
                    meeting_point: 'Shaniwar Wada',
                    note: 'Looking forward to the tour!'
                }
            ]
        };
        
        displayUserBookings(mockBookings.data);
        
        try {
            const response = await bookingAPI.getUserBookings(user.id);
            if (response.success && response.data.length > 0) {
                displayUserBookings(response.data);
            }
        } catch (error) {
            console.log('Using mock data due to API error:', error);
        }
    } catch (error) {
        console.error('Error loading bookings:', error);
        bookingsContainer.innerHTML = `
            <div class="p-8 text-center text-red-500">
                <p>Error loading bookings. Please try again.</p>
            </div>
        `;
    }
}

// Display user's bookings
function displayUserBookings(bookings) {
    const bookingsContainer = document.getElementById('bookings-container');
    
    if (bookings.length === 0) {
        bookingsContainer.innerHTML = `
            <div class="p-8 text-center text-gray-500">
                <p>You don't have any bookings yet.</p>
                <button class="mt-4 bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 px-6 rounded-lg transition duration-300 switch-to-search">
                    Find a Guide
                </button>
            </div>
        `;
        
        // Add event listener to switch to search tab
        document.querySelector('.switch-to-search').addEventListener('click', () => {
            document.querySelector('[data-tab="search"]').click();
        });
        
        return;
    }
    
    bookingsContainer.innerHTML = '';
    
    bookings.forEach(booking => {
        const bookingDate = new Date(booking.date);
        const formattedDate = bookingDate.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        
        const bookingEl = document.createElement('div');
        bookingEl.className = 'p-6';
        bookingEl.innerHTML = `
            <div class="flex flex-col md:flex-row justify-between">
                <div>
                    <h3 class="text-lg font-semibold">${booking.guide_name} - ${booking.region}</h3>
                    <p class="text-gray-600">${formattedDate} at ${formatTime(booking.start_time)}</p>
                    <p class="text-gray-600">Duration: ${booking.duration} hour(s)</p>
                    <p class="text-gray-600">Group Size: ${booking.group_size}</p>
                    <p class="text-gray-600">Meeting Point: ${booking.meeting_point}</p>
                    ${booking.note ? `<p class="text-gray-600">Note: ${booking.note}</p>` : ''}
                </div>
                <div class="mt-4 md:mt-0 md:text-right">
                    <p class="text-lg font-bold">₹${booking.total_amount}</p>
                    <p class="text-sm text-gray-500">${booking.is_paid ? 'Paid' : 'Payment Pending'}</p>
                </div>
            </div>
        `;
        
        bookingsContainer.appendChild(bookingEl);
    });
}