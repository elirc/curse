import api from './client';

/**
 * Share API Functions
 */

export const shareApi = {
    // Get shares for a game
    getShares: (gameId) => api.get(`/games/${gameId}/shares`),

    // Share game with user
    shareGame: (gameId, userId, canEdit = false) =>
        api.post(`/games/${gameId}/shares`, { userId, canEdit }),

    // Update share permissions
    updateShare: (gameId, shareId, canEdit) =>
        api.put(`/games/${gameId}/shares/${shareId}`, { canEdit }),
};

