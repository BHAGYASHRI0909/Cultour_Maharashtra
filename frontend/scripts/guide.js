/**
 * Guide dashboard functionality
 */

// Global variables
let guideId = null;

// Check if user is logged in and has guide role
document.addEventListener('DOMContentLoaded', () => {
    if (!requireRole(['guide'])) {
        return;
    }
    
    // Initialize UI
    initAuthUI();
    initTabs();
    
    // Load guide profile
    loadGuideProfile();
    
    // Initialize forms
    initProfileForm();
    initAvailabilityForm();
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
            if (tabId === 'bookings' && guideId) {
                loadGuideBookings();
            } else if (tabId === 'availability' && guideId) {
                loadGuideAvailability();
            }
        });
    });
}

// Load guide profile
async function loadGuideProfile() {
    try {
        // For development/testing when backend is not available
        // Mock guide profile data
        const mockGuide = {
            id: 1,
            user_id: getCurrentUser().id,
            name: getCurrentUser().name,
            region: 'Pune',
            tour_categories: 'Heritage, Food Walk, Nature',
            hourly_rate: 500.00,
            max_group_size: 10,
            languages: 'English, Hindi, Marathi',
            description: 'Experienced guide with knowledge of Pune\'s rich history and culture.',
            available_days: 'Monday, Tuesday, Wednesday, Thursday, Friday'
        };
        
        guideId = mockGuide.id;
        populateProfileForm(mockGuide);
        loadGuideAvailability();
        
        try {
            // Try to get actual guide data from API
            const response = await guideAPI.listGuides();
            
            if (response.success) {
                const user = getCurrentUser();
                
                // Find guide profile for current user
                const guide = response.data.find(g => g.user_id === user.id);
                
                if (guide) {
                    guideId = guide.id;
                    populateProfileForm(guide);
                    loadGuideAvailability();
                }
            }
        } catch (error) {
            console.log('Using mock guide data due to API error:', error);
        }
    } catch (error) {
        console.error('Error loading guide profile:', error);
        showError('Failed to load your guide profile.', 'profile-error');
    }
}

// Populate profile form with guide data
function populateProfileForm(guide) {
    document.getElementById('region').value = guide.region || '';
    document.getElementById('hourly-rate').value = guide.hourly_rate || '';
    document.getElementById('max-group-size').value = guide.max_group_size || '';
    document.getElementById('description').value = guide.description || '';
    
    // Set tour categories
    const categories = guide.tour_categories ? guide.tour_categories.split(',').map(cat => cat.trim()) : [];
    document.querySelectorAll('input[name="tour_categories"]').forEach(checkbox => {
        checkbox.checked = categories.includes(checkbox.value);
    });
    
    // Set languages
    const languages = guide.languages ? guide.languages.split(',').map(lang => lang.trim()) : [];
    document.querySelectorAll('input[name="languages"]').forEach(checkbox => {
        checkbox.checked = languages.includes(checkbox.value);
    });
}

