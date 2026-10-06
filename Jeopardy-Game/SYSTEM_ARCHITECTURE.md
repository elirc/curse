# Jeopardy Game System Architecture

*Checked against the code on 2026-10-06. Where earlier versions of this file described plans (PostgreSQL in production, rate limiting, refresh tokens, polling, Redis), those have been moved to "Not implemented" at the end.*

## Overview

A full-stack app for building Jeopardy boards, sharing them with friends, and playing them on one shared screen. A React SPA talks to an Express JSON API, which uses Prisma to read and write a SQLite file.

```
┌──────────────────┐  /api/* (Vite proxy)  ┌──────────────────┐   Prisma   ┌──────────────────┐
│ Frontend         │ ───────────────────►  │ Backend          │ ─────────► │ SQLite           │
│ React 18 + Vite  │ ◄───────────────────  │ Express 4        │ ◄───────── │ prisma/dev.db    │
│ localhost:5173   │   JSON + Bearer JWT   │ localhost:3001   │            │                  │
└──────────────────┘                       └──────────────────┘            └──────────────────┘
```

`frontend/vite.config.js` proxies `/api` to `http://localhost:3001`, and `frontend/src/api/client.js` uses `baseURL: '/api'`, so in development the browser only ever talks to port 5173.

## Frontend (React + Vite)

- **Routing:** `src/App.jsx` — one `<Layout>` route wrapping every page; `ProtectedRoute` guards pages that need a login.
- **State:** two contexts. `context/AuthContext.jsx` holds the user and JWT (persisted in `localStorage`); `context/GameContext.jsx` holds play state for `GameSetupPage` and `GameBoardPage`.
- **API layer:** `src/api/*.js` — one module per resource on top of the Axios instance in `client.js`. The request interceptor adds `Authorization: Bearer <token>`; the response interceptor unwraps `response.data`, and on a 401 clears storage and redirects to `/login`.
- **Editor:** `pages/GameEditorPage.jsx` — grid editor with a debounced auto-save (`AUTO_SAVE_DELAY = 1500` ms, timer in a `useRef`).
- **Play:** `pages/GameSetupPage.jsx` (create session, add players, start) → `pages/GameBoardPage.jsx` (board, `QuestionModal`, `ScorePanel`, `HostControlPanel`).
- `pages/GameManagementPage.jsx` is not routed and calls a `gameApi.getAll` that does not exist — dead code.

## Backend (Node + Express)

Request path: `app.js` → `cors` → `morgan('dev')` → body parsers → route file → (`requireAuth` / `optionalAuth`) → controller → service → Prisma. Unmatched URLs hit `notFoundHandler`; thrown errors reach `errorHandler`.

| Layer | Folder | Responsibility | Example |
|---|---|---|---|
| Routes | `src/routes/` | URL + method → controller, attach auth middleware | `gameRoutes.js` |
| Controllers | `src/controllers/` | Read `req`, call a service, pick a status code | `gameController.deleteGame` |
| Services | `src/services/` | Business rules and Prisma queries | `gameService.deleteGame` |
| Middleware | `src/middleware/` | `auth.js` (JWT → `req.user`), `errorHandler.js`, `notFoundHandler.js`, `validate.js` | |
| Utils | `src/utils/` | `jwt.js`, `password.js` (bcryptjs), `validationSchemas.js` (Joi) | |

Mounted route groups: `/api/auth`, `/api/users`, `/api/friends`, `/api/games` (with `/api/games/:gameId/shares` nested via `mergeParams`), `/api/sessions`, plus `GET /api/health`. `categoryRoutes.js`, `questionRoutes.js` and `playerRoutes.js` are never mounted.

**How errors become status codes.** `errorHandler.js` maps Prisma codes (`P2002` → 409, `P2025` → 404, `P2003` → 400), Joi errors → 400, and any error with a `statusCode` property → that code; everything else is a 500. Services throw plain `new Error('...')`, so controllers translate them by *matching the message text* — e.g. `gameController.deleteGame` returns 403 when `error.message.includes('owner')`.

**Authorization** lives in `shareService.checkAccess(gameId, userId)`, which returns flags such as `isOwner` and `canEdit`. Game settings and deletion are owner-only; categories and questions need `canEdit` (owner or a share with `canEdit = true`). Sharing requires friendship (`friendService.areFriends`), and removing a friend deletes shares in both directions.

## Data model (`backend/prisma/schema.prisma`)

All IDs are `cuid()` strings. Status fields are plain strings because the SQLite provider has no enums.

