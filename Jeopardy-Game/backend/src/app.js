/**
 * ============================================
 * JEOPARDY GAME API - MAIN SERVER FILE
 * ============================================
 *
 * This is the MAIN FILE that starts your entire backend server!
 * Think of this like the "manager" of a restaurant - it coordinates
 * everything but doesn't do the actual cooking (that's the controllers/services).
 *
 * WHAT THIS FILE DOES:
 * 1. Sets up the Express server (like opening the restaurant)
 * 2. Adds "middleware" (like hiring staff to greet customers)
 * 3. Connects all the routes (like creating the menu)
 * 4. Handles errors (like having a plan when things go wrong)
 * 5. Starts listening for requests (like opening the doors)
 *
 * WHY EXPRESS?
 * Express is like a toolkit for building web servers in Node.js.
 * It gives us tools to handle HTTP requests (GET, POST, etc.)
 */

/**
 * LOAD ENVIRONMENT VARIABLES
 *
 * This loads settings from a .env file (like API keys, database passwords).
 * We do this FIRST because other parts of the app might need these settings.
 *
 * WHY? Security - we don't want secrets in our code!
 */
require('dotenv').config();

/**
 * IMPORT EXTERNAL LIBRARIES
 *
 * These are like "tools" we borrow from other developers.
 * We install them with `npm install` and then "require" them here.
 */

/**
 * EXPRESS - The main web framework
 * Like the foundation of our house - everything builds on this
 */
const express = require('express');

/**
 * CORS - Cross-Origin Resource Sharing
 * Normally, websites can't talk to each other for security.
 * CORS lets our frontend (React app) talk to our backend API.
 *
 * WHY? Our frontend runs on localhost:5173, backend on localhost:3001
 * Without CORS, the browser blocks this communication!
 */
const cors = require('cors');

/**
 * MORGAN - Request logging middleware
 * Like a security camera that logs every visitor to our API.
 * Shows us what requests are coming in (helpful for debugging).
 */
const morgan = require('morgan');

/**
 * ============================================
 * IMPORT OUR OWN CODE
 * ============================================
 *
 * These are the files WE wrote - the actual business logic
 */

/**
 * ROUTES - Define the "menu" of our API
 * Each route file defines what URLs our API responds to
 * Example: authRoutes handles /api/auth/login, /api/auth/register
 */
const authRoutes = require('./routes/authRoutes');      // User login/register
const userRoutes = require('./routes/userRoutes');      // User profile stuff
const friendRoutes = require('./routes/friendRoutes');  // Friend requests
const gameRoutes = require('./routes/gameRoutes');      // Game CRUD operations
const sessionRoutes = require('./routes/sessionRoutes'); // Game sessions (playing)

/**
 * MIDDLEWARE - Helper functions that run on every request
 * Like security guards that check every visitor
 */
const errorHandler = require('./middleware/errorHandler');    // Catches and handles errors
const notFoundHandler = require('./middleware/notFoundHandler'); // Handles 404 "page not found"

/**
 * ============================================
 * CREATE THE EXPRESS APP
 * ============================================
 *
 * This creates our main "app" object - the heart of our server.
 * Everything we do builds on this app object.
 */
const app = express();

/**
 * SET THE PORT
 *
 * What "door" should our server listen on?
 * PORT=3001 means our API will be at http://localhost:3001
 *
 * WHY process.env.PORT?
 * In production (like on Heroku), the platform tells us what port to use.
 * In development, we default to 3001.
 */
const PORT = process.env.PORT || 3001;

// ============================================
// MIDDLEWARE - THE "STAFF" OF OUR API
// ============================================
/**
 * Middleware runs on EVERY request that comes to our server.
 * It's like having staff that greets every customer before they get to their table.
 *
 * ORDER MATTERS! Middleware runs in the order we add it here.
 */

// CORS CONFIGURATION - The "Doorman"
/**
 * PROBLEM: Browsers block requests between different websites for security.
 * SOLUTION: CORS tells the browser "it's OK for our frontend to talk to our backend"
 *
 * WHAT THIS DOES:
 * - origin: Only allows requests from our React app (localhost:5173)
 * - credentials: Allows cookies (needed for authentication)
 *
 * WHY? Without this, login wouldn't work - the browser would block the requests!
 */
app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
}));

// REQUEST LOGGING - The "Security Camera"
/**
 * Morgan logs every request that comes to our server.
 * In development, it shows: GET /api/games 200 45ms
 *
 * WHY USE THIS?
 * - Debugging: See what requests are being made
 * - Monitoring: Know if our API is being used
 * - Performance: See how long requests take
 *
 * 'dev' format = colorful, easy-to-read logs
 */
