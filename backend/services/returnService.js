const db = require('../config/database');

/**
 * RETURN & CANCEL SERVICE
 *
 * Cancel rules:
 *  - Only allowed on: pending, processing orders
 *  - Cannot cancel: shipped, completed, already cancelled
 *
 * Return rules:
 *  - Only allowed on: completed (delivered) orders
 *  - Creates a return_request record for admin to review
 */

// ─── Cancel Order ─────────────────────────────────────────────────────────────
const cancelOrder = async ({ orderId, userId, reason }) => {
  const order = await db.orders.findById(orderId);
  if (!order) throw new Error('Order not found');

  // Only the owner can cancel
  if (order.user_id !== userId) throw new Error('Access denied');

  // Check cancellable status
  const cancellable = ['pending', 'processing'];
  if (!cancellable.includes(order.status)) {
    throw new Error(
      order.status === 'shipped'   ? 'Order already shipped — please use Return instead' :
      order.status === 'completed' ? 'Order delivered — please use Return instead' :
      order.status === 'cancelled' ? 'Order is already cancelled' :
      'This order cannot be cancelled'
    );
  }

  // Check no existing cancel request
  const existing = await db.returnRequests.findByOrderId(orderId);
  const hasPending = existing.some(r => r.type === 'cancel' && r.status === 'pending');
  if (hasPending) throw new Error('A cancellation request is already pending');

  // Update order status to cancelled
  await db.orders.updateStatus(orderId, 'cancelled');

  // Also update cancelled_at if column exists
  try {
    await db.orders.update(orderId, {
      status: 'cancelled',
      cancelled_at: new Date().toISOString(),
      cancel_reason: reason
    });
  } catch (_) { /* column may not exist yet, ignore */ }

  // Create a cancel request record for audit trail
  const request = await db.returnRequests.create({
    order_id: orderId,
    user_id:  userId,
    type:     'cancel',
    reason:   reason || 'No reason provided',
    status:   'approved'   // auto-approved for cancellations
  });

  return { order: await db.orders.findById(orderId), request };
};

// ─── Request Return / Refund ──────────────────────────────────────────────────
const requestReturn = async ({ orderId, userId, type, reason }) => {
  const order = await db.orders.findById(orderId);
  if (!order) throw new Error('Order not found');

  if (order.user_id !== userId) throw new Error('Access denied');

  // Returns only on completed orders
  if (order.status !== 'completed') {
    throw new Error(
      order.status === 'cancelled' ? 'Cancelled orders cannot be returned' :
      'Only delivered orders can be returned. Use Cancel for active orders.'
    );
  }

  // Check for duplicate request
  const existing = await db.returnRequests.findByOrderId(orderId);
  const duplicate = existing.some(
    r => r.type === type && ['pending', 'approved'].includes(r.status)
  );
  if (duplicate) throw new Error(`A ${type} request already exists for this order`);

  const request = await db.returnRequests.create({
    order_id: orderId,
    user_id:  userId,
    type,
    reason,
    status:   'pending'
  });

  return request;
};

// ─── Get user's return requests ───────────────────────────────────────────────
const getUserRequests = async (userId) => {
  return await db.returnRequests.findByUserId(userId);
};

// ─── Admin: get all requests ──────────────────────────────────────────────────
const getAllRequests = async () => {
  return await db.returnRequests.findAll();
};

// ─── Admin: update request status ────────────────────────────────────────────
const updateRequestStatus = async ({ requestId, status, adminNote }) => {
  const valid = ['pending', 'approved', 'rejected', 'completed'];
  if (!valid.includes(status)) throw new Error('Invalid status');
  return await db.returnRequests.updateStatus(requestId, {
    status,
    admin_note: adminNote || null
  });
};

module.exports = {
  cancelOrder,
  requestReturn,
  getUserRequests,
  getAllRequests,
  updateRequestStatus
};
