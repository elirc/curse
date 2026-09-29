/**
 * Question Controller
 * Handles HTTP requests for question operations
 */

const questionService = require('../services/questionService');

/**
 * Get a question by ID
 * GET /api/questions/:id
 */
const getQuestionById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const question = await questionService.getQuestionById(parseInt(id));

        if (!question) {
            return res.status(404).json({
                success: false,
                error: 'Question not found'
            });
        }

        res.json({ success: true, data: question });
    } catch (error) {
        next(error);
    }
};

/**
 * Update a question
 * PUT /api/questions/:id
 */
const updateQuestion = async (req, res, next) => {
    try {
        const { id } = req.params;
        const questionData = req.body;
        const question = await questionService.updateQuestion(parseInt(id), questionData);
        res.json({ success: true, data: question });
    } catch (error) {
        next(error);
    }
};

/**
 * Delete a question
 * DELETE /api/questions/:id
 */
const deleteQuestion = async (req, res, next) => {
    try {
        const { id } = req.params;
        await questionService.deleteQuestion(parseInt(id));
        res.json({ success: true, message: 'Question deleted successfully' });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getQuestionById,
    updateQuestion,
    deleteQuestion,
};
