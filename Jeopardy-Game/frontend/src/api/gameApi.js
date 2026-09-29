import api from './client';

/**
 * Game API Functions
 * CRUD operations for games, categories, and questions
 */

export const gameApi = {
    // Get my games
    getMyGames: () => api.get('/games'),

    // Get shared games
    getSharedGames: () => api.get('/games/shared'),

    // Get public games
    getPublicGames: () => api.get('/games/public'),

    // Get single game with categories and questions
    getById: (id) => api.get(`/games/${id}`),

    // Create new game
    create: (data) => api.post('/games', data),

    // Update game
    update: (id, data) => api.put(`/games/${id}`, data),

    // Delete game
    delete: (id) => api.delete(`/games/${id}`),

    // Update category name
    updateCategory: (gameId, categoryId, data) =>
        api.put(`/games/${gameId}/categories/${categoryId}`, data),

    // Add/update question
    upsertQuestion: (gameId, categoryId, data) =>
        api.post(`/games/${gameId}/categories/${categoryId}/questions`, data),

    // Delete question
    deleteQuestion: (gameId, questionId) =>
        api.delete(`/games/${gameId}/questions/${questionId}`),
};

export const categoryApi = {
    // Update category
    update: (gameId, categoryId, data) =>
        api.put(`/games/${gameId}/categories/${categoryId}`, data),
};

export const questionApi = {
    // Get question by ID
    getById: (id) => api.get(`/questions/${id}`),

    // Delete question
    delete: (gameId, id) => api.delete(`/games/${gameId}/questions/${id}`),
};
