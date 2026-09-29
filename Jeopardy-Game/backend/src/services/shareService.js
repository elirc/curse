/**
 * Share Service
 * Business logic for game sharing
 */

const prisma = require('../config/database');
const friendService = require('./friendService');

/**
 * Get shares for a game (only owner can see)
 */
const getGameShares = async (gameId, userId) => {
    const game = await prisma.game.findUnique({ where: { id: gameId } });
    if (!game || game.ownerId !== userId) {
        throw new Error('Game not found or access denied');
    }

    return prisma.gameShare.findMany({
        where: { gameId },
        include: {
            user: {
                select: { id: true, username: true, avatarUrl: true },
            },
        },
    });
};

/**
 * Share a game with a friend
 */
const shareGame = async (gameId, ownerId, targetUserId, canEdit = false) => {
    // Verify game ownership
    const game = await prisma.game.findUnique({ where: { id: gameId } });
    if (!game || game.ownerId !== ownerId) {
        throw new Error('Game not found or access denied');
    }

    // Verify friendship
    const areFriends = await friendService.areFriends(ownerId, targetUserId);
    if (!areFriends) {
        throw new Error('Can only share games with friends');
    }

    // Check if already shared
    const existingShare = await prisma.gameShare.findUnique({
        where: {
            gameId_userId: { gameId, userId: targetUserId },
        },
    });
    if (existingShare) {
        throw new Error('Game already shared with this user');
    }

    return prisma.gameShare.create({
        data: {
            gameId,
            userId: targetUserId,
            canEdit,
        },
        include: {
            user: {
                select: { id: true, username: true, avatarUrl: true },
            },
        },
    });
};

/**
 * Update share permissions
 */
const updateShare = async (shareId, ownerId, canEdit) => {
    const share = await prisma.gameShare.findUnique({
        where: { id: shareId },
        include: { game: true },
    });

    if (!share || share.game.ownerId !== ownerId) {
        throw new Error('Share not found or access denied');
    }

    return prisma.gameShare.update({
        where: { id: shareId },
        data: { canEdit },
        include: {
            user: {
                select: { id: true, username: true, avatarUrl: true },
            },
        },
    });
};

/**
 * Check if user has access to a game
 * Returns: { hasAccess: boolean, canEdit: boolean, isOwner: boolean }
 */
const checkAccess = async (gameId, userId) => {
    const game = await prisma.game.findUnique({ where: { id: gameId } });

    if (!game || !game.isActive) {
        return { hasAccess: false, canEdit: false, isOwner: false };
    }

    // Owner has full access
    if (game.ownerId === userId) {
        return { hasAccess: true, canEdit: true, isOwner: true };
    }

    // Public games are viewable by all
    if (game.isPublic) {
        // Check if they have edit access via share
        const share = await prisma.gameShare.findUnique({
            where: { gameId_userId: { gameId, userId } },
        });
        return { hasAccess: true, canEdit: share?.canEdit || false, isOwner: false };
    }

    // Check for share
    const share = await prisma.gameShare.findUnique({
        where: { gameId_userId: { gameId, userId } },
    });

    if (share) {
        return { hasAccess: true, canEdit: share.canEdit, isOwner: false };
    }

    return { hasAccess: false, canEdit: false, isOwner: false };
};

module.exports = {
    getGameShares,
    shareGame,
    updateShare,
    checkAccess,
};

