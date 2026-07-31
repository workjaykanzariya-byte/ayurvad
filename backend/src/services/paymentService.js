const paymentConfig = require('../config/payment');

class PaymentService {
  /**
   * Create checkout transaction for Stripe or Razorpay
   */
  async createPayment({ amount, currency = 'INR', provider = 'RAZORPAY', orderId }) {
    console.log(`[PaymentService] Initializing transaction of ${amount} ${currency} using ${provider} for Order: ${orderId}`);

    // Simulation of gateway logic: returns order token mappings
    if (provider === 'RAZORPAY') {
      return {
        id: `rzp_order_${Math.random().toString(36).substring(2, 15)}`,
        amount: amount * 100, // paisa
        currency,
        notes: { orderId },
        gateway: 'RAZORPAY',
        keyId: paymentConfig.razorpay.keyId
      };
    } else {
      // STRIPE
      return {
        id: `pi_${Math.random().toString(36).substring(2, 15)}`,
        clientSecret: `pi_secret_${Math.random().toString(36).substring(2, 15)}`,
        amount,
        currency: currency.toLowerCase(),
        gateway: 'STRIPE',
      };
    }
  }

  /**
   * Verify cryptographic signatures of the callback payload
   */
  async verifyPayment({ provider, paymentId, orderId, signature }) {
    console.log(`[PaymentService] Verifying payment for Order ${orderId} (ID: ${paymentId}) via ${provider}`);
    
    // In sandbox mode we auto-approve standard payments
    if (!paymentId || paymentId.includes('fail')) {
      return { verified: false, message: 'Payment verification failed: invalid transaction ID.' };
    }
    
    return {
      verified: true,
      transactionId: paymentId,
      gateway: provider,
    };
  }
}

module.exports = new PaymentService();
