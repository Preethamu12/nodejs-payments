const crypto = require('crypto');

/**
 * Generate a unique transaction ID
 */
const generateTransactionId = () => {
  return `TXN_${Date.now()}_${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
};

/**
 * Format currency amount to smallest unit (cents/paise)
 */
const formatAmountForPayment = (amount, currency = 'INR') => {
  const units = {
    INR: 100,
    USD: 100,
    EUR: 100,
  };
  return Math.round(amount * (units[currency] || 100));
};

/**
 * Format currency amount from smallest unit
 */
const formatAmountFromPayment = (amount, currency = 'INR') => {
  const units = {
    INR: 100,
    USD: 100,
    EUR: 100,
  };
  return amount / (units[currency] || 100);
};

/**
 * Verify Razorpay webhook signature
 */
const verifyRazorpaySignature = (orderId, paymentId, signature, secret) => {
  const body = `${orderId}|${paymentId}`;
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(body)
    .digest('hex');
  return expectedSignature === signature;
};

/**
 * Verify Razorpay webhook signature
 */
const verifyRazorpayWebhookSignature = (payload, signature, secret) => {
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');
  return expectedSignature === signature;
};

/**
 * Verify Stripe webhook signature
 */
const verifyStripeSignature = (payload, signature, secret) => {
  const hash = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');
  return hash === signature;
};

/**
 * Verify PayPal webhook signature
 */
const verifyPayPalSignature = (headers, body, secret) => {
  const transmissionId = headers['paypal-transmission-id'];
  const transmissionTime = headers['paypal-transmission-time'];
  const certUrl = headers['paypal-cert-url'];
  const authAlgo = headers['paypal-auth-algo'];
  const transmissionSig = headers['paypal-transmission-sig'];
  const webhookId = headers['paypal-webhook-id'];

  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(`${transmissionId}|${transmissionTime}|${webhookId}|${body}`)
    .digest('base64');

  return expectedSig === transmissionSig;
};

/**
 * Create a standardized payment response
 */
const createPaymentResponse = (status, data, error = null) => {
  return {
    success: status === 'success',
    status,
    data: data || null,
    error: error || null,
    timestamp: new Date().toISOString(),
  };
};

/**
 * Log payment action
 */
const logPaymentAction = (provider, action, metadata = {}) => {
  console.log(`[${new Date().toISOString()}] [${provider}] ${action}`, metadata);
};

module.exports = {
  generateTransactionId,
  formatAmountForPayment,
  formatAmountFromPayment,
  verifyRazorpaySignature,
  verifyRazorpayWebhookSignature,
  verifyStripeSignature,
  verifyPayPalSignature,
  createPaymentResponse,
  logPaymentAction,
};
