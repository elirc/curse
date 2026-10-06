# Jeopardy! Web Game

A full-stack Jeopardy game web application with user accounts, friends system, game sharing, and real-time gameplay.

## 🎮 Features

- **User Accounts** - Register with email/password (the "Google" button is a demo stub — see [Known gaps](#known-gaps))
- **Friends System** - Add friends, accept/decline requests, share games
- **Game Sharing** - Share games with friends (view-only or collaborative editing)
- **Public Games** - Make games publicly available for anyone to play
- **Grid-Based Editor** - Intuitive click-to-select interface for creating games
- **Same-screen Gameplay** - One host device, multiple players, server-side score tracking
- **Responsive Design** - Works on desktop, tablet, and mobile

## 🏗️ Tech Stack

### Backend
- **Node.js** with Express.js
- **SQLite** database (file `backend/prisma/dev.db`, set in `schema.prisma`)
- **Prisma** ORM
- **JWT** authentication
- **bcryptjs** for password hashing

### Frontend
- **React 18** with Vite
- **React Router** for navigation
- **Axios** for API calls
- **Context API** for state management

## 📁 Project Structure

```
jeopardy-game/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma    # Database schema
│   │   └── seed.js          # Sample data
│   ├── src/
│   │   ├── config/          # Database configuration
│   │   ├── controllers/     # Request handlers
│   │   ├── middleware/      # Auth & validation
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic
│   │   ├── utils/           # JWT & password utils
│   │   └── app.js           # Express app
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── api/             # API client & endpoints
    │   ├── components/      # React components
    │   ├── context/         # Auth & Game contexts
    │   ├── pages/           # Page components
    │   └── styles/          # Global styles
    ├── index.html
    └── package.json
```

## 🚀 Getting Started

### Prerequisites

- **Node.js 18+** installed
- **npm** package manager
- No database server: `backend/prisma/schema.prisma` uses `provider = "sqlite"` with a hard-coded `url = "file:./dev.db"`, so Prisma creates `backend/prisma/dev.db` for you. The `DATABASE_URL` in `.env.example` is a PostgreSQL leftover and is **not read**.

### Environment

Create `backend/.env` (copy `.env.example`) and add a JWT secret — `.env.example` does not include one, and without it `utils/jwt.js` silently falls back to a hard-coded default:

```env
PORT=3001
JWT_SECRET=pick-a-long-random-string
CORS_ORIGIN=http://localhost:5173
```

### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Generate Prisma client
npm run db:generate

# Create the SQLite tables from schema.prisma
npm run db:push
# (Not db:migrate: the committed migration in prisma/migrations/ was generated
#  for PostgreSQL — migration_lock.toml says provider = "postgresql" — so
#  `prisma migrate dev` refuses to run it against the SQLite schema.)

# (Optional) Seed with sample data
npm run db:seed

# Start development server
npm run dev
```

The API will be running at `http://localhost:3001`

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be running at `http://localhost:5173`

## 📡 API Endpoints

Mounted in `backend/src/app.js` under `/api/auth`, `/api/users`, `/api/friends`, `/api/games` and `/api/sessions`, plus `GET /api/health`. (`categoryRoutes.js`, `questionRoutes.js` and `playerRoutes.js` exist but are **never mounted**, so their URLs return 404.)

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login with email/username |
| POST | `/api/auth/google` | "Google" login — trusts the `googleId`/`email` in the request body (demo stub) |
| POST | `/api/auth/forgot-password` | Request password reset (dev: returns the token in the response) |
| POST | `/api/auth/reset-password` | Reset password |
| GET | `/api/auth/me` | Get current user |

### Users (all require auth)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/search` | Search users |
| PUT | `/api/users/me` | Update profile |
| PUT | `/api/users/me/password` | Change password |
| GET | `/api/users/:id` | Get a user |

### Friends (all require auth)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/friends` | List all friends |
| GET | `/api/friends/requests` | Get pending requests |
| POST | `/api/friends/request/:userId` | Send friend request |
| POST | `/api/friends/accept/:requestId` | Accept request |
| POST | `/api/friends/decline/:requestId` | Decline request |
| DELETE | `/api/friends/:friendId` | Remove friend (also deletes shares both ways) |

### Games
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/games` | Get my games |
| GET | `/api/games/shared` | Get shared games |
| GET | `/api/games/public` | Get public games (no auth) |
| POST | `/api/games` | Create new game (with 6 empty categories) |
| GET | `/api/games/:id` | Get game details (optional auth) |
| PUT | `/api/games/:id` | Update game settings (owner only) |
| DELETE | `/api/games/:id` | Soft-delete game (`isActive = false`, owner only) |
| PUT | `/api/games/:gameId/categories/:categoryId` | Rename a category |
| POST | `/api/games/:gameId/categories/:categoryId/questions` | Create or update the question in a cell |
| DELETE | `/api/games/:gameId/questions/:questionId` | Delete a question |
| GET / POST | `/api/games/:gameId/shares` | List / add shares (friends only) |
| PUT | `/api/games/:gameId/shares/:shareId` | Change view/edit permission |

### Sessions (Gameplay — optional auth, no host check)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/sessions` | Create session |
| GET | `/api/sessions/:id` | Get session state |
| POST | `/api/sessions/:id/players` | Add player |
| DELETE | `/api/sessions/:id/players/:playerId` | Remove player |
| PUT | `/api/sessions/:id/start` | Start game |
| POST | `/api/sessions/:id/answer` | Submit answer |
| POST | `/api/sessions/:id/skip` | Skip a question |
| PUT | `/api/sessions/:id/score` | Adjust a score manually |
| PUT | `/api/sessions/:id/end` | End game |

## 👤 Demo Accounts

After running `npm run db:seed`:

| Email | Username | Password |
|-------|----------|----------|
| alice@example.com | alice | password123 |
| bob@example.com | bob | password123 |
| charlie@example.com | charlie | password123 |

- Alice and Bob are friends
- Charlie has sent Alice a friend request
- Alice owns "Science Trivia Night" (public) and "World History Challenge" (private, shared view-only with Bob)
- Bob owns "Pop Culture Showdown" (public, shared with Alice as an editor)

## 🎨 Design

The application features a classic Jeopardy-inspired design:
- Deep blue color scheme
- Gold accents
- Serif typography for clues
- Sans-serif for UI elements
- Smooth animations and transitions

## 🛠️ Development Scripts

### Backend
```bash
npm run dev          # Start with hot reload
npm run start        # Start production server
npm run db:studio    # Open Prisma Studio
npm run db:push      # Sync schema.prisma to the SQLite file (use this, not db:migrate)
npm run db:seed      # Seed database
npm run db:reset     # prisma migrate reset — hits the same PostgreSQL-migration mismatch; to start over, delete prisma/dev.db and run db:push + db:seed
```

### Frontend
```bash
npm run dev          # Start dev server
npm run build        # Build for production
npm run preview      # Preview production build
```

## Known gaps

Verified against the code on 2026-10-06. These are worth knowing before you demo the app, and several are good practice tickets (see the exercises at the end of `JAVASCRIPT_MASTERY_GUIDE.md`):

- **No automated tests.** `jest` and `supertest` are installed and `npm test` exists, but there are no test files.
- **`/api/auth/google` is not real OAuth.** It accepts any `googleId` + `email` in the body and, if that email already belongs to a user, links it and returns a token for that user (`authService.googleAuth`). `LoginPage.jsx` sends mock data.
- **`/api/auth/forgot-password` returns the reset token** in the JSON response ("token returned for dev") — anyone who knows an email can reset that password.
- **Sessions have no access control.** `sessionRoutes.js` uses `optionalAuth` and `sessionService.createSession` only checks that the game exists and is active, so anyone with a game ID — including a private game's — can create a session and receive every clue and answer.
- **Joi validation is not wired up.** `utils/validationSchemas.js` defines schemas, but the only `validate(...)` call is in the unmounted `categoryRoutes.js`; controllers do hand-written checks instead.
- **`/manage/:gameId` redirect is broken.** `App.jsx` renders `<Navigate to="/games/:gameId/edit" />`, which navigates to the literal path `:gameId`.
- **Requiring `src/app.js` starts the server** (`app.listen` runs at import), so tests cannot import the app without opening port 3001.
- **No rate limiting, refresh tokens or code splitting**, despite older docs mentioning them. The JWT lives in `localStorage` and lasts 7 days (`JWT_EXPIRES_IN`).

## 📝 License

MIT License

---

*Built with ❤️ for trivia lovers everywhere*
