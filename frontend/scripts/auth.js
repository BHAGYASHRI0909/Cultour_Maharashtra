/**
 * Authentication utilities for CulTour Maharashtra
 */

// Check if user is logged in
function isLoggedIn() {
    return localStorage.getItem('token') !== null;
}

// Get current user data
function getCurrentUser() {
    const userString = localStorage.getItem('user');
    if (!userString) return null;
    
    try {
        return JSON.parse(userString);
    } catch (error) {
        console.error('Error parsing user data:', error);
        return null;
    }
}

// Get user role
function getUserRole() {
    const user = getCurrentUser();
    return user ? user.role : null;
}

// Save user session after login/register
function saveUserSession(data) {
    console.log('Saving user session:', data);
    if (!data || !data.token || !data.user) {
        console.error('Invalid session data:', data);
        return;
    }
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    console.log('Session saved successfully');
}

// Clear user session on logout
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'login.html';
}

// Redirect if not logged in
function requireAuth() {
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

// Redirect if not the correct role
function requireRole(allowedRoles) {
    if (!requireAuth()) return false;
    
    const userRole = getUserRole();
    if (!allowedRoles.includes(userRole)) {
        alert(`Access denied. This page is only for ${allowedRoles.join(' or ')} users.`);
        redirectToDashboard();
        return false;
    }
    return true;
}

// Redirect to appropriate dashboard based on role
function redirectToDashboard() {
    const role = getUserRole();
    console.log('Redirecting to dashboard for role:', role);
    
    switch (role) {
        case 'tourist':
            window.location.href = 'tourist-dashboard.html';
            break;
        case 'guide':
            // Check if guide has verified their license
            const user = getCurrentUser();
            if (user && !user.licenseVerified) {
                window.location.href = 'guide-license.html';
            } else {
                window.location.href = 'guide-dashboard.html';
            }
            break;
        case 'admin':
            window.location.href = 'admin.html';
            break;
        default:
            console.log('No valid role found, redirecting to login');
            window.location.href = 'login.html';
    }
}

// Display error message
function showError(message, elementId = 'error-message') {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.classList.remove('hidden');
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            errorElement.classList.add('hidden');
        }, 5000);
    } else {
        alert(message);
    }
}

// Display success message
function showSuccess(message, elementId = 'success-message') {
    const successElement = document.getElementById(elementId);
    if (successElement) {
        successElement.textContent = message;
        successElement.classList.remove('hidden');
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            successElement.classList.add('hidden');
        }, 5000);
    } else {
        alert(message);
    }
}

// Format date to YYYY-MM-DD
function formatDate(date) {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// Format time from HH:MM:SS to HH:MM
function formatTime(time) {
    if (!time) return '';
    return time.substring(0, 5);
}

// Initialize auth-related UI elements
function initAuthUI() {
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            logout();
        });
    }
    
    const userNameElement = document.getElementById('user-name');
    if (userNameElement) {
        const user = getCurrentUser();
        if (user) {
            userNameElement.textContent = user.name;
        }
    }
}