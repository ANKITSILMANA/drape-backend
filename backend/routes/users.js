const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getUserById,
  updateUser,
  adminUpdateUser,
  deleteUser
} = require('../controllers/userController');
const { authenticate, requireAdmin } = require('../middleware/auth');

// Authenticated user routes
router.put('/me', authenticate, updateUser);

// Admin only routes
router.get('/', authenticate, requireAdmin, getAllUsers);
router.get('/:id', authenticate, requireAdmin, getUserById);
router.put('/:id', authenticate, requireAdmin, adminUpdateUser);
router.delete('/:id', authenticate, requireAdmin, deleteUser);

module.exports = router;
