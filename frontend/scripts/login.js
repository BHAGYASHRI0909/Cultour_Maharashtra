/**
 * Login script for CulTour Maharashtra
 */

document.addEventListener('DOMContentLoaded', () => {
    // Check if user is already logged in
    if (isLoggedIn()) {
        redirectToDashboard();
        return;
    }
    
    // Handle form submission
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Auto-fill test accounts when clicked
    document.querySelectorAll('.p-2.border.rounded').forEach(account => {
        account.addEventListener('click', () => {
            const emailText = account.querySelector('p:first-child').textContent;
            const passwordText = account.querySelector('p:last-child').textContent;
            
            const email = emailText.split(':')[1].trim();
            const password = passwordText.split(':')[1].trim();
            
            document.getElementById('email').value = email;
            document.getElementById('password').value = password;
        });
    });
});

async function handleLogin(e) {
    e.preventDefault();
    
    // Get form data
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    
    // Basic validation
    if (!email || !password) {
        showError('Please enter both email and password');
        return;
    }
    
    try {
        // Disable submit button
        const submitButton = document.querySelector('button[type="submit"]');
        submitButton.disabled = true;
        submitButton.textContent = 'Logging in...';
        
        // Clear previous error messages
        const errorElement = document.getElementById('error-message');
        if (errorElement) {
            errorElement.classList.add('hidden');
        }
        
        // Send login request
        const response = await authAPI.login({ email, password });
        
        if (response.success) {
            // Save user session
            saveUserSession(response);
            
            // Show success popup
            showSuccessPopup('Successfully logged in!');
            
            // Redirect to appropriate dashboard after a delay
            setTimeout(() => {
                redirectToDashboard();
            }, 2000);
        } else {
            showError(response.message || 'Login failed');
            submitButton.disabled = false;
            submitButton.textContent = 'Login';
        }
    } catch (error) {
        showError(error.message || 'Login failed. Please check your credentials.');
        
        // Re-enable submit button
        const submitButton = document.querySelector('button[type="submit"]');
        submitButton.disabled = false;
        submitButton.textContent = 'Login';
    }
}

// Show success popup
function showSuccessPopup(message) {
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
                <h3 class="text-lg leading-6 font-medium text-gray-900 mb-2">Success!</h3>
                <p class="text-sm text-gray-500 mb-4">${message}</p>
                <p class="text-sm text-gray-500">Redirecting to dashboard...</p>
            </div>
        </div>
    `;
    
    // Add to document
    document.body.appendChild(popup);
    
    // Remove after delay
    setTimeout(() => {
        document.body.removeChild(popup);
    }, 2000);
}