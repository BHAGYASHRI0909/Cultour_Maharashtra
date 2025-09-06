/**
 * Guide Registration Script for CulTour Maharashtra
 */

document.addEventListener('DOMContentLoaded', function() {
    const guideRegisterForm = document.getElementById('guide-register-form');
    
    if (guideRegisterForm) {
        guideRegisterForm.addEventListener('submit', handleGuideRegistration);
    }
});

async function handleGuideRegistration(e) {
    e.preventDefault();
    
    // Get form data
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const region = document.getElementById('region').value;
    
    // Get selected tour categories
    const tourCategoriesCheckboxes = document.querySelectorAll('input[name="tour_categories"]:checked');
    const tourCategories = Array.from(tourCategoriesCheckboxes).map(checkbox => checkbox.value).join(', ');
    
    // Get selected languages
    const languagesCheckboxes = document.querySelectorAll('input[name="languages"]:checked');
    const languages = Array.from(languagesCheckboxes).map(checkbox => checkbox.value).join(', ');
    
    const hourlyRate = document.getElementById('hourly_rate').value;
    const maxGroupSize = document.getElementById('max_group_size').value;
    const description = document.getElementById('description').value;
    
    // Validate form
    if (!name || !email || !password || !region || !hourlyRate || !maxGroupSize) {
        showError('Please fill in all required fields');
        return;
    }
    
    if (tourCategoriesCheckboxes.length === 0) {
        showError('Please select at least one tour category');
        return;
    }
    
    if (languagesCheckboxes.length === 0) {
        showError('Please select at least one language');
        return;
    }
    
    try {
        // Register guide with profile in one step
        const response = await guideAPI.registerGuide({
            name,
            email,
            password,
            region,
            tour_categories: tourCategories,
            hourly_rate: parseFloat(hourlyRate),
            max_group_size: parseInt(maxGroupSize),
            languages,
            description: description || ''
        });
        
        if (!response.success) {
            throw new Error(response.message || 'Registration failed');
        }
        
        // Save user session
        saveUserSession(response);
        
        // Show success message
        showSuccess('Registration successful! Redirecting to your dashboard...');
        
        // Redirect to guide dashboard after 2 seconds
        setTimeout(() => {
            window.location.href = 'guide-dashboard.html';
        }, 2000);
        
    } catch (error) {
        showError(error.message || 'An error occurred during registration');
    }
}