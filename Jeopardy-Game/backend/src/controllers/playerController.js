/**
 * Player Controller
 * Handles HTTP requests for player operations
 */

const playerService = require('../services/playerService');

/**
 * Update a player (name, etc.)
 * PUT /api/players/:id
 */
const updatePlayer = async (req, res, next) => {
    try {
        const { id } = req.params;
        const playerData = req.body;
        const player = await playerService.updatePlayer(parseInt(id), playerData);
        res.json({ success: true, data: player });
    } catch (error) {
        next(error);
    }
};

/**
 * Remove a player from session
 * DELETE /api/players/:id
 */
const removePlayer = async (req, res, next) => {
    try {
        const { id } = req.params;
        await playerService.removePlayer(parseInt(id));
        res.json({ success: true, message: 'Player removed successfully' });
    } catch (error) {
        next(error);
    }
};

/**
 * Get player's answer history
 * GET /api/players/:id/history
 */
const getPlayerHistory = async (req, res, next) => {
    try {
        const { id } = req.params;
        const history = await playerService.getPlayerHistory(parseInt(id));
        res.json({ success: true, data: history });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    updatePlayer,
    removePlayer,
    getPlayerHistory,
};
