/**
 * Player Service
 * Business logic for player operations
 */

const prisma = require('../config/database');

/**
 * Update a player
 */
const updatePlayer = async (id, data) => {
    const { name, displayOrder, isActive } = data;

    return prisma.player.update({
        where: { id },
        data: {
            ...(name !== undefined && { name }),
            ...(displayOrder !== undefined && { displayOrder }),
            ...(isActive !== undefined && { isActive }),
        },
    });
};

/**
 * Remove a player from session (soft delete)
 */
const removePlayer = async (id) => {
    return prisma.player.update({
        where: { id },
        data: { isActive: false },
    });
};

/**
 * Get player's answer history
 */
const getPlayerHistory = async (id) => {
    const player = await prisma.player.findUnique({
        where: { id },
        include: {
            answerAttempts: {
                include: {
                    question: {
                        include: { category: true },
                    },
                },
                orderBy: { attemptedAt: 'desc' },
            },
        },
    });

    if (!player) {
        throw new Error('Player not found');
    }

    // Calculate stats
    const stats = {
        totalAttempts: player.answerAttempts.length,
        correctAnswers: player.answerAttempts.filter(a => a.isCorrect).length,
        incorrectAnswers: player.answerAttempts.filter(a => !a.isCorrect).length,
        totalPointsEarned: player.answerAttempts
            .filter(a => a.isCorrect)
            .reduce((sum, a) => sum + a.pointsAwarded, 0),
        totalPointsLost: Math.abs(
            player.answerAttempts
                .filter(a => !a.isCorrect)
                .reduce((sum, a) => sum + a.pointsAwarded, 0)
        ),
    };

    return {
        player,
        history: player.answerAttempts,
        stats,
    };
};

/**
 * Get player by ID
 */
const getPlayerById = async (id) => {
    return prisma.player.findUnique({
        where: { id },
        include: {
            session: true,
        },
    });
};

module.exports = {
    updatePlayer,
    removePlayer,
    getPlayerHistory,
    getPlayerById,
};
