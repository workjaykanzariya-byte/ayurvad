const express = require('express');
const {
  calculateCheckout,
  placeOrder,
  verifyPayment,
  getMyOrders,
  getOrderDetail,
  downloadInvoice
} = require('../controllers/checkoutController');
const { protect } = require('../middlewares/auth');

const router = express.Router();

router.post('/checkout/calculate', calculateCheckout);

// Allow both guests and registered users to check out
router.post('/checkout/place', (req, res, next) => {
  // If authorization header exists, authenticate user; else let it pass as guest checkout
  if (req.headers.authorization) {
    return protect(req, res, next);
  }
  next();
}, placeOrder);

router.post('/checkout/verify', verifyPayment);

// Order tracking history requires active logins
router.get('/orders', protect, getMyOrders);
router.get('/orders/:id', protect, getOrderDetail);
router.get('/orders/:id/invoice', protect, downloadInvoice);

module.exports = router;
