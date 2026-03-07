const express = require('express');
const TransactionModel = require('../models/TransactionModel');
const config = require('../config/config');

const router = express.Router();

/**
 * General Routes
 */

// Health check
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

// Get public configuration (API keys that are safe to expose to client)
router.get('/config', (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      razorpayKeyId: config.razorpay.keyId,
      stripePublicKey: config.stripe.publicKey,
    },
  });
});

// Get all transactions
router.get('/transactions', (req, res) => {
  try {
    const transactions = TransactionModel.getAll();
    res.status(200).json({
      success: true,
      data: transactions,
      count: transactions.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Get transaction by ID
router.get('/transaction/:id', (req, res) => {
  try {
    const { id } = req.params;
    const transaction = TransactionModel.findById(id);

    if (!transaction) {
      return res.status(404).json({
        success: false,
        error: 'Transaction not found',
      });
    }

    res.status(200).json({
      success: true,
      data: transaction,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Payment complete redirect page
router.get('/payment-complete', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Payment Complete</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 100vh;
          margin: 0;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }
        .container {
          background: white;
          padding: 40px;
          border-radius: 10px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.2);
          text-align: center;
          max-width: 500px;
        }
        h1 {
          color: #4CAF50;
          margin-top: 0;
        }
        p {
          color: #666;
          line-height: 1.6;
        }
        .back-btn {
          display: inline-block;
          margin-top: 20px;
          padding: 12px 30px;
          background: #667eea;
          color: white;
          text-decoration: none;
          border-radius: 5px;
          transition: background 0.3s;
        }
        .back-btn:hover {
          background: #5568d3;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>✓ Payment Process Complete</h1>
        <p>Your payment has been processed. The webhook will finalize the transaction status.</p>
        <p>You can close this window or return to the payment page.</p>
        <a href="/" class="back-btn">Return to Payment Page</a>
      </div>
    </body>
    </html>
  `);
});

module.exports = router;
