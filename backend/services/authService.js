const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/database');

/**
 * AUTH SERVICE
 * All authentication business logic lives here.
 * This layer sits between controllers and the database adapter.
 */

const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

const register = async ({ name, email, password, role = 'user' }) => {
  // Check if email already exists
  const existing = await db.users.findByEmail(email);
  if (existing) {
    throw new Error('Email already registered');
  }

  // Hash password
  const salt = await bcrypt.genSalt(12);
  const hashedPassword = await bcrypt.hash(password, salt);

  // Create user
  const user = await db.users.create({
    name,
    email,
    password: hashedPassword,
    role
  });

  const token = generateToken(user);
  return { user, token };
};

const login = async ({ email, password, requireAdmin = false }) => {
  // Find user with password
  const user = await db.users.findByEmail(email);
  if (!user) {
    throw new Error('Invalid email or password');
  }

  // Check password
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new Error('Invalid email or password');
  }

  // Check role if admin login
  if (requireAdmin && user.role !== 'admin') {
    throw new Error('Access denied. Admin only.');
  }

  // Return without password
  const { password: _, ...safeUser } = user;
  const token = generateToken(safeUser);
  return { user: safeUser, token };
};

const getProfile = async (userId) => {
  const user = await db.users.findById(userId);
  if (!user) throw new Error('User not found');
  return user;
};

module.exports = { register, login, getProfile, generateToken };
