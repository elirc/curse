/**
 * User Routes
 * User-related endpoints
 */

const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { requireAuth } = require('../middleware/auth');

// All user routes require authentication
router.use(requireAuth);

// GET /api/users/search?q= - Search users
router.get('/search', userController.searchUsers);

// PUT /api/users/me - Update own profile
router.put('/me', userController.updateProfile);

// PUT /api/users/me/password - Change password
router.put('/me/password', userController.changePassword);

// GET /api/users/:id - Get user by ID
router.get('/:id', userController.getUserById);

module.exports = router;

