const express = require('express');
const router = express.Router();
const { register, login, getProfile, getAllUsers, updateRole } = require('../controllers/authController');
const { authenticate, authorize } = require('../middlewares/auth');

router.post('/register', register);
router.post('/login', login);
router.get('/profile', authenticate, getProfile);
router.get('/users', authenticate, authorize('admin'), getAllUsers);
router.put('/users/:id/role', authenticate, authorize('admin'), updateRole);

module.exports = router;
