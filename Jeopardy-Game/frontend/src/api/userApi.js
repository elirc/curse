import api from './client';

/**
 * User API Functions
 */

export const userApi = {
    // Search users
    search: (query) => api.get(`/users/search?q=${encodeURIComponent(query)}`),

    // Get user by ID
    getById: (id) => api.get(`/users/${id}`),

    // Update profile
    updateProfile: (data) => api.put('/users/me', data),

    // Change password
    changePassword: (currentPassword, newPassword) =>
        api.put('/users/me/password', { currentPassword, newPassword }),
};

