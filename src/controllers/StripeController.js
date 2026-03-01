const StripeService = require('../services/StripeService');
const { createPaymentResponse, logPaymentAction } = require('../utils/paymentHelpers');
const config = require('../config/config');
const { stripe } = require('../config/paymentProviders');

/**
 * Stripe Controller
 * Handles HTTP requests for Stripe payments
 */
class StripeController {
  /**
   * Create payment intent endpoint
   * POST /api/stripe/create-payment-intent
   */
  static async createPaymentIntent(req, res) {
    try {
      const { amount, currency = 'usd', customData = {} } = req.body;

      if (!amount || amount <= 0) {
        return res.status(400).json(createPaymentResponse('error', null, 'Invalid amount'));
      }

      const result = await StripeService.createPaymentIntent(amount, currency, customData);

      const statusCode = result.success ? 200 : 400;
      res.status(statusCode).json(result);
    } catch (error) {
      logPaymentAction('Stripe', 'Create payment intent endpoint error', {
        error: error.message,
      });
      res.status(500).json(
        createPaymentResponse('error', null, 'Failed to create payment intent')
      );
    }
  }

  /**
   * Confirm payment endpoint
   * POST /api/stripe/confirm-payment
   */
  static async confirmPayment(req, res) {
    try {
      const { paymentIntentId, paymentMethodId } = req.body;

      if (!paymentIntentId || !paymentMethodId) {
        return res
          .status(400)
          .json(
            createPaymentResponse('error', null, 'Missing paymentIntentId or paymentMethodId')
          );
      }

      const result = await StripeService.confirmPayment(paymentIntentId, paymentMethodId);

      const statusCode = result.success ? 200 : 400;
      res.status(statusCode).json(result);
    } catch (error) {
      logPaymentAction('Stripe', 'Confirm payment endpoint error', { error: error.message });
      res.status(500).json(
        createPaymentResponse('error', null, 'Failed to confirm payment')
      );
    }
  }

  /**
   * Retrieve payment intent endpoint
   * GET /api/stripe/payment-intent/:paymentIntentId
   */
  static async retrievePaymentIntent(req, res) {
    try {
      const { paymentIntentId } = req.params;

      if (!paymentIntentId) {
        return res
          .status(400)
          .json(createPaymentResponse('error', null, 'Missing paymentIntentId'));
      }

      const result = await StripeService.retrievePaymentIntent(paymentIntentId);

      const statusCode = result.success ? 200 : 400;
      res.status(statusCode).json(result);
    } catch (error) {
      logPaymentAction('Stripe', 'Retrieve payment intent endpoint error', {
        error: error.message,
      });
      res.status(500).json(
        createPaymentResponse('error', null, 'Failed to retrieve payment intent')
      );
    }
  }

  /**
   * Refund payment endpoint
   * POST /api/stripe/refund
   */
  static async refundPayment(req, res) {
    try {
      const { chargeId, amount } = req.body;

      if (!chargeId) {
        return res
          .status(400)
          .json(createPaymentResponse('error', null, 'Missing chargeId'));
      }

      const result = await StripeService.refundPayment(chargeId, amount);

      const statusCode = result.success ? 200 : 400;
      res.status(statusCode).json(result);
    } catch (error) {
      logPaymentAction('Stripe', 'Refund payment endpoint error', { error: error.message });
      res.status(500).json(
        createPaymentResponse('error', null, 'Failed to refund payment')
      );
    }
  }

  /**
   * Webhook endpoint
   * POST /api/stripe/webhook
   */
  static async webhook(req, res) {
    try {
      const sig = req.headers['stripe-signature'];

      let event;
      try {
        event = stripe.webhooks.constructEvent(
          req.body,
          sig,
          config.stripe.webhookSecret
        );
      } catch (error) {
        logPaymentAction('Stripe', 'Webhook signature verification failed', {
          error: error.message,
        });
        return res.status(400).json({ error: 'Invalid signature' });
      }

      logPaymentAction('Stripe', 'Webhook received', { eventType: event.type });

      // Handle different Stripe events
      switch (event.type) {
        case 'payment_intent.succeeded':
          logPaymentAction('Stripe', 'Payment intent succeeded', {
            paymentIntentId: event.data.object.id,
            amount: event.data.object.amount,
          });
          break;

        case 'payment_intent.payment_failed':
          logPaymentAction('Stripe', 'Payment intent failed', {
            paymentIntentId: event.data.object.id,
            lastPaymentError: event.data.object.last_payment_error,
          });
          break;

        case 'charge.refunded':
          logPaymentAction('Stripe', 'Charge refunded', {
            chargeId: event.data.object.id,
            amount: event.data.object.amount_refunded,
          });
          break;

        case 'charge.dispute.created':
          logPaymentAction('Stripe', 'Dispute created', {
            chargeId: event.data.object.charge,
            reason: event.data.object.reason,
          });
          break;

        default:
          logPaymentAction('Stripe', 'Unknown event', { eventType: event.type });
      }

      res.status(200).json({ received: true });
    } catch (error) {
      logPaymentAction('Stripe', 'Webhook processing error', { error: error.message });
      res.status(500).json({ error: 'Webhook processing failed' });
    }
  }
}

module.exports = StripeController;
