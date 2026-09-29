# Jeopardy Game System Architecture

## Overview
This is a full-stack web application that recreates the Jeopardy! game experience. Users can create custom games, share them with friends, and play in real-time multiplayer sessions. The app is built with modern web technologies and follows best practices for scalability and maintainability.

## High-Level Architecture

### 🏗️ Three-Tier Architecture
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Database      │
│   (React SPA)   │◄──►│   (Node.js API) │◄──►│   (SQLite)      │
│                 │    │                 │    │                 │
│ • User Interface│    │ • Business Logic│    │ • Data Storage │
│ • Game Playing  │    │ • Authentication │    │ • Relationships│
│ • Game Creation │    │ • Authorization  │    │ • Sessions     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Detailed Component Breakdown

### 🎨 Frontend Layer (React + Vite)

**Purpose:** Provides the user interface and handles user interactions
**Technology:** React 18, Vite, React Router, Axios

#### Key Components:

1. **Authentication System**
   - Login/Register forms
   - Password reset flow
   - Google OAuth integration
   - JWT token management

2. **Game Management**
   - Dashboard with user's games
   - Game editor (grid-based question creation)
   - Game library (owned, shared, public games)

3. **Game Playing**
   - Real-time multiplayer sessions
   - Question display with auto-reveal
   - Score tracking
   - Host controls

4. **Social Features**
   - Friend requests and management
   - Game sharing (view-only or collaborative editing)
   - Public game discovery

### 🔧 Backend Layer (Node.js + Express)

**Purpose:** Handles business logic, data processing, and API endpoints
**Technology:** Node.js, Express.js, Prisma ORM, JWT, bcrypt

#### Architecture Patterns:

1. **MVC Pattern (Model-View-Controller)**
   ```
   Routes → Controller → Service → Database
   ```

2. **Layered Architecture:**
   - **Routes:** Define API endpoints and HTTP methods
   - **Controllers:** Handle HTTP requests, validate input, return responses
   - **Services:** Contain business logic and data transformations
   - **Models:** Database schema and relationships (via Prisma)

3. **Middleware Pipeline:**
   ```
   Request → Auth Middleware → Validation → Controller → Response
   ```

#### Key Features:

1. **Authentication & Authorization**
   - JWT-based session management
   - Password hashing with bcrypt
   - Role-based access control

2. **Game Management**
   - CRUD operations for games, categories, questions
   - User ownership and sharing permissions
   - Public game visibility

3. **Real-time Sessions**
   - Game session state management
   - Player score tracking
   - Question progression

4. **Social Features**
   - Friend request system
   - Game sharing with permissions
   - User relationships

### 💾 Database Layer (SQLite + Prisma)

**Purpose:** Persistent data storage and relationships
**Technology:** SQLite (development), PostgreSQL (production), Prisma ORM

#### Core Entities:

1. **User Management:**
   ```
   User {
     id, username, email, passwordHash
     games (owned), friends, sharedGames
   }
   ```

2. **Game Structure:**
   ```
   Game {
     id, title, description, ownerId, isPublic
     categories[], sharePermissions[]
   }

   Category {
     id, name, gameId
     questions[]
   }

   Question {
     id, categoryId, clueText, answer, pointValue, isDailyDouble
   }
   ```

3. **Social Features:**
   ```
   Friendship {
     id, userId, friendId, status (pending/accepted)
   }

   GameShare {
     id, gameId, userId, permission (view/edit)
   }
   ```

4. **Game Sessions:**
   ```
   GameSession {
     id, gameId, status, currentRound
     players[], answers[]
   }

   Player {
     id, sessionId, userId, name, score, color
   }
   ```

## Data Flow Patterns

### 🔐 Authentication Flow
```
1. User submits login → Frontend validates → Sends to /api/auth/login
2. Backend validates credentials → Generates JWT → Returns token
3. Frontend stores token → Includes in all API requests
4. Backend middleware verifies token on protected routes
```

### 🎮 Game Creation Flow
```
1. User creates game → Frontend calls /api/games (POST)
2. Backend creates Game record with ownerId
3. User edits game → Auto-save debounces changes → Updates via API
4. User adds questions → Frontend calls /api/games/:id/questions (POST)
```

