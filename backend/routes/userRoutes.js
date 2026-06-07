const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { auth, adminOnly } = require('../middleware/auth');

// Get users (admin only)
router.get('/', auth, adminOnly, userController.getUsers);

// Create a new user (admin only)
router.post('/', auth, adminOnly, userController.createUser);

// Update thong tin nguoi dung (chi admin)
router.put('/:id', auth, adminOnly, userController.updateUser);

// Delete nguoi dung (chi admin)
router.delete('/:id', auth, adminOnly, userController.deleteUser);

// Get current user information
router.get('/me', auth, userController.getMe);

// Update thong tin ca nhan (nguoi dung tu cap nhat)
router.put('/me', auth, userController.updateMe);

// Change Password (nguoi dung tu doi)
router.put('/change-password', auth, userController.changePassword);

module.exports = router;