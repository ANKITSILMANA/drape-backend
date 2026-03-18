const crypto  = require('crypto');
const razorpay = require('../config/razorpay');
const db       = require('../config/database');

/**
 * PAYMENT SERVICE
 *
 * Flow:
 *  1. Frontend calls POST /api/payments/create-razorpay-order  → gets razorpay_order_id
 *  2. Razorpay modal opens, user pays
 *  3. Frontend calls POST /api/payments/verify                 → signature checked
 *  4. On success, order is saved in our DB with status "processing"
 */

// ─── Step 1: Create a Razorpay order ─────────────────────────────────────────
const createRazorpayOrder = async ({ amount, currency = 'INR', receipt }) => {
  // amount must be in paise (₹1 = 100 paise)
  const options = {
    amount:   Math.round(amount * 100),
    currency,
    receipt:  receipt || `rcpt_${Date.now()}`,
    payment_capture: 1,          // auto-capture payment
  };

  const razorpayOrder = await razorpay.orders.create(options);
  return razorpayOrder;
};

// ─── Step 2: Verify Razorpay signature ───────────────────────────────────────
const verifyPaymentSignature = ({ razorpay_order_id, razorpay_payment_id, razorpay_signature }) => {
  const body      = razorpay_order_id + '|' + razorpay_payment_id;
  const expected  = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(body)
    .digest('hex');

  return expected === razorpay_signature;
};

// ─── Step 3: Save verified order to DB ───────────────────────────────────────
const saveVerifiedOrder = async ({
  userId, items, shippingAddress,
  razorpayOrderId, razorpayPaymentId, totalAmount
}) => {
  // Validate products & build order items
  const validatedItems = [];
  for (const item of items) {
    const product = await db.products.findById(item.productId);
    if (!product) throw new Error(`Product ${item.productId} not found`);
    validatedItems.push({
      product_id: item.productId,
      quantity:   item.quantity,
      price:      parseFloat(product.price),
    });
  }

  // Create order with payment info
  const order = await db.orders.create({
    user_id:            userId,
    total_price:        parseFloat(totalAmount.toFixed(2)),
    status:             'processing',          // paid → skip pending
    shipping_address:   shippingAddress || null,
    razorpay_order_id:  razorpayOrderId,
    razorpay_payment_id: razorpayPaymentId,
    payment_status:     'paid',
  });

  // Save order items
  await db.orderItems.createMany(
    validatedItems.map(i => ({ ...i, order_id: order.id }))
  );

  return await db.orders.findById(order.id);
};

module.exports = { createRazorpayOrder, verifyPaymentSignature, saveVerifiedOrder };
