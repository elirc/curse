import api from './client';

/**
 * Friend API Functions
 */

export const friendApi = {
    // Get all friends
    getFriends: () => api.get('/friends'),

    // Get friend requests
    getRequests: () => api.get('/friends/requests'),

    // Send friend request
    sendRequest: (userId) => api.post(`/friends/request/${userId}`),

    // Accept friend request
    acceptRequest: (requestId) => api.post(`/friends/accept/${requestId}`),

    // Decline friend request
    declineRequest: (requestId) => api.post(`/friends/decline/${requestId}`),

    // Remove friend
    removeFriend: (friendId) => api.delete(`/friends/${friendId}`),
};

