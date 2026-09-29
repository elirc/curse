# Jeopardy! Web Game

A full-stack Jeopardy game web application with user accounts, friends system, game sharing, and real-time gameplay.

## 🎮 Features

- **User Accounts** - Register with email/password or Google OAuth
- **Friends System** - Add friends, accept/decline requests, share games
- **Game Sharing** - Share games with friends (view-only or collaborative editing)
- **Public Games** - Make games publicly available for anyone to play
- **Grid-Based Editor** - Intuitive click-to-select interface for creating games
- **Real-time Gameplay** - Same-screen multiplayer with score tracking
- **Responsive Design** - Works on desktop, tablet, and mobile

## 🏗️ Tech Stack

### Backend
- **Node.js** with Express.js
- **PostgreSQL** database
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
- **PostgreSQL** database running
- **npm** or **yarn** package manager

### Database Setup

1. Create a PostgreSQL database:
   ```sql
   CREATE DATABASE jeopardy_db;
   ```

2. Create a `.env` file in the `backend` folder:
   ```env
   DATABASE_URL="postgresql://username:password@localhost:5432/jeopardy_db"
   PORT=3001
   JWT_SECRET=your-super-secret-jwt-key-change-this
   CORS_ORIGIN=http://localhost:5173
   ```

### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Generate Prisma client
npm run db:generate

# Run database migrations
npm run db:migrate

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

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login with email/username |
| POST | `/api/auth/google` | Google OAuth login |
| POST | `/api/auth/forgot-password` | Request password reset |
| POST | `/api/auth/reset-password` | Reset password |
| GET | `/api/auth/me` | Get current user |

### Friends
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/friends` | List all friends |
| GET | `/api/friends/requests` | Get pending requests |
| POST | `/api/friends/request/:userId` | Send friend request |
| POST | `/api/friends/accept/:requestId` | Accept request |
| DELETE | `/api/friends/:friendId` | Remove friend |

### Games
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/games` | Get my games |
| GET | `/api/games/shared` | Get shared games |
| GET | `/api/games/public` | Get public games |
| POST | `/api/games` | Create new game |
| GET | `/api/games/:id` | Get game details |
| PUT | `/api/games/:id` | Update game |
| DELETE | `/api/games/:id` | Delete game |

### Sessions (Gameplay)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/sessions` | Create session |
| GET | `/api/sessions/:id` | Get session state |
| POST | `/api/sessions/:id/players` | Add player |
| PUT | `/api/sessions/:id/start` | Start game |
| POST | `/api/sessions/:id/answer` | Submit answer |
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
- Alice has created games shared with Bob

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
npm run db:migrate   # Run migrations
npm run db:seed      # Seed database
npm run db:reset     # Reset database
```

### Frontend
```bash
npm run dev          # Start dev server
npm run build        # Build for production
npm run preview      # Preview production build
```

## 📝 License

MIT License

---

*Built with ❤️ for trivia lovers everywhere*
