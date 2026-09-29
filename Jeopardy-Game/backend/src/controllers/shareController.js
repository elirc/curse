/**
 * Share Controller
 * HTTP handlers for game sharing
 */

const shareService = require('../services/shareService');

/**
 * Get shares for a game
 * GET /api/games/:gameId/shares
 */
const getShares = async (req, res, next) => {
    try {
        const { gameId } = req.params;
        const shares = await shareService.getGameShares(gameId, req.user.id);
        res.json({ success: true, data: shares });
    } catch (error) {
        if (error.message.includes('not found') || error.message.includes('denied')) {
            return res.status(404).json({ success: false, error: error.message });
        }
        next(error);
    }
};

/**
 * Share a game
 * POST /api/games/:gameId/shares
 */
const shareGame = async (req, res, next) => {
    try {
        const { gameId } = req.params;
        const { userId, canEdit } = req.body;

        if (!userId) {
            return res.status(400).json({
                success: false,
                error: 'User ID is required',
            });
        }

        const share = await shareService.shareGame(gameId, req.user.id, userId, canEdit);
        res.status(201).json({ success: true, data: share });
    } catch (error) {
        if (error.message.includes('not found') || error.message.includes('denied') || error.message.includes('only share') || error.message.includes('already')) {
            return res.status(400).json({ success: false, error: error.message });
        }
        next(error);
    }
};

/**
 * Update share permissions
 * PUT /api/games/:gameId/shares/:shareId
 */
const updateShare = async (req, res, next) => {
    try {
        const { shareId } = req.params;
        const { canEdit } = req.body;

        const share = await shareService.updateShare(shareId, req.user.id, canEdit);
        res.json({ success: true, data: share });
    } catch (error) {
        if (error.message.includes('not found') || error.message.includes('denied')) {
            return res.status(404).json({ success: false, error: error.message });
        }
        next(error);
    }
};

module.exports = {
    getShares,
    shareGame,
    updateShare,
};