// Initialize profile form
function initProfileForm() {
    const profileForm = document.getElementById('profile-form');
    
    profileForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Get form data
        const region = document.getElementById('region').value;
        const hourlyRate = document.getElementById('hourly-rate').value;
        const maxGroupSize = document.getElementById('max-group-size').value;
        const description = document.getElementById('description').value;
        
        // Get selected tour categories
        const tourCategories = [];
        document.querySelectorAll('input[name="tour_categories"]:checked').forEach(checkbox => {
            tourCategories.push(checkbox.value);
        });
        
        // Get selected languages
        const languages = [];
        document.querySelectorAll('input[name="languages"]:checked').forEach(checkbox => {
            languages.push(checkbox.value);
        });
        
        // Basic validation
        if (!region || !hourlyRate || !maxGroupSize || !description) {
            showError('Please fill in all required fields', 'profile-error');
            return;
        }
        
        if (tourCategories.length === 0) {
            showError('Please select at least one tour category', 'profile-error');
            return;
        }
        
        if (languages.length === 0) {
            showError('Please select at least one language', 'profile-error');
            return;
        }
        
        try {
            // Disable submit button
            const submitButton = profileForm.querySelector('button[type="submit"]');
            submitButton.disabled = true;
            submitButton.textContent = 'Saving...';
            
            // For development/testing when backend is not available
            // Mock profile creation response
            const mockResponse = {
                success: true,
                message: 'Guide profile created successfully',
                guideId: guideId || 1
            };
            
            // Show success message
            showSuccess('Profile saved successfully!', 'profile-success');
            
            // If this is a new profile, set the guide ID
            if (!guideId) {
                guideId = mockResponse.guideId;
                
                // Switch to availability tab
                setTimeout(() => {
                    document.querySelector('[data-tab="availability"]').click();
                }, 1500);
            }
            
            try {
                // Try to make the actual API call
                const response = await guideAPI.createProfile({
                    region,
                    tour_categories: tourCategories.join(', '),
                    hourly_rate: parseFloat(hourlyRate),
                    max_group_size: parseInt(maxGroupSize),
                    languages: languages.join(', '),
                    description
                });
                
                console.log('Actual API response:', response);
            } catch (apiError) {
                console.log('Using mock profile response due to API error:', apiError);
            }
        } catch (error) {
            showError(error.message || 'Failed to save profile. Please try again.', 'profile-error');
        } finally {
            // Re-enable submit button
            const submitButton = profileForm.querySelector('button[type="submit"]');
            submitButton.disabled = false;
            submitButton.textContent = 'Save Profile';
        }
    });
}

// Initialize availability form
function initAvailabilityForm() {
    const availabilityForm = document.getElementById('availability-form');
    
    availabilityForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        if (!guideId) {
            showError('Please complete your profile first', 'availability-error');
            return;
        }
        
        // Get form data
        const weekday = document.getElementById('weekday').value;
        const startTime = document.getElementById('start-time').value;
        const endTime = document.getElementById('end-time').value;
        
        // Basic validation
        if (!weekday || !startTime || !endTime) {
            showError('Please fill in all fields', 'availability-error');
            return;
        }
        
        if (startTime >= endTime) {
            showError('End time must be after start time', 'availability-error');
            return;
        }
        
        try {
            // Disable submit button
            const submitButton = availabilityForm.querySelector('button[type="submit"]');
            submitButton.disabled = true;
            submitButton.textContent = 'Saving...';
            
            // For development/testing when backend is not available
            // Mock availability response
            const mockResponse = {
                success: true,
                message: 'Availability set successfully'
            };
            
            // Show success message
            showSuccess('Availability saved successfully!', 'availability-success');
            
            // Reset form
            availabilityForm.reset();
            
            // Reload availability
            loadGuideAvailability();
            
            try {
                // Try to make the actual API call
                const response = await guideAPI.setAvailability({
                    weekday,
                    start_time: startTime,
                    end_time: endTime
                });
                
                console.log('Actual API response:', response);
            } catch (apiError) {
                console.log('Using mock availability response due to API error:', apiError);
            }
        } catch (error) {
            showError(error.message || 'Failed to save availability. Please try again.', 'availability-error');
        } finally {
            // Re-enable submit button
            const submitButton = availabilityForm.querySelector('button[type="submit"]');
            submitButton.disabled = false;
            submitButton.textContent = 'Add Availability';
        }
    });
}

// Load guide availability
async function loadGuideAvailability() {
    if (!guideId) return;
    
    const tableBody = document.getElementById('availability-table-body');
    tableBody.innerHTML = `
        <tr>
            <td class="px-6 py-4 whitespace-nowrap text-center text-gray-500" colspan="3">
                <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-orange-600 mx-auto"></div>
                <p class="mt-2">Loading availability...</p>
            </td>
        </tr>
    `;
    
    try {
        // For development/testing when backend is not available
        // Mock availability data
        const mockAvailableDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
        displayAvailability(mockAvailableDays);
        
        try {
            // Try to get actual availability data from API
            const response = await guideAPI.listGuides();
            
            if (response.success) {
                const guide = response.data.find(g => g.id === guideId);
                
                if (guide && guide.available_days) {
                    // Get guide's availability
                    const availableDays = guide.available_days.split(', ');
                    
                    if (availableDays.length > 0) {
                        displayAvailability(availableDays);
                    }
                }
            }
        } catch (error) {
            console.log('Using mock availability data due to API error:', error);
        }
    } catch (error) {
        console.error('Error loading availability:', error);
        tableBody.innerHTML = `
            <tr>
                <td class="px-6 py-4 whitespace-nowrap text-center text-red-500" colspan="3">
                    Failed to load availability. Please try again.
                </td>
            </tr>
        `;
    }
}

