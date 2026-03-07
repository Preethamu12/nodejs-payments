const { stripe } = require('../config/paymentProviders');
const config = require('../config/config');
const {
  generateTransactionId,
  formatAmountForPayment,
  createPaymentResponse,
  logPaymentAction,
} = require('../utils/paymentHelpers');
const TransactionModel = require('../models/TransactionModel');

/**
 * Stripe Payment Service
 * Handles all Stripe related payment operations
 */
class StripeService {
  /**
   * Create a Stripe PaymentIntent
   */
  async createPaymentIntent(amount, currency = 'usd', customData = {}) {
    try {
      logPaymentAction('Stripe', 'Creating payment intent', { amount, currency });

      const transactionId = generateTransactionId();
      const amountInCents = formatAmountForPayment(amount, currency === 'usd' ? 'USD' : currency);

      const paymentIntent = await stripe.paymentIntents.create({
        amount: amountInCents,
        currency,
        payment_method_types: ['card'], // Only accept card payments (no redirects)
        metadata: {
          transactionId,
          ...customData,
        },
      });

      // Store transaction
      const transaction = TransactionModel.create({
        id: transactionId,
        orderId: paymentIntent.id,
        amount,
        currency: currency.toUpperCase(),
        provider: 'stripe',
        paymentData: {
          stripePaymentIntentId: paymentIntent.id,
          clientSecret: paymentIntent.client_secret,
        },
      });

      logPaymentAction('Stripe', 'Payment intent created successfully', {
        transactionId,
        paymentIntentId: paymentIntent.id,
      });

      return createPaymentResponse('success', {
        paymentIntentId: paymentIntent.id,
        clientSecret: paymentIntent.client_secret,
        transactionId,
        amount,
        currency,
      });
    } catch (error) {
      logPaymentAction('Stripe', 'Payment intent creation failed', { error: error.message });
      return createPaymentResponse('error', null, error.message);
    }
  }

  /**
   * Confirm payment (for SCA/3D Secure)
   */
  async confirmPayment(paymentIntentId, paymentMethodId) {
    try {
      logPaymentAction('Stripe', 'Confirming payment', { paymentIntentId });

      const paymentIntent = await stripe.paymentIntents.confirm(paymentIntentId, {
        payment_method: paymentMethodId,
        return_url: `${config.app.baseUrl}/payment-complete`, // Required for some payment methods
      });

      if (paymentIntent.status === 'succeeded') {
        const transaction = TransactionModel.findByOrderId(paymentIntentId);
        if (transaction) {
          TransactionModel.updateStatus(transaction.id, 'completed', {
            stripePaymentIntentStatus: paymentIntent.status,
            chargeId: paymentIntent.charges?.data?.[0]?.id || null,
          });
        }
      }

      logPaymentAction('Stripe', 'Payment confirmed', {
        paymentIntentId,
        status: paymentIntent.status,
      });

      return createPaymentResponse('success', {
        status: paymentIntent.status,
        paymentIntentId,
      });
    } catch (error) {
      logPaymentAction('Stripe', 'Payment confirmation failed', { error: error.message });
      return createPaymentResponse('error', null, error.message);
    }
  }

  /**
   * Refund payment
   */
  async refundPayment(chargeId, amount = null) {
    try {
      logPaymentAction('Stripe', 'Processing refund', { chargeId, amount });

      const refundData = {};
      if (amount) {
        refundData.amount = formatAmountForPayment(amount);
      }

      const refund = await stripe.refunds.create({
        charge: chargeId,
        ...refundData,
      });

      logPaymentAction('Stripe', 'Refund processed successfully', {
        chargeId,
        refundId: refund.id,
      });

      return createPaymentResponse('success', refund);
    } catch (error) {
      logPaymentAction('Stripe', 'Refund failed', { error: error.message });
      return createPaymentResponse('error', null, error.message);
    }
  }

  /**
   * Retrieve payment intent
   */
  async retrievePaymentIntent(paymentIntentId) {
    try {
      logPaymentAction('Stripe', 'Retrieving payment intent', { paymentIntentId });
      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
      return createPaymentResponse('success', paymentIntent);
    } catch (error) {
      logPaymentAction('Stripe', 'Retrieve payment intent failed', { error: error.message });
      return createPaymentResponse('error', null, error.message);
    }
  }
}

module.exports = new StripeService();
