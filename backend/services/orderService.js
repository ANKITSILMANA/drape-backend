const db = require('../config/database');

/**
 * ORDER SERVICE
 * All order business logic lives here.
 */

const createOrder = async ({ userId, items, shippingAddress }) => {
  if (!items || items.length === 0) {
    throw new Error('Order must contain at least one item');
  }

  // Validate products exist and calculate total
  let totalPrice = 0;
  const validatedItems = [];

  for (const item of items) {
    const product = await db.products.findById(item.productId);
    if (!product) throw new Error(`Product ${item.productId} not found`);
    if (!item.quantity || item.quantity < 1) throw new Error('Invalid quantity');

    const itemPrice = parseFloat(product.price);
    totalPrice += itemPrice * item.quantity;

    validatedItems.push({
      product_id: item.productId,
      quantity: item.quantity,
      price: itemPrice
    });
  }

  // Create order record
  const order = await db.orders.create({
    user_id: userId,
    total_price: parseFloat(totalPrice.toFixed(2)),
    status: 'pending',
    shipping_address: shippingAddress || null
  });

  // Create order items
  const orderItemsData = validatedItems.map(item => ({
    ...item,
    order_id: order.id
  }));

  await db.orderItems.createMany(orderItemsData);

  // Return full order with items
  return await db.orders.findById(order.id);
};

const getUserOrders = async (userId) => {
  return await db.orders.findByUserId(userId);
};

const getAllOrders = async (filters = {}) => {
  const { data, count } = await db.orders.findAll(filters);
  return {
    orders: data,
    total: count,
    page: filters.page || 1,
    totalPages: Math.ceil(count / (filters.limit || 20))
  };
};

const getOrderById = async (id, userId = null) => {
  const order = await db.orders.findById(id);
  if (!order) throw new Error('Order not found');

  // If userId provided, ensure the order belongs to that user
  if (userId && order.user_id !== userId) {
    throw new Error('Access denied');
  }

  return order;
};

const updateOrderStatus = async (id, status) => {
  const validStatuses = ['pending', 'processing', 'shipped', 'completed', 'cancelled'];
  if (!validStatuses.includes(status)) {
    throw new Error(`Invalid status. Must be one of: ${validStatuses.join(', ')}`);
  }
  return await db.orders.updateStatus(id, status);
};

const getOrderStats = async () => {
  const count = await db.orders.count();
  const revenue = await db.orders.totalRevenue();
  return { count, revenue };
};

module.exports = {
  createOrder,
  getUserOrders,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  getOrderStats
};
