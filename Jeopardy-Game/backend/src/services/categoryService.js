/**
 * Category Service
 * Business logic for category operations
 */

const prisma = require('../config/database');

/**
 * Update a category
 */
const updateCategory = async (id, data) => {
    const { name, displayOrder } = data;

    return prisma.category.update({
        where: { id },
        data: {
            ...(name !== undefined && { name }),
            ...(displayOrder !== undefined && { displayOrder }),
        },
    });
};

/**
 * Delete a category
 */
const deleteCategory = async (id) => {
    return prisma.category.delete({
        where: { id },
    });
};

/**
 * Add a question to a category
 */
const addQuestion = async (categoryId, questionData) => {
    const { clueText, answer, pointValue, isDailyDouble } = questionData;

    return prisma.question.create({
        data: {
            categoryId,
            clueText,
            answer,
            pointValue,
            isDailyDouble: isDailyDouble || false,
        },
    });
};

/**
 * Get category by ID with questions
 */
const getCategoryById = async (id) => {
    return prisma.category.findUnique({
        where: { id },
        include: {
            questions: {
                orderBy: { pointValue: 'asc' },
            },
        },
    });
};

module.exports = {
    updateCategory,
    deleteCategory,
    addQuestion,
    getCategoryById,
};
