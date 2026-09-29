/**
 * Session Service
 * Business logic for game session management and gameplay
 */

const prisma = require('../config/database');

// Player colors for UI
const PLAYER_COLORS = ['#D4AF37', '#EF4444', '#22C55E', '#3B82F6', '#8B5CF6', '#EC4899'];

/**
 * Create a new game session
 */
const createSession = async (gameId, hostId = null) => {
    // Verify game exists
    const game = await prisma.game.findUnique({
        where: { id: gameId },
    });

    if (!game || !game.isActive) {
        throw new Error('Game not found');
    }

    return prisma.gameSession.create({
        data: {
            gameId,
            hostId,
            status: 'WAITING',
        },
        include: {
            game: {
                include: {
                    categories: {
                        orderBy: { displayOrder: 'asc' },
                        include: { questions: { orderBy: { pointValue: 'asc' } } },
                    },
                },
            },
            players: true,
        },
    });
};

/**
 * Get session by ID with full state
 */
const getSessionById = async (id) => {
    const session = await prisma.gameSession.findUnique({
        where: { id },
        include: {
            game: {
                include: {
                    categories: {
                        orderBy: { displayOrder: 'asc' },
                        include: {
                            questions: {
                                orderBy: { pointValue: 'asc' },
                            },
                        },
                    },
                },
            },
            players: {
                orderBy: { displayOrder: 'asc' },
            },
            answers: {
                select: { questionId: true },
            },
        },
    });

    if (!session) return null;

    // Transform to include answered question IDs
    return {
        ...session,
        answeredQuestionIds: session.answers.map((a) => a.questionId),
    };
};

/**
 * Add a player to the session
 */
const addPlayer = async (sessionId, playerData) => {
    const { name } = playerData;

    // Get current player count for color and order
    const playerCount = await prisma.player.count({ where: { sessionId } });

    return prisma.player.create({
        data: {
            sessionId,
            name,
            score: 0,
            color: PLAYER_COLORS[playerCount % PLAYER_COLORS.length],
            displayOrder: playerCount,
        },
    });
};

/**
 * Remove a player from the session
 */
const removePlayer = async (sessionId, playerId) => {
    const player = await prisma.player.findUnique({ where: { id: playerId } });

    if (!player || player.sessionId !== sessionId) {
        throw new Error('Player not found in this session');
    }

    return prisma.player.delete({ where: { id: playerId } });
};

/**
 * Start the game (change status from WAITING to IN_PROGRESS)
 */
const startSession = async (sessionId) => {
    const session = await prisma.gameSession.findUnique({ where: { id: sessionId } });

    if (!session) {
        throw new Error('Session not found');
    }

    if (session.status !== 'WAITING') {
        throw new Error('Game already started');
    }

    // Check we have at least 1 player
    const playerCount = await prisma.player.count({ where: { sessionId } });
    if (playerCount === 0) {
        throw new Error('Need at least 1 player to start');
    }

    return prisma.gameSession.update({
        where: { id: sessionId },
        data: { status: 'IN_PROGRESS' },
        include: { players: true },
    });
};

/**
 * Submit an answer and update player score
 */
const submitAnswer = async (sessionId, playerId, questionId, isCorrect, response = null) => {
    // Get the question to determine points
    const question = await prisma.question.findUnique({
        where: { id: questionId },
    });

    if (!question) {
        throw new Error('Question not found');
    }

    // Check if already answered
    const existingAnswer = await prisma.answerAttempt.findFirst({
        where: { sessionId, questionId },
    });

    if (existingAnswer) {
        throw new Error('Question already answered');
    }

    const pointsAwarded = isCorrect ? question.pointValue : -question.pointValue;

    // Create answer attempt and update player score in a transaction
    const [answerAttempt, player] = await prisma.$transaction([
        prisma.answerAttempt.create({
            data: {
                sessionId,
                playerId,
                questionId,
                response,
                isCorrect,
                pointsAwarded,
            },
        }),
        prisma.player.update({
            where: { id: playerId },
            data: {
                score: {
                    increment: pointsAwarded,
                },
            },
        }),
    ]);

    return {
        answerAttempt,
        player,
        pointsAwarded,
    };
};

/**
 * Mark a question as answered without a specific player (skip)
 */
const skipQuestion = async (sessionId, questionId) => {
    // Get first player to attribute the skip to
    const player = await prisma.player.findFirst({
        where: { sessionId },
        orderBy: { displayOrder: 'asc' },
    });

    if (!player) {
        throw new Error('No players in session');
    }

    return prisma.answerAttempt.create({
        data: {
            sessionId,
            playerId: player.id,
            questionId,
            isCorrect: false,
            pointsAwarded: 0,
            response: 'SKIPPED',
        },
    });
};

/**
 * Manually adjust a player's score
 */
const adjustScore = async (sessionId, playerId, adjustment) => {
    const player = await prisma.player.findUnique({ where: { id: playerId } });

    if (!player || player.sessionId !== sessionId) {
        throw new Error('Player not found in this session');
    }

    return prisma.player.update({
        where: { id: playerId },
        data: {
            score: {
                increment: adjustment,
            },
        },
    });
};

/**
 * End the game session
 */
const endSession = async (id) => {
    return prisma.gameSession.update({
        where: { id },
        data: {
            status: 'COMPLETED',
            endedAt: new Date(),
        },
        include: {
            players: {
                orderBy: { score: 'desc' },
            },
        },
    });
};

module.exports = {
    createSession,
    getSessionById,
    addPlayer,
    removePlayer,
    startSession,
    submitAnswer,
    skipQuestion,
    adjustScore,
    endSession,
};
