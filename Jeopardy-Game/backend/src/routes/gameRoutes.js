/**
 * Game Routes
 * API endpoints for game CRUD operations
 */

const express = require('express');
const router = express.Router();
const gameController = require('../controllers/gameController');
const shareRoutes = require('./shareRoutes');
const { requireAuth, optionalAuth } = require('../middleware/auth');

// Public endpoint
router.get('/public', gameController.getPublicGames);

// Protected endpoints
router.get('/', requireAuth, gameController.getMyGames);
router.get('/shared', requireAuth, gameController.getSharedGames);
router.post('/', requireAuth, gameController.createGame);

// Game-specific routes (some need auth for edit checks)
router.get('/:id', optionalAuth, gameController.getGameById);
router.put('/:id', requireAuth, gameController.updateGame);
router.delete('/:id', requireAuth, gameController.deleteGame);

// Category routes
router.put('/:gameId/categories/:categoryId', requireAuth, gameController.updateCategory);

// Question routes
router.post('/:gameId/categories/:categoryId/questions', requireAuth, gameController.upsertQuestion);
router.delete('/:gameId/questions/:questionId', requireAuth, gameController.deleteQuestion);

// Nested share routes
router.use('/:gameId/shares', shareRoutes);

module.exports = router;