app.use(morgan('dev'));

// BODY PARSING - The "Translator"
/**
 * When someone sends data to our API (like login form), it comes as JSON text.
 * These middleware functions translate that text into JavaScript objects we can use.
 *
 * express.json() = handles JSON data (most common)
 * express.urlencoded() = handles form data (like HTML forms)
 *
 * WHY? Without this, req.body would be undefined!
 */
app.use(express.json());                           // Parse JSON bodies
app.use(express.urlencoded({ extended: true }));   // Parse URL-encoded bodies

// ============================================
// ROUTES - THE "MENU" OF OUR API
// ============================================
/**
 * Routes define what our API can do.
 * Each route is like a menu item: "If someone asks for /api/games, do this..."
 *
 * We organize routes by feature (auth, games, friends, etc.)
 * Each route file handles a specific area of our app.
 */

// HEALTH CHECK - The "Are you awake?" endpoint
/**
 * Simple endpoint to check if our server is running.
 * Frontend can call this to see if the API is available.
 *
 * WHY USE THIS?
 * - Monitoring: Services can check if our API is healthy
 * - Debugging: Quick way to test if server started correctly
 * - Load balancers: Know which servers are working
 *
 * URL: GET /api/health
 * Response: { status: "ok", message: "...", timestamp: "..." }
 */
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        message: 'Jeopardy API is running',
        timestamp: new Date().toISOString()
    });
});

// MAIN API ROUTES - Connect our route files
/**
 * These app.use() calls connect our route files to specific URL paths.
 * It's like saying "any request to /api/auth/* goes to authRoutes.js"
 *
 * WHY THIS STRUCTURE?
 * - Organization: Group related endpoints together
 * - Maintenance: Easy to find where things are handled
 * - Testing: Can test routes independently
 */

// AUTHENTICATION ROUTES - Login, register, password reset
app.use('/api/auth', authRoutes);        // Handles: /api/auth/login, /api/auth/register

// USER MANAGEMENT ROUTES - Profile, settings
app.use('/api/users', userRoutes);       // Handles: /api/users/profile, etc.

// FRIEND SYSTEM ROUTES - Friend requests, relationships
app.use('/api/friends', friendRoutes);   // Handles: /api/friends, /api/friends/requests

// GAME MANAGEMENT ROUTES - CRUD operations for games
app.use('/api/games', gameRoutes);       // Handles: /api/games, /api/games/:id

// GAME SESSION ROUTES - Playing games, scores, etc.
app.use('/api/sessions', sessionRoutes); // Handles: /api/sessions, /api/sessions/:id

// ============================================
// ERROR HANDLING - THE "EMERGENCY RESPONSE TEAM"
// ============================================
/**
 * What happens when something goes wrong?
 * These middleware catch errors and send proper responses.
 *
 * ORDER IS CRITICAL HERE:
 * - 404 handler goes BEFORE the general error handler
 * - Error handler goes LAST (it has different parameters)
 */

// 404 HANDLER - The "We can't find that page" response
/**
 * If no route matches the requested URL, this sends a 404 error.
 * Like telling a customer "we don't have that dish on the menu"
 *
 * WHY LAST IN ROUTES BUT BEFORE ERRORS?
 * - Routes need to run first (to try to match URLs)
 * - Errors need to run after routes (only if nothing matched)
 */
app.use(notFoundHandler);

// GLOBAL ERROR HANDLER - The "Something broke" catcher
/**
 * Catches ANY error that happens in our routes or middleware.
 * Prevents the server from crashing and gives helpful error messages.
 *
 * WHY LAST?
 * - Express error middleware has 4 parameters: (err, req, res, next)
 * - Must be last because it has different signature than regular middleware
 */
app.use(errorHandler);

// ============================================
// START THE SERVER - "OPEN FOR BUSINESS!"
// ============================================
/**
 * This is where the magic happens - our server starts listening for requests!
 *
 * app.listen() does 3 things:
 * 1. Tells the computer "listen on port 3001"
 * 2. Starts accepting HTTP requests
 * 3. Calls our callback function when ready
 *
 * WHY THE CALLBACK?
 * - Server startup is asynchronous (takes time)
 * - Callback runs when server is actually ready
 * - We log success messages here
 */

app.listen(PORT, () => {
    console.log(`🎮 Jeopardy API server running on http://localhost:${PORT}`);
    console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
});

/**
 * EXPORT THE APP - For testing and other uses
 *
 * WHY EXPORT?
 * - Testing: We can import the app in tests without starting the server
 * - Deployment: Some platforms need the app object
 * - Flexibility: Can use the same app in different ways
 *
 * module.exports = app means "let other files use this app object"
 */
module.exports = app;
