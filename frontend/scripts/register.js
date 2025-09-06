/**
 * Registration script for CulTour Maharashtra
 */

document.addEventListener('DOMContentLoaded', function() {
    const registerForm = document.getElementById('register-form');
    
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegistration);
        
        // Show/hide fields based on selected role
        const roleRadios = document.querySelectorAll('input[name="role"]');
        roleRadios.forEach(radio => {
            radio.addEventListener('change', toggleRoleFields);
        });
        
        // Initialize fields visibility
        toggleRoleFields();
    }
});

// Toggle fields visibility based on selected role
function toggleRoleFields() {
    const selectedRole = document.querySelector('input[name="role"]:checked').value;
    const touristFields = document.querySelectorAll('.tourist-field');
    
    touristFields.forEach(field => {
        if (selectedRole === 'tourist') {
            field.style.display = 'block';
        } else {
            field.style.display = 'none';
        }
    });
}

async function handleRegistration(e) {
    e.preventDefault();
    
    // Get form data
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const role = document.querySelector('input[name="role"]:checked').value;
    
    // Additional tourist fields
    const age = document.getElementById('age')?.value;
    const nationality = document.getElementById('nationality')?.value;
    const contact = document.getElementById('contact')?.value;
    const gender = document.querySelector('input[name="gender"]:checked')?.value;
    
    // Basic validation
    if (!name || !email || !password) {
        showError('Please fill in all required fields');
        return;
    }
    
    if (role === 'tourist' && (!age || !nationality || !contact || !gender)) {
        showError('Please fill in all tourist information');
        return;
    }
    
    try {
        // Disable submit button
        const submitButton = document.querySelector('button[type="submit"]');
        submitButton.disabled = true;
        submitButton.textContent = 'Registering...';
        
        // Prepare registration data
        const userData = {
            name,
            email,
            password,
            role
        };
        
        // Add tourist-specific data
        if (role === 'tourist') {
            userData.age = parseInt(age);
            userData.nationality = nationality;
            userData.contact = contact;
            userData.gender = gender;
        }
        
        console.log('Sending registration data:', userData);
        
        // Send registration request
        const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        });
        
        const data = await safelyParseJson(response);
        
        if (data.success) {
            // Show success popup
            showSuccessPopup(role === 'tourist' ? 'Tourist Successfully Registered!' : 'Guide Successfully Registered!');
            
            // Redirect to login page after a delay
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
        } else {
            showError(data.message || 'Registration failed');
            submitButton.disabled = false;
            submitButton.textContent = 'Register';
        }
    } catch (error) {
        console.error('Registration error:', error);
        showError(error.message || 'An error occurred during registration');
        
        // Re-enable submit button
        const submitButton = document.querySelector('button[type="submit"]');
        submitButton.disabled = false;
        submitButton.textContent = 'Register';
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
                <p class="text-sm text-gray-500">Redirecting to login page...</p>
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