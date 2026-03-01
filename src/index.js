const app = require('./app');
const config = require('./config/config');

/**
 * Start the server
 */
const server = app.listen(config.app.port, () => {
  console.log(`
╔══════════════════════════════════════════════════════╗
║                                                      ║
║       Node.js Payments Server Started Successfully   ║
║                                                      ║
╚══════════════════════════════════════════════════════╝

🚀 Server running on: http://localhost:${config.app.port}
🌍 Environment: ${config.app.nodeEnv}
📝 Base URL: ${config.app.baseUrl}

✅ Payment Providers Configured:
   • Razorpay
   • Stripe
   • PayPal

📚 API Documentation:

   Razorpay Endpoints:
   - POST   /api/razorpay/create-order
   - POST   /api/razorpay/verify-payment
   - GET    /api/razorpay/payment/:paymentId
   - POST   /api/razorpay/refund
   - POST   /api/razorpay/webhook

   Stripe Endpoints:
   - POST   /api/stripe/create-payment-intent
   - POST   /api/stripe/confirm-payment
   - GET    /api/stripe/payment-intent/:paymentIntentId
   - POST   /api/stripe/refund
   - POST   /api/stripe/webhook

   PayPal Endpoints:
   - POST   /api/paypal/create-order
   - POST   /api/paypal/capture-order
   - GET    /api/paypal/order/:orderId
   - POST   /api/paypal/refund
   - GET    /api/paypal/return
   - GET    /api/paypal/cancel
   - POST   /api/paypal/webhook

   General Endpoints:
   - GET    /api/health
   - GET    /api/transactions
   - GET    /api/transaction/:id

🔗 Webhook URLs (use ngrok):
   - Razorpay: https://your-ngrok-url/api/razorpay/webhook
   - Stripe:   https://your-ngrok-url/api/stripe/webhook
   - PayPal:   https://your-ngrok-url/api/paypal/webhook

Press Ctrl+C to stop the server
  `);
});

/**
 * Graceful shutdown
 */
process.on('SIGINT', () => {
  console.log('\n\n⛔ Shutting down server...');
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  console.log('\n\n⛔ Shutting down server...');
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

module.exports = server;
