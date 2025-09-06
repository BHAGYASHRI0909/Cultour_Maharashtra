/**
 * Admin dashboard functionality
 */

// Check if user is logged in and has admin role
document.addEventListener('DOMContentLoaded', () => {
    if (!requireRole(['admin'])) {
        return;
    }
    
    // Initialize UI
    initAuthUI();
    initTabs();
    
    // Load statistics
    loadStats();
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
                loadAllBookings();
            }
        });
    });
}

// Load platform statistics
async function loadStats() {
    try {
        // For development/testing when backend is not available
        // Mock statistics data
        const mockStats = {
            success: true,
            data: {
                totalCommission: 1500.00,
                guideStats: [
                    {
                        guide_id: 1,
                        guide_name: 'Test Guide',
                        email: 'guide@example.com',
                        booking_count: 5,
                        total_commission: 1500.00,
                        total_earnings: 7500.00
                    }
                ],
                userStats: [
                    { role: 'admin', count: 1 },
                    { role: 'guide', count: 1 },
                    { role: 'tourist', count: 1 }
                ],
                recentBookings: [
                    {
                        id: 1,
                        tourist_name: 'Test Tourist',
                        guide_name: 'Test Guide',
                        region: 'Pune',
                        date: '2023-12-15',
                        start_time: '10:00:00',
                        duration: 2,
                        group_size: 4,
                        total_amount: 1000.00,
                        commission: 200.00,
                        is_paid: true,
                        meeting_point: 'Shaniwar Wada',
                        created_at: '2023-12-10T10:30:00'
                    }
                ]
            }
        };
        
        displayStats(mockStats.data);
        
        try {
            const response = await adminAPI.getStats();
            if (response.success) {
                displayStats(response.data);
            }
        } catch (error) {
            console.log('Using mock data due to API error:', error);
        }
    } catch (error) {
        console.error('Error loading statistics:', error);
        showError('Error loading statistics. Please try again.');
    }
}

// Display platform statistics
function displayStats(data) {
    // Display total commission
    document.getElementById('total-commission').textContent = `₹${data.totalCommission.toFixed(2)}`;
    
    // Display total bookings
    let totalBookings = 0;
    if (data.guideStats) {
        data.guideStats.forEach(guide => {
            if (guide.booking_count) {
                totalBookings += guide.booking_count;
            }
        });
    }
    document.getElementById('total-bookings').textContent = totalBookings;
    
    // Display user statistics
    const userStatsContainer = document.getElementById('user-stats');
    if (data.userStats && data.userStats.length > 0) {
        userStatsContainer.innerHTML = '';
        
        data.userStats.forEach(stat => {
            const userStatDiv = document.createElement('div');
            userStatDiv.innerHTML = `
                <h3 class="text-lg font-semibold mb-2">${capitalizeFirstLetter(stat.role)}s</h3>
                <p class="text-3xl font-bold text-orange-600">${stat.count}</p>
            `;
            userStatsContainer.appendChild(userStatDiv);
        });
        
        // Calculate total users
        const totalUsers = data.userStats.reduce((sum, stat) => sum + stat.count, 0);
        document.getElementById('total-users').textContent = totalUsers;
    }
    
    // Display guide statistics
    const guideStatsBody = document.getElementById('guide-stats-body');
    if (data.guideStats && data.guideStats.length > 0) {
        guideStatsBody.innerHTML = '';
        
        data.guideStats.forEach(guide => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td class="px-6 py-4 whitespace-nowrap">${guide.guide_name || 'N/A'}</td>
                <td class="px-6 py-4 whitespace-nowrap">${guide.email || 'N/A'}</td>
                <td class="px-6 py-4 whitespace-nowrap">${guide.booking_count || 0}</td>
                <td class="px-6 py-4 whitespace-nowrap">₹${(guide.total_earnings || 0).toFixed(2)}</td>
                <td class="px-6 py-4 whitespace-nowrap">₹${(guide.total_commission || 0).toFixed(2)}</td>
            `;
            guideStatsBody.appendChild(row);
        });
    } else {
        guideStatsBody.innerHTML = `
            <tr>
                <td class="px-6 py-4 whitespace-nowrap text-center text-gray-500" colspan="5">
                    No guide statistics available
                </td>
            </tr>
        `;
    }
}

// Load all bookings
async function loadAllBookings() {
    const bookingsBody = document.getElementById('all-bookings-body');
    
    try {
        // For development/testing when backend is not available
        // Mock bookings data
        const mockBookings = {
            success: true,
            data: [
                {
                    id: 1,
                    tourist_name: 'Test Tourist',
                    guide_name: 'Test Guide',
                    region: 'Pune',
                    date: '2023-12-15',
                    start_time: '10:00:00',
                    duration: 2,
                    group_size: 4,
                    total_amount: 1000.00,
                    commission: 200.00,
                    is_paid: true,
                    meeting_point: 'Shaniwar Wada',
                    created_at: '2023-12-10T10:30:00'
                }
            ]
        };
        
        displayAllBookings(mockBookings.data);
        
        try {
            const response = await adminAPI.getAllBookings();
            if (response.success) {
                displayAllBookings(response.data);
            }
        } catch (error) {
            console.log('Using mock data due to API error:', error);
        }
    } catch (error) {
        console.error('Error loading bookings:', error);
        bookingsBody.innerHTML = `
            <tr>
                <td class="px-6 py-4 whitespace-nowrap text-center text-red-500" colspan="8">
                    Error loading bookings. Please try again.
                </td>
            </tr>
        `;
    }
}

// Display all bookings
function displayAllBookings(bookings) {
    const bookingsBody = document.getElementById('all-bookings-body');
    bookingsBody.innerHTML = '';
    
    if (bookings.length === 0) {
        bookingsBody.innerHTML = `
            <tr>
                <td class="px-6 py-4 whitespace-nowrap text-center text-gray-500" colspan="8">
                    No bookings available
                </td>
            </tr>
        `;
        return;
    }
    
    bookings.forEach(booking => {
        const bookingDate = new Date(booking.date);
        const formattedDate = bookingDate.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap">${booking.id}</td>
            <td class="px-6 py-4 whitespace-nowrap">${formattedDate}</td>
            <td class="px-6 py-4 whitespace-nowrap">${booking.tourist_name}</td>
            <td class="px-6 py-4 whitespace-nowrap">${booking.guide_name}</td>
            <td class="px-6 py-4 whitespace-nowrap">${booking.region}</td>
            <td class="px-6 py-4 whitespace-nowrap">₹${booking.total_amount}</td>
            <td class="px-6 py-4 whitespace-nowrap">₹${booking.commission}</td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${booking.is_paid ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}">
                    ${booking.is_paid ? 'Paid' : 'Pending'}
                </span>
            </td>
        `;
        
        bookingsBody.appendChild(row);
    });
}

// Helper function to capitalize first letter
function capitalizeFirstLetter(string) {
    return string.charAt(0).toUpperCase() + string.slice(1);
}