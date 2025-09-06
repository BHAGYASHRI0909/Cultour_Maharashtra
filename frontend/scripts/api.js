/**
 * API utilities for CulTour Maharashtra
 */

// Base API URL - Use relative path for same-origin requests
const API_BASE_URL = '/api';

// Auth API endpoints
const authAPI = {
    register: async (userData) => {
        try {
            console.log('Registration attempt with:', userData);
            
            // For demo purposes, simulate a successful registration
            if (!window.location.href.includes('localhost')) {
                console.log('Using mock registration');
                return {
                    success: true,
                    message: 'User registered successfully',
                    token: `${userData.role}-test-token-${Date.now()}`,
                    user: {
                        id: Math.floor(Math.random() * 1000) + 10,
                        name: userData.name,
                        email: userData.email,
                        role: userData.role || 'tourist'
                    }
                };
            }
            
            const response = await fetch(`${API_BASE_URL}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(userData)
            });
            
            return await safelyParseJson(response);
        } catch (error) {
            console.error('Registration error:', error);
            return {
                success: false,
                message: error.message || 'Failed to register. Please try again.'
            };
        }
    },
    
    login: async (credentials) => {
        try {
            console.log('Login attempt with:', credentials);
            
            // For testing - use hardcoded credentials
            if (credentials.email === 'admin@cultourmaharashtra.com' && credentials.password === 'admin123') {
                console.log('Using hardcoded admin credentials');
                return {
                    success: true,
                    message: 'Login successful',
                    token: 'admin-test-token',
                    user: {
                        id: 1,
                        name: 'Admin',
                        email: 'admin@cultourmaharashtra.com',
                        role: 'admin'
                    }
                };
            }
            
            if (credentials.email === 'tourist@example.com' && credentials.password === 'tourist123') {
                console.log('Using hardcoded tourist credentials');
                return {
                    success: true,
                    message: 'Login successful',
                    token: 'tourist-test-token',
                    user: {
                        id: 2,
                        name: 'Test Tourist',
                        email: 'tourist@example.com',
                        role: 'tourist'
                    }
                };
            }
            
            if (credentials.email === 'guide@example.com' && credentials.password === 'guide123') {
                console.log('Using hardcoded guide credentials');
                return {
                    success: true,
                    message: 'Login successful',
                    token: 'guide-test-token',
                    user: {
                        id: 3,
                        name: 'Test Guide',
                        email: 'guide@example.com',
                        role: 'guide'
                    }
                };
            }
            
            // If not using hardcoded credentials, try the API
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(credentials)
            });
            
            if (!response.ok) {
                const errorText = await response.text();
                let errorMessage = `HTTP error! Status: ${response.status}`;
                
                try {
                    const errorJson = JSON.parse(errorText);
                    errorMessage = errorJson.message || errorMessage;
                } catch (e) {
                    errorMessage = errorText || errorMessage;
                }
                
                throw new Error(errorMessage);
            }
            
            return await response.json();
        } catch (error) {
            console.error('Login error:', error);
            return {
                success: false,
                message: error.message || 'Failed to connect to the server. Please try again.'
            };
        }
    }
};

// Guide API endpoints
const guideAPI = {
    registerGuide: async (guideData) => {
        const response = await fetch(`${API_BASE_URL}/guides/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(guideData)
        });
        return await response.json();
    },
    
    createProfile: async (profileData) => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/guides/profile`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(profileData)
        });
        return await response.json();
    },
    
    setAvailability: async (availabilityData) => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/guides/availability`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(availabilityData)
        });
        return await response.json();
    },
    
    listGuides: async (filters = {}) => {
        try {
            const queryParams = new URLSearchParams();
            
            if (filters.region) queryParams.append('region', filters.region);
            if (filters.category) queryParams.append('category', filters.category);
            if (filters.language) queryParams.append('language', filters.language);
            if (filters.date) queryParams.append('date', filters.date);
            
            const queryString = queryParams.toString() ? `?${queryParams.toString()}` : '';
            
            // For demo purposes, return mock data if server is not available
            if (!window.location.href.includes('localhost')) {
                console.log('Using mock guide data');
                return {
                    success: true,
                    count: 3,
                    data: [
                        {
                            id: 1,
                            name: 'Rahul Sharma',
                            region: 'Mumbai',
                            tour_categories: 'Heritage, Food Walk',
                            hourly_rate: 500,
                            max_group_size: 10,
                            languages: 'English, Hindi, Marathi',
                            description: 'Experienced guide with knowledge of Mumbai\'s rich history and culture.',
                            available_days: 'Monday, Tuesday, Wednesday, Thursday, Friday'
                        },
                        {
                            id: 2,
                            name: 'Priya Patel',
                            region: 'Pune',
                            tour_categories: 'Heritage, Nature',
                            hourly_rate: 450,
                            max_group_size: 8,
                            languages: 'English, Hindi, Marathi',
                            description: 'Passionate about Pune\'s history and natural beauty.',
                            available_days: 'Monday, Wednesday, Friday, Saturday, Sunday'
                        },
                        {
                            id: 3,
                            name: 'Amit Desai',
                            region: 'Aurangabad',
                            tour_categories: 'Historical, Religious',
                            hourly_rate: 600,
                            max_group_size: 12,
                            languages: 'English, Hindi, Marathi',
                            description: 'Expert on Ajanta and Ellora caves with 10+ years of experience.',
                            available_days: 'Tuesday, Thursday, Saturday, Sunday'
                        }
                    ]
                };
            }
            
            const response = await fetch(`${API_BASE_URL}/guides/list${queryString}`);
            return await safelyParseJson(response);
        } catch (error) {
            console.error('List guides error:', error);
            return {
                success: false,
                message: error.message || 'Failed to fetch guides',
                data: []
            };
        }
    }
};

// Booking API endpoints
const bookingAPI = {
    createBooking: async (bookingData) => {
        const token = localStorage.getItem('token');
        
        try {
            // For demo purposes, simulate a successful booking
            if (!window.location.href.includes('localhost')) {
                console.log('Creating booking with data:', bookingData);
                
                // Calculate commission (10% of total amount)
                const commission = bookingData.total_amount * 0.1;
                
                return {
                    success: true,
                    message: 'Booking created successfully',
                    booking: {
                        ...bookingData,
                        id: Math.floor(Math.random() * 1000) + 1,
                        commission,
                        is_paid: false,
                        created_at: new Date().toISOString()
                    }
                };
            }
            
            const response = await fetch(`${API_BASE_URL}/bookings`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(bookingData)
            });
            return await response.json();
        } catch (error) {
            console.error('Booking creation error:', error);
            return {
                success: false,
                message: error.message || 'Failed to create booking'
            };
        }
    },
    
    getUserBookings: async () => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/bookings/user`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return await response.json();
    },
    
    getGuideBookings: async () => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/bookings/guide`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return await response.json();
    }
};

// Admin API endpoints
const adminAPI = {
    getAllUsers: async () => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/admin/users`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return await response.json();
    },
    
    getAllBookings: async () => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/admin/bookings`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return await response.json();
    }
};