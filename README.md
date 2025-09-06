# CulTour Maharashtra

A tourism guide booking platform for Maharashtra, connecting tourists with local guides.

## Overview

CulTour Maharashtra is a student-grade local prototype of a tourism guide booking platform. The application allows tourists to find and book guides in Maharashtra based on region, tour categories, and availability. Guides can create profiles, set their availability, and manage bookings.

## Project Structure

The project consists of two main parts:

```
Tour-project/
├── backend/           # Node.js + Express backend
│   ├── config/        # Database and configuration files
│   ├── controllers/   # Business logic
│   ├── middleware/    # Custom middleware
│   ├── models/        # Database models
│   ├── routes/        # API routes
│   └── utils/         # Utility functions
├── frontend/          # HTML, CSS (Tailwind), JavaScript frontend
│   ├── assets/        # Static assets
│   ├── scripts/       # JavaScript files
│   └── *.html         # HTML pages
├── server.js          # Main server entry point
├── .env               # Environment variables
└── README.md          # This file
```

## Features

- Authentication with JWT
- Role-based access control (Tourist, Guide, Admin)
- Guide profile management
- Availability management
- Booking system with validation
- Email confirmation for bookings
- Admin dashboard with statistics

## Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MySQL
- **Authentication**: JWT with bcrypt password hashing
- **Email**: Nodemailer

### Frontend
- **HTML5**: Semantic markup
- **CSS**: Tailwind CSS via CDN
- **JavaScript**: Vanilla JS with Fetch API
- **No build step**: Open HTML files directly in browser

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- Web browser (Chrome, Firefox, Edge, etc.)

### Backend Setup

1. Navigate to the correct directory:
   ```
   cd Cultour-Maharashtra-main
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Make sure your MySQL server is running.

4. Set up the database using the provided script:
   ```
   node setup-database.js
   ```

5. Start the server:
   ```
   npm start
   ```

   The API will be available at `http://localhost:3000`.

### Troubleshooting Database Connection

If you encounter database connection issues:

1. Make sure your MySQL server is running
2. Verify your MySQL credentials in the `.env` file
3. Check if the database exists:
   ```
   mysql -u your_username -p -e "SHOW DATABASES;"
   ```
4. If needed, create the database manually:
   ```
   mysql -u your_username -p -e "CREATE DATABASE cultour_maharashtra;"
   ```

### Frontend Setup

1. No build step is required - simply open the HTML files in your browser:
   - Double-click on `frontend/index.html` to open it directly
   - Use Live Server in VS Code to serve the files (recommended for development)
   - Set up a simple HTTP server (e.g., using Python's `http.server` or Node's `http-server`)

2. Make sure the backend server is running on http://localhost:3000

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user (tourist or guide)
- `POST /api/auth/login` - Login and get JWT token

### Guide Management

- `POST /api/guides/register` - Register as a guide with profile details in one step
- `POST /api/guides/profile` - Create or update guide profile (guide only)
- `POST /api/guides/availability` - Set guide availability (guide only)
- `GET /api/guides/list` - List all guides with filters (public)

### Booking Management

- `POST /api/bookings` - Create a new booking (tourist only)
- `GET /api/bookings/user/:id` - Get user's bookings
- `GET /api/bookings/guide/:id` - Get guide's bookings

### Admin Dashboard

- `GET /api/admin/bookings` - Get all bookings (admin only)
- `GET /api/admin/stats` - Get platform statistics (admin only)

### Email

- `POST /api/emails/confirmation` - Send booking confirmation email

## Frontend Pages

### Landing Page (`index.html`)
- Introduction to the platform
- Featured guides section
- Navigation to login/register

### Registration Pages
- **Tourist Registration** (`register.html`)
  - Basic user registration form
  - Fields: Name, Email, Password
  - Redirects to tourist dashboard after successful registration

- **Guide Registration** (`guide-register.html`)
  - Specialized registration form for guides
  - Fields: Name, Email, Password, Region, Tour Categories, Hourly Rate, Max Group Size, Languages, Description
  - Creates both user account and guide profile in one step
  - Redirects to guide dashboard after successful registration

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

## Test Accounts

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

## Testing Flow

### Tourist Flow:
1. Login as tourist (tourist@example.com / tourist123)
2. Search for guides using the filters
3. Book a guide by filling out the booking form
4. View your bookings in the "My Bookings" tab

### Guide Flow:
1. Login as guide (guide@example.com / guide123)
2. Create or update your profile in the "My Profile" tab
3. Set your availability in the "Availability" tab
4. View received bookings in the "My Bookings" tab

### Admin Flow:
1. Login as admin (admin@cultourmaharashtra.com / admin123)
2. View platform statistics in the "Platform Statistics" tab
3. Monitor all bookings in the "All Bookings" tab

## Email Setup (Optional)

To enable email notifications:

1. Update the email configuration in your `.env` file.
2. If using Gmail, you may need to enable "Less secure app access" or use an App Password.

If email configuration is not provided, the application will continue to function without sending emails.

## Implementation Notes

- **Authentication**: JWT tokens are stored in localStorage and attached to API requests
- **API Communication**: All API calls are made using the Fetch API
- **Styling**: Tailwind CSS is used via CDN for styling
- **JavaScript**: Vanilla JavaScript with modular organization
- **Responsive Design**: Mobile-friendly layout using Tailwind's responsive utilities

## Browser Compatibility

The application is designed to work with modern browsers that support:
- ES6+ JavaScript features
- Fetch API
- CSS Grid and Flexbox
- localStorage API

## Notes

- This is a student-grade prototype and not intended for production use.
- All payments are handled manually (offline).
- The application is designed to run locally only.