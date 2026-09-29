/**
 * Auth Controller
 * HTTP handlers for authentication
 */

const authService = require('../services/authService');

/**
 * Register new user
 * POST /api/auth/register
 */
const register = async (req, res, next) => {
    try {
        const { email, username, password } = req.body;

        if (!email || !username || !password) {
            return res.status(400).json({
                success: false,
                error: 'Email, username, and password are required',
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                error: 'Password must be at least 6 characters',
            });
        }

        const result = await authService.register({ email, username, password });
        res.status(201).json({ success: true, data: result });
    } catch (error) {
        if (error.message.includes('already')) {
            return res.status(409).json({ success: false, error: error.message });
        }
        next(error);
    }
};

/**
 * Login user
 * POST /api/auth/login
 */
const login = async (req, res, next) => {
    try {
        const { emailOrUsername, password } = req.body;

        if (!emailOrUsername || !password) {
            return res.status(400).json({
                success: false,
                error: 'Email/username and password are required',
            });
        }

        const result = await authService.login({ emailOrUsername, password });
        res.json({ success: true, data: result });
    } catch (error) {
        if (error.message === 'Invalid credentials') {
            return res.status(401).json({ success: false, error: error.message });
        }
        next(error);
    }
};

/**
 * Google OAuth callback
 * POST /api/auth/google
 */
const googleAuth = async (req, res, next) => {
    try {
        const { googleId, email, name, avatarUrl } = req.body;

        if (!googleId || !email) {
            return res.status(400).json({
                success: false,
                error: 'Google ID and email are required',
            });
        }

        const result = await authService.googleAuth({ googleId, email, name, avatarUrl });
        res.json({ success: true, data: result });
    } catch (error) {
        next(error);
    }
};

/**
 * Request password reset
 * POST /api/auth/forgot-password
 */
const forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                error: 'Email is required',
            });
        }

        const result = await authService.requestPasswordReset(email);
        res.json({ success: true, data: result });
    } catch (error) {
        next(error);
    }
};

/**
 * Reset password with token
 * POST /api/auth/reset-password
 */
const resetPassword = async (req, res, next) => {
    try {
        const { token, password } = req.body;

        if (!token || !password) {
            return res.status(400).json({
                success: false,
                error: 'Token and new password are required',
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                error: 'Password must be at least 6 characters',
            });
        }

        const result = await authService.resetPassword(token, password);
        res.json({ success: true, data: result });
    } catch (error) {
        if (error.message.includes('Invalid')) {
            return res.status(400).json({ success: false, error: error.message });
        }
        next(error);
    }
};

/**
 * Get current user
 * GET /api/auth/me
 */
const getMe = async (req, res) => {
    res.json({ success: true, data: { user: req.user } });
};

module.exports = {
    register,
    login,
    googleAuth,
    forgotPassword,
    resetPassword,
    getMe,
};

