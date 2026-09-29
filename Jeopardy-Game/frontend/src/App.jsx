/**
 * ============================================
 * MAIN APPLICATION COMPONENT - THE "TRAFFIC COP"
 * ============================================
 *
 * This is the ROOT component of our entire React application!
 * Think of it as the traffic cop directing users to the right pages.
 *
 * WHAT THIS COMPONENT DOES:
 * 1. Defines ALL the URLs/routes in our app
 * 2. Decides which component to show based on the URL
 * 3. Handles authentication (login required for some pages)
 * 4. Redirects users based on their login status
 *
 * REACT ROUTER CONCEPTS USED:
 * - Routes: Container for all route definitions
 * - Route: Maps a URL path to a component
 * - Navigate: Programmatically redirect users
 * - useParams: Extract dynamic values from URLs (like :gameId)
 *
 * WHY REACT ROUTER?
 * - Single Page Application (SPA) - no full page refreshes
 * - Browser back/forward buttons work
 * - Bookmarkable URLs
 * - Better performance than traditional multi-page apps
 */

/**
 * IMPORT REACT ROUTER - The routing library
 * These are the tools we use to handle navigation
 */
import { Routes, Route, Navigate } from 'react-router-dom';

/**
 * IMPORT OUR AUTH CONTEXT - Check if user is logged in
 * This gives us access to authentication state throughout the app
 */
import { useAuth } from './context/AuthContext';

/**
 * IMPORT LAYOUT COMPONENT - The "frame" around all pages
 * Contains header, navigation, footer - the consistent parts
 */
import Layout from './components/layout/Layout';

/**
 * IMPORT PROTECTION COMPONENT - Login required guard
 * Wraps pages that need authentication
 */
import ProtectedRoute from './components/auth/ProtectedRoute';

/**
 * ============================================
 * IMPORT ALL OUR PAGE COMPONENTS
 * ============================================
 *
 * These are the actual screens users see.
 * Each import loads one page component.
 */

// AUTHENTICATION PAGES - Login/Register flow
import LoginPage from './pages/auth/LoginPage';              // Email/password login
import RegisterPage from './pages/auth/RegisterPage';        // Create new account
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'; // Reset password

// MAIN NAVIGATION PAGES - Core app areas
import HomePage from './pages/HomePage';                     // Landing page (public)
import DashboardPage from './pages/DashboardPage';           // User's main hub (logged in)
import FriendsPage from './pages/FriendsPage';               // Friend management

// GAME MANAGEMENT PAGES - Create and organize games
import MyGamesPage from './pages/MyGamesPage';               // User's owned games
import SharedGamesPage from './pages/SharedGamesPage';       // Games shared with user
import PublicGamesPage from './pages/PublicGamesPage';       // Browse public games
import GameEditorPage from './pages/GameEditorPage';         // Create/edit games

// GAME PLAYING PAGES - Actually playing Jeopardy
import GameSetupPage from './pages/GameSetupPage';           // Add players, start game
import GameBoardPage from './pages/GameBoardPage';           // The actual game board

// ERROR HANDLING
import NotFoundPage from './pages/NotFoundPage';             // 404 page not found

/**
 * THE MAIN APP COMPONENT - The decision maker
 *
 * This function runs every time the app starts or URL changes.
 * It decides what to show based on:
 * 1. Current URL (from browser address bar)
 * 2. User authentication status (logged in or not)
 * 3. Loading states (waiting for auth check)
 *
 * REACT HOOKS USED:
 * - useAuth(): Custom hook from our AuthContext
 *   Returns { isAuthenticated, isLoading, user, login, logout }
 *
 * WHY CONDITIONAL RENDERING?
 * - We can't show protected pages until we know if user is logged in
 * - Prevents flash of wrong content while checking authentication
 */
