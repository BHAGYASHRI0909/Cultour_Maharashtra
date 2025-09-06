/**
 * API Helper functions for CulTour Maharashtra
 */

// Safely parse JSON response
async function safelyParseJson(response) {
    try {
        // First check if the response is ok
        if (!response.ok) {
            const errorText = await response.text();
            let errorMessage = `HTTP error! Status: ${response.status}`;
            
            try {
                // Try to parse error as JSON
                const errorJson = JSON.parse(errorText);
                errorMessage = errorJson.message || errorMessage;
            } catch (e) {
                // If not JSON, use text as is
                errorMessage = errorText || errorMessage;
            }
            
            throw new Error(errorMessage);
        }
        
        // Check if response is empty
        const text = await response.text();
        if (!text) {
            console.warn('Empty response received');
            return { success: false, message: 'Server returned an empty response' };
        }
        
        // Try to parse as JSON
        try {
            return JSON.parse(text);
        } catch (e) {
            console.error('JSON parse error:', e, 'Response text:', text);
            throw new Error('Invalid JSON response from server');
        }
    } catch (error) {
        console.error('Response processing error:', error);
        return {
            success: false,
            message: error.message || 'Failed to process server response'
        };
    }
}

// Make API request with proper error handling
async function makeApiRequest(url, options = {}) {
    try {
        // Set default headers if not provided
        if (!options.headers) {
            options.headers = {
                'Content-Type': 'application/json'
            };
        }
        
        // Add authorization token if available and not already set
        const token = localStorage.getItem('token');
        if (token && !options.headers.Authorization) {
            options.headers.Authorization = `Bearer ${token}`;
        }
        
        // Make the request
        console.log(`Making ${options.method || 'GET'} request to ${url}`);
        const response = await fetch(url, options);
        
        // Parse and return the response
        return await safelyParseJson(response);
    } catch (error) {
        console.error('API request error:', error);
        return {
            success: false,
            message: error.message || 'Failed to connect to the server'
        };
    }
}