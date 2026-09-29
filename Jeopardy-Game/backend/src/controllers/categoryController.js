/**
 * Category Controller
 * Handles HTTP requests for category operations
 */

const categoryService = require('../services/categoryService');

/**
 * Update a category
 * PUT /api/categories/:id
 */
const updateCategory = async (req, res, next) => {
    try {
        const { id } = req.params;
        const categoryData = req.body;
        const category = await categoryService.updateCategory(parseInt(id), categoryData);
        res.json({ success: true, data: category });
    } catch (error) {
        next(error);
    }
};

/**
 * Delete a category
 * DELETE /api/categories/:id
 */
const deleteCategory = async (req, res, next) => {
    try {
        const { id } = req.params;
        await categoryService.deleteCategory(parseInt(id));
        res.json({ success: true, message: 'Category deleted successfully' });
    } catch (error) {
        next(error);
    }
};

/**
 * Add a question to a category
 * POST /api/categories/:id/questions
 */
const addQuestion = async (req, res, next) => {
    try {
        const { id } = req.params;
        const questionData = req.body;
        const question = await categoryService.addQuestion(parseInt(id), questionData);
        res.status(201).json({ success: true, data: question });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    updateCategory,
    deleteCategory,
    addQuestion,
};
