const { razorpay } = require('../config/paymentProviders');
const {
  generateTransactionId,
  formatAmountForPayment,
  createPaymentResponse,
  logPaymentAction,
  verifyRazorpaySignature,
} = require('../utils/paymentHelpers');
const TransactionModel = require('../models/TransactionModel');

/**
 * Razorpay Payment Service
 * Handles all Razorpay related payment operations
 */
class RazorpayService {
  /**
   * Create a Razorpay order
   */
  async createOrder(amount, currency = 'INR', customData = {}) {
    try {
      logPaymentAction('Razorpay', 'Creating order', { amount, currency });

      const transactionId = generateTransactionId();
      const orderAmount = formatAmountForPayment(amount, currency);

      const orderData = {
        amount: orderAmount,
        currency,
        receipt: transactionId,
        notes: {
          transactionId,
          ...customData,
        },
      };

      const order = await razorpay.orders.create(orderData);

      // Store transaction
      const transaction = TransactionModel.create({
        id: transactionId,
        orderId: order.id,
        amount,
        currency,
        provider: 'razorpay',
        paymentData: {
          razorpayOrderId: order.id,
        },
      });

      logPaymentAction('Razorpay', 'Order created successfully', {
        transactionId,
        orderId: order.id,
      });

      return createPaymentResponse('success', {
        orderId: order.id,
        transactionId,
        amount,
        currency,
      });
    } catch (error) {
      logPaymentAction('Razorpay', 'Order creation failed', { error: error.message });
      return createPaymentResponse('error', null, error.message);
    }
  }

  /**
   * Verify Razorpay payment
   */
  async verifyPayment(orderId, paymentId, signature) {
    try {
      logPaymentAction('Razorpay', 'Verifying payment', { orderId, paymentId });

      const transaction = TransactionModel.findByOrderId(orderId);
      if (!transaction) {
        throw new Error('Transaction not found');
      }

      const isValid = verifyRazorpaySignature(
        orderId,
        paymentId,
        signature,
        process.env.RAZORPAY_KEY_SECRET
      );

      if (!isValid) {
        throw new Error('Invalid signature');
      }

      // Fetch payment details from Razorpay
      const payment = await razorpay.payments.fetch(paymentId);

      // Update transaction status
      const updatedTransaction = TransactionModel.updateStatus(transaction.id, 'completed', {
        paymentId,
        status: payment.status,
      });

      logPaymentAction('Razorpay', 'Payment verified successfully', {
        transactionId: transaction.id,
        paymentId,
      });

      return createPaymentResponse('success', {
        transactionId: transaction.id,
        paymentId,
        status: 'completed',
        amount: transaction.amount,
      });
    } catch (error) {
      logPaymentAction('Razorpay', 'Payment verification failed', { error: error.message });
      return createPaymentResponse('error', null, error.message);
    }
  }

  /**
   * Fetch payment details
   */
  async fetchPayment(paymentId) {
    try {
      logPaymentAction('Razorpay', 'Fetching payment', { paymentId });
      const payment = await razorpay.payments.fetch(paymentId);
      return createPaymentResponse('success', payment);
    } catch (error) {
      logPaymentAction('Razorpay', 'Fetch payment failed', { error: error.message });
      return createPaymentResponse('error', null, error.message);
    }
  }

  /**
   * Refund payment
   */
  async refundPayment(paymentId, amount = null) {
    try {
      logPaymentAction('Razorpay', 'Processing refund', { paymentId, amount });

      const refundData = {};
      if (amount) {
        refundData.amount = formatAmountForPayment(amount);
      }

      const refund = await razorpay.payments.refund(paymentId, refundData);

      logPaymentAction('Razorpay', 'Refund processed successfully', {
        paymentId,
        refundId: refund.id,
      });

      return createPaymentResponse('success', refund);
    } catch (error) {
      logPaymentAction('Razorpay', 'Refund failed', { error: error.message });
      return createPaymentResponse('error', null, error.message);
    }
  }
}

module.exports = new RazorpayService();
