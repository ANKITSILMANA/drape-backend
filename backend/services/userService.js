const db = require('../config/database');

/**
 * USER SERVICE
 * All user management business logic lives here.
 */

const getAllUsers = async () => {
  return await db.users.findAll();
};

const getUserById = async (id) => {
  const user = await db.users.findById(id);
  if (!user) throw new Error('User not found');
  return user;
};

const updateUser = async (id, updates) => {
  // Prevent role escalation from non-admin context
  const allowed = ['name', 'email'];
  const filtered = Object.keys(updates)
    .filter(key => allowed.includes(key))
    .reduce((obj, key) => ({ ...obj, [key]: updates[key] }), {});

  return await db.users.update(id, filtered);
};

const adminUpdateUser = async (id, updates) => {
  return await db.users.update(id, updates);
};

const deleteUser = async (id) => {
  return await db.users.delete(id);
};

const getUserCount = async () => {
  return await db.users.count();
};

module.exports = {
  getAllUsers,
  getUserById,
  updateUser,
  adminUpdateUser,
  deleteUser,
  getUserCount
};
