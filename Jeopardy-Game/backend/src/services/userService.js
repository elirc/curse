/**
 * User Service
 * Business logic for user operations
 */

const prisma = require('../config/database');
const { hashPassword, comparePassword } = require('../utils/password');

/**
 * Search users by username
 */
const searchUsers = async (query, currentUserId) => {
    return prisma.user.findMany({
        where: {
            username: {
                contains: query,
                mode: 'insensitive',
            },
            id: { not: currentUserId },
        },
        select: {
            id: true,
            username: true,
            avatarUrl: true,
        },
        take: 20,
    });
};

/**
 * Get user by ID (public profile)
 */
const getUserById = async (id) => {
    return prisma.user.findUnique({
        where: { id },
        select: {
            id: true,
            username: true,
            avatarUrl: true,
            createdAt: true,
        },
    });
};

/**
 * Update user profile
 */
const updateProfile = async (userId, data) => {
    const { username, avatarUrl } = data;

    // Check username uniqueness if changing
    if (username) {
        const existing = await prisma.user.findFirst({
            where: {
                username,
                id: { not: userId },
            },
        });
        if (existing) {
            throw new Error('Username already taken');
        }
    }

    return prisma.user.update({
        where: { id: userId },
        data: {
            ...(username && { username }),
            ...(avatarUrl !== undefined && { avatarUrl }),
        },
        select: {
            id: true,
            email: true,
            username: true,
            avatarUrl: true,
        },
    });
};

/**
 * Change user password
 */
const changePassword = async (userId, currentPassword, newPassword) => {
    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user.passwordHash) {
        throw new Error('Cannot change password for OAuth-only account');
    }

    const isValid = await comparePassword(currentPassword, user.passwordHash);
    if (!isValid) {
        throw new Error('Current password is incorrect');
    }

    const passwordHash = await hashPassword(newPassword);
    await prisma.user.update({
        where: { id: userId },
        data: { passwordHash },
    });

    return { message: 'Password changed successfully' };
};

module.exports = {
    searchUsers,
    getUserById,
    updateProfile,
    changePassword,
};