### 👥 Social Sharing Flow
```
1. User sends friend request → Frontend calls /api/friends/request
2. Friend accepts → Backend creates Friendship record
3. User shares game → Frontend calls /api/shares (POST)
4. Friend sees shared game → Listed in their Shared Games page
```

### 🎯 Game Playing Flow
```
1. Host starts session → Frontend calls /api/sessions (POST)
2. Players join → Backend adds Player records
3. Question clicked → Frontend calls /api/sessions/:id/question
4. Player answers → Frontend calls /api/sessions/:id/answer
5. Scores update → Real-time via API polling
```

## Security Considerations

### 🔒 Authentication Security
- **Password Hashing:** bcrypt with salt rounds
- **JWT Tokens:** Short expiration, refresh token pattern
- **HTTPS Only:** All production traffic encrypted

### 🛡️ API Security
- **Input Validation:** Joi schemas for all inputs
- **Rate Limiting:** Prevent brute force attacks
- **CORS:** Configured for frontend domain only
- **SQL Injection:** Prevented by Prisma ORM

### 🔐 Data Security
- **Password Storage:** Hashed, never stored in plain text
- **Personal Data:** Minimal collection, GDPR compliant
- **Access Control:** Row-level security via user ownership

## Performance Optimizations

### 🚀 Frontend Optimizations
- **Code Splitting:** Route-based lazy loading
- **Caching:** Browser caching for static assets
- **Debouncing:** Auto-save prevents excessive API calls
- **Virtual Scrolling:** For large game lists

### ⚡ Backend Optimizations
- **Database Indexing:** Optimized queries with Prisma
- **Connection Pooling:** Efficient database connections
- **Caching:** Redis for session data (future enhancement)
- **Pagination:** Large result sets paginated

### 📊 Database Optimizations
- **Normalized Schema:** Efficient relationships
- **Indexing:** Foreign keys and commonly queried fields
- **Constraints:** Data integrity at database level
- **Migrations:** Version-controlled schema changes

## Scalability Considerations

### 📈 Horizontal Scaling
- **Stateless Backend:** No server-side sessions
- **Database Sharding:** By user ID ranges (future)
- **CDN:** Static assets distributed globally
- **Load Balancing:** Multiple backend instances

### 🔄 Future Enhancements
- **WebSocket Integration:** Real-time multiplayer
- **Caching Layer:** Redis for frequently accessed data
- **Background Jobs:** Email notifications, data processing
- **Monitoring:** Application performance tracking

## Development Workflow

### 🛠️ Development Environment
- **Version Control:** Git with feature branches
- **Package Management:** npm for both frontend/backend
- **Database:** SQLite for development, easy setup
- **Testing:** Unit tests for critical functions

### 🚀 Deployment Pipeline
- **CI/CD:** Automated testing and deployment
- **Environment Config:** Separate configs for dev/staging/prod
- **Database Migrations:** Automated schema updates
- **Rollback Strategy:** Quick reversion capabilities

## Technology Choices Rationale

### Why React?
- **Component-Based:** Reusable UI components
- **Virtual DOM:** Efficient rendering
- **Large Ecosystem:** Rich library ecosystem
- **Modern Patterns:** Hooks, Context, modern JavaScript

### Why Node.js + Express?
- **JavaScript Everywhere:** Same language frontend/backend
- **NPM Ecosystem:** Largest package registry
- **Performance:** Non-blocking I/O, fast for APIs
- **Developer Experience:** Hot reloading, easy debugging

### Why Prisma + SQLite?
- **Type Safety:** Generated types prevent runtime errors
- **Database Agnostic:** Easy migration to PostgreSQL/MySQL
- **Developer Experience:** Auto-migrations, schema visualization
- **SQLite for Dev:** No setup required, file-based database

### Why JWT Authentication?
- **Stateless:** No server-side session storage needed
- **Scalable:** Works across multiple servers
- **Secure:** Can include expiration and claims
- **Standard:** Widely adopted industry standard

This architecture provides a solid foundation for a scalable, maintainable Jeopardy game application with room for future enhancements and real-world deployment.
