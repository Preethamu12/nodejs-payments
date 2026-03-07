const PayPalService = require('../services/PayPalService');
const { createPaymentResponse, logPaymentAction } = require('../utils/paymentHelpers');
const TransactionModel = require('../models/TransactionModel');
const config = require('../config/config');

/**
 * PayPal Controller
 * Handles HTTP requests for PayPal payments
 */
class PayPalController {
  /**
   * Create order endpoint
   * POST /api/paypal/create-order
   */
  static async createOrder(req, res) {
    try {
      const { amount, currency = 'USD', customData = {} } = req.body;

      if (!amount || amount <= 0) {
        return res.status(400).json(createPaymentResponse('error', null, 'Invalid amount'));
      }

      const result = await PayPalService.createOrder(amount, currency, customData);

      const statusCode = result.success ? 200 : 400;
      res.status(statusCode).json(result);
    } catch (error) {
      logPaymentAction('PayPal', 'Create order endpoint error', { error: error.message });
      res.status(500).json(
        createPaymentResponse('error', null, 'Failed to create order')
      );
    }
  }

  /**
   * Capture order endpoint
   * POST /api/paypal/capture-order
   */
  static async captureOrder(req, res) {
    try {
      const { orderId } = req.body;

      if (!orderId) {
        return res
          .status(400)
          .json(createPaymentResponse('error', null, 'Missing orderId'));
      }

      const result = await PayPalService.captureOrder(orderId);

      const statusCode = result.success ? 200 : 400;
      res.status(statusCode).json(result);
    } catch (error) {
      logPaymentAction('PayPal', 'Capture order endpoint error', { error: error.message });
      res.status(500).json(
        createPaymentResponse('error', null, 'Failed to capture order')
      );
    }
  }

  /**
   * Get order details endpoint
   * GET /api/paypal/order/:orderId
   */
  static async getOrderDetails(req, res) {
    try {
      const { orderId } = req.params;

      if (!orderId) {
        return res
          .status(400)
          .json(createPaymentResponse('error', null, 'Missing orderId'));
      }

      const result = await PayPalService.getOrderDetails(orderId);

      const statusCode = result.success ? 200 : 400;
      res.status(statusCode).json(result);
    } catch (error) {
      logPaymentAction('PayPal', 'Get order details endpoint error', { error: error.message });
      res.status(500).json(
        createPaymentResponse('error', null, 'Failed to get order details')
      );
    }
  }

  /**
   * Refund payment endpoint
   * POST /api/paypal/refund
   */
  static async refundPayment(req, res) {
    try {
      const { captureId, amount } = req.body;

      if (!captureId) {
        return res
          .status(400)
          .json(createPaymentResponse('error', null, 'Missing captureId'));
      }

      const result = await PayPalService.refundPayment(captureId, amount);

      const statusCode = result.success ? 200 : 400;
      res.status(statusCode).json(result);
    } catch (error) {
      logPaymentAction('PayPal', 'Refund payment endpoint error', { error: error.message });
      res.status(500).json(
        createPaymentResponse('error', null, 'Failed to refund payment')
      );
    }
  }

  /**
   * Return page (user redirected after approval)
   * GET /api/paypal/return
   */
  static async return(req, res) {
    try {
      const { token } = req.query;

      if (!token) {
        return res.status(400).json(
          createPaymentResponse('error', null, 'Missing order token')
        );
      }

      logPaymentAction('PayPal', 'User returned from approval', { token });

      // Redirect to client-side payment completion page
      res.redirect(`/payment-success.html?orderToken=${token}`);
    } catch (error) {
      logPaymentAction('PayPal', 'Return page error', { error: error.message });
      res.status(500).json(
        createPaymentResponse('error', null, 'Failed to process return')
      );
    }
  }

  /**
   * Cancel page (user cancelled payment)
   * GET /api/paypal/cancel
   */
  static async cancel(req, res) {
    try {
      const { token } = req.query;

      logPaymentAction('PayPal', 'User cancelled payment', { token });

      // Redirect to client-side cancellation page
      res.redirect('/payment-cancelled.html');
    } catch (error) {
      logPaymentAction('PayPal', 'Cancel page error', { error: error.message });
      res.status(500).json(
        createPaymentResponse('error', null, 'Failed to process cancellation')
      );
    }
  }

  /**
   * Webhook endpoint
   * POST /api/paypal/webhook
   */
  static async webhook(req, res) {
    try {
      const event = req.body;
      const headers = req.headers;

      // Verify webhook signature if webhook ID is configured
      if (config.paypal.webhookId) {
        const isValid = await PayPalService.verifyWebhookSignature(
          config.paypal.webhookId,
          headers,
          req.body
        );

        if (!isValid) {
          logPaymentAction('PayPal', 'Webhook signature verification failed', {
            eventType: event.event_type,
          });
          return res.status(400).json({ error: 'Invalid signature' });
        }
      }

      logPaymentAction('PayPal', 'Webhook received', { eventType: event.event_type });

      // Handle different PayPal events
      switch (event.event_type) {
        case 'CHECKOUT.ORDER.APPROVED':
          logPaymentAction('PayPal', 'Order approved', {
            orderId: event.resource.id,
          });
          break;

        case 'PAYMENT.CAPTURE.COMPLETED':
          logPaymentAction('PayPal', 'Payment capture completed', {
            captureId: event.resource.id,
            orderId: event.resource.supplementary_data?.related_ids?.order_id,
            amount: event.resource.amount?.value,
          });
          break;

        case 'PAYMENT.CAPTURE.DENIED':
          logPaymentAction('PayPal', 'Payment capture denied', {
            captureId: event.resource.id,
            reason: event.resource.status_details?.reason,
          });
          break;

        case 'PAYMENT.CAPTURE.REFUNDED':
          logPaymentAction('PayPal', 'Payment refunded', {
            refundId: event.resource.id,
            amount: event.resource.amount?.value,
          });
          break;

        default:
          logPaymentAction('PayPal', 'Unknown event', { eventType: event.event_type });
      }

      res.status(200).json({ status: 'ok' });
    } catch (error) {
      logPaymentAction('PayPal', 'Webhook processing error', { error: error.message });
      res.status(500).json({ status: 'error', message: error.message });
    }
  }
}

module.exports = PayPalController;
