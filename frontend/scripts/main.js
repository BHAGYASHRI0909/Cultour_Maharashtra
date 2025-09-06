/**
 * Main JavaScript file for shared functionality across pages
 */

// Update navigation based on authentication status
function updateNavigation() {
    const navLinks = document.getElementById('nav-links');
    if (!navLinks) return;
    
    if (isLoggedIn()) {
        const user = getCurrentUser();
        let dashboardLink = 'tourist-dashboard.html';
        
        if (user.role === 'guide') {
            dashboardLink = 'guide-dashboard.html';
        } else if (user.role === 'admin') {
            dashboardLink = 'admin.html';
        }
        
        navLinks.innerHTML = `
            <a href="${dashboardLink}" class="hover:underline">Dashboard</a>
            <button id="logout-btn" class="bg-white text-orange-600 hover:bg-gray-100 px-4 py-2 rounded-lg font-medium">Logout</button>
        `;
        
        // Add event listener to logout button
        document.getElementById('logout-btn').addEventListener('click', logout);
    } else {
        navLinks.innerHTML = `
            <a href="login.html" class="hover:underline">Login</a>
            <a href="register.html" class="hover:underline">Tourist Register</a>
            <a href="guide-register.html" class="bg-white text-orange-600 hover:bg-gray-100 px-4 py-2 rounded-lg font-medium">Guide Register</a>
        `;
    }
}

// Format currency
function formatCurrency(amount) {
    return '₹' + parseFloat(amount).toFixed(2);
}

// Initialize page
document.addEventListener('DOMContentLoaded', () => {
    // Update navigation on all pages
    updateNavigation();
    
    // Add any other common initialization here
});