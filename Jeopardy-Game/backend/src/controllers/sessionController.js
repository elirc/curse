/**
 * Session Controller
 * HTTP handlers for game session management
 */

const sessionService = require('../services/sessionService');

/**
 * Create new session
 * POST /api/sessions
 */
const createSession = async (req, res, next) => {
    try {
        const { gameId } = req.body;
        const hostId = req.user?.id || null;

        if (!gameId) {
            return res.status(400).json({
                success: false,
                error: 'Game ID is required',
            });
        }

        const session = await sessionService.createSession(gameId, hostId);
        res.status(201).json({ success: true, data: session });
    } catch (error) {
        if (error.message.includes('not found')) {
            return res.status(404).json({ success: false, error: error.message });
        }
        next(error);
    }
};

/**
 * Get session by ID
 * GET /api/sessions/:id
 */
const getSessionById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const session = await sessionService.getSessionById(id);

        if (!session) {
            return res.status(404).json({
                success: false,
                error: 'Session not found',
            });
        }

        res.json({ success: true, data: session });
    } catch (error) {
        next(error);
    }
};

/**
 * Add player to session
 * POST /api/sessions/:id/players
 */
const addPlayer = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { name } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                error: 'Player name is required',
            });
        }

        const player = await sessionService.addPlayer(id, { name: name.trim() });
        res.status(201).json({ success: true, data: player });
    } catch (error) {
        next(error);
    }
};

/**
 * Remove player from session
 * DELETE /api/sessions/:id/players/:playerId
 */
const removePlayer = async (req, res, next) => {
    try {
        const { id, playerId } = req.params;
        await sessionService.removePlayer(id, playerId);
        res.json({ success: true, message: 'Player removed' });
    } catch (error) {
        if (error.message.includes('not found')) {
            return res.status(404).json({ success: false, error: error.message });
        }
        next(error);
    }
};

/**
 * Start the game session
 * PUT /api/sessions/:id/start
 */
const startSession = async (req, res, next) => {
    try {
        const { id } = req.params;
        const session = await sessionService.startSession(id);
        res.json({ success: true, data: session });
    } catch (error) {
        if (error.message.includes('not found') || error.message.includes('already') || error.message.includes('Need')) {
            return res.status(400).json({ success: false, error: error.message });
        }
        next(error);
    }
};

/**
 * Submit answer
 * POST /api/sessions/:id/answer
 */
const submitAnswer = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { playerId, questionId, isCorrect, response } = req.body;

        if (!playerId || !questionId || isCorrect === undefined) {
            return res.status(400).json({
                success: false,
                error: 'Player ID, question ID, and isCorrect are required',
            });
        }

        const result = await sessionService.submitAnswer(
            id,
            playerId,
            questionId,
            isCorrect,
            response
        );
        res.json({ success: true, data: result });
    } catch (error) {
        if (error.message.includes('not found') || error.message.includes('already')) {
            return res.status(400).json({ success: false, error: error.message });
        }
        next(error);
    }
};

/**
 * Skip a question (mark as answered without points)
 * POST /api/sessions/:id/skip
 */
const skipQuestion = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { questionId } = req.body;

        if (!questionId) {
            return res.status(400).json({
                success: false,
                error: 'Question ID is required',
            });
        }

        const result = await sessionService.skipQuestion(id, questionId);
        res.json({ success: true, data: result });
    } catch (error) {
        next(error);
    }
};

/**
 * Adjust player score
 * PUT /api/sessions/:id/score
 */
const adjustScore = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { playerId, adjustment } = req.body;

        if (!playerId || adjustment === undefined) {
            return res.status(400).json({
                success: false,
                error: 'Player ID and adjustment amount are required',
            });
        }

        const player = await sessionService.adjustScore(id, playerId, adjustment);
        res.json({ success: true, data: player });
    } catch (error) {
        if (error.message.includes('not found')) {
            return res.status(404).json({ success: false, error: error.message });
        }
        next(error);
    }
};

/**
 * End session
 * PUT /api/sessions/:id/end
 */
const endSession = async (req, res, next) => {
    try {
        const { id } = req.params;
        const session = await sessionService.endSession(id);
        res.json({ success: true, data: session });
    } catch (error) {
        next(error);
    }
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
