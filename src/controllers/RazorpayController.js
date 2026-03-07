const RazorpayService = require('../services/RazorpayService');
const { createPaymentResponse, logPaymentAction, verifyRazorpayWebhookSignature } = require('../utils/paymentHelpers');
const config = require('../config/config');

/**
 * Razorpay Controller
 * Handles HTTP requests for Razorpay payments
 */
class RazorpayController {
  /**
   * Create order endpoint
   * POST /api/razorpay/create-order
   */
  static async createOrder(req, res) {
    try {
      const { amount, currency = 'INR', customData = {} } = req.body;

      if (!amount || amount <= 0) {
        return res.status(400).json(createPaymentResponse('error', null, 'Invalid amount'));
      }

      const result = await RazorpayService.createOrder(amount, currency, customData);

      const statusCode = result.success ? 200 : 400;
      res.status(statusCode).json(result);
    } catch (error) {
      logPaymentAction('Razorpay', 'Create order endpoint error', { error: error.message });
      res.status(500).json(
        createPaymentResponse('error', null, 'Failed to create order')
      );
    }
  }

  /**
   * Verify payment endpoint
   * POST /api/razorpay/verify-payment
   */
  static async verifyPayment(req, res) {
    try {
      const { orderId, paymentId, signature } = req.body;

      if (!orderId || !paymentId || !signature) {
        return res
          .status(400)
          .json(createPaymentResponse('error', null, 'Missing required fields'));
      }

      const result = await RazorpayService.verifyPayment(orderId, paymentId, signature);

      const statusCode = result.success ? 200 : 400;
      res.status(statusCode).json(result);
    } catch (error) {
      logPaymentAction('Razorpay', 'Verify payment endpoint error', {
        error: error.message,
      });
      res.status(500).json(
        createPaymentResponse('error', null, 'Failed to verify payment')
      );
    }
  }

  /**
   * Fetch payment endpoint
   * GET /api/razorpay/payment/:paymentId
   */
  static async fetchPayment(req, res) {
    try {
      const { paymentId } = req.params;

      if (!paymentId) {
        return res
          .status(400)
          .json(createPaymentResponse('error', null, 'Missing paymentId'));
      }

      const result = await RazorpayService.fetchPayment(paymentId);

      const statusCode = result.success ? 200 : 400;
      res.status(statusCode).json(result);
    } catch (error) {
      logPaymentAction('Razorpay', 'Fetch payment endpoint error', {
        error: error.message,
      });
      res.status(500).json(
        createPaymentResponse('error', null, 'Failed to fetch payment')
      );
    }
  }

  /**
   * Refund payment endpoint
   * POST /api/razorpay/refund
   */
  static async refundPayment(req, res) {
    try {
      const { paymentId, amount } = req.body;

      if (!paymentId) {
        return res
          .status(400)
          .json(createPaymentResponse('error', null, 'Missing paymentId'));
      }

      const result = await RazorpayService.refundPayment(paymentId, amount);

      const statusCode = result.success ? 200 : 400;
      res.status(statusCode).json(result);
    } catch (error) {
      logPaymentAction('Razorpay', 'Refund payment endpoint error', {
        error: error.message,
      });
      res.status(500).json(
        createPaymentResponse('error', null, 'Failed to refund payment')
      );
    }
  }

  /**
   * Webhook endpoint
   * POST /api/razorpay/webhook
   */
  static async webhook(req, res) {
    try {
      const signature = req.headers['x-razorpay-signature'];
      const body = JSON.stringify(req.body);

      // Verify webhook signature if webhook secret is configured
      if (config.razorpay.webhookSecret) {
        const isValid = verifyRazorpayWebhookSignature(
          body,
          signature,
          config.razorpay.webhookSecret
        );

        if (!isValid) {
          logPaymentAction('Razorpay', 'Webhook signature verification failed', {
            signature,
          });
          return res.status(400).json({ error: 'Invalid signature' });
        }
      }

      const event = req.body;

      logPaymentAction('Razorpay', 'Webhook received', {
        eventType: event.event,
        paymentId: event.payload?.payment?.entity?.id,
      });

      // Handle different Razorpay events
      switch (event.event) {
        case 'payment.authorized':
          logPaymentAction('Razorpay', 'Payment authorized', {
            paymentId: event.payload.payment.entity.id,
          });
          break;

        case 'payment.failed':
          logPaymentAction('Razorpay', 'Payment failed', {
            paymentId: event.payload.payment.entity.id,
            reason: event.payload.payment.entity.error_reason,
          });
          break;

        case 'payment.captured':
          logPaymentAction('Razorpay', 'Payment captured', {
            paymentId: event.payload.payment.entity.id,
          });
          break;

        case 'refund.created':
          logPaymentAction('Razorpay', 'Refund created', {
            refundId: event.payload.refund.entity.id,
            paymentId: event.payload.refund.entity.payment_id,
          });
          break;

        default:
          logPaymentAction('Razorpay', 'Unknown event', { eventType: event.event });
      }

      res.status(200).json({ status: 'ok' });
    } catch (error) {
      logPaymentAction('Razorpay', 'Webhook processing error', { error: error.message });
      res.status(500).json({ status: 'error', message: error.message });
    }
  }
}

module.exports = RazorpayController;
