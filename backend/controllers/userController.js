const userService = require('../services/userService');

// Admin only
const getAllUsers = async (req, res, next) => {
  try {
    const users = await userService.getAllUsers();
    res.json({ success: true, users });
  } catch (error) {
    next(error);
  }
};

const getUserById = async (req, res, next) => {
  try {
    const user = await userService.getUserById(req.params.id);
    res.json({ success: true, user });
  } catch (error) {
    if (error.message === 'User not found') {
      return res.status(404).json({ message: error.message });
    }
    next(error);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const user = await userService.updateUser(req.user.id, req.body);
    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

// Admin only
const adminUpdateUser = async (req, res, next) => {
  try {
    const user = await userService.adminUpdateUser(req.params.id, req.body);
    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

// Admin only
const deleteUser = async (req, res, next) => {
  try {
    await userService.deleteUser(req.params.id);
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllUsers, getUserById, updateUser, adminUpdateUser, deleteUser };
