const express = require('express');
const TransactionModel = require('../models/TransactionModel');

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

module.exports = router;
