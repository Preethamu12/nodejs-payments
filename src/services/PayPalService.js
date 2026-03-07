const axios = require("axios");
const {
  generateTransactionId,
  formatAmountForPayment,
  createPaymentResponse,
  logPaymentAction,
} = require("../utils/paymentHelpers");
const TransactionModel = require("../models/TransactionModel");
const config = require("../config/config");

/**
 * PayPal Payment Service
 * Handles all PayPal related payment operations
 */
class PayPalService {
  constructor() {
    this.baseUrl = config.paypal.mode === "sandbox" ? "https://api-m.sandbox.paypal.com" : "https://api-m.paypal.com";
    this.accessToken = null;
    this.tokenExpiry = null;
  }

  /**
   * Get PayPal access token
   */
  async getAccessToken() {
    try {
      // Return cached token if valid
      if (this.accessToken && this.tokenExpiry > Date.now()) {
        return this.accessToken;
      }

      const auth = Buffer.from(`${config.paypal.clientId}:${config.paypal.clientSecret}`).toString("base64");

      const response = await axios.post(`${this.baseUrl}/v1/oauth2/token`, "grant_type=client_credentials", {
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
      });

      this.accessToken = response.data.access_token;
      this.tokenExpiry = Date.now() + response.data.expires_in * 1000;

      return this.accessToken;
    } catch (error) {
      logPaymentAction("PayPal", "Get access token failed", { error: error.message });
      throw error;
    }
  }

  /**
   * Create PayPal order
   */
  async createOrder(amount, currency = "USD", customData = {}) {
    try {
      logPaymentAction("PayPal", "Creating order", { amount, currency });

      const transactionId = generateTransactionId();
      const accessToken = await this.getAccessToken();

      const orderData = {
        intent: "CAPTURE",
        purchase_units: [
          {
            amount: {
              currency_code: currency,
              value: String(amount),
            },
            custom_id: transactionId,
            description: customData.description || "Payment for order",
          },
        ],
        payment_source: {
          paypal: {
            experience_context: {
              payment_method_preference: "IMMEDIATE_PAYMENT_REQUIRED",
              return_url: `${config.app.baseUrl}/api/paypal/return`,
              cancel_url: `${config.app.baseUrl}/api/paypal/cancel`,
              user_action: "PAY_NOW",
              brand_name: customData.brandName || "Payment Store",
            },
          },
        },
      };

      const response = await axios.post(`${this.baseUrl}/v2/checkout/orders`, orderData, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const paypalOrder = response.data;

      // Store transaction
      const transaction = TransactionModel.create({
        id: transactionId,
        orderId: paypalOrder.id,
        amount,
        currency,
        provider: "paypal",
        paymentData: {
          paypalOrderId: paypalOrder.id,
          paypalOrderStatus: paypalOrder.status,
        },
      });

      logPaymentAction("PayPal", "Order created successfully", {
        transactionId,
        paypalOrderId: paypalOrder.id,
      });

      return createPaymentResponse("success", {
        orderId: paypalOrder.id,
        transactionId,
        amount,
        currency,
        links: paypalOrder.links,
      });
    } catch (error) {
      logPaymentAction("PayPal", "Order creation failed", { error: error.message });
      return createPaymentResponse("error", null, error.message);
    }
  }

  /**
   * Capture PayPal order
   */
  async captureOrder(orderId) {
    try {
      logPaymentAction("PayPal", "Capturing order", { orderId });

      const accessToken = await this.getAccessToken();
      const transaction = TransactionModel.findByOrderId(orderId);

      if (!transaction) {
        throw new Error("Transaction not found");
      }

      const response = await axios.post(
        `${this.baseUrl}/v2/checkout/orders/${orderId}/capture`,
        {},
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      const capturedOrder = response.data;

      // Update transaction
      TransactionModel.updateStatus(transaction.id, "completed", {
        paypalOrderStatus: capturedOrder.status,
        paypalTransactionId: capturedOrder.purchase_units[0]?.payments?.captures[0]?.id,
      });

      logPaymentAction("PayPal", "Order captured successfully", {
        orderId,
        status: capturedOrder.status,
      });

      return createPaymentResponse("success", {
        status: capturedOrder.status,
        orderId,
        transactionId: transaction.id,
      });
    } catch (error) {
      logPaymentAction("PayPal", "Order capture failed", { error: error.message });
      return createPaymentResponse("error", null, error.message);
    }
  }

  /**
   * Refund payment
   */
  async refundPayment(captureId, amount = null) {
    try {
      logPaymentAction("PayPal", "Processing refund", { captureId, amount });

      const accessToken = await this.getAccessToken();

      const refundData = {};
      if (amount) {
        refundData.amount = {
          value: String(amount),
          currency_code: "USD",
        };
      }

      const response = await axios.post(`${this.baseUrl}/v2/payments/captures/${captureId}/refund`, refundData, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const refund = response.data;

      logPaymentAction("PayPal", "Refund processed successfully", {
        captureId,
        refundId: refund.id,
      });

      return createPaymentResponse("success", refund);
    } catch (error) {
      logPaymentAction("PayPal", "Refund failed", { error: error.message });
      return createPaymentResponse("error", null, error.message);
    }
  }

  /**
   * Get order details
   */
  async getOrderDetails(orderId) {
    try {
      logPaymentAction("PayPal", "Fetching order details", { orderId });

      const accessToken = await this.getAccessToken();

      const response = await axios.get(`${this.baseUrl}/v2/checkout/orders/${orderId}`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      return createPaymentResponse("success", response.data);
    } catch (error) {
      logPaymentAction("PayPal", "Fetch order details failed", { error: error.message });
      return createPaymentResponse("error", null, error.message);
    }
  }

  /**
   * Verify webhook signature
   */
  async verifyWebhookSignature(webhookId, headers, body) {
    try {
      const accessToken = await this.getAccessToken();

      const verificationData = {
        transmission_id: headers["paypal-transmission-id"],
        transmission_time: headers["paypal-transmission-time"],
        cert_url: headers["paypal-cert-url"],
        auth_algo: headers["paypal-auth-algo"],
        transmission_sig: headers["paypal-transmission-sig"],
        webhook_id: webhookId,
        webhook_event: typeof body === "string" ? JSON.parse(body) : body,
      };

      const response = await axios.post(
        `${this.baseUrl}/v1/notifications/verify-webhook-signature`,
        verificationData,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      return response.data.verification_status === "SUCCESS";
    } catch (error) {
      logPaymentAction("PayPal", "Webhook verification failed", { error: error.message });
      return false;
    }
  }
}

module.exports = new PayPalService();
