/**
 * MediFlow HMS - Main Entry Point
 *
 * This is the main entry point for the MediFlow Hospital Management System.
 * It sets up the React application with all necessary global styles,
 * fonts, and performance optimizations.
 *
 * @author MediFlow HMS Team
 * @version 1.0.0
 */

import React from 'react';
import ReactDOM from 'react-dom/client';

// ===== GLOBAL STYLES IMPORTS =====
// Bootstrap CSS (must be imported first)
import 'bootstrap/dist/css/bootstrap.min.css';

// Font Awesome Icons
import '@fortawesome/fontawesome-free/css/all.min.css';

// Google Fonts - Poppins (Primary font for MediFlow HMS)
import './assets/fonts/fonts.css';

// Custom Global Styles
import './index.css';

// Bootstrap JavaScript (for interactive components)
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

// Main App Component
import App from './App.js';

// Performance monitoring
import reportWebVitals from './reportWebVitals';

// ===== REACT 18 ROOT SETUP =====
const root = ReactDOM.createRoot(document.getElementById('root'));

// Render the app with React.StrictMode for development checks
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// ===== PERFORMANCE MONITORING =====
// Measure and report web vitals for performance optimization
// You can pass a function to log results or send to analytics
reportWebVitals(
  // Uncomment the line below to log performance metrics to console
  // console.log

  // Or send to analytics endpoint
  // (metric) => {
  //   // Send to your analytics service
  //   console.log('Web Vital:', metric);
  // }
);
