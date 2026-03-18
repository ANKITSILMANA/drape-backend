const express = require('express');
const router = express.Router();
const { authenticate, requireAdmin } = require('../middleware/auth');
const productService = require('../services/productService');
const orderService = require('../services/orderService');
const userService = require('../services/userService');

// GET /api/admin/stats
router.get('/stats', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const [productCount, userCount, { count: orderCount, revenue }] = await Promise.all([
      productService.getProductCount(),
      userService.getUserCount(),
      orderService.getOrderStats()
    ]);

    res.json({
      success: true,
      stats: {
        products: productCount,
        users: userCount,
        orders: orderCount,
        revenue: parseFloat(revenue.toFixed(2))
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
