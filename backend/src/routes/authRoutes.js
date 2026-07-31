const express = require('express');
const { register, login, requestOtp, verifyOtp, loginAdmin, refreshToken, logout, getAddresses, addAddress, updateAddress, deleteAddress } = require('../controllers/authController');
const { protect } = require('../middlewares/auth');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/otp-request', requestOtp);
router.post('/otp-verify', verifyOtp);
router.post('/admin-login', loginAdmin);
router.post('/refresh', refreshToken);
router.post('/logout', logout);

// Customer Address Management
router.get('/addresses', protect, getAddresses);
router.post('/addresses', protect, addAddress);
router.put('/addresses/:id', protect, updateAddress);
router.delete('/addresses/:id', protect, deleteAddress);

module.exports = router;
