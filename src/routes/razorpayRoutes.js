const express = require('express');
const RazorpayController = require('../controllers/RazorpayController');

const router = express.Router();

/**
 * Razorpay Routes
 */

// Create order
router.post('/create-order', RazorpayController.createOrder);

// Verify payment
router.post('/verify-payment', RazorpayController.verifyPayment);

// Fetch payment details
router.get('/payment/:paymentId', RazorpayController.fetchPayment);

// Refund payment
router.post('/refund', RazorpayController.refundPayment);

// Webhook
router.post('/webhook', RazorpayController.webhook);

module.exports = router;
