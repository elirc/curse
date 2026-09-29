/**
 * Game Controller
 * HTTP handlers for game CRUD operations
 */

const gameService = require('../services/gameService');

/**
 * Get my games
 * GET /api/games
 */
const getMyGames = async (req, res, next) => {
    try {
        const games = await gameService.getMyGames(req.user.id);
        res.json({ success: true, data: games });
    } catch (error) {
        next(error);
    }
};

/**
 * Get games shared with me
 * GET /api/games/shared
 */
const getSharedGames = async (req, res, next) => {
    try {
        const games = await gameService.getSharedGames(req.user.id);
        res.json({ success: true, data: games });
    } catch (error) {
        next(error);
    }
};

/**
 * Get public games
 * GET /api/games/public
 */
const getPublicGames = async (req, res, next) => {
    try {
        const games = await gameService.getPublicGames();
        res.json({ success: true, data: games });
    } catch (error) {
        next(error);
    }
};

/**
 * Get game by ID
 * GET /api/games/:id
 */
const getGameById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const userId = req.user?.id || null;
        const game = await gameService.getGameById(id, userId);

        if (!game) {
            return res.status(404).json({
                success: false,
                error: 'Game not found or access denied',
            });
        }

        res.json({ success: true, data: game });
    } catch (error) {
        next(error);
    }
};

/**
 * Create new game
 * POST /api/games
 */
const createGame = async (req, res, next) => {
    try {
        const { title, description } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                success: false,
                error: 'Title is required',
            });
        }

        const game = await gameService.createGame(req.user.id, { title, description });
        res.status(201).json({ success: true, data: game });
    } catch (error) {
        next(error);
    }
};

/**
 * Update game
 * PUT /api/games/:id
 */
const updateGame = async (req, res, next) => {
    try {
        const { id } = req.params;
        const game = await gameService.updateGame(id, req.user.id, req.body);
        res.json({ success: true, data: game });
    } catch (error) {
        if (error.message.includes('owner')) {
            return res.status(403).json({ success: false, error: error.message });
        }
        next(error);
    }
};

/**
 * Delete game
 * DELETE /api/games/:id
 */
const deleteGame = async (req, res, next) => {
    try {
        const { id } = req.params;
        await gameService.deleteGame(id, req.user.id);
        res.json({ success: true, message: 'Game deleted' });
    } catch (error) {
        if (error.message.includes('owner')) {
            return res.status(403).json({ success: false, error: error.message });
        }
        next(error);
    }
};

/**
 * Update category
 * PUT /api/games/:gameId/categories/:categoryId
 */
const updateCategory = async (req, res, next) => {
    try {
        const { categoryId } = req.params;
        const category = await gameService.updateCategory(categoryId, req.user.id, req.body);
        res.json({ success: true, data: category });
    } catch (error) {
        if (error.message.includes('Cannot') || error.message.includes('not found')) {
            return res.status(403).json({ success: false, error: error.message });
        }
        next(error);
    }
};

/**
 * Add/update question
 * POST /api/games/:gameId/categories/:categoryId/questions
 */
const upsertQuestion = async (req, res, next) => {
    try {
        const { categoryId } = req.params;
        const { pointValue, clueText, answer, isDailyDouble } = req.body;

        if (!pointValue || !clueText || !answer) {
            return res.status(400).json({
                success: false,
                error: 'Point value, clue text, and answer are required',
            });
        }

        const question = await gameService.upsertQuestion(categoryId, req.user.id, {
            pointValue,
            clueText,
            answer,
            isDailyDouble,
        });
        res.json({ success: true, data: question });
    } catch (error) {
        if (error.message.includes('Cannot') || error.message.includes('not found')) {
            return res.status(403).json({ success: false, error: error.message });
        }
        next(error);
    }
};

/**
 * Delete question
 * DELETE /api/games/:gameId/questions/:questionId
 */
const deleteQuestion = async (req, res, next) => {
    try {
        const { questionId } = req.params;
        await gameService.deleteQuestion(questionId, req.user.id);
        res.json({ success: true, message: 'Question deleted' });
    } catch (error) {
        if (error.message.includes('Cannot') || error.message.includes('not found')) {
            return res.status(403).json({ success: false, error: error.message });
        }
        next(error);
    }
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
