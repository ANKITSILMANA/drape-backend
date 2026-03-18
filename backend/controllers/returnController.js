const returnService = require('../services/returnService');

const cancelOrder = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const result = await returnService.cancelOrder({
      orderId: req.params.orderId,
      userId:  req.user.id,
      reason
    });
    res.json({ success: true, ...result });
  } catch (err) {
    const clientErrors = [
      'Order not found', 'Access denied', 'already cancelled',
      'already shipped', 'already pending', 'cannot be cancelled'
    ];
    if (clientErrors.some(e => err.message.includes(e))) {
      return res.status(400).json({ message: err.message });
    }
    next(err);
  }
};

const requestReturn = async (req, res, next) => {
  try {
    const { type, reason } = req.body;
    if (!reason) return res.status(400).json({ message: 'Please provide a reason' });
    if (!['return', 'refund'].includes(type)) {
      return res.status(400).json({ message: 'Type must be return or refund' });
    }
    const request = await returnService.requestReturn({
      orderId: req.params.orderId,
      userId:  req.user.id,
      type,
      reason
    });
    res.status(201).json({ success: true, request });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const getMyRequests = async (req, res, next) => {
  try {
    const requests = await returnService.getUserRequests(req.user.id);
    res.json({ success: true, requests });
  } catch (err) { next(err); }
};

// Admin
const getAllRequests = async (req, res, next) => {
  try {
    const requests = await returnService.getAllRequests();
    res.json({ success: true, requests });
  } catch (err) { next(err); }
};

const updateRequestStatus = async (req, res, next) => {
  try {
    const { status, adminNote } = req.body;
    const request = await returnService.updateRequestStatus({
      requestId: req.params.id,
      status,
      adminNote
    });
    res.json({ success: true, request });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

module.exports = { cancelOrder, requestReturn, getMyRequests, getAllRequests, updateRequestStatus };
