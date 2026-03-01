const express = require('express');
const PayPalController = require('../controllers/PayPalController');

const router = express.Router();

/**
 * PayPal Routes
 */

// Create order
router.post('/create-order', PayPalController.createOrder);

// Capture order
router.post('/capture-order', PayPalController.captureOrder);

// Get order details
router.get('/order/:orderId', PayPalController.getOrderDetails);

// Refund payment
router.post('/refund', PayPalController.refundPayment);

// Return from approval
router.get('/return', PayPalController.return);

// Cancel payment
router.get('/cancel', PayPalController.cancel);

// Webhook
router.post('/webhook', PayPalController.webhook);

module.exports = router;
