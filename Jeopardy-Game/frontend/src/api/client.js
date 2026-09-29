import axios from 'axios';

/**
 * API Client
 * Configured Axios instance for backend communication
 */

const api = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 10000,
});

// Request interceptor - add auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response.data,
    (error) => {
        const message = error.response?.data?.error || error.message || 'An error occurred';
        
        // Handle 401 - clear token and redirect
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            // Don't redirect if on auth pages
            if (!window.location.pathname.startsWith('/login') && 
                !window.location.pathname.startsWith('/register')) {
                window.location.href = '/login';
            }
        }
        
        console.error('API Error:', message);
        return Promise.reject(new Error(message));
    }
);

export default api;
