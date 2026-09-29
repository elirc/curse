/**
 * Friend Routes
 * Friend-related endpoints
 */

const express = require('express');
const router = express.Router();
const friendController = require('../controllers/friendController');
const { requireAuth } = require('../middleware/auth');

// All friend routes require authentication
router.use(requireAuth);

// GET /api/friends - Get all friends
router.get('/', friendController.getFriends);

// GET /api/friends/requests - Get pending friend requests
router.get('/requests', friendController.getRequests);

// POST /api/friends/request/:userId - Send friend request
router.post('/request/:userId', friendController.sendRequest);

// POST /api/friends/accept/:requestId - Accept friend request
router.post('/accept/:requestId', friendController.acceptRequest);

// POST /api/friends/decline/:requestId - Decline friend request
router.post('/decline/:requestId', friendController.declineRequest);

// DELETE /api/friends/:friendId - Remove friend
router.delete('/:friendId', friendController.removeFriend);

module.exports = router;

