const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const config = require('./config/config');

// Routes
const generalRoutes = require('./routes/generalRoutes');
const razorpayRoutes = require('./routes/razorpayRoutes');
const stripeRoutes = require('./routes/stripeRoutes');
const paypalRoutes = require('./routes/paypalRoutes');

/**
 * Create Express application
 */
const app = express();

/**
 * Middleware
 */

// Security - disable CSP for inline event handlers in frontend
app.use(helmet({
  contentSecurityPolicy: false
}));

// CORS
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
  })
);

// Logging
app.use(morgan('combined'));

// Body parser for JSON
app.use(express.json());

// Body parser for URL encoded
app.use(express.urlencoded({ extended: true }));

// Serve static files (frontend)
app.use(express.static('public'));

/**
 * Routes
 */

// Root route - serve frontend
app.get('/', (req, res) => {
  res.sendFile('public/index.html', { root: process.cwd() });
});

// General routes
app.use('/api', generalRoutes);

// Payment provider routes
app.use('/api/razorpay', razorpayRoutes);
app.use('/api/stripe', stripeRoutes);
app.use('/api/paypal', paypalRoutes);

/**
 * Error handling middleware
 */
app.use((err, req, res, next) => {
  console.error('[Error]', err);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    success: false,
    error: message,
    timestamp: new Date().toISOString(),
  });
});

/**
 * 404 handler
 */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
    path: req.path,
  });
});

module.exports = app;