// Display guide availability
function displayAvailability(availableDays) {
    const tableBody = document.getElementById('availability-table-body');
    tableBody.innerHTML = '';
    
    if (!availableDays || availableDays.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td class="px-6 py-4 whitespace-nowrap text-center text-gray-500" colspan="3">
                    No availability set. Add your available days and times above.
                </td>
            </tr>
        `;
        return;
    }
    
    // Sort days in week order
    const dayOrder = {
        'Monday': 1,
        'Tuesday': 2,
        'Wednesday': 3,
        'Thursday': 4,
        'Friday': 5,
        'Saturday': 6,
        'Sunday': 7
    };
    
    availableDays.sort((a, b) => dayOrder[a] - dayOrder[b]);
    
    availableDays.forEach(day => {
        const row = document.createElement('tr');
        
        // For this simple display, we're just showing the days
        // In a real app, we would fetch the actual times from the API
        row.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap">${day}</td>
            <td class="px-6 py-4 whitespace-nowrap">9:00 AM</td>
            <td class="px-6 py-4 whitespace-nowrap">5:00 PM</td>
        `;
        
        tableBody.appendChild(row);
    });
}

// Load guide bookings
async function loadGuideBookings() {
    if (!guideId) return;
    
    const bookingsContainer = document.getElementById('bookings-container');
    
    try {
        // For development/testing when backend is not available
        // Mock bookings data
        const mockBookings = {
            success: true,
            data: [
                {
                    id: 1,
                    tourist_name: 'Test Tourist',
                    tourist_email: 'tourist@example.com',
                    date: '2023-12-15',
                    start_time: '10:00:00',
                    duration: 2,
                    group_size: 4,
                    total_amount: 1000.00,
                    commission: 200.00,
                    is_paid: false,
                    meeting_point: 'Shaniwar Wada',
                    note: 'Looking forward to the tour!'
                }
            ]
        };
        
        if (mockBookings.data.length > 0) {
            displayGuideBookings(mockBookings.data);
        } else {
            bookingsContainer.innerHTML = `
                <div class="p-8 text-center text-gray-500">
                    <p>You don't have any bookings yet.</p>
                    <p class="mt-2">Complete your profile and set your availability to start receiving bookings.</p>
                </div>
            `;
        }
        
        try {
            // Try to get actual bookings data from API
            const response = await bookingAPI.getGuideBookings(guideId);
            
            if (response.success) {
                if (response.data.length > 0) {
                    displayGuideBookings(response.data);
                }
            }
        } catch (error) {
            console.log('Using mock bookings data due to API error:', error);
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

// Display guide bookings
function displayGuideBookings(bookings) {
    const bookingsContainer = document.getElementById('bookings-container');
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
                    <h3 class="text-lg font-semibold">Booking with ${booking.tourist_name}</h3>
                    <p class="text-gray-600">${formattedDate} at ${formatTime(booking.start_time)}</p>
                    <p class="text-gray-600">Duration: ${booking.duration} hour(s)</p>
                    <p class="text-gray-600">Group Size: ${booking.group_size}</p>
                    <p class="text-gray-600">Meeting Point: ${booking.meeting_point}</p>
                    ${booking.note ? `<p class="text-gray-600">Note: ${booking.note}</p>` : ''}
                    <p class="text-gray-600">Contact: ${booking.tourist_email}</p>
                </div>
                <div class="mt-4 md:mt-0 md:text-right">
                    <p class="text-lg font-bold">₹${booking.total_amount}</p>
                    <p class="text-sm text-gray-500">Commission: ₹${booking.commission}</p>
                    <p class="text-sm text-gray-500">${booking.is_paid ? 'Paid' : 'Payment Pending'}</p>
                </div>
            </div>
        `;
        
        bookingsContainer.appendChild(bookingEl);
    });
}