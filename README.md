# Node.js Payments Server

A comprehensive Node.js Express server demonstrating payment processing with three major payment providers: **Razorpay**, **Stripe**, and **PayPal**. Built with a clean 3-tier architecture (Controllers, Services, Models) following industry coding standards.

## Features

✅ **Multiple Payment Providers**

- Razorpay integration (Indian payments)
- Stripe integration (Global payments)
- PayPal integration (Global payments)

✅ **3-Tier Architecture**

- **Controllers**: Handle HTTP requests
- **Services**: Business logic for payment operations
- **Models**: Data layer with in-memory transaction store

✅ **Webhook Support**

- Real-time payment event notifications
- Signature verification for security
- Event handling for payment status updates

✅ **Production-Ready**

- Security with Helmet.js
- CORS support
- Request logging with Morgan
- Error handling and validation
- Environment configuration with dotenv

✅ **Local Development Ready**

- ngrok integration guide
- Development server with Nodemon
- Clean code following best practices

## Project Structure

```
src/
├── controllers/          # HTTP request handlers
│   ├── RazorpayController.js
│   ├── StripeController.js
│   └── PayPalController.js
├── services/            # Business logic layer
│   ├── RazorpayService.js
│   ├── StripeService.js
│   └── PayPalService.js
├── models/              # Data layer
│   └── TransactionModel.js
├── routes/              # API route definitions
│   ├── razorpayRoutes.js
│   ├── stripeRoutes.js
│   ├── paypalRoutes.js
│   └── generalRoutes.js
├── config/              # Configuration files
│   ├── config.js
│   └── paymentProviders.js
├── utils/               # Helper functions
│   └── paymentHelpers.js
├── middleware/          # Express middleware
├── app.js               # Express app setup
└── index.js             # Server entry point
```

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Razorpay account with API keys
- Stripe account with API keys
- PayPal account with API credentials
- ngrok for local webhook testing

## Installation

1. **Clone or navigate to the project directory:**

```bash
cd nodejs-payments
```

2. **Install dependencies:**

```bash
npm install
```

3. **Create `.env` file from `.env.example`:**

```bash
cp .env.example .env
```

4. **Configure environment variables:**

Edit `.env` and add your payment provider credentials:

```env
# Server Configuration
PORT=3000
NODE_ENV=development
BASE_URL=http://localhost:3000

# Razorpay Configuration
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

# Stripe Configuration
STRIPE_PUBLIC_KEY=your_stripe_public_key
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

# PayPal Configuration
PAYPAL_MODE=sandbox
PAYPAL_CLIENT_ID=your_paypal_client_id
PAYPAL_CLIENT_SECRET=your_paypal_client_secret
PAYPAL_WEBHOOK_ID=your_paypal_webhook_id
```

## Getting API Credentials

### Razorpay