function App() {
    /**
     * GET AUTHENTICATION STATE
     *
     * useAuth() hook provides:
     * - isAuthenticated: boolean (true if user is logged in)
     * - isLoading: boolean (true while checking login status)
     * - user: object (user info if logged in)
     * - login/logout: functions to change auth state
     */
    const { isAuthenticated, isLoading } = useAuth();

    /**
     * LOADING STATE - Show nothing while checking auth
     *
     * PROBLEM: First page load takes time to check if user has valid token
     * SOLUTION: Show blank screen until we know auth status
     *
     * WHY NOT A SPINNER? Could add one, but this keeps it simple.
     * In production, we'd show a loading spinner here.
     */
    if (isLoading) {
        return null; // Could return <LoadingSpinner /> instead
    }

    /**
     * THE ROUTING LOGIC - URL to Component mapping
     *
     * <Routes> is the container for all our route definitions.
     * Each <Route> maps a URL pattern to a React component.
     *
     * NESTED ROUTES EXPLANATION:
     * - Outer <Route path="/" element={<Layout />}> means ALL routes use Layout
     * - Inner routes are "children" that render inside Layout's <Outlet />
     * - This gives us consistent header/footer on every page
     */
    return (
        <Routes>
            {/* ALL ROUTES USE THE LAYOUT COMPONENT */}
            <Route path="/" element={<Layout />}>

                {/* ============================================ */}
                {/* PUBLIC ROUTES - Anyone can access */}
                {/* ============================================ */}

                /**
                 * HOMEPAGE ROUTE - The landing page
                 *
                 * path="/": This is the root URL (like google.com/)
                 * index: Special prop meaning "when path is exactly /"
                 *
                 * CONDITIONAL LOGIC:
                 * - If user is logged in → redirect to dashboard (they don't need homepage)
                 * - If user is NOT logged in → show homepage
                 *
                 * WHY REDIRECT? Logged-in users should go straight to their dashboard
                 */
                <Route
                    index  // This means path="/" (index route)
                    element={
                        isAuthenticated ? (
                            // Logged in users go to dashboard
                            <Navigate to="/dashboard" replace />
                        ) : (
                            // Not logged in users see homepage
                            <HomePage />
                        )
                    }
                />

                {/* ============================================ */}
                {/* AUTHENTICATION ROUTES - Login/Register */}
                {/* ============================================ */}

                /**
                 * LOGIN PAGE - Email/Password login
                 *
                 * CONDITIONAL ROUTE PATTERN:
                 * - If already logged in → redirect to dashboard (no need to login again)
                 * - If not logged in → show login form
                 *
                 * WHY PREVENT DOUBLE LOGIN?
                 * - Better UX: Don't show login form to logged-in users
                 * - Prevents confusion: Clear where users should go
                 */
                <Route
                    path="login"
                    element={
                        isAuthenticated ? (
                            <Navigate to="/dashboard" replace />
                        ) : (
                            <LoginPage />
                        )
                    }
                />

                /**
                 * REGISTER PAGE - Create new account
                 * Same conditional logic as login
                 */
                <Route
                    path="register"
                    element={
                        isAuthenticated ? (
                            <Navigate to="/dashboard" replace />
                        ) : (
                            <RegisterPage />
                        )
                    }
                />

                /**
                 * FORGOT PASSWORD PAGE - Reset password flow
                 * Same conditional logic as login/register
                 */
                <Route
                    path="forgot-password"
                    element={
                        isAuthenticated ? (
                            <Navigate to="/dashboard" replace />
                        ) : (
                            <ForgotPasswordPage />
                        )
                    }
                />

                {/* ============================================ */}
                {/* PROTECTED ROUTES - Login Required */}
                {/* ============================================ */}

                /**
                 * DASHBOARD - User's main hub after login
                 *
                 * ProtectedRoute wrapper explanation:
                 * - Checks if user is authenticated
                 * - If NOT authenticated → redirects to login page
                 * - If authenticated → shows the DashboardPage
                 *
                 * WHY WRAPPER INSTEAD OF CONDITIONAL?
                 * - Reusable: Can wrap any component that needs login
                 * - Consistent: Same behavior across all protected pages
                 * - Clean: Keeps routing logic separate from auth logic
                 */
                <Route
                    path="dashboard"
                    element={
                        <ProtectedRoute>
                            <DashboardPage />
                        </ProtectedRoute>
                    }
                />

                /**
                 * FRIENDS PAGE - Manage friend requests and relationships
                 * Same ProtectedRoute pattern as dashboard
                 */
                <Route
                    path="friends"
                    element={
                        <ProtectedRoute>
                            <FriendsPage />
                        </ProtectedRoute>
                    }
                />

                {/* ============================================ */}
                {/* GAME MANAGEMENT ROUTES - Create and organize games */}
                {/* ============================================ */}

                /**
                 * MY GAMES - List of games owned by current user
                 * Protected: Only logged-in users can see their games
                 */
                <Route
                    path="games"
                    element={
                        <ProtectedRoute>
                            <MyGamesPage />
                        </ProtectedRoute>
                    }
                />

                /**
                 * SHARED GAMES - Games shared with current user by friends
                 * Protected: Need to be logged in to see shared content
                 */
                <Route
                    path="games/shared"
                    element={
                        <ProtectedRoute>
                            <SharedGamesPage />
                        </ProtectedRoute>
                    }
                />

                /**
                 * PUBLIC GAMES - Browse games made public by other users
                 * NOT protected: Anyone can browse public games (even without account)
                 * This encourages new users to sign up to create their own games
                 */
                <Route path="games/public" element={<PublicGamesPage />} />

                /**
                 * CREATE NEW GAME - Game editor for new games
                 * Protected: Need to be logged in to create games
                 */
                <Route
                    path="games/new"
                    element={
                        <ProtectedRoute>
                            <GameEditorPage />
                        </ProtectedRoute>
                    }
                />

                /**
                 * EDIT EXISTING GAME - Game editor with URL parameter
                 *
                 * URL PARAMETER SYNTAX: :gameId
                 * - :gameId is a placeholder that matches any value
                 * - Example: /games/123/edit → gameId = "123"
                 * - Inside GameEditorPage, use useParams() to get the gameId
                 *
                 * WHY URL PARAMS?
                 * - Bookmarkable: Can share direct links to specific games
                 * - Browser history: Back/forward buttons work
                 * - RESTful: URLs represent resources (games with IDs)
                 */
                <Route
                    path="games/:gameId/edit"
                    element={
                        <ProtectedRoute>
                            <GameEditorPage />
                        </ProtectedRoute>
                    }
                />

                {/* ============================================ */}
                {/* GAME PLAY ROUTES - Actually playing Jeopardy */}
                {/* ============================================ */}

                /**
                 * GAME SETUP - Add players and start a game session
                 *
                 * :gameId parameter: Which game template to use
                 * Not protected: Anyone can join a game (even without account)
                 * This allows public game playing without registration
                 */
                <Route path="setup/:gameId" element={<GameSetupPage />} />

                /**
                 * GAME BOARD - The actual playing screen
                 *
                 * :sessionId parameter: Which game session (not game template)
                 * Sessions are created when players start playing
                 * Not protected: Game sessions can be public
                 */
                <Route path="play/:sessionId" element={<GameBoardPage />} />

                {/* ============================================ */}
                {/* LEGACY ROUTE REDIRECTS - Backward compatibility */}
                {/* ============================================ */}

                /**
                 * OLD URL STRUCTURE SUPPORT
                 *
                 * PROBLEM: We changed our URL structure during development
                 * SOLUTION: Redirect old URLs to new ones automatically
                 *
                 * WHY DO THIS?
                 * - Bookmarks still work
                 * - External links don't break
                 * - Gradual migration instead of breaking changes
                 *
                 * Navigate with replace=true:
                 * - Browser history doesn't show the redirect
                 * - Users see the final URL, not the redirect
                 */
                <Route path="manage" element={<Navigate to="/games" replace />} />
                <Route path="manage/new" element={<Navigate to="/games/new" replace />} />
                <Route path="manage/:gameId" element={<Navigate to="/games/:gameId/edit" replace />} />

                {/* ============================================ */}
                {/* ERROR HANDLING - 404 Page Not Found */}
                {/* ============================================ */}

                /**
                 * CATCH-ALL ROUTE - The "404 handler"
                 *
                 * path="*": Matches ANY URL that doesn't match above routes
                 * Must be LAST: Routes are matched top-to-bottom
                 *
                 * WHY IMPORTANT?
                 * - Prevents blank pages on bad URLs
                 * - Better user experience than browser error
                 * - Can show helpful "page not found" message
                 */
                <Route path="*" element={<NotFoundPage />} />

            </Route> {/* End of Layout-wrapped routes */}
        </Routes>
    );
}

/**
 * EXPORT THE COMPONENT
 *
 * This allows other files to import and use our App component.
 * In main.jsx, we do: import App from './App.jsx'
 *
 * WHY DEFAULT EXPORT?
 * - Most components are default exported in React
 * - Allows flexible importing: import App from './App' or import MyApp from './App'
 */
export default App;
