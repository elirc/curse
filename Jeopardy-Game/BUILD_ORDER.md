# Jeopardy Game - Development Build Order

> *Checked against the repo on 2026-10-06:* every file listed below exists under `backend/` or `frontend/`. The database is SQLite (`backend/prisma/schema.prisma`), not PostgreSQL; see [SYSTEM_ARCHITECTURE.md](SYSTEM_ARCHITECTURE.md) for how the finished app fits together and [README.md](README.md#known-gaps) for what is still missing.

## Why This Build Order Matters

Building software is like constructing a house - you need a solid foundation before adding the fancy features. This guide explains **why** we build each component in a specific order and **how** each piece depends on the previous ones.

## Phase 1: Foundation - Database & Basic API

### Step 1: Database Schema (Day 1)
**Why first?** Everything in your app needs to store data somewhere. Without a database, you can't save anything!

**What to build:**
- User accounts (login/register)
- Basic game structure (title, categories, questions)

**Why this order:**
1. Users need to exist before they can own games
2. Games need to exist before categories and questions

**Files to create:**
```
prisma/schema.prisma
├── User model (id, username, email, password)
├── Game model (id, title, ownerId)
├── Category model (id, name, gameId)
├── Question model (id, clueText, answer, pointValue, categoryId)
```

### Step 2: Basic Backend API (Day 2-3)
**Why next?** You need a way for the frontend to talk to the database.

**What to build:**
- User registration/login endpoints
- Basic game CRUD (Create, Read, Update, Delete)

**Why this order:**
1. Authentication first - users need to log in before creating games
2. Game creation before editing features

**Files to create:**
```
backend/src/
├── app.js (main server file)
├── routes/authRoutes.js (login/register)
├── controllers/authController.js
├── services/authService.js
├── routes/gameRoutes.js (game CRUD)
├── controllers/gameController.js
├── services/gameService.js
├── middleware/auth.js (protect routes)
├── utils/jwt.js (token handling)
└── utils/password.js (password hashing)
```

## Phase 2: Core Frontend - Basic UI

### Step 3: Authentication UI (Day 4)
**Why next?** Users need to be able to access the app before they can use any features.

**What to build:**
- Login page
- Register page
- Basic navigation

**Why this order:**
1. Users need accounts before they can create games
2. Login flow is simpler than game creation

**Files to create:**
```
frontend/src/
├── App.jsx (main routing)
├── context/AuthContext.jsx (user state management)
├── pages/auth/LoginPage.jsx
├── pages/auth/RegisterPage.jsx
├── components/layout/Header.jsx
└── api/authApi.js
```

### Step 4: Game Creation UI (Day 5-6)
**Why next?** The core feature - users need to create games.

**What to build:**
- Game editor (title input)
- Category creation
- Question addition (simple form, not grid yet)

**Why this order:**
1. Basic game creation before advanced editing
2. Text input is easier than drag-and-drop interfaces

**Files to create:**
```
frontend/src/
├── pages/GameEditorPage.jsx
├── api/gameApi.js
├── context/GameContext.jsx (game state)
└── components/layout/Layout.jsx
```

## Phase 3: Game Playing - Core Gameplay

### Step 5: Game Setup & Session Management (Day 7)
**Why next?** You need game sessions before players can play.

**What to build:**
- Game setup page (add players)
- Session creation in database
- Basic game board display

**Why this order:**
1. Sessions needed before gameplay
2. Player setup is simpler than question logic

**Files to create:**
```
backend/
├── GameSession, Player, AnswerAttempt models in schema.prisma
├── routes/sessionRoutes.js
├── controllers/sessionController.js
└── services/sessionService.js

frontend/
├── pages/GameSetupPage.jsx
├── pages/GameBoardPage.jsx
├── api/sessionApi.js
└── components/game/GameBoard.jsx
```

### Step 6: Question Display & Answering (Day 8-9)
**Why next?** The actual gameplay mechanics.

**What to build:**
- Question modal (shows clue, handles answers)
- Score tracking
- Question progression

**Why this order:**
1. Basic display before complex interactions
2. Single question flow before multiple rounds

**Files to create:**
```
frontend/src/
├── components/game/QuestionModal.jsx
├── components/game/ScorePanel.jsx
└── components/game/HostControlPanel.jsx
```

## Phase 4: Advanced Features - Polish & Social

### Step 7: Enhanced Game Editor (Day 10-11)
**Why next?** Advanced editing features that improve user experience.

**What to build:**
- Grid-based question placement
- Category editing
- Auto-save functionality

**Why this order:**
1. Basic editor works first
2. Auto-save prevents data loss
3. Grid interface is complex, needs solid foundation

### Step 8: Social Features (Day 12-14)
**Why next?** Social features make the app more engaging.

**What to build:**
- Friend system
- Game sharing
- Public games

**Why this order:**
1. Core gameplay works first
2. Friend requests before sharing
3. Sharing depends on friendship system

**Files to create:**
```
backend/
├── FriendRequest, Friendship, GameShare models
├── routes/friendRoutes.js & shareRoutes.js
├── controllers/friendController.js & shareController.js
└── services/friendService.js & shareService.js

frontend/
├── pages/FriendsPage.jsx
├── pages/MyGamesPage.jsx
├── pages/SharedGamesPage.jsx
├── api/friendApi.js & shareApi.js
└── components/game/GameCard.jsx
```

### Step 9: UI Polish & Mobile (Day 15-16)
**Why last?** Functionality first, then user experience.

**What to build:**
- Responsive design
- Loading states
- Error handling
- Animations

## Dependencies & Why Order Matters

### Database Dependencies
```
Users → Games (games need owners)
Games → Categories (categories belong to games)
Categories → Questions (questions belong to categories)
Games → Sessions (sessions are instances of games)
Sessions → Players (players join sessions)
Sessions → Answers (answers are given in sessions)
```

### API Dependencies
```
Authentication → Everything (most routes need login)
Game CRUD → Game Editing (need games before editing them)
Game Sessions → Game Playing (need sessions for gameplay)
Friend System → Game Sharing (need friends before sharing)
```

### Frontend Dependencies
```
Auth Context → Protected Routes (need user state for protection)
Game Context → Game Components (need game state for UI)
Basic Routes → Advanced Pages (simple pages before complex ones)
Game Board → Question Modal (board shows questions, modal handles them)
```

## Testing Strategy By Phase

> **Status (checked 2026-10-06):** none of these tests exist yet. `backend/package.json` has `jest` and `supertest` and an `npm test` script, but there are no test files, and `src/app.js` calls `app.listen` when it is required, so a supertest file would have to move that call (e.g. into a separate `server.js`) first. Treat this section as the plan.

### Phase 1 Testing
- **Unit Tests:** Individual functions (password hashing, JWT creation)
- **Integration Tests:** API endpoints work with database
- **Manual Tests:** Can create user, can create game via API

### Phase 2 Testing
- **UI Tests:** Forms submit correctly
- **E2E Tests:** User can register, login, create game
- **Manual Tests:** Basic user flow works end-to-end

### Phase 3 Testing
- **Game Logic Tests:** Scores calculate correctly
- **Session Tests:** Multiple players can join
- **Manual Tests:** Full game can be played

### Phase 4 Testing
- **Social Tests:** Friends can share games
- **Performance Tests:** Large games load quickly
- **Mobile Tests:** Works on phones and tablets

## Common Mistakes to Avoid

### 1. Building UI First
**Why it's tempting:** You can see progress quickly
**Why it's wrong:** UI without backend is just a mockup that doesn't work

### 2. Complex Features First
**Why it's tempting:** "Cool" features are fun to build
**Why it's wrong:** Simple features break, complex ones break more

### 3. No Database Design
**Why it's tempting:** "I'll figure it out as I go"
**Why it's wrong:** Changing database schema later is very painful

### 4. Skipping Authentication
**Why it's tempting:** "Everyone can use it without login"
**Why it's wrong:** Security, user accounts, data ownership all depend on auth

### 5. Building Everything at Once
**Why it's tempting:** "I know what I want"
**Why it's wrong:** Too many moving parts, hard to debug, easy to get lost

## Success Metrics by Phase

### Phase 1 (Foundation): ✅
- Users can register and login
- Users can create basic games with questions
- Data persists in database

### Phase 2 (Basic UI): ✅
- Users can access the app without coding knowledge
- Basic game creation works
- Navigation between pages works

### Phase 3 (Gameplay): ✅
- Users can play a complete game
- Scores are tracked correctly
- Multiple players can participate

### Phase 4 (Polish): ✅
- App feels professional and polished
- Social features work
- Mobile users can play

## Time Estimates & Reality Checks

### Why These Time Estimates?
- **Phase 1:** 3 days - Database work is methodical but time-consuming
- **Phase 2:** 4 days - UI development requires careful attention to detail
- **Phase 3:** 4 days - Game logic has many edge cases to handle
- **Phase 4:** 4 days - Polish takes longer than expected

### Reality Check Questions:
- Can you build a working login system in 1 day?
- Can you create a game editor in 2 days?
- Can you implement game sessions in 2 days?
- Can you add social features in 3 days?

If the answer to any is "no", then extend that phase or break it into smaller steps.

## Learning Benefits of This Order

### Phase 1: Learn Backend Fundamentals
- Database design and relationships
- API design patterns
- Authentication and security basics

### Phase 2: Learn Frontend Fundamentals
- React component patterns
- State management
- API integration

### Phase 3: Learn Complex State Management
- Real-time updates
- Multi-user interactions
- Game state machines

### Phase 4: Learn Advanced Patterns
- Social features and permissions
- Performance optimization
- User experience design

This build order ensures you learn fundamental concepts before tackling complex problems, building your confidence and skills progressively.
