const bcrypt = require('bcryptjs');
const { generateToken } = require('../config/jwt');
const userModel = require('../models/userModel');

const register = async (req, res, next) => {
  try {
    const { name, email, password, role = 'staff' } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email and password are required.' });
    }

    const existing = await userModel.findByEmail(email);
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email already registered.' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await userModel.create({ name, email, password: hashedPassword, role });

    const token = generateToken({ id: user.id, email: user.email, role: user.role, name: user.name });

    const { password: _, ...userSafe } = user;
    res.status(201).json({ success: true, message: 'Registration successful.', data: { user: userSafe, token } });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const user = await userModel.findByEmail(email);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const token = generateToken({ id: user.id, email: user.email, role: user.role, name: user.name });

    const { password: _, ...userSafe } = user;
    res.json({ success: true, message: 'Login successful.', data: { user: userSafe, token } });
  } catch (error) {
    next(error);
  }
};

const getProfile = async (req, res, next) => {
  try {
    const user = await userModel.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    const { password: _, ...userSafe } = user;
    res.json({ success: true, data: userSafe });
  } catch (error) {
    next(error);
  }
};

const getAllUsers = async (req, res, next) => {
  try {
    const users = await userModel.findAll();
    res.json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
};

const updateRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    if (!['admin', 'staff'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Role must be admin or staff.' });
    }
    const updated = await userModel.updateRole(id, role);
    if (!updated) return res.status(404).json({ success: false, message: 'User not found.' });
    const { password: _, ...userSafe } = updated;
    res.json({ success: true, data: userSafe });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getProfile, getAllUsers, updateRole };
