const express = require('express');
const router  = express.Router();
const {
  cancelOrder, requestReturn, getMyRequests,
  getAllRequests, updateRequestStatus
} = require('../controllers/returnController');
const { authenticate, requireAdmin } = require('../middleware/auth');

// User routes
router.post('/:orderId/cancel',  authenticate, cancelOrder);
router.post('/:orderId/return',  authenticate, requestReturn);
router.get( '/my-requests',      authenticate, getMyRequests);

// Admin routes
router.get( '/all-requests',           authenticate, requireAdmin, getAllRequests);
router.put( '/requests/:id/status',    authenticate, requireAdmin, updateRequestStatus);

module.exports = router;
