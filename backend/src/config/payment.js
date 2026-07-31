module.exports = {
  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_mock_id_9923',
    keySecret: process.env.RAZORPAY_KEY_SECRET || 'rzp_test_mock_secret_8812',
  },
  stripe: {
    secretKey: process.env.STRIPE_SECRET_KEY || 'sk_test_mock_key_7712',
  },
};
