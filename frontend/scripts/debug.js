/**
 * Debug utilities for CulTour Maharashtra
 */

// Add this script to any page to enable debug mode
console.log('Debug mode enabled');

// Log all API requests
const originalFetch = window.fetch;
window.fetch = function(url, options) {
    console.log(`Fetch request to: ${url}`, options);
    
    return originalFetch(url, options)
        .then(response => {
            console.log(`Response from ${url}:`, response);
            
            // Clone the response to log its body without consuming it
            const clone = response.clone();
            clone.text().then(text => {
                try {
                    const json = JSON.parse(text);
                    console.log('Response body:', json);
                } catch (e) {
                    console.log('Response text:', text);
                }
            });
            
            return response;
        })
        .catch(error => {
            console.error(`Error fetching ${url}:`, error);
            throw error;
        });
};

// Log localStorage operations
const originalSetItem = Storage.prototype.setItem;
Storage.prototype.setItem = function(key, value) {
    console.log(`localStorage.setItem('${key}', '${value}')`);
    originalSetItem.call(this, key, value);
};

const originalGetItem = Storage.prototype.getItem;
Storage.prototype.getItem = function(key) {
    const value = originalGetItem.call(this, key);
    console.log(`localStorage.getItem('${key}') => '${value}'`);
    return value;
};

// Add debug info to the page
document.addEventListener('DOMContentLoaded', () => {
    const debugDiv = document.createElement('div');
    debugDiv.style.position = 'fixed';
    debugDiv.style.bottom = '10px';
    debugDiv.style.right = '10px';
    debugDiv.style.padding = '10px';
    debugDiv.style.background = 'rgba(0,0,0,0.7)';
    debugDiv.style.color = 'white';
    debugDiv.style.borderRadius = '5px';
    debugDiv.style.zIndex = '9999';
    debugDiv.style.fontSize = '12px';
    debugDiv.style.maxWidth = '300px';
    debugDiv.style.maxHeight = '200px';
    debugDiv.style.overflow = 'auto';
    
    const heading = document.createElement('h3');
    heading.textContent = 'Debug Info';
    heading.style.margin = '0 0 5px 0';
    debugDiv.appendChild(heading);
    
    const serverStatus = document.createElement('div');
    serverStatus.id = 'server-status';
    serverStatus.textContent = 'Server status: Checking...';
    debugDiv.appendChild(serverStatus);
    
    const authStatus = document.createElement('div');
    authStatus.id = 'auth-status';
    authStatus.textContent = `Auth status: ${isLoggedIn() ? 'Logged in' : 'Not logged in'}`;
    debugDiv.appendChild(authStatus);
    
    document.body.appendChild(debugDiv);
    
    // Check server status
    fetch('/api/auth/login', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'test', password: 'test' })
    })
    .then(response => {
        document.getElementById('server-status').textContent = 
            `Server status: Online (${response.status})`;
    })
    .catch(error => {
        document.getElementById('server-status').textContent = 
            `Server status: Error (${error.message})`;
    });
});