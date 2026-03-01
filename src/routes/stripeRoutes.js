const express = require('express');
const StripeController = require('../controllers/StripeController');

const router = express.Router();

/**
 * Stripe Routes
 */

// Create payment intent
router.post('/create-payment-intent', StripeController.createPaymentIntent);

// Confirm payment
router.post('/confirm-payment', StripeController.confirmPayment);

// Retrieve payment intent
router.get('/payment-intent/:paymentIntentId', StripeController.retrievePaymentIntent);

// Refund payment
router.post('/refund', StripeController.refundPayment);

// Webhook (requires raw body)
router.post('/webhook', express.raw({ type: 'application/json' }), StripeController.webhook);

module.exports = router;
