const paymentService = require('../services/paymentService');

/**
 * POST /api/payments/create-razorpay-order
 * Creates a Razorpay order and returns the order_id + key to the frontend.
 * The frontend uses these to open the Razorpay payment modal.
 */
const createRazorpayOrder = async (req, res, next) => {
  try {
    const { amount, items } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Invalid amount' });
    }
    if (!items || !items.length) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    const razorpayOrder = await paymentService.createRazorpayOrder({
      amount,
      receipt: `rcpt_${req.user.id.slice(0, 8)}_${Date.now()}`,
    });

    res.json({
      success: true,
      razorpayOrderId: razorpayOrder.id,
      amount:          razorpayOrder.amount,      // in paise
      currency:        razorpayOrder.currency,
      keyId:           process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/payments/verify
 * Verifies the Razorpay signature and saves the order to the DB.
 */
const verifyPayment = async (req, res, next) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      items,
      shippingAddress,
      totalAmount,
    } = req.body;

    // 1. Verify the signature
    const isValid = paymentService.verifyPaymentSignature({
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    });

    if (!isValid) {
      return res.status(400).json({ message: 'Payment verification failed. Invalid signature.' });
    }

    // 2. Save order to DB
    const order = await paymentService.saveVerifiedOrder({
      userId:            req.user.id,
      items,
      shippingAddress,
      totalAmount,
      razorpayOrderId:   razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
    });

    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/payments/key
 * Returns the public Razorpay key to the frontend safely.
 */
const getKey = (_req, res) => {
  res.json({ keyId: process.env.RAZORPAY_KEY_ID });
};

module.exports = { createRazorpayOrder, verifyPayment, getKey };