| Model | Key fields | Notes |
|---|---|---|
| `User` | email, username (both unique), `passwordHash?`, `googleId?` | `passwordHash` is null for "Google" users |
| `PasswordReset` | token (unique), expiresAt, usedAt | |
| `FriendRequest` | senderId, receiverId, status `"PENDING"`… | unique per (sender, receiver) |
| `Friendship` | userId, friendId | stored as **two rows**, one per direction |
| `Game` | title, ownerId, isPublic, isActive | delete = `isActive = false` |
| `GameShare` | gameId, userId, canEdit | unique per (game, user) |
| `Category` | gameId, name, displayOrder | new games get "Category 1"–"Category 6" |
| `Question` | categoryId, clueText, answer, pointValue, isDailyDouble | unique per (category, pointValue) — one clue per cell |
| `GameSession` | gameId, hostId?, status `"WAITING"`… | |
| `Player` | sessionId, name, score, color | players are names, not user accounts |
| `AnswerAttempt` | sessionId, playerId, questionId, isCorrect, pointsAwarded | |

## Data flows

**Login.** `POST /api/auth/login` → `authService.login` checks the bcrypt hash → `utils/jwt.generateToken` signs `{ id, email, username }` for 7 days → the frontend stores it in `localStorage` → `requireAuth` verifies it and reloads the user on every protected request.

**Editing a game.** `POST /api/games` creates the game and six categories → the editor renames categories with `PUT /api/games/:gameId/categories/:categoryId` and fills cells with `POST /api/games/:gameId/categories/:categoryId/questions` (an upsert keyed by the cell) → settings changes are auto-saved through `PUT /api/games/:id`.

**Sharing.** `POST /api/friends/request/:userId` → the receiver calls `POST /api/friends/accept/:requestId`, which creates both `Friendship` rows → the owner calls `POST /api/games/:gameId/shares` → the friend sees the game via `GET /api/games/shared`.

**Playing.** `POST /api/sessions` → `POST /api/sessions/:id/players` per player → `PUT /api/sessions/:id/start` → for each clue the host marks right or wrong with `POST /api/sessions/:id/answer` (or `/skip`) → `PUT /api/sessions/:id/end`. `submitAnswer` writes an `AnswerAttempt` and increments the player's score in one `prisma.$transaction`. Everything happens on one screen, so there is no polling or WebSocket.

## Security: what the code actually does

In place:
- Passwords hashed with bcryptjs; `passwordHash` is never returned by `requireAuth`.
- Prisma parameterizes every query, so there is no SQL string building.
- CORS limited to `CORS_ORIGIN` (default `http://localhost:5173`).
- Owner/editor checks on game, category and question writes (`shareService.checkAccess`).

Gaps (each one verified in the source):
- `POST /api/auth/google` trusts `googleId` and `email` from the request body and will link and log into an existing account with that email.
- `POST /api/auth/forgot-password` returns the reset token in the response.
- `utils/jwt.js` falls back to a hard-coded secret when `JWT_SECRET` is unset, and `.env.example` does not set it.
- Session routes use `optionalAuth` with no host or access check: anyone can create a session for any active game ID (receiving every answer), and change scores or end any session whose ID they know.
- `sessionService.submitAnswer` checks for an existing answer with `findFirst` and then inserts. There is no unique constraint on `(sessionId, questionId)`, so two simultaneous submissions can both pass the check. It also never verifies that the question or player belongs to this session.
- Joi schemas exist but are only applied in the unmounted `categoryRoutes.js`.

## Not implemented (mentioned in earlier docs)

PostgreSQL deployment, rate limiting, refresh tokens, httpOnly-cookie tokens, real Google OAuth (Passport), email sending, route-based code splitting, virtual scrolling, pagination (the public-games query is simply capped with `take: 50`), Redis, WebSockets, CI/CD, and automated tests (`jest`/`supertest` are installed, but there are no test files).

## Why these technologies

- **Express + Prisma + SQLite:** zero-setup local development — no database server, and `prisma db push` creates the tables. Moving to PostgreSQL means changing `provider`/`url` in `schema.prisma`, adding real enums if you want them, and generating fresh migrations.
- **JWT in an `Authorization` header:** keeps the API stateless and simple for a SPA. The trade-off is that a token in `localStorage` is readable by any script on the page, which is why the original plan wanted an httpOnly cookie.
- **React Context instead of a state library:** only two pieces of shared state (auth and the current game), so Redux-style tooling would be overhead.
