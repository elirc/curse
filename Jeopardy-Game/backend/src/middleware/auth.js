/**
 * Authentication Middleware
 * JWT verification and user injection
 */

const { verifyToken, extractToken } = require('../utils/jwt');
const prisma = require('../config/database');

/**
 * Require authentication - blocks unauthenticated requests
 */
const requireAuth = async (req, res, next) => {
    try {
        const token = extractToken(req.headers.authorization);

        if (!token) {
            return res.status(401).json({
                success: false,
                error: 'Authentication required',
            });
        }

        const decoded = verifyToken(token);
        if (!decoded) {
            return res.status(401).json({
                success: false,
                error: 'Invalid or expired token',
            });
        }

        // Fetch user from database
        const user = await prisma.user.findUnique({
            where: { id: decoded.id },
            select: {
                id: true,
                email: true,
                username: true,
                avatarUrl: true,
            },
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                error: 'User not found',
            });
        }

        req.user = user;
        next();
    } catch (error) {
        next(error);
    }
};

/**
 * Optional authentication - allows unauthenticated but injects user if present
 */
const optionalAuth = async (req, res, next) => {
    try {
        const token = extractToken(req.headers.authorization);

        if (token) {
            const decoded = verifyToken(token);
            if (decoded) {
                const user = await prisma.user.findUnique({
                    where: { id: decoded.id },
                    select: {
                        id: true,
                        email: true,
                        username: true,
                        avatarUrl: true,
                    },
                });
                req.user = user || null;
            }
        }

        next();
    } catch (error) {
        next(error);
    }
};

module.exports = {
    requireAuth,
    optionalAuth,
};

