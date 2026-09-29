/**
 * Share Routes
 * Game sharing endpoints (nested under /api/games/:gameId/shares)
 */

const express = require('express');
const router = express.Router({ mergeParams: true });
const shareController = require('../controllers/shareController');
const { requireAuth } = require('../middleware/auth');

// All share routes require authentication
router.use(requireAuth);

// GET /api/games/:gameId/shares - Get game shares
router.get('/', shareController.getShares);

// POST /api/games/:gameId/shares - Share game with user
router.post('/', shareController.shareGame);

// PUT /api/games/:gameId/shares/:shareId - Update share permissions
router.put('/:shareId', shareController.updateShare);

module.exports = router;

