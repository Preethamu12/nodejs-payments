/**
 * In-memory transaction store (replace with actual database in production)
 */
class TransactionStore {
  constructor() {
    this.transactions = new Map();
  }

  /**
   * Create a new transaction
   */
  create(transactionData) {
    const transaction = {
      id: transactionData.id,
      orderId: transactionData.orderId,
      amount: transactionData.amount,
      currency: transactionData.currency || 'INR',
      provider: transactionData.provider,
      status: 'pending',
      paymentData: transactionData.paymentData || {},
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.transactions.set(transaction.id, transaction);
    return transaction;
  }

  /**
   * Get transaction by ID
   */
  findById(id) {
    return this.transactions.get(id);
  }

  /**
   * Get transaction by order ID
   */
  findByOrderId(orderId) {
    for (const [, transaction] of this.transactions) {
      if (transaction.orderId === orderId) {
        return transaction;
      }
    }
    return null;
  }

  /**
   * Update transaction status
   */
  updateStatus(id, status, paymentData = {}) {
    const transaction = this.transactions.get(id);
    if (!transaction) {
      throw new Error(`Transaction ${id} not found`);
    }

    transaction.status = status;
    transaction.paymentData = { ...transaction.paymentData, ...paymentData };
    transaction.updatedAt = new Date();

    return transaction;
  }

  /**
   * Get all transactions
   */
  getAll() {
    return Array.from(this.transactions.values());
  }

  /**
   * Delete transaction (for testing)
   */
  delete(id) {
    this.transactions.delete(id);
  }
}

module.exports = new TransactionStore();
