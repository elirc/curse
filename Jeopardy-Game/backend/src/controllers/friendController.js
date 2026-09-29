/**
 * Friend Controller
 * HTTP handlers for friend operations
 */

const friendService = require('../services/friendService');

/**
 * Get all friends
 * GET /api/friends
 */
const getFriends = async (req, res, next) => {
    try {
        const friends = await friendService.getFriends(req.user.id);
        res.json({ success: true, data: friends });
    } catch (error) {
        next(error);
    }
};

/**
 * Get pending friend requests
 * GET /api/friends/requests
 */
const getRequests = async (req, res, next) => {
    try {
        const [received, sent] = await Promise.all([
            friendService.getPendingRequests(req.user.id),
            friendService.getSentRequests(req.user.id),
        ]);
        res.json({ success: true, data: { received, sent } });
    } catch (error) {
        next(error);
    }
};

/**
 * Send friend request
 * POST /api/friends/request/:userId
 */
const sendRequest = async (req, res, next) => {
    try {
        const { userId } = req.params;
        const request = await friendService.sendRequest(req.user.id, userId);
        res.status(201).json({ success: true, data: request });
    } catch (error) {
        if (error.message.includes('Cannot') || error.message.includes('Already') || error.message.includes('pending')) {
            return res.status(400).json({ success: false, error: error.message });
        }
        next(error);
    }
};

/**
 * Accept friend request
 * POST /api/friends/accept/:requestId
 */
const acceptRequest = async (req, res, next) => {
    try {
        const { requestId } = req.params;
        const result = await friendService.acceptRequest(requestId, req.user.id);
        res.json({ success: true, data: result });
    } catch (error) {
        if (error.message.includes('not found') || error.message.includes('already')) {
            return res.status(400).json({ success: false, error: error.message });
        }
        next(error);
    }
};

/**
 * Decline friend request
 * POST /api/friends/decline/:requestId
 */
const declineRequest = async (req, res, next) => {
    try {
        const { requestId } = req.params;
        const result = await friendService.declineRequest(requestId, req.user.id);
        res.json({ success: true, data: result });
    } catch (error) {
        if (error.message.includes('not found') || error.message.includes('already')) {
            return res.status(400).json({ success: false, error: error.message });
        }
        next(error);
    }
};

/**
 * Remove friend
 * DELETE /api/friends/:friendId
 */
const removeFriend = async (req, res, next) => {
    try {
        const { friendId } = req.params;
        const result = await friendService.removeFriend(req.user.id, friendId);
        res.json({ success: true, data: result });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getFriends,
    getRequests,
    sendRequest,
    acceptRequest,
    declineRequest,
    removeFriend,
};

