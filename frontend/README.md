# CulTour Maharashtra - Frontend

This is the frontend for the CulTour Maharashtra tourism guide booking platform. It's built with plain HTML, Tailwind CSS (via CDN), and vanilla JavaScript.

## Overview

CulTour Maharashtra is a platform that connects tourists with local guides in Maharashtra. The application allows tourists to find and book guides based on region, tour categories, and availability. Guides can create profiles, set their availability, and manage bookings.

## Features

- User authentication (register/login) with role-based access
- Tourist dashboard for searching guides and managing bookings
- Guide dashboard for profile management and availability setting
- Admin dashboard with statistics and booking management
- Responsive design using Tailwind CSS
- No build step required - open HTML files directly in browser

## Project Structure

```
frontend/
├── assets/              # Images and other static assets
├── scripts/             # JavaScript files
│   ├── api.js           # API utility functions
│   ├── auth.js          # Authentication utilities
│   ├── tourist.js       # Tourist dashboard functionality
│   ├── guide.js         # Guide dashboard functionality
│   └── admin.js         # Admin dashboard functionality
├── index.html           # Landing page
├── register.html        # User registration page
├── login.html           # User login page
├── tourist-dashboard.html # Tourist dashboard
├── guide-dashboard.html # Guide dashboard
├── admin.html           # Admin dashboard
├── booking-confirmation.html # Booking confirmation page
└── README.md            # This file
```

## Setup Instructions

### Prerequisites

- A modern web browser (Chrome, Firefox, Edge, etc.)
- The backend server running on http://localhost:3000
- Optional: Live Server extension for VS Code or similar tool

### Running the Frontend

1. Make sure the backend server is running on http://localhost:3000
2. Open the frontend files in one of the following ways:
   - Double-click on `index.html` to open it directly in your browser
   - Use Live Server in VS Code to serve the files (recommended for development)
   - Set up a simple HTTP server (e.g., using Python's `http.server` or Node's `http-server`)

### CORS Configuration

The backend is already configured to accept requests from any origin during development. If you encounter CORS issues, make sure:

1. The backend server is running
2. The API base URL in `scripts/api.js` matches your backend URL (default is `http://localhost:3000/api`)

## Pages and Functionality

### Landing Page (`index.html`)
- Introduction to the platform
- Featured guides section
- Navigation to login/register

### Registration Page (`register.html`)
- User registration form
- Fields: Name, Email, Password, Role (Tourist or Guide)
- Redirects to appropriate dashboard after successful registration

### Login Page (`login.html`)
- User login form
- Test account information for easy access
- Redirects to appropriate dashboard based on user role

### Tourist Dashboard (`tourist-dashboard.html`)
- Search for guides with filters (region, category, language, date)
- Book guides with detailed booking form
- View booking history

### Guide Dashboard (`guide-dashboard.html`)
- Create/edit guide profile
- Set availability by weekday and time
- View received bookings

### Admin Dashboard (`admin.html`)
- View platform statistics
- Monitor all bookings
- Track guide performance

### Booking Confirmation (`booking-confirmation.html`)
- Confirmation page shown after successful booking
- Displays booking details

## Testing the Application

### Test Accounts

The database is seeded with the following test accounts:

1. **Admin**
   - Email: admin@cultourmaharashtra.com
   - Password: admin123

2. **Tourist**
   - Email: tourist@example.com
   - Password: tourist123

3. **Guide**
   - Email: guide@example.com
   - Password: guide123

### Testing Flow

#### Tourist Flow:
1. Login as tourist (tourist@example.com / tourist123)
2. Search for guides using the filters
3. Book a guide by filling out the booking form
4. View your bookings in the "My Bookings" tab

#### Guide Flow:
1. Login as guide (guide@example.com / guide123)
2. Create or update your profile in the "My Profile" tab
3. Set your availability in the "Availability" tab
4. View received bookings in the "My Bookings" tab

#### Admin Flow:
1. Login as admin (admin@cultourmaharashtra.com / admin123)
2. View platform statistics in the "Platform Statistics" tab
3. Monitor all bookings in the "All Bookings" tab

## Implementation Notes

- **Authentication**: JWT tokens are stored in localStorage and attached to API requests
- **API Communication**: All API calls are made using the Fetch API
- **Styling**: Tailwind CSS is used via CDN for styling
- **JavaScript**: Vanilla JavaScript with modular organization
- **Responsive Design**: Mobile-friendly layout using Tailwind's responsive utilities

## Development Notes

- To modify API endpoints, edit the constants in `scripts/api.js`
- Authentication logic is centralized in `scripts/auth.js`
- Each dashboard has its own JavaScript file for specific functionality
- No build step is required - changes to HTML, CSS (via Tailwind classes), or JavaScript take effect immediately on page refresh

## Browser Compatibility

The application is designed to work with modern browsers that support:
- ES6+ JavaScript features
- Fetch API
- CSS Grid and Flexbox
- localStorage API

## Future Enhancements

- Implement real-time notifications for new bookings
- Add rating and review system for guides
- Integrate payment gateway for online payments
- Add multi-language support
- Implement PWA features for offline access