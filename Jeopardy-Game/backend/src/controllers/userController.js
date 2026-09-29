/**
 * User Controller
 * HTTP handlers for user operations
 */

const userService = require('../services/userService');

/**
 * Search users
 * GET /api/users/search?q=
 */
const searchUsers = async (req, res, next) => {
    try {
        const { q } = req.query;
        if (!q || q.length < 2) {
            return res.json({ success: true, data: [] });
        }

        const users = await userService.searchUsers(q, req.user.id);
        res.json({ success: true, data: users });
    } catch (error) {
        next(error);
    }
};

/**
 * Get user by ID
 * GET /api/users/:id
 */
const getUserById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const user = await userService.getUserById(id);

        if (!user) {
            return res.status(404).json({
                success: false,
                error: 'User not found',
            });
        }

        res.json({ success: true, data: user });
    } catch (error) {
        next(error);
    }
};

/**
 * Update own profile
 * PUT /api/users/me
 */
const updateProfile = async (req, res, next) => {
    try {
        const user = await userService.updateProfile(req.user.id, req.body);
        res.json({ success: true, data: user });
    } catch (error) {
        if (error.message.includes('already')) {
            return res.status(409).json({ success: false, error: error.message });
        }
        next(error);
    }
};

/**
 * Change password
 * PUT /api/users/me/password
 */
const changePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                error: 'Current and new password are required',
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                error: 'New password must be at least 6 characters',
            });
        }

        const result = await userService.changePassword(req.user.id, currentPassword, newPassword);
        res.json({ success: true, data: result });
    } catch (error) {
        if (error.message.includes('incorrect') || error.message.includes('Cannot')) {
            return res.status(400).json({ success: false, error: error.message });
        }
        next(error);
    }
};

module.exports = {
    searchUsers,
    getUserById,
    updateProfile,
    changePassword,
};

