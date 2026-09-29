/**
 * Question Service
 * Business logic for question operations
 */

const prisma = require('../config/database');

/**
 * Get a question by ID
 */
const getQuestionById = async (id) => {
    return prisma.question.findUnique({
        where: { id },
        include: {
            category: true,
        },
    });
};

/**
 * Update a question
 */
const updateQuestion = async (id, data) => {
    const { clueText, answer, pointValue, isDailyDouble } = data;

    return prisma.question.update({
        where: { id },
        data: {
            ...(clueText !== undefined && { clueText }),
            ...(answer !== undefined && { answer }),
            ...(pointValue !== undefined && { pointValue }),
            ...(isDailyDouble !== undefined && { isDailyDouble }),
        },
    });
};

/**
 * Delete a question
 */
const deleteQuestion = async (id) => {
    return prisma.question.delete({
        where: { id },
    });
};

/**
 * Get all questions for a category
 */
const getQuestionsByCategory = async (categoryId) => {
    return prisma.question.findMany({
        where: { categoryId },
        orderBy: { pointValue: 'asc' },
    });
};

module.exports = {
    getQuestionById,
    updateQuestion,
    deleteQuestion,
    getQuestionsByCategory,
};
