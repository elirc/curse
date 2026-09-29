import api from './client';

/**
 * Auth API Functions
 */

export const authApi = {
    // Register new user
    register: (data) => api.post('/auth/register', data),

    // Login
    login: (data) => api.post('/auth/login', data),

    // Google OAuth
    googleAuth: (data) => api.post('/auth/google', data),

    // Forgot password
    forgotPassword: (email) => api.post('/auth/forgot-password', { email }),

    // Reset password
    resetPassword: (token, password) => api.post('/auth/reset-password', { token, password }),

    // Get current user
    getMe: () => api.get('/auth/me'),
};

