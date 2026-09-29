import api from './client';

/**
 * Session API Functions
 * Game session and gameplay operations
 */

export const sessionApi = {
    // Create new session
    create: (gameId) => api.post('/sessions', { gameId }),

    // Get session by ID
    getById: (id) => api.get(`/sessions/${id}`),

    // Add player to session
    addPlayer: (sessionId, data) => api.post(`/sessions/${sessionId}/players`, data),

    // Remove player from session
    removePlayer: (sessionId, playerId) =>
        api.delete(`/sessions/${sessionId}/players/${playerId}`),

    // Start the game
    start: (sessionId) => api.put(`/sessions/${sessionId}/start`),

    // Submit answer
    submitAnswer: (sessionId, data) =>
        api.post(`/sessions/${sessionId}/answer`, data),

    // Skip question
    skipQuestion: (sessionId, questionId) =>
        api.post(`/sessions/${sessionId}/skip`, { questionId }),

    // Adjust player score
    adjustScore: (sessionId, playerId, adjustment) =>
        api.put(`/sessions/${sessionId}/score`, { playerId, adjustment }),

    // End session
    end: (sessionId) => api.put(`/sessions/${sessionId}/end`),
};

export const playerApi = {
    // Update player
    update: (id, data) => api.put(`/players/${id}`, data),

    // Remove player
    remove: (sessionId, id) => api.delete(`/sessions/${sessionId}/players/${id}`),
};