1. Sign up at [razorpay.com](https://razorpay.com)
2. Go to Settings → API Keys
3. Copy Key ID and Key Secret

### Stripe

1. Sign up at [stripe.com](https://stripe.com)
2. Go to Developers → API Keys
3. Copy Publishable Key and Secret Key
4. Get Webhook Signing Secret from Webhooks

### PayPal

1. Sign up at [developer.paypal.com](https://developer.paypal.com)
2. Create an app in Sandbox
3. Copy Client ID and Secret
4. Create webhooks for Sandbox

## Running the Server

### Development Mode (with auto-reload)

```bash
npm run dev
```

### Production Mode

```bash
npm start
```

The server will start on `http://localhost:3000`

## API Documentation

### Health Check

```http
GET /api/health
```

### Get All Transactions

```http
GET /api/transactions
```

### Get Transaction by ID

```http
GET /api/transaction/:id
```

## Razorpay Endpoints

### Create Order

```http
POST /api/razorpay/create-order
Content-Type: application/json

{
  "amount": 1000,
  "currency": "INR",
  "customData": {
    "productName": "Test Product"
  }
}
```

### Verify Payment

```http
POST /api/razorpay/verify-payment
Content-Type: application/json

{
  "orderId": "order_1234567890",
  "paymentId": "pay_1234567890",
  "signature": "signature_string"
}
```

### Fetch Payment

```http
GET /api/razorpay/payment/:paymentId
```

### Refund Payment

```http
POST /api/razorpay/refund
Content-Type: application/json

{
  "paymentId": "pay_1234567890",
  "amount": 500
}
```

## Stripe Endpoints

### Create Payment Intent

```http
POST /api/stripe/create-payment-intent
Content-Type: application/json

{
  "amount": 1000,
  "currency": "usd",
  "customData": {
    "productName": "Test Product"
  }
}
```

### Confirm Payment

```http
POST /api/stripe/confirm-payment
Content-Type: application/json

{
  "paymentIntentId": "pi_1234567890",
  "paymentMethodId": "pm_1234567890"
}
```

### Retrieve Payment Intent

```http
GET /api/stripe/payment-intent/:paymentIntentId
```

### Refund Payment

```http
POST /api/stripe/refund
Content-Type: application/json

{
  "chargeId": "ch_1234567890",
  "amount": 500
}
```

## PayPal Endpoints

### Create Order

```http
POST /api/paypal/create-order
Content-Type: application/json

{
  "amount": 10.00,
  "currency": "USD",
  "customData": {
    "description": "Test Product",
    "brandName": "My Store"
  }
}
```

### Capture Order

```http
POST /api/paypal/capture-order
Content-Type: application/json

{
  "orderId": "1234567890"
}
```

### Get Order Details

```http
GET /api/paypal/order/:orderId
```

### Refund Payment

```http
POST /api/paypal/refund
Content-Type: application/json

{
  "captureId": "capture_id_string",
  "amount": 5.00
}
```

## Webhook Setup with ngrok

### 1. Install ngrok

```bash
# Using Homebrew on macOS
brew install ngrok

# Or download from https://ngrok.com/download
```

### 2. Start ngrok

```bash
ngrok http 3000
```

This will provide a URL like: `https://abc123.ngrok.io`

### 3. Configure Webhooks

#### Razorpay Webhook

1. Go to Settings → Webhooks
2. Add URL: `https://your-ngrok-url/api/razorpay/webhook`
3. Subscribe to events: payment.authorized, payment.failed, payment.captured, refund.created

#### Stripe Webhook

1. Go to Developers → Webhooks
2. Add URL: `https://your-ngrok-url/api/stripe/webhook`
3. Select events: payment_intent.succeeded, payment_intent.payment_failed, charge.refunded, charge.dispute.created

#### PayPal Webhook

1. Go to Sandbox → Webhooks
2. Add URL: `https://your-ngrok-url/api/paypal/webhook`
3. Subscribe to events: CHECKOUT.ORDER.APPROVED, PAYMENT.CAPTURE.COMPLETED, PAYMENT.CAPTURE.DENIED, PAYMENT.CAPTURE.REFUNDED

### 4. Test Webhooks

Monitor ngrok dashboard at `http://localhost:4040` to see incoming webhook requests.

## Testing Payment Flow

### Razorpay Test Cards

- Success: 4111111111111111 (Visa)
- Failure: 4000000000000002 (Visa)

### Stripe Test Cards

- Success: 4242 4242 4242 4242
- Decline: 4000 0000 0000 0002
- 3D Secure: 4000 0025 0000 3155

### PayPal Sandbox

- Test accounts available in Sandbox dashboard

## Code Standards & Best Practices

✅ **Architecture**: Clean 3-tier separation of concerns
✅ **Error Handling**: Comprehensive try-catch blocks
✅ **Logging**: Action logging for audit trails
✅ **Security**: Signature verification, Helmet, CORS
✅ **Code Style**: Consistent formatting and naming conventions
✅ **Comments**: Clear JSDoc comments for functions
✅ **Configuration**: Environment-based config management
✅ **Response Format**: Standardized JSON responses
✅ **Validation**: Input validation on all endpoints

## Common Issues & Solutions

### Issue: "Invalid API credentials"

**Solution**: Verify your `.env` file has correct credentials from your payment provider dashboards.

### Issue: "Webhook signature verification failed"

**Solution**: Ensure your webhook secret in `.env` matches what's in your provider dashboard.

### Issue: "ngrok URL not accessible from payment providers"

**Solution**: Make sure ngrok is running and payment provider webhooks point to the correct ngrok URL.

### Issue: "CORS errors when testing from browser"

**Solution**: CORS is enabled for all origins by default. Customize `src/app.js` if needed.

## Environment Variables

| Variable                | Description           | Example                |
| ----------------------- | --------------------- | ---------------------- |
| `PORT`                  | Server port           | 3000                   |
| `NODE_ENV`              | Environment           | development/production |
| `BASE_URL`              | Server base URL       | http://localhost:3000  |
| `RAZORPAY_KEY_ID`       | Razorpay API Key      | rzp_test_xxxx          |
| `RAZORPAY_KEY_SECRET`   | Razorpay Secret       | xxxx                   |
| `STRIPE_PUBLIC_KEY`     | Stripe Public Key     | pk_test_xxxx           |
| `STRIPE_SECRET_KEY`     | Stripe Secret Key     | sk_test_xxxx           |
| `STRIPE_WEBHOOK_SECRET` | Stripe Webhook Secret | whsec_xxxx             |
| `PAYPAL_CLIENT_ID`      | PayPal Client ID      | xxxx                   |
| `PAYPAL_CLIENT_SECRET`  | PayPal Secret         | xxxx                   |
| `PAYPAL_MODE`           | PayPal Mode           | sandbox/live           |

## Contributing

Feel free to fork this repository and submit pull requests with improvements!

## License

MIT License - Feel free to use this in your projects!

## Support

For issues with payment providers:

- [Razorpay Docs](https://razorpay.com/docs)
- [Stripe Docs](https://stripe.com/docs)
- [PayPal Docs](https://developer.paypal.com/docs)

---

**Happy Coding! 🚀**
