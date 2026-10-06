# 🚀 JavaScript Mastery Guide for Jeopardy Game

## 📊 Analysis of Required JavaScript Skills

These are the JavaScript skills the Jeopardy Game codebase relies on. Two things to know before you start:

- **Sections 1–5 are generic warm-ups with worked answers shown.** They borrow the app's vocabulary (users, games, sessions) but are not copied from it: they use `fetch` where the app uses an Axios instance (`frontend/src/api/client.js`), and a few URLs — `/api/backup/users/:id`, `/api/users/:id/games`, `/api/users/:id/friends` — do not exist in this API. Cover the answer, write your own, then compare.
- **The [exercises against the real code](#exercises-against-the-real-code) at the end** are the part to do properly: each has a goal and a check you can run.

The backend uses CommonJS (`require` / `module.exports`); the frontend uses ES modules (`import` / `export`, `"type": "module"` in `frontend/package.json`).

### Core Language Features (Foundational)
- **Variables & Data Types** - `let`, `const`, strings, numbers, booleans, objects, arrays
- **Functions** - Arrow functions, async/await, parameters, return values
- **Objects & Arrays** - Destructuring, spread operator, array methods
- **Promises & Async Programming** - `async/await`, `.then()`, error handling

### Intermediate Concepts (Critical for React/Node)
- **Modules & Imports** - `import/export`, `require/module.exports`
- **Error Handling** - `try/catch`, throwing errors
- **Template Literals** - String interpolation, multi-line strings
- **Destructuring & Spread/Rest** - Object/array manipulation

### Advanced Patterns (Professional Level)
- **Array Methods** - `map()`, `filter()`, `find()`, `reduce()`
- **Object Methods** - `Object.keys()`, `Object.values()`, spread syntax
- **JSON Handling** - Parsing, stringifying, API responses
- **Conditional Logic** - Ternary operators, short-circuiting
- **Regular Expressions** - Basic patterns for validation

---

## 🎯 Learning Path: From Novice to Master

### Phase 1: Foundations (sections 1–4)
Variables, functions, objects and arrays, promises and async.

### Phase 2: Intermediate (section 5)
Modules — the guide stops here; there is no written Phase 3.

### Then: the real code
The [exercises against the real code](#exercises-against-the-real-code) take the same skills into `backend/src` and `frontend/src`.

---

# 📚 PHASE 1: FOUNDATIONAL SYNTAX

## 1. Variables & Data Types

**Why Important:** Used everywhere in your codebase for storing user data, game state, API responses, etc.

**Key Concepts:**
- `let` - a binding you can reassign
- `const` - a binding you cannot reassign. The *value* is not frozen: `const game = { title: 'A' }; game.title = 'B';` is fine. Only `game = {...}` is an error.
- String, Number, Boolean, Object, Array, null, undefined

### Practice Exercise 1.1: User Registration Data
```javascript
// Create variables to store user registration data
// Use appropriate variable types (let vs const)

const userEmail = "john@example.com";  // Email shouldn't change
let username = "john_doe";             // Username might be modified
const isActive = true;                 // Boolean for active status
let loginAttempts = 0;                 // Number that can increase
```

### Practice Exercise 1.2: Game Configuration
```javascript
// Store game settings using correct data types

const GAME_TITLE = "Jeopardy Challenge";  // Constant game name
let currentRound = 1;                     // Changes as game progresses
const MAX_PLAYERS = 6;                    // Fixed maximum
let playerCount = 0;                      // Increases as players join
const IS_PUBLIC = false;                  // Boolean for visibility
```

### Practice Exercise 1.3: API Response Storage
```javascript
// Store data from API responses

let userData = null;                      // Will hold user object from API
const API_VERSION = "v1";                // API version (constant)
let isLoading = true;                    // Loading state (changes)
const BASE_URL = "/api";                 // API base URL (constant)
let errorMessage = "";                   // Error messages (can be cleared)
```

### Practice Exercise 1.4: Game Session State
```javascript
// Track current game session information

let currentGameId = null;                 // Current game being played
const SESSION_TIMEOUT = 3600000;         // 1 hour in milliseconds
let sessionStartTime = Date.now();       // When session started
const MAX_QUESTIONS = 30;                // Total questions in game
let questionsAnswered = 0;               // Progress counter
```

### Practice Exercise 1.5: Authentication State
```javascript
// Manage user authentication status

let authToken = null;                     // JWT token from login
const TOKEN_KEY = "token";               // localStorage key (constant)
let isAuthenticated = false;             // Login status
const LOGIN_EXPIRY = 7 * 24 * 60 * 60 * 1000; // 7 days in ms
let lastLoginTime = null;                // Track login time
```

## 2. Functions

**Why Important:** Every controller, service, and component uses functions. Understanding function syntax is crucial.

**Key Concepts:**
- Function declarations vs arrow functions
- Parameters and return values
- `async/await` for API calls
- Function scope and closures

### Practice Exercise 2.1: Authentication Functions
```javascript
// Write functions for user authentication

// Function to validate email format
function isValidEmail(email) {
    return email.includes('@') && email.includes('.');
}

// Arrow function to check password strength
const isStrongPassword = (password) => {
    return password.length >= 6;
};

// Function to generate user greeting
function createWelcomeMessage(username) {
    return `Welcome back, ${username}!`;
}

// Async function for login API call
async function loginUser(email, password) {
    // Simulate API call
    return { success: true, token: "jwt-token-here" };
}
```

### Practice Exercise 2.2: Game Management Functions
```javascript
// Write functions for game operations

// Function to calculate game score
function calculateScore(correctAnswers, totalQuestions) {
    return Math.round((correctAnswers / totalQuestions) * 100);
}

// Arrow function to check if game is complete
const isGameComplete = (questionsAnswered, totalQuestions) => {
    return questionsAnswered >= totalQuestions;
};

// Function to format game duration
function formatGameTime(milliseconds) {
    const minutes = Math.floor(milliseconds / 60000);
    const seconds = Math.floor((milliseconds % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

// Async function to save game progress
async function saveGameProgress(gameId, progress) {
    // Simulate saving to database
    return { success: true, savedAt: new Date() };
}
```

### Practice Exercise 2.3: User Profile Functions
```javascript
// Write functions for user profile management

// Function to generate unique username
function generateUsername(email, name) {
    const base = name ? name.toLowerCase().replace(/\s+/g, '_') : email.split('@')[0];
    return base.replace(/[^a-z0-9_]/g, '');
}

// Arrow function to validate username
const isValidUsername = (username) => {
    return username.length >= 3 && username.length <= 20 && /^[a-z0-9_]+$/.test(username);
};

// Function to update user avatar
function updateAvatar(user, newAvatarUrl) {
    return {
        ...user,
        avatarUrl: newAvatarUrl,
        updatedAt: new Date()
    };
}

// Async function to change password
async function changePassword(userId, oldPassword, newPassword) {
    // Verify old password, hash new one, save to database
    return { success: true, message: "Password updated successfully" };
}
```

### Practice Exercise 2.4: Question Management Functions
```javascript
// Write functions for Jeopardy questions

// Function to validate question data
function validateQuestion(question) {
    const errors = [];

    if (!question.clueText || question.clueText.trim().length === 0) {
        errors.push("Question text is required");
    }

    if (!question.answer || question.answer.trim().length === 0) {
        errors.push("Answer is required");
    }

    if (!question.pointValue || question.pointValue <= 0) {
        errors.push("Valid point value is required");
    }

    return {
        isValid: errors.length === 0,
        errors
    };
}

// Arrow function to check daily double eligibility
const canBeDailyDouble = (questionIndex, totalQuestions) => {
    // Daily doubles appear randomly but not too early/late
    return questionIndex > 5 && questionIndex < totalQuestions - 5;
};

// Function to format question for display
function formatQuestionForDisplay(question) {
    return {
        id: question.id,
        clue: question.clueText.toUpperCase(),
        value: `$${question.pointValue}`,
        isDailyDouble: question.isDailyDouble || false
    };
}

// Async function to save question to database
async function saveQuestion(gameId, categoryId, questionData) {
    // Validate, save to database, return saved question
    return {
        id: "generated-id",
        ...questionData,
        savedAt: new Date()
    };
}
```

### Practice Exercise 2.5: API Utility Functions
```javascript
// Write utility functions for API operations

// Function to build API URL
function buildApiUrl(endpoint, params = {}) {
    let url = `/api/${endpoint}`;

    const queryParams = Object.keys(params)
        .filter(key => params[key] !== null && params[key] !== undefined)
        .map(key => `${key}=${encodeURIComponent(params[key])}`)
        .join('&');

    if (queryParams) {
        url += `?${queryParams}`;
    }

    return url;
}

// Arrow function to check API response status
const isSuccessResponse = (response) => {
    return response.status >= 200 && response.status < 300;
};

// Function to handle API errors
function handleApiError(error) {
    if (error.response) {
        // Server responded with error status
        return {
            success: false,
            status: error.response.status,
            message: error.response.data?.error || 'Server error'
        };
    } else if (error.request) {
        // Network error
        return {
            success: false,
            message: 'Network error - please check your connection'
        };
    } else {
        // Other error
        return {
            success: false,
            message: error.message || 'Unknown error occurred'
        };
    }
}

// Async function to retry API calls
async function retryApiCall(apiFunction, maxRetries = 3) {
    let lastError;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            return await apiFunction();
        } catch (error) {
            lastError = error;

            if (attempt === maxRetries) {
                throw error;
            }

            // Wait before retrying (exponential backoff)
            await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
        }
    }
}
```

## 3. Objects & Arrays

**Why Important:** Your codebase uses objects for user data, game state, API responses. Arrays for lists of games, players, questions.

**Key Concepts:**
- Object literal syntax `{ key: value }`
- Array literal syntax `[item1, item2]`
- Accessing properties with dot notation and bracket notation
- Adding/removing properties

### Practice Exercise 3.1: User Objects
```javascript
// Create and manipulate user objects

// Create a user object
const user = {
    id: "user123",
    email: "john@example.com",
    username: "john_doe",
    avatarUrl: "https://example.com/avatar.jpg",
    isActive: true,
    createdAt: new Date(),
    preferences: {
        theme: "dark",
        notifications: true
    }
};

// Access user properties
console.log(user.email);           // john@example.com
console.log(user.preferences.theme); // dark

// Update user properties
user.lastLogin = new Date();
user.preferences.notifications = false;

// Add a method to user object
user.getDisplayName = function() {
    return this.username || this.email.split('@')[0];
};
```

### Practice Exercise 3.2: Game Arrays
```javascript
// Work with arrays of games

// Array of games
const games = [
    {
        id: "game1",
        title: "History Quiz",
        categoryCount: 6,
        questionCount: 30,
        isPublic: true,
        owner: "user123"
    },
    {
        id: "game2",
        title: "Science Challenge",
        categoryCount: 5,
        questionCount: 25,
        isPublic: false,
        owner: "user456"
    }
];

// Access array elements
console.log(games[0].title);       // History Quiz
console.log(games.length);         // 2

// Add new game to array
games.push({
    id: "game3",
    title: "Math Masters",
    categoryCount: 4,
    questionCount: 20,
    isPublic: true,
    owner: "user789"
});

// Find specific game
const publicGames = games.filter(game => game.isPublic);
const userGames = games.filter(game => game.owner === "user123");
```

### Practice Exercise 3.3: Question Objects
```javascript
// Create and manipulate question objects

// Create a Jeopardy question
const question = {
    id: "q123",
    categoryId: "cat1",
    categoryName: "History",
    clueText: "This president served two non-consecutive terms",
    answer: "Who is Grover Cleveland?",
    pointValue: 400,
    isDailyDouble: false,
    displayOrder: 2
};

// Access nested properties
console.log(question.clueText.toUpperCase()); // JEOPARDY STYLE

// Update question
question.pointValue = 600;
question.isDailyDouble = true;

// Create array of questions
const questions = [question];

// Add more questions
questions.push({
    id: "q124",
    categoryId: "cat1",
    categoryName: "History",
    clueText: "This ancient wonder was located in Alexandria",
    answer: "What is the Lighthouse of Alexandria?",
    pointValue: 800,
    isDailyDouble: false,
    displayOrder: 3
});

// Sort questions by point value
questions.sort((a, b) => a.pointValue - b.pointValue);
```

### Practice Exercise 3.4: API Response Objects
```javascript
// Handle API response data structures

// Simulate API response
const apiResponse = {
    success: true,
    data: {
        user: {
            id: "user123",
            email: "john@example.com",
            username: "john_doe",
            games: [
                { id: "g1", title: "History Quiz" },
                { id: "g2", title: "Science Quiz" }
            ]
        },
        token: "jwt-token-here"
    },
    timestamp: new Date().toISOString()
};

// Extract data from response
const { user, token } = apiResponse.data;
const { games } = user;

// Check if response is successful
if (apiResponse.success) {
    console.log(`Logged in as ${user.username}`);
    console.log(`User has ${games.length} games`);

    // Store token (like in your codebase)
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
}

// Handle error response
const errorResponse = {
    success: false,
    error: "Invalid credentials",
    status: 401
};

// Check for errors
if (!errorResponse.success) {
    console.error(`Error ${errorResponse.status}: ${errorResponse.error}`);
}
```

### Practice Exercise 3.5: Game Session State
```javascript
// Manage complex game session state

// Game session object
const gameSession = {
    id: "session123",
    gameId: "game456",
    status: "active", // waiting, active, completed
    currentRound: 1,
    currentQuestion: null,
    players: [
        {
            id: "p1",
            userId: "u1",
            name: "Alice",
            score: 1200,
            color: "#FF6B6B",
            isActive: true
        },
        {
            id: "p2",
            userId: "u2",
            name: "Bob",
            score: 800,
            color: "#4ECDC4",
            isActive: true
        }
    ],
    answeredQuestions: [1, 3, 7, 12],
    startTime: new Date(),
    settings: {
        timeLimit: 30, // seconds per question
        allowSkips: true,
        showAnswersImmediately: false
    }
};

// Update session state
function updatePlayerScore(session, playerId, points) {
    const player = session.players.find(p => p.id === playerId);
    if (player) {
        player.score += points;
    }
    return session;
}

// Add new player
function addPlayer(session, user, color) {
    const newPlayer = {
        id: `p${session.players.length + 1}`,
        userId: user.id,
        name: user.username,
        score: 0,
        color: color,
        isActive: true
    };

    session.players.push(newPlayer);
    return session;
}

// Mark question as answered
function markQuestionAnswered(session, questionId) {
    if (!session.answeredQuestions.includes(questionId)) {
        session.answeredQuestions.push(questionId);
    }
    return session;
}

// Calculate session statistics
function getSessionStats(session) {
    const totalPlayers = session.players.length;
    const activePlayers = session.players.filter(p => p.isActive).length;
    const averageScore = session.players.reduce((sum, p) => sum + p.score, 0) / totalPlayers;
    const questionsAnswered = session.answeredQuestions.length;

    return {
        totalPlayers,
        activePlayers,
        averageScore: Math.round(averageScore),
        questionsAnswered,
        completionRate: questionsAnswered / 30 // Assuming 30 questions total
    };
}
```

## 4. Promises & Async Programming

**Why Important:** Your entire codebase uses async/await for API calls, database operations, and external services.

**Key Concepts:**
- `async` functions return Promises
- `await` pauses execution until Promise resolves
- `.then()` and `.catch()` for Promise chaining
- Error handling with try/catch

### Practice Exercise 4.1: Basic Async Functions
```javascript
// Write async functions for user operations

// Async function to simulate user login
async function loginUser(email, password) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    if (email === "user@example.com" && password === "password123") {
        return {
            success: true,
            user: {
                id: "user123",
                email: email,
                username: "testuser"
            },
            token: "jwt-token-here"
        };
    } else {
        throw new Error("Invalid credentials");
    }
}

// Async function to register new user
async function registerUser(userData) {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 800));

    // Simulate validation
    if (!userData.email || !userData.password) {
        throw new Error("Email and password are required");
    }

    if (userData.password.length < 6) {
        throw new Error("Password must be at least 6 characters");
    }

    return {
        success: true,
        user: {
            id: "new-user-id",
            ...userData,
            createdAt: new Date()
        }
    };
}

// Using the async functions
async function handleLogin() {
    try {
        const result = await loginUser("user@example.com", "password123");
        console.log("Login successful:", result.user.username);

        // Store token like in your codebase
        localStorage.setItem('token', result.token);
        localStorage.setItem('user', JSON.stringify(result.user));

    } catch (error) {
        console.error("Login failed:", error.message);
    }
}
```

### Practice Exercise 4.2: Game Data Operations
```javascript
// Async functions for game management

// Async function to create new game
async function createGame(title, description = "") {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));

    const newGame = {
        id: `game-${Date.now()}`,
        title: title,
        description: description,
        ownerId: "current-user-id",
        categories: [],
        isPublic: false,
        createdAt: new Date(),
        updatedAt: new Date()
    };

    return newGame;
}

// Async function to load user's games
async function loadUserGames(userId) {
    // Simulate API call with delay
    await new Promise(resolve => setTimeout(resolve, 300));

    // Simulate database response
    return [
        {
            id: "game1",
            title: "History Quiz",
            categoryCount: 6,
            questionCount: 30,
            isPublic: true,
            lastPlayed: new Date(Date.now() - 86400000) // 1 day ago
        },
        {
            id: "game2",
            title: "Science Challenge",
            categoryCount: 5,
            questionCount: 25,
            isPublic: false,
            lastPlayed: new Date(Date.now() - 172800000) // 2 days ago
        }
    ];
}

// Async function to save game changes
async function saveGameChanges(gameId, updates) {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 400));

    // Simulate successful save
    return {
        success: true,
        game: {
            id: gameId,
            ...updates,
            updatedAt: new Date()
        }
    };
}

// Using async functions together
async function initializeUserDashboard() {
    try {
        console.log("Loading user games...");

        const games = await loadUserGames("user123");

        console.log(`Found ${games.length} games`);

        // Create a new game if user has none
        if (games.length === 0) {
            console.log("Creating first game...");
            const newGame = await createGame("My First Quiz", "Welcome to Jeopardy!");
            games.push(newGame);
        }

        // Update the most recent game
        const recentGame = games[0];
        await saveGameChanges(recentGame.id, {
            lastPlayed: new Date(),
            questionCount: recentGame.questionCount + 1
        });

        console.log("Dashboard initialized successfully");

    } catch (error) {
        console.error("Failed to initialize dashboard:", error.message);
    }
}
```

### Practice Exercise 4.3: Question Management
```javascript
// Async functions for question operations

// Async function to add question to game
async function addQuestion(gameId, categoryId, questionData) {
    // Simulate validation and API call
    await new Promise(resolve => setTimeout(resolve, 200));

    // Validate required fields
    if (!questionData.clueText || !questionData.answer) {
        throw new Error("Question and answer are required");
    }

    // Simulate saving to database
    const newQuestion = {
        id: `q-${Date.now()}`,
        gameId: gameId,
        categoryId: categoryId,
        ...questionData,
        createdAt: new Date()
    };

    return newQuestion;
}

// Async function to load questions for category
async function loadCategoryQuestions(categoryId) {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 150));

    // Simulate questions from database
    return [
        {
            id: "q1",
            categoryId: categoryId,
            clueText: "This is the first question",
            answer: "This is the answer",
            pointValue: 200,
            displayOrder: 1
        },
        {
            id: "q2",
            categoryId: categoryId,
            clueText: "This is the second question",
            answer: "This is another answer",
            pointValue: 400,
            displayOrder: 2
        }
    ];
}

// Async function to update question
async function updateQuestion(questionId, updates) {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 250));

    return {
        id: questionId,
        ...updates,
        updatedAt: new Date()
    };
}

// Async function to delete question
async function deleteQuestion(questionId) {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 100));

    // Simulate successful deletion
    return { success: true, deletedId: questionId };
}

// Using question functions together
async function manageGameQuestions() {
    try {
        console.log("Managing game questions...");

        // Add a new question
        const newQuestion = await addQuestion("game123", "cat456", {
            clueText: "What is the capital of France?",
            answer: "What is Paris?",
            pointValue: 400
        });

        console.log("Added question:", newQuestion.id);

        // Load all questions in category
        const questions = await loadCategoryQuestions("cat456");

        // Update the first question to be a daily double
        if (questions.length > 0) {
            await updateQuestion(questions[0].id, {
                isDailyDouble: true,
                pointValue: questions[0].pointValue * 2
            });
        }

        console.log(`Category now has ${questions.length + 1} questions`);

    } catch (error) {
        console.error("Question management failed:", error.message);
    }
}
```

### Practice Exercise 4.4: Player Session Management
```javascript
// Async functions for player session operations

// Async function to create game session
async function createGameSession(gameId, hostUserId) {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 300));

    return {
        id: `session-${Date.now()}`,
        gameId: gameId,
        hostUserId: hostUserId,
        status: "waiting", // waiting, active, completed
        players: [],
        currentRound: 1,
        startTime: new Date(),
        settings: {
            timeLimit: 30,
            allowSkips: true
        }
    };
}

// Async function to join game session
async function joinGameSession(sessionId, userId, playerName, color) {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 200));

    // Check if session exists and is joinable
    // (In real app, would check database)

    const newPlayer = {
        id: `player-${Date.now()}`,
        userId: userId,
        name: playerName,
        color: color,
        score: 0,
        joinedAt: new Date(),
        isActive: true
    };

    return newPlayer;
}

// Async function to update player score
async function updatePlayerScore(sessionId, playerId, points) {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 100));

    return {
        playerId: playerId,
        newScore: points,
        updatedAt: new Date()
    };
}

// Async function to end game session
async function endGameSession(sessionId) {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 200));

    // Calculate final results
    const results = {
        sessionId: sessionId,
        endTime: new Date(),
        winner: "player123",
        finalScores: [
            { playerId: "player123", name: "Alice", score: 2400 },
            { playerId: "player456", name: "Bob", score: 1800 }
        ]
    };

    return results;
}

// Using session functions in sequence
async function runCompleteGameSession() {
    try {
        console.log("Starting game session...");

        // 1. Create session
        const session = await createGameSession("game123", "host456");
        console.log(`Created session ${session.id}`);

        // 2. Players join
        const player1 = await joinGameSession(session.id, "user123", "Alice", "#FF6B6B");
        const player2 = await joinGameSession(session.id, "user456", "Bob", "#4ECDC4");

        console.log(`${player1.name} and ${player2.name} joined`);

        // 3. Game plays - update scores
        await updatePlayerScore(session.id, player1.id, 400);
        await updatePlayerScore(session.id, player1.id, 800);
        await updatePlayerScore(session.id, player2.id, 600);

        console.log("Game in progress...");

        // 4. End game
        const results = await endGameSession(session.id);

        console.log(`Game ended! Winner: ${results.winner}`);
        console.log("Final scores:", results.finalScores);

    } catch (error) {
        console.error("Game session failed:", error.message);
    }
}
```

### Practice Exercise 4.5: Error Handling & Retry Logic
```javascript
// Advanced async patterns with error handling

// Async function with retry logic
async function apiCallWithRetry(url, options = {}, maxRetries = 3) {
    let lastError;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            console.log(`Attempt ${attempt} for ${url}`);

            // Simulate API call that might fail
            const response = await fetch(url, options);

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            return await response.json();

        } catch (error) {
            lastError = error;
            console.warn(`Attempt ${attempt} failed:`, error.message);

            // Don't retry on client errors (4xx)
            if (error.message.includes('HTTP 4')) {
                throw error;
            }

            // Wait before retry (exponential backoff)
            if (attempt < maxRetries) {
                const delay = Math.pow(2, attempt) * 1000; // 2s, then 4s (with maxRetries = 3)
                await new Promise(resolve => setTimeout(resolve, delay));
            }
        }
    }

    throw lastError;
}

// Async function to load user data with fallback
async function loadUserDataWithFallback(userId) {
    try {
        // Try primary API first
        const primaryData = await apiCallWithRetry(`/api/users/${userId}`);

        return {
            source: 'primary',
            data: primaryData
        };

    } catch (primaryError) {
        console.warn('Primary API failed, trying backup...');

        try {
            // Try backup API
            const backupData = await apiCallWithRetry(`/api/backup/users/${userId}`);

            return {
                source: 'backup',
                data: backupData
            };

        } catch (backupError) {
            console.error('Both APIs failed');

            // Return cached data if available
            const cached = localStorage.getItem(`user_${userId}`);
            if (cached) {
                return {
                    source: 'cache',
                    data: JSON.parse(cached)
                };
            }

            // All options failed
            throw new Error('Unable to load user data from any source');
        }
    }
}

// Async function with timeout
async function apiCallWithTimeout(url, timeoutMs = 5000) {
    // Create timeout promise
    const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Request timeout')), timeoutMs);
    });

    // Race between API call and timeout
    return Promise.race([
        fetch(url),
        timeoutPromise
    ]);
}

// Async function to handle multiple API calls in parallel
async function loadDashboardData(userId) {
    console.log('Loading dashboard data...');

    try {
        // Start all API calls at the same time
        const [userData, gamesData, friendsData] = await Promise.all([
            loadUserDataWithFallback(userId).catch(err => {
                console.error('User data failed:', err);
                return { source: 'error', data: null };
            }),
            apiCallWithRetry(`/api/users/${userId}/games`).catch(err => {
                console.error('Games data failed:', err);
                return [];
            }),
            apiCallWithRetry(`/api/users/${userId}/friends`).catch(err => {
                console.error('Friends data failed:', err);
                return [];
            })
        ]);

        return {
            user: userData,
            games: gamesData,
            friends: friendsData,
            loadedAt: new Date()
        };

    } catch (error) {
        console.error('Dashboard loading failed:', error);
        throw error;
    }
}

// Using advanced async patterns
async function initializeApp() {
    try {
        const dashboardData = await loadDashboardData('user123');

        console.log('Dashboard loaded from:', {
            user: dashboardData.user.source,
            games: dashboardData.games.length,
            friends: dashboardData.friends.length
        });

        // Store in app state
        return dashboardData;

    } catch (error) {
        console.error('App initialization failed:', error.message);

        // Show error UI or retry option
        return {
            error: true,
            message: error.message,
            canRetry: true
        };
    }
}
```

---

# 📚 PHASE 2: INTERMEDIATE CONCEPTS

## 5. Modules & Imports/Exports

**Why Important:** Your codebase uses ES6 modules (`import/export`) for organizing code into reusable pieces.

**Key Concepts:**
- `import` for bringing in code from other files
- `export` for making code available to other files
- Default exports vs named exports
- `require/module.exports` (older CommonJS syntax)

### Practice Exercise 5.1: API Module
```javascript
// Create an API module (like your api/client.js)

// apiClient.js
class ApiClient {
    constructor(baseURL = '/api') {
        this.baseURL = baseURL;
        this.token = null;
    }

    setToken(token) {
        this.token = token;
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        };

        if (this.token) {
            config.headers.Authorization = `Bearer ${this.token}`;
        }

        try {
            const response = await fetch(url, config);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('API request failed:', error);
            throw error;
        }
    }

    async get(endpoint) {
        return this.request(endpoint, { method: 'GET' });
    }

    async post(endpoint, data) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
}

// Export the class as default
export default ApiClient;

// Usage in another file:
// import ApiClient from './apiClient.js';
// const api = new ApiClient();
```

### Practice Exercise 5.2: Authentication Service
```javascript
// Create an auth service module

// authService.js
const STORAGE_KEYS = {
    TOKEN: 'token',
    USER: 'user'
};

class AuthService {
    constructor(apiClient) {
        this.api = apiClient;
    }

    async login(emailOrUsername, password) {
        try {
            const response = await this.api.post('/auth/login', {
                emailOrUsername,
                password
            });

            if (response.success) {
                this._saveAuthData(response.data.token, response.data.user);
            }

            return response;
        } catch (error) {
            throw new Error('Login failed');
        }
    }

    async register(userData) {
        try {
            const response = await this.api.post('/auth/register', userData);

            if (response.success) {
                this._saveAuthData(response.data.token, response.data.user);
            }

            return response;
        } catch (error) {
            throw new Error('Registration failed');
        }
    }

    async getCurrentUser() {
        try {
            const token = this.getToken();
            if (!token) return null;

            const response = await this.api.get('/auth/me');
            return response.success ? response.data.user : null;
        } catch (error) {
            this.logout();
            return null;
        }
    }

    getToken() {
        return localStorage.getItem(STORAGE_KEYS.TOKEN);
    }

    getUser() {
        const userJson = localStorage.getItem(STORAGE_KEYS.USER);
        return userJson ? JSON.parse(userJson) : null;
    }

    isAuthenticated() {
        return !!this.getToken();
    }

    logout() {
        localStorage.removeItem(STORAGE_KEYS.TOKEN);
        localStorage.removeItem(STORAGE_KEYS.USER);
    }

    _saveAuthData(token, user) {
        localStorage.setItem(STORAGE_KEYS.TOKEN, token);
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
        this.api.setToken(token);
    }
}

// Export as default
export default AuthService;

// Named exports for constants
export { STORAGE_KEYS };

// Usage:
// import AuthService, { STORAGE_KEYS } from './authService.js';
// const auth = new AuthService(apiClient);
```

### Practice Exercise 5.3: Game Utilities
```javascript
// Create utility functions for games

// gameUtils.js

// Calculate score based on correct/incorrect answers
export function calculateScore(correctAnswers, totalQuestions) {
    if (totalQuestions === 0) return 0;
    return Math.round((correctAnswers / totalQuestions) * 100);
}

// Format time in MM:SS format
export function formatTime(milliseconds) {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

// Check if game session is still active
export function isSessionActive(session) {
    const now = new Date();
    const startTime = new Date(session.startTime);
    const maxDuration = 2 * 60 * 60 * 1000; // 2 hours

    return (now - startTime) < maxDuration && session.status === 'active';
}

// Generate random daily double positions
export function generateDailyDoubles(totalQuestions, count = 3) {
    const positions = new Set();

    while (positions.size < count) {
        // Avoid first and last 3 questions
        const position = Math.floor(Math.random() * (totalQuestions - 6)) + 3;
        positions.add(position);
    }

    return Array.from(positions);
}

// Validate question data
export function validateQuestion(question) {
    const errors = [];

    if (!question.clueText?.trim()) {
        errors.push('Question text is required');
    }

    if (!question.answer?.trim()) {
        errors.push('Answer is required');
    }

    if (!question.pointValue || question.pointValue <= 0) {
        errors.push('Valid point value is required');
    }

    if (!question.categoryId) {
        errors.push('Category is required');
    }

    return {
        isValid: errors.length === 0,
        errors
    };
}

// Shuffle array (Fisher-Yates algorithm)
export function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// Group questions by category
export function groupQuestionsByCategory(questions) {
    return questions.reduce((groups, question) => {
        const categoryId = question.categoryId;
        if (!groups[categoryId]) {
            groups[categoryId] = [];
        }
        groups[categoryId].push(question);
        return groups;
    }, {});
}

// Default export with all utilities
export default {
    calculateScore,
    formatTime,
    isSessionActive,
    generateDailyDoubles,
    validateQuestion,
    shuffleArray,
    groupQuestionsByCategory
};

// Usage:
// import { calculateScore, formatTime } from './gameUtils.js';
// import gameUtils from './gameUtils.js';
```

### Practice Exercise 5.4: Validation Module
```javascript
// Create a validation module

// validators.js

// Email validation regex
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Username validation (alphanumeric, underscore, 3-20 chars)
const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,20}$;

// Password strength requirements
const PASSWORD_RULES = {
    minLength: 6,
    requireUppercase: false,
    requireLowercase: false,
    requireNumbers: false,
    requireSpecialChars: false
};

export function validateEmail(email) {
    if (!email || typeof email !== 'string') {
        return { isValid: false, error: 'Email is required' };
    }

    const trimmed = email.trim();
    if (trimmed.length === 0) {
        return { isValid: false, error: 'Email cannot be empty' };
    }

    if (!EMAIL_REGEX.test(trimmed)) {
        return { isValid: false, error: 'Invalid email format' };
    }

    return { isValid: true };
}

export function validateUsername(username) {
    if (!username || typeof username !== 'string') {
        return { isValid: false, error: 'Username is required' };
    }

    const trimmed = username.trim();
    if (trimmed.length === 0) {
        return { isValid: false, error: 'Username cannot be empty' };
    }

    if (!USERNAME_REGEX.test(trimmed)) {
        return {
            isValid: false,
            error: 'Username must be 3-20 characters, letters, numbers, and underscores only'
        };
    }

    return { isValid: true };
}

export function validatePassword(password) {
    if (!password || typeof password !== 'string') {
        return { isValid: false, error: 'Password is required' };
    }

    if (password.length < PASSWORD_RULES.minLength) {
        return {
            isValid: false,
            error: `Password must be at least ${PASSWORD_RULES.minLength} characters`
        };
    }

    // Check for required character types
    if (PASSWORD_RULES.requireUppercase && !/[A-Z]/.test(password)) {
        return { isValid: false, error: 'Password must contain uppercase letter' };
    }

    if (PASSWORD_RULES.requireLowercase && !/[a-z]/.test(password)) {
        return { isValid: false, error: 'Password must contain lowercase letter' };
    }

    if (PASSWORD_RULES.requireNumbers && !/\d/.test(password)) {
        return { isValid: false, error: 'Password must contain number' };
    }

    if (PASSWORD_RULES.requireSpecialChars && !/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
        return { isValid: false, error: 'Password must contain special character' };
    }

    return { isValid: true };
}

export function validateGameTitle(title) {
    if (!title || typeof title !== 'string') {
        return { isValid: false, error: 'Game title is required' };
    }

    const trimmed = title.trim();
    if (trimmed.length === 0) {
        return { isValid: false, error: 'Game title cannot be empty' };
    }

    if (trimmed.length > 100) {
        return { isValid: false, error: 'Game title must be less than 100 characters' };
    }

    return { isValid: true };
}

export function validateQuestionData(question) {
    const errors = [];

    if (!question.clueText?.trim()) {
        errors.push('Question text is required');
    } else if (question.clueText.length > 500) {
        errors.push('Question text must be less than 500 characters');
    }

    if (!question.answer?.trim()) {
        errors.push('Answer is required');
    } else if (question.answer.length > 200) {
        errors.push('Answer must be less than 200 characters');
    }

    if (!question.pointValue || typeof question.pointValue !== 'number') {
        errors.push('Point value is required');
    } else if (question.pointValue <= 0) {
        errors.push('Point value must be positive');
    } else if (question.pointValue > 10000) {
        errors.push('Point value cannot exceed 10,000');
    }

    return {
        isValid: errors.length === 0,
        errors
    };
}

// Combined validation for user registration
export function validateRegistration(email, username, password) {
    const emailValidation = validateEmail(email);
    const usernameValidation = validateUsername(username);
    const passwordValidation = validatePassword(password);

    const allValid = emailValidation.isValid &&
                    usernameValidation.isValid &&
                    passwordValidation.isValid;

    const errors = [];
    if (!emailValidation.isValid) errors.push(emailValidation.error);
    if (!usernameValidation.isValid) errors.push(usernameValidation.error);
    if (!passwordValidation.isValid) errors.push(passwordValidation.error);

    return {
        isValid: allValid,
        errors
    };
}

// Export validation rules for configuration
export { PASSWORD_RULES };

// Usage:
// import { validateEmail, validateRegistration } from './validators.js';
```

### Practice Exercise 5.5: Configuration Module
```javascript
// Create a configuration module

// config.js

// Environment-based configuration
const isProduction = process.env.NODE_ENV === 'production';
const isDevelopment = process.env.NODE_ENV === 'development';
const isTest = process.env.NODE_ENV === 'test';

// API configuration
const API_CONFIG = {
    BASE_URL: isProduction
        ? 'https://api.jeopardy-game.com'
        : 'http://localhost:3001',

    TIMEOUT: isProduction ? 10000 : 30000, // Longer timeout in dev for debugging

    RETRY_ATTEMPTS: isProduction ? 3 : 1,

    ENDPOINTS: {
        AUTH: '/api/auth',
        USERS: '/api/users',
        GAMES: '/api/games',
        SESSIONS: '/api/sessions',
        FRIENDS: '/api/friends'
    }
};

// Database configuration
const DB_CONFIG = {
    PROVIDER: process.env.DB_PROVIDER || 'sqlite',

    URL: process.env.DATABASE_URL || 'file:./dev.db',

    CONNECTION_LIMIT: isProduction ? 10 : 5,

    LOG_QUERIES: isDevelopment,

    SYNC: isDevelopment // Auto-sync schema in development
};

// Authentication configuration
const AUTH_CONFIG = {
    JWT_SECRET: process.env.JWT_SECRET || 'dev-secret-key-change-in-production',

    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',

    BCRYPT_ROUNDS: isProduction ? 12 : 8, // Faster hashing in dev

    REFRESH_TOKEN_EXPIRES_IN: '30d',

    PASSWORD_RESET_EXPIRES_IN: 60 * 60 * 1000, // 1 hour in milliseconds

    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,

    GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET
};

// Game configuration
const GAME_CONFIG = {
    MAX_PLAYERS: 6,

    MAX_CATEGORIES: 6,

    QUESTIONS_PER_CATEGORY: 5,

    DEFAULT_TIME_LIMIT: 30, // seconds

    DAILY_DOUBLE_COUNT: 3,

    POINT_VALUES: [200, 400, 600, 800, 1000],

    SESSION_TIMEOUT: 2 * 60 * 60 * 1000, // 2 hours

    ALLOW_SKIP: true,

    SHOW_ANSWERS_IMMEDIATELY: false
};

// UI configuration
const UI_CONFIG = {
    THEME: {
        PRIMARY_COLOR: '#FFD700', // Gold
        SECONDARY_COLOR: '#1a1a2e', // Dark blue
        ACCENT_COLOR: '#FF6B6B' // Red
    },

    ANIMATION_DURATION: isProduction ? 200 : 500, // Faster in prod

    DEBOUNCE_DELAY: 300, // ms for search/autosave

    PAGINATION: {
        DEFAULT_PAGE_SIZE: 20,
        MAX_PAGE_SIZE: 100
    },

    NOTIFICATION_DURATION: 4000 // ms
};

// Feature flags (for gradual rollouts)
const FEATURES = {
    GOOGLE_AUTH: !!AUTH_CONFIG.GOOGLE_CLIENT_ID,
    FRIEND_SYSTEM: true,
    PUBLIC_GAMES: true,
    GAME_SHARING: true,
    DAILY_DOUBLES: true,
    REAL_TIME_SESSIONS: false, // Coming soon
    MOBILE_APP: false // Future feature
};

// Export configuration object
const CONFIG = {
    IS_PRODUCTION: isProduction,
    IS_DEVELOPMENT: isDevelopment,
    IS_TEST: isTest,

    API: API_CONFIG,
    DB: DB_CONFIG,
    AUTH: AUTH_CONFIG,
    GAME: GAME_CONFIG,
    UI: UI_CONFIG,
    FEATURES: FEATURES
};

// Freeze configuration to prevent accidental changes
Object.freeze(CONFIG);
Object.freeze(CONFIG.API);
Object.freeze(CONFIG.DB);
Object.freeze(CONFIG.AUTH);
Object.freeze(CONFIG.GAME);
Object.freeze(CONFIG.UI);
Object.freeze(CONFIG.FEATURES);

export default CONFIG;

// Named exports for convenience
export {
    API_CONFIG,
    DB_CONFIG,
    AUTH_CONFIG,
    GAME_CONFIG,
    UI_CONFIG,
    FEATURES
};

// Helper functions
export function getApiUrl(endpoint) {
    return `${API_CONFIG.BASE_URL}${endpoint}`;
}

export function isFeatureEnabled(featureName) {
    return FEATURES[featureName] === true;
}

export function getGamePointValues() {
    return [...GAME_CONFIG.POINT_VALUES];
}

// Usage:
// import CONFIG from './config.js';
// import { getApiUrl, isFeatureEnabled } from './config.js';
```

---

## Exercises against the real code

Do these after sections 1–5. Each one starts from a real file. Run the commands from the `Jeopardy-Game/` folder; the `node -e` checks need nothing installed, because the files they load have no dependencies.

### R1. Errors that carry their own status code (classes, `instanceof`, middleware)

**Goal:** `gameController.deleteGame` turns a service error into a 403 by checking `error.message.includes('owner')`. If someone rewords the message, that silently becomes a 500. Write a `class HttpError extends Error` whose constructor takes `(statusCode, message)`, and show that `backend/src/middleware/errorHandler.js` already respects it — it has an `if (err.statusCode)` branch.

**Hints:** call `super(message)` before you set `this.statusCode`. Read `errorHandler.js` top to bottom first: which branch wins if an error has both a Prisma `code` and a `statusCode`?

**Check:** this prints `403 Only the owner can delete games`:

```bash
node -e "const h=require('./backend/src/middleware/errorHandler'); console.error=()=>{}; const res={status(c){this.c=c;return this},json(b){console.log(this.c,b.error)}}; h(Object.assign(new Error('Only the owner can delete games'),{statusCode:403}),{},res)"
```

Replace `Object.assign(...)` with `new HttpError(403, 'Only the owner can delete games')` (paste your class in front of it inside the quotes) and you should get the same line. Remove the status code and it prints `500`.

### R2. Usernames from display names (strings, regex, loops, `Set`)

**Goal:** `generateUniqueUsername` in `backend/src/services/authService.js` lowercases a name, strips everything except `a-z0-9`, then adds `1`, `2`, … until the name is free. Rewrite it as a pure function `makeUsername(baseName, takenSet)` that does not touch the database.

**Hints:** the original builds the regex `/[^a-z0-9]/g`. Feed it a name written only in non-Latin characters and look at what comes back.

**Check:** run the original sanitizing step:

```bash
node -e "const s=b=>b.toLowerCase().replace(/[^a-z0-9]/g,''); console.log(JSON.stringify([s('John Doe'),s('José!'),s('李雷')]))"
```

It prints `["johndoe","jos",""]`. Your version must return `johndoe1` when `johndoe` is already taken, and must not return an empty string for `李雷`. Pick a fallback such as `player`, and write one sentence explaining why the empty string is a bug.

### R3. A check-then-insert race (async/await, transactions)

**Goal:** read `submitAnswer` in `backend/src/services/sessionService.js`. It calls `findFirst` to see whether the question was already answered, then creates an `AnswerAttempt` and updates the score in a `$transaction`. Write down an interleaving of two simultaneous requests for the same question that awards points twice. Then propose a fix that the database enforces.

**Hints:** the `$transaction` only wraps the two writes, not the earlier `findFirst`. Look at what `schema.prisma` declares as unique on `Question` (`@@unique([categoryId, pointValue])`) and what it declares on `AnswerAttempt` (nothing).

**Check:** your fix adds `@@unique([sessionId, questionId])` to `AnswerAttempt`, so the second insert fails with Prisma error `P2002`. Confirm what the client would see:

```bash
node -e "const h=require('./backend/src/middleware/errorHandler'); console.error=()=>{}; const res={status(c){this.c=c;return this},json(b){console.log(this.c,b.error)}}; h({code:'P2002',meta:{target:['sessionId','questionId']}},{},res)"
```

It prints `409 A record with this value already exists`. Stretch: `submitAnswer` also never checks that `playerId` and `questionId` belong to this session's game. Say what a caller could do with that.

### R4. A redirect that loses its parameter (React Router)

**Goal:** `frontend/src/App.jsx` has `<Route path="manage/:gameId" element={<Navigate to="/games/:gameId/edit" replace />} />`. `Navigate` does not fill in `:gameId`, so the user lands on the literal URL `/games/:gameId/edit`. Write a small `RedirectToEditor` component that reads the parameter with `useParams()` and redirects to the real ID.

**Hints:** a component is a function, so it can call the hook and then `return <Navigate to={...} replace />`.

**Check:** with the backend and frontend running (README "Getting Started") and logged in as `alice@example.com` / `password123`, open a game from "My Games" and copy its ID from the `/games/<id>/edit` URL. Visit `http://localhost:5173/manage/<id>`: before your fix the address bar shows `/games/:gameId/edit`; after it, it shows `/games/<id>/edit` and the editor loads that game.
