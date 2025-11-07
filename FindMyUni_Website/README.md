# Frontend Application

This is the modern, responsive web interface for FindMyUni — a university course matching system built to help South African students explore programs they qualify for based on their matric results.

## Features

- **Custom UX Design**: Original design built from scratch with no templates
- **Advanced Animations**: Typing effects, shooting stars, smooth transitions
- **Responsive Layout**: Works on desktop, tablet, and mobile devices
- **Real-time Interactions**: Instant filtering, sorting, and pagination
- **Custom Alert System**: Beautiful notification system for user feedback

## File Structure

Frontend/
├── public/images/ # Static assets and graphics
├── index.html # Main application landing page
├── results.html # Course results and filtering
├── login.html # User authentication
├── register.html # User registration
├── forgot-password.html # Password recovery
├── add-newpassword.html # Password reset
├── script.js # Main application logic
├── styles.css # Custom styling and animations
└── README.md # This file

## Technical Implementation

### Custom Animations

- **Typing Effect**: Hero section with configurable typing speed
- **Shooting Stars**: - Shooting stars on authentication pages
- **Smooth Scrolling**: Smooth scrolling between sections
- **Step Animations**: Step-by-step animations in the "How It Works" section

### State Management

- **sessionStorage**: Efficient client-side data persistence
- **Form Handling**: Robust validation and error handling
- **Filter Management**: Real-time course filtering and sorting

### User Experience

- **Loading States**: Visual feedback during operations
- **Error Handling**: Graceful error recovery and user messaging
- **Accessibility**: Semantic HTML and keyboard navigation support

## Browser Compatibility

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

## Development Notes

This frontend is built entirely with vanilla JavaScript, HTML5, and CSS3 — no external libraries or frameworks. It communicates with the WCF backend via SOAP requests, handling complex XML responses under the hood.

The design system uses CSS custom properties for consistent theming and easy updates across the UI.
