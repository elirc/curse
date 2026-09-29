/**
 * Friend Service
 * Business logic for friend operations
 */

const prisma = require('../config/database');

/**
 * Get all friends for a user
 */
const getFriends = async (userId) => {
    const friendships = await prisma.friendship.findMany({
        where: { userId },
        include: {
            friend: {
                select: {
                    id: true,
                    username: true,
                    avatarUrl: true,
                },
            },
        },
    });

    return friendships.map((f) => f.friend);
};

/**
 * Get pending friend requests (received)
 */
const getPendingRequests = async (userId) => {
    return prisma.friendRequest.findMany({
        where: {
            receiverId: userId,
            status: 'PENDING',
        },
        include: {
            sender: {
                select: {
                    id: true,
                    username: true,
                    avatarUrl: true,
                },
            },
        },
        orderBy: { createdAt: 'desc' },
    });
};

/**
 * Get sent friend requests
 */
const getSentRequests = async (userId) => {
    return prisma.friendRequest.findMany({
        where: {
            senderId: userId,
            status: 'PENDING',
        },
        include: {
            receiver: {
                select: {
                    id: true,
                    username: true,
                    avatarUrl: true,
                },
            },
        },
        orderBy: { createdAt: 'desc' },
    });
};

/**
 * Send a friend request
 */
const sendRequest = async (senderId, receiverId) => {
    if (senderId === receiverId) {
        throw new Error('Cannot send friend request to yourself');
    }

    // Check if already friends
    const existingFriendship = await prisma.friendship.findUnique({
        where: {
            userId_friendId: { userId: senderId, friendId: receiverId },
        },
    });
    if (existingFriendship) {
        throw new Error('Already friends with this user');
    }

    // Check for existing pending request
    const existingRequest = await prisma.friendRequest.findFirst({
        where: {
            OR: [
                { senderId, receiverId, status: 'PENDING' },
                { senderId: receiverId, receiverId: senderId, status: 'PENDING' },
            ],
        },
    });
    if (existingRequest) {
        throw new Error('Friend request already pending');
    }

    return prisma.friendRequest.create({
        data: {
            senderId,
            receiverId,
        },
        include: {
            receiver: {
                select: { id: true, username: true, avatarUrl: true },
            },
        },
    });
};

/**
 * Accept a friend request
 */
const acceptRequest = async (requestId, userId) => {
    const request = await prisma.friendRequest.findUnique({
        where: { id: requestId },
    });

    if (!request || request.receiverId !== userId) {
        throw new Error('Friend request not found');
    }

    if (request.status !== 'PENDING') {
        throw new Error('Friend request already handled');
    }

    // Create bidirectional friendship and update request
    await prisma.$transaction([
        prisma.friendRequest.update({
            where: { id: requestId },
            data: { status: 'ACCEPTED' },
        }),
        prisma.friendship.create({
            data: {
                userId: request.senderId,
                friendId: request.receiverId,
            },
        }),
        prisma.friendship.create({
            data: {
                userId: request.receiverId,
                friendId: request.senderId,
            },
        }),
    ]);

    return { message: 'Friend request accepted' };
};

/**
 * Decline a friend request
 */
const declineRequest = async (requestId, userId) => {
    const request = await prisma.friendRequest.findUnique({
        where: { id: requestId },
    });

    if (!request || request.receiverId !== userId) {
        throw new Error('Friend request not found');
    }

    if (request.status !== 'PENDING') {
        throw new Error('Friend request already handled');
    }

    await prisma.friendRequest.update({
        where: { id: requestId },
        data: { status: 'DECLINED' },
    });

    return { message: 'Friend request declined' };
};

/**
 * Remove a friend (also removes their access to shared games)
 */
const removeFriend = async (userId, friendId) => {
    // Delete bidirectional friendships
    await prisma.$transaction([
        prisma.friendship.deleteMany({
            where: {
                OR: [
                    { userId, friendId },
                    { userId: friendId, friendId: userId },
                ],
            },
        }),
        // Remove their access to your games
        prisma.gameShare.deleteMany({
            where: {
                userId: friendId,
                game: { ownerId: userId },
            },
        }),
        // Remove your access to their games
        prisma.gameShare.deleteMany({
            where: {
                userId: userId,
                game: { ownerId: friendId },
            },
        }),
    ]);

    return { message: 'Friend removed' };
};

/**
 * Check if two users are friends
 */
const areFriends = async (userId1, userId2) => {
    const friendship = await prisma.friendship.findUnique({
        where: {
            userId_friendId: { userId: userId1, friendId: userId2 },
        },
    });
    return !!friendship;
};

module.exports = {
    getFriends,
    getPendingRequests,
    getSentRequests,
    sendRequest,
    acceptRequest,
    declineRequest,
    removeFriend,
    areFriends,
};

