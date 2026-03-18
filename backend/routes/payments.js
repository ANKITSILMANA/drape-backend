const express    = require('express');
const router     = express.Router();
const { createRazorpayOrder, verifyPayment, getKey } = require('../controllers/paymentController');
const { authenticate } = require('../middleware/auth');

// All payment routes require login
router.get( '/key',                   authenticate, getKey);
router.post('/create-razorpay-order', authenticate, createRazorpayOrder);
router.post('/verify',                authenticate, verifyPayment);

module.exports = router;
