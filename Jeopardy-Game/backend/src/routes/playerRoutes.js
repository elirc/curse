/**
 * Player Routes
 * API endpoints for player operations
 */

const express = require('express');
const router = express.Router();
const playerController = require('../controllers/playerController');

// PUT /api/players/:id - Update player
router.put('/:id', playerController.updatePlayer);

// DELETE /api/players/:id - Remove player
router.delete('/:id', playerController.removePlayer);

// GET /api/players/:id/history - Get player answer history
router.get('/:id/history', playerController.getPlayerHistory);

module.exports = router;
