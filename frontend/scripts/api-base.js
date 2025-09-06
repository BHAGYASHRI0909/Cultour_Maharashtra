/**
 * Base API configuration for CulTour Maharashtra
 */

// Base API URL - Change this to match your server configuration
const API_BASE_URL = 'http://localhost:3000/api';

// Helper function to handle API responses
async function handleApiResponse(response) {
    try {
        if (!response.ok) {
            if (response.status === 404) {
                throw new Error('API endpoint not found. Make sure the server is running.');
            }
            
            const errorText = await response.text();
            let errorMessage;
            
            try {
                // Try to parse error as JSON
                const errorJson = JSON.parse(errorText);
                errorMessage = errorJson.message || `HTTP error! Status: ${response.status}`;
            } catch (e) {
                // If not JSON, use text as is
                errorMessage = errorText || `HTTP error! Status: ${response.status}`;
            }
            
            throw new Error(errorMessage);
        }
        
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
            throw new Error('Server did not return JSON. Check server configuration.');
        }
        
        return await response.json();
    } catch (error) {
        console.error('API error:', error);
        return {
            success: false,
            message: error.message || 'Failed to connect to the server. Please try again.'
        };
    }
}