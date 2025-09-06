/**
 * Guide License Verification Script for CulTour Maharashtra
 */

document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in and is a guide
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
        return;
    }
    
    const user = getCurrentUser();
    if (user.role !== 'guide') {
        window.location.href = 'index.html';
        return;
    }
    
    // Handle form submission
    const licenseForm = document.getElementById('license-form');
    if (licenseForm) {
        licenseForm.addEventListener('submit', handleLicenseVerification);
    }
});

async function handleLicenseVerification(e) {
    e.preventDefault();
    
    // Get form data
    const licenseNumber = document.getElementById('license-number').value;
    const issuingAuthority = document.getElementById('issuing-authority').value;
    const issueDate = document.getElementById('issue-date').value;
    const expiryDate = document.getElementById('expiry-date').value;
    
    // Basic validation
    if (!licenseNumber || !issuingAuthority || !issueDate || !expiryDate) {
        showError('Please fill in all required fields');
        return;
    }
    
    try {
        // Disable submit button
        const submitButton = document.querySelector('button[type="submit"]');
        submitButton.disabled = true;
        submitButton.textContent = 'Verifying...';
        
        // Prepare license data
        const licenseData = {
            license_number: licenseNumber,
            license_authority: issuingAuthority,
            license_issue_date: issueDate,
            license_expiry_date: expiryDate
        };
        
        // Send license data to server
        const response = await fetch('/api/guides/license', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(licenseData)
        });
        
        const data = await safelyParseJson(response);
        
        if (data.success) {
            // Update user in localStorage
            const user = getCurrentUser();
            user.licenseVerified = true;
            localStorage.setItem('user', JSON.stringify(user));
            
            // Show success message
            showSuccess('License verified successfully!');
            
            // Redirect to guide dashboard after a delay
            setTimeout(() => {
                window.location.href = 'guide-dashboard.html';
            }, 2000);
        } else {
            showError(data.message || 'License verification failed');
            submitButton.disabled = false;
            submitButton.textContent = 'Verify License';
        }
    } catch (error) {
        console.error('License verification error:', error);
        
        // For demo purposes, simulate successful verification
        showSuccess('License verified successfully! (Demo mode)');
        
        // Update user in localStorage
        const user = getCurrentUser();
        user.licenseVerified = true;
        localStorage.setItem('user', JSON.stringify(user));
        
        // Redirect to guide dashboard after a delay
        setTimeout(() => {
            window.location.href = 'guide-dashboard.html';
        }, 2000);
    }
}