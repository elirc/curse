/**
 * ============================================
 * AUTHENTICATION CONTEXT - The "Global Auth Manager"
 * ============================================
 *
 * This is React's way of sharing authentication state across the entire app!
 * Think of it as a "global variable" that any component can access.
 *
 * WHY DO WE NEED CONTEXT?
 * - Authentication state (user info, login status) is needed by MANY components
 * - Without context, we'd have to pass user data down through 10+ component layers
 * - Context provides a central place to manage and access auth state
 *
 * REACT CONTEXT PATTERN:
 * 1. Create context with createContext()
 * 2. Create Provider component that wraps the app
 * 3. Create custom hook (useAuth) for easy access
 * 4. Any component can use useAuth() to get auth state
 *
 * ALTERNATIVES CONSIDERED:
 * - Redux: More complex, overkill for auth
 * - Props drilling: Messy, error-prone
 * - Local state in each component: Doesn't share data
 */

import { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../api';

/**
 * CREATE THE CONTEXT OBJECT
 *
 * This is like creating an empty "container" for our auth data.
 * null means "no default value" - components MUST use the Provider.
 *
 * WHY NO DEFAULT VALUE?
 * - Forces developers to use AuthProvider wrapper
 * - Prevents bugs from missing provider
 * - Clear error message if used incorrectly
 */
const AuthContext = createContext(null);

/**
 * THE AUTH PROVIDER COMPONENT - The "Auth Manager"
 *
 * This component provides authentication state to ALL child components.
 * It wraps the entire app in main.jsx, making auth available everywhere.
 *
 * WHAT IT MANAGES:
 * - user: Current user object (null if not logged in)
 * - isLoading: true while checking login status on app start
 * - error: Any authentication errors to display
 *
 * STATE MANAGEMENT PATTERN:
 * - useState for reactive state (UI updates when these change)
 * - localStorage for persistence (survives browser refresh)
 * - API calls for server validation
 */
export function AuthProvider({ children }) {
    /**
     * STATE VARIABLES - The "current auth status"
     *
     * WHY THESE THREE PIECES OF STATE?
     * - user: Who is logged in (null = nobody)
     * - isLoading: Are we still checking login status?
     * - error: Any login/register errors to show user
     *
     * React will re-render components that use these values when they change!
     */
    const [user, setUser] = useState(null);        // Current user object
    const [isLoading, setIsLoading] = useState(true); // Checking login on app start
    const [error, setError] = useState(null);      // Login/register errors

    /**
     * INITIALIZATION EFFECT - Check for existing login on app start
     *
     * PROBLEM: When user refreshes page, React state resets to null
     * SOLUTION: Check localStorage for saved login session
     *
     * useEffect WITH EMPTY DEPENDENCY ARRAY:
     * - Runs only once when component mounts (app starts)
     * - Like componentDidMount in class components
     *
     * WHAT THIS DOES:
     * 1. Check if we have saved token + user in localStorage
     * 2. If yes, verify token is still valid with server
     * 3. Update state with fresh user data
     * 4. If token invalid, logout (clear everything)
     */
    useEffect(() => {
        /**
         * GET SAVED DATA FROM BROWSER STORAGE
         *
         * localStorage persists across browser sessions.
         * Unlike React state, it survives page refreshes.
         */
        const token = localStorage.getItem('token');
        const savedUser = localStorage.getItem('user');

        if (token && savedUser) {
            try {
                /**
                 * OPTIMISTIC UI UPDATE
                 *
                 * First, show saved user immediately (fast UI)
                 * Then verify with server (prevent showing stale data)
                 */
                setUser(JSON.parse(savedUser));

                /**
                 * VERIFY TOKEN WITH SERVER
                 *
                 * PROBLEM: Tokens can expire, users can be banned
                 * SOLUTION: Ask server "is this token still valid?"
                 *
                 * WHY ASYNC/AWAIT PATTERN?
                 * - Promises are complex, async/await makes them readable
                 * - .then() = success handler, .catch() = error handler
                 * - .finally() = runs regardless of success/failure
                 */
                authApi.getMe()
                    .then((response) => {
                        // Token valid! Update with fresh user data
                        setUser(response.data.user);
                        localStorage.setItem('user', JSON.stringify(response.data.user));
                    })
                    .catch(() => {
                        // Token invalid or server error - logout
                        logout();
                    })
                    .finally(() => setIsLoading(false)); // Done checking
            } catch {
                // JSON.parse failed (corrupted data) - logout
                logout();
                setIsLoading(false);
            }
        } else {
            // No saved session - not logged in
            setIsLoading(false);
        }
    }, []); // Empty array = run only once on mount

    /**
     * LOGIN FUNCTION - Handle user login
     *
     * This is called when user submits the login form.
     * It talks to the server and updates our auth state.
     *
     * ASYNC/AWAIT PATTERN:
     * - async functions can use await (pause until promise resolves)
     * - Makes asynchronous code look synchronous
     * - Much easier to read than .then() chains
     *
     * ERROR HANDLING PATTERN:
     * - Try/catch blocks handle both network errors and server errors
     * - setError() updates state so UI can show error messages
     * - Return success/error objects for form handling
     */
    const login = async (emailOrUsername, password) => {
        try {
            // Clear any previous errors
            setError(null);

            /**
             * CALL API - Send login request to server
             *
             * authApi.login() returns a Promise that resolves to:
             * { data: { user: {...}, token: "jwt-token-string" } }
             *
             * AWAIT pauses execution until server responds
             */
            const response = await authApi.login({ emailOrUsername, password });

            /**
             * EXTRACT DATA FROM RESPONSE
             *
             * Destructuring assignment - unpack multiple values at once
             * Equivalent to: const userData = response.data.user; const token = response.data.token;
             */
            const { user: userData, token } = response.data;

            /**
             * PERSIST TO LOCALSTORAGE
             *
             * PROBLEM: Page refresh loses React state
             * SOLUTION: Save to browser's localStorage
             *
             * WHY BOTH TOKEN AND USER?
             * - Token: For API requests (proof of authentication)
             * - User: For immediate UI updates (faster than API call)
             */
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(userData));

            /**
             * UPDATE REACT STATE
             *
             * This triggers re-renders in components using useAuth()
             * UI will update to show logged-in state
             */
            setUser(userData);

            // Return success for form handling
            return { success: true };

        } catch (err) {
            /**
             * ERROR HANDLING
             *
             * Something went wrong (wrong password, network error, etc.)
             * Update state so UI can show error message
             * Return error info for form validation
             */
            setError(err.message);
            return { success: false, error: err.message };
        }
    };

    const register = async (email, username, password) => {
        try {
            setError(null);
            const response = await authApi.register({ email, username, password });
            const { user: userData, token } = response.data;
            
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(userData));
            setUser(userData);
            
            return { success: true };
        } catch (err) {
            setError(err.message);
            return { success: false, error: err.message };
        }
    };

    const googleLogin = async (googleData) => {
        try {
            setError(null);
            const response = await authApi.googleAuth(googleData);
            const { user: userData, token } = response.data;
            
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(userData));
            setUser(userData);
            
            return { success: true };
        } catch (err) {
            setError(err.message);
            return { success: false, error: err.message };
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    const forgotPassword = async (email) => {
        try {
            setError(null);
            await authApi.forgotPassword(email);
            return { success: true };
        } catch (err) {
            setError(err.message);
            return { success: false, error: err.message };
        }
    };

    const resetPassword = async (token, password) => {
        try {
            setError(null);
            await authApi.resetPassword(token, password);
            return { success: true };
        } catch (err) {
            setError(err.message);
            return { success: false, error: err.message };
        }
    };

    /**
     * CONTEXT VALUE - What we provide to child components
     *
     * This object contains everything components need for authentication.
     * Any component can access this via useAuth() hook.
     *
     * COMPUTED PROPERTIES:
     * - isAuthenticated: !!user (truthy check - true if user exists)
     * - clearError: Inline function to clear error state
     *
     * WHY INCLUDE FUNCTIONS?
     * - Components need to call login(), logout(), etc.
     * - This is how we expose the "actions" to the rest of the app
     */
    const value = {
        // STATE - Current auth status
        user,                           // User object or null
        isAuthenticated: !!user,        // Boolean: is someone logged in?
        isLoading,                      // Boolean: still checking login?
        error,                          // String: current error message

        // ACTIONS - Functions to change auth state
        login,                          // Login with email/password
        register,                       // Create new account
        googleLogin,                    // Login with Google
        logout,                         // Clear session
        forgotPassword,                 // Request password reset
        resetPassword,                  // Complete password reset
        clearError: () => setError(null), // Clear error messages
    };

    /**
     * PROVIDE CONTEXT TO CHILDREN
     *
     * AuthContext.Provider makes the 'value' object available to ALL child components.
     * Any component inside this provider can use useAuth() to access auth state.
     *
     * JSX PATTERN: {children}
     * - children is a special prop containing nested JSX
     * - This renders whatever components are wrapped by AuthProvider
     */
    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

/**
 * CUSTOM HOOK - Easy access to auth context
 *
 * This is the main way components access authentication.
 * Instead of useContext(AuthContext), they can just useAuth().
 *
 * WHY A CUSTOM HOOK?
 * - Shorter and clearer than useContext(AuthContext)
 * - Can add error checking (see below)
 * - Consistent API across the app
 * - Can be extended with additional logic later
 */
export function useAuth() {
    /**
     * GET CONTEXT VALUE
     *
     * useContext(AuthContext) "subscribes" to context changes.
     * When context value changes, component will re-render.
     */
    const context = useContext(AuthContext);

    /**
     * ERROR BOUNDARY - Prevent misuse
     *
     * PROBLEM: useAuth() might be called outside AuthProvider
     * SOLUTION: Check if context exists, throw clear error if not
     *
     * WHY THROW ERROR?
     * - Better than returning null/undefined (silent failure)
     * - Clear error message helps developers fix the problem
     * - Prevents confusing bugs
     */
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }

    // Return the context value (user, login function, etc.)
    return context;
}

export default AuthContext;

