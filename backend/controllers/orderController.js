const orderService = require('../services/orderService');

const createOrder = async (req, res, next) => {
  try {
    const { items, shippingAddress } = req.body;
    const order = await orderService.createOrder({
      userId: req.user.id,
      items,
      shippingAddress
    });
    res.status(201).json({ success: true, order });
  } catch (error) {
    if (error.message.includes('not found') || error.message.includes('Invalid')) {
      return res.status(400).json({ message: error.message });
    }
    next(error);
  }
};

const getUserOrders = async (req, res, next) => {
  try {
    const orders = await orderService.getUserOrders(req.user.id);
    res.json({ success: true, orders });
  } catch (error) {
    next(error);
  }
};

const getOrderById = async (req, res, next) => {
  try {
    // Non-admins can only see their own orders
    const userId = req.user.role === 'admin' ? null : req.user.id;
    const order = await orderService.getOrderById(req.params.id, userId);
    res.json({ success: true, order });
  } catch (error) {
    if (error.message === 'Order not found') {
      return res.status(404).json({ message: error.message });
    }
    if (error.message === 'Access denied') {
      return res.status(403).json({ message: error.message });
    }
    next(error);
  }
};

// Admin only
const getAllOrders = async (req, res, next) => {
  try {
    const { page, limit } = req.query;
    const result = await orderService.getAllOrders({
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 20
    });
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

// Admin only
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const order = await orderService.updateOrderStatus(req.params.id, status);
    res.json({ success: true, order });
  } catch (error) {
    if (error.message.includes('Invalid status')) {
      return res.status(400).json({ message: error.message });
    }
    next(error);
  }
};

module.exports = { createOrder, getUserOrders, getOrderById, getAllOrders, updateOrderStatus };
