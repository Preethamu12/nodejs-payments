const Razorpay = require('razorpay');
const Stripe = require('stripe');
const config = require('./config');

// Initialize Razorpay
const razorpayInstance = new Razorpay({
  key_id: config.razorpay.keyId,
  key_secret: config.razorpay.keySecret,
});

// Initialize Stripe
const stripeInstance = new Stripe(config.stripe.secretKey, {
  apiVersion: '2023-10-16',
});

module.exports = {
  razorpay: razorpayInstance,
  stripe: stripeInstance,
};
