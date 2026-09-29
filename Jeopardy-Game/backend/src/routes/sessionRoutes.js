/**
 * Session Routes
 * API endpoints for game session management
 */

const express = require('express');
const router = express.Router();
const sessionController = require('../controllers/sessionController');
const { optionalAuth } = require('../middleware/auth');

// All session routes use optional auth (games can be played without login)
router.use(optionalAuth);

// POST /api/sessions - Create new session
router.post('/', sessionController.createSession);

// GET /api/sessions/:id - Get session by ID
router.get('/:id', sessionController.getSessionById);

// POST /api/sessions/:id/players - Add player to session
router.post('/:id/players', sessionController.addPlayer);

// DELETE /api/sessions/:id/players/:playerId - Remove player
router.delete('/:id/players/:playerId', sessionController.removePlayer);

// PUT /api/sessions/:id/start - Start the game
router.put('/:id/start', sessionController.startSession);

// POST /api/sessions/:id/answer - Submit answer
router.post('/:id/answer', sessionController.submitAnswer);

// POST /api/sessions/:id/skip - Skip a question
router.post('/:id/skip', sessionController.skipQuestion);

// PUT /api/sessions/:id/score - Adjust score
router.put('/:id/score', sessionController.adjustScore);

// PUT /api/sessions/:id/end - End session
router.put('/:id/end', sessionController.endSession);

module.exports = router;
