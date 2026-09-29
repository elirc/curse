/**
 * Question Routes
 * API endpoints for question operations
 */

const express = require('express');
const router = express.Router();
const questionController = require('../controllers/questionController');

// GET /api/questions/:id - Get question by ID
router.get('/:id', questionController.getQuestionById);

// PUT /api/questions/:id - Update question
router.put('/:id', questionController.updateQuestion);

// DELETE /api/questions/:id - Delete question
router.delete('/:id', questionController.deleteQuestion);

module.exports = router;
