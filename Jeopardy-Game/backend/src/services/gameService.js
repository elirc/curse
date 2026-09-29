/**
 * Game Service
 * Business logic for game CRUD operations
 */

const prisma = require('../config/database');
const shareService = require('./shareService');

/**
 * Get all games owned by user
 */
const getMyGames = async (userId) => {
    return prisma.game.findMany({
        where: {
            ownerId: userId,
            isActive: true,
        },
        orderBy: { updatedAt: 'desc' },
        include: {
            _count: { select: { categories: true } },
        },
    });
};

/**
 * Get games shared with user
 */
const getSharedGames = async (userId) => {
    const shares = await prisma.gameShare.findMany({
        where: { userId },
        include: {
            game: {
                include: {
                    owner: {
                        select: { id: true, username: true, avatarUrl: true },
                    },
                    _count: { select: { categories: true } },
                },
            },
        },
    });

    return shares
        .filter((s) => s.game.isActive)
        .map((s) => ({
            ...s.game,
            canEdit: s.canEdit,
        }));
};

/**
 * Get public games
 */
const getPublicGames = async () => {
    return prisma.game.findMany({
        where: {
            isPublic: true,
            isActive: true,
        },
        orderBy: { updatedAt: 'desc' },
        include: {
            owner: {
                select: { id: true, username: true, avatarUrl: true },
            },
            _count: { select: { categories: true } },
        },
        take: 50,
    });
};

/**
 * Get a game by ID with all categories and questions
 */
const getGameById = async (gameId, userId) => {
    const game = await prisma.game.findUnique({
        where: { id: gameId },
        include: {
            owner: {
                select: { id: true, username: true, avatarUrl: true },
            },
            categories: {
                orderBy: { displayOrder: 'asc' },
                include: {
                    questions: {
                        orderBy: { pointValue: 'asc' },
                    },
                },
            },
        },
    });

    if (!game || !game.isActive) {
        return null;
    }

    // Check access
    const access = await shareService.checkAccess(gameId, userId);
    if (!access.hasAccess) {
        return null;
    }

    return {
        ...game,
        canEdit: access.canEdit,
        isOwner: access.isOwner,
    };
};

/**
 * Create a new game with 6 default categories
 */
const createGame = async (ownerId, data) => {
    const { title, description } = data;

    // Create game with 6 default categories
    const defaultCategories = [
        'Category 1',
        'Category 2',
        'Category 3',
        'Category 4',
        'Category 5',
        'Category 6',
    ];

    return prisma.game.create({
        data: {
            title,
            description,
            ownerId,
            categories: {
                create: defaultCategories.map((name, index) => ({
                    name,
                    displayOrder: index,
                })),
            },
        },
        include: {
            categories: {
                orderBy: { displayOrder: 'asc' },
                include: { questions: true },
            },
        },
    });
};

/**
 * Update game info
 */
const updateGame = async (gameId, userId, data) => {
    const access = await shareService.checkAccess(gameId, userId);
    if (!access.isOwner) {
        throw new Error('Only the owner can update game settings');
    }

    const { title, description, isPublic } = data;

    return prisma.game.update({
        where: { id: gameId },
        data: {
            ...(title !== undefined && { title }),
            ...(description !== undefined && { description }),
            ...(isPublic !== undefined && { isPublic }),
        },
    });
};

/**
 * Delete a game (soft delete)
 */
const deleteGame = async (gameId, userId) => {
    const access = await shareService.checkAccess(gameId, userId);
    if (!access.isOwner) {
        throw new Error('Only the owner can delete games');
    }

    return prisma.game.update({
        where: { id: gameId },
        data: { isActive: false },
    });
};

/**
 * Update category name
 */
const updateCategory = async (categoryId, userId, data) => {
    const category = await prisma.category.findUnique({
        where: { id: categoryId },
        include: { game: true },
    });

    if (!category) {
        throw new Error('Category not found');
    }

    const access = await shareService.checkAccess(category.gameId, userId);
    if (!access.canEdit) {
        throw new Error('Cannot edit this game');
    }

    return prisma.category.update({
        where: { id: categoryId },
        data: { name: data.name },
    });
};

/**
 * Add or update a question in a category cell
 */
const upsertQuestion = async (categoryId, userId, data) => {
    const category = await prisma.category.findUnique({
        where: { id: categoryId },
        include: { game: true },
    });

    if (!category) {
        throw new Error('Category not found');
    }

    const access = await shareService.checkAccess(category.gameId, userId);
    if (!access.canEdit) {
        throw new Error('Cannot edit this game');
    }

    const { pointValue, clueText, answer, isDailyDouble } = data;

    // Check if question exists at this point value
    const existingQuestion = await prisma.question.findUnique({
        where: {
            categoryId_pointValue: { categoryId, pointValue },
        },
    });

    if (existingQuestion) {
        return prisma.question.update({
            where: { id: existingQuestion.id },
            data: { clueText, answer, isDailyDouble },
        });
    }

    return prisma.question.create({
        data: {
            categoryId,
            pointValue,
            clueText,
            answer,
            isDailyDouble: isDailyDouble || false,
        },
    });
};

/**
 * Delete a question
 */
const deleteQuestion = async (questionId, userId) => {
    const question = await prisma.question.findUnique({
        where: { id: questionId },
        include: { category: { include: { game: true } } },
    });

    if (!question) {
        throw new Error('Question not found');
    }

    const access = await shareService.checkAccess(question.category.gameId, userId);
    if (!access.canEdit) {
        throw new Error('Cannot edit this game');
    }

    return prisma.question.delete({ where: { id: questionId } });
};

module.exports = {
    getMyGames,
    getSharedGames,
    getPublicGames,
    getGameById,
    createGame,
    updateGame,
    deleteGame,
    updateCategory,
    upsertQuestion,
    deleteQuestion,
};
