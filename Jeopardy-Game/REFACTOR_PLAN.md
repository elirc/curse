# Jeopardy Game - Refactoring & Feature Plan

> **Status note (checked against the code 2026-10-06).** This is the January 2026 plan, kept as written below; the unchecked boxes were never updated. What actually shipped:
>
> | Plan | Reality in the repo |
> |---|---|
> | PostgreSQL + Prisma enums | SQLite (`schema.prisma`), status fields are plain strings; the one committed migration is a stale PostgreSQL one |
> | `Session` / `AnsweredQuestion` models | `GameSession`, `Player`, `AnswerAttempt` |
> | `Category.order` with `@@unique([gameId, order])` | `Category.displayOrder`, no unique constraint |
> | `Question.question` | `Question.clueText` |
> | Passport.js Google OAuth (`GET /google`, `/google/callback`) | `POST /api/auth/google` that trusts the request body; the frontend sends mock data |
> | Reset email via nodemailer | Reset token logged and returned in the response; no `emailService.js`/`passport.js`/`email.js` |
> | JWT in an httpOnly cookie | JWT in `localStorage`, sent as a Bearer header |
> | Category and question routes under `/api/games/:gameId/categories` and `/questions` | Implemented as `PUT /api/games/:gameId/categories/:categoryId`, `POST /api/games/:gameId/categories/:categoryId/questions`, `DELETE /api/games/:gameId/questions/:questionId`; the separate `categoryRoutes.js`/`questionRoutes.js` are unmounted |
> | Sharing at `/api/games/:gameId/share` | `/api/games/:gameId/shares` |
> | `/logout` endpoint | Not implemented (logout just clears `localStorage`) |
> | Frontend `hooks/`, `components/editor/`, `share/`, `friends/`, `ToastContext` | Not created; the editor grid and share UI live inside `pages/GameEditorPage.jsx` |
> | "Basic automated tests" | None |
>
> Implemented as planned: two-way friend requests, unfriend deleting shares both ways (`friendService.removeFriend`), owner-only settings/delete and `canEdit` for content (`shareService.checkAccess`), six default categories on create, public games, same-screen play. The [authorization matrix](#-authorization-matrix) holds for games, categories and questions — **not** for sessions, which have no access checks (see [SYSTEM_ARCHITECTURE.md](SYSTEM_ARCHITECTURE.md#security-what-the-code-actually-does)).

## 📋 Requirements Summary

### Authentication
- ✅ Username/password registration & login
- ✅ Google OAuth social login
- ✅ Forgot password flow (email reset link)
- ❌ Email verification NOT required

### Friend System
- ✅ Two-way friend requests (Request → Accept/Decline)
- ✅ Friends only see games you explicitly share
- ✅ Remove friend → removes their access to your shared games
- ❌ Cannot revoke individual game access (only via unfriend)

### Game Sharing
- ✅ **View-only mode**: Friends can see/play but not edit
- ✅ **Collaborative mode**: Multiple users can edit same game
- ✅ Public games: Discoverable by anyone

### Game Editor
- ✅ Rename categories anytime during creation
- ✅ Click-to-select cell placement (not drag-drop)
- ✅ Click filled cells to edit/delete existing questions
- ✅ One question at a time flow
- ✅ Mobile-friendly responsive design

### Gameplay
- ✅ Same-screen multiplayer (host device)

### Tech Stack
- **Auth**: JWT + Passport.js (Google OAuth)
- **Database**: PostgreSQL + Prisma (existing)
- **Frontend**: React 18 + Vite (existing)
- **Backend**: Node.js + Express (existing)

---

## 🗄️ Phase 1: Database Schema Refactor

### New Tables

```prisma
// prisma/schema.prisma

model User {
  id              String    @id @default(cuid())
  email           String    @unique
  username        String    @unique
  passwordHash    String?   // null for OAuth-only users
  googleId        String?   @unique
  avatarUrl       String?
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt

  // Relations
  ownedGames      Game[]
  gameShares      GameShare[]
  sentRequests    FriendRequest[] @relation("SentRequests")
  receivedRequests FriendRequest[] @relation("ReceivedRequests")
  friends         Friendship[] @relation("UserFriends")
  friendOf        Friendship[] @relation("FriendOf")
  passwordResets  PasswordReset[]
  sessions        Session[]       // For game sessions as player
}

model PasswordReset {
  id        String   @id @default(cuid())
  token     String   @unique
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  expiresAt DateTime
  usedAt    DateTime?
  createdAt DateTime @default(now())
}

model FriendRequest {
  id         String   @id @default(cuid())
  senderId   String
  receiverId String
  status     FriendRequestStatus @default(PENDING)
  sender     User     @relation("SentRequests", fields: [senderId], references: [id], onDelete: Cascade)
  receiver   User     @relation("ReceivedRequests", fields: [receiverId], references: [id], onDelete: Cascade)
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  @@unique([senderId, receiverId])
}

enum FriendRequestStatus {
  PENDING
  ACCEPTED
  DECLINED
}

model Friendship {
  id        String   @id @default(cuid())
  userId    String
  friendId  String
  user      User     @relation("UserFriends", fields: [userId], references: [id], onDelete: Cascade)
  friend    User     @relation("FriendOf", fields: [friendId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now())

  @@unique([userId, friendId])
}

model Game {
  id          String   @id @default(cuid())
  title       String
  description String?
  ownerId     String
  owner       User     @relation(fields: [ownerId], references: [id], onDelete: Cascade)
  isPublic    Boolean  @default(false)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  // Relations
  categories  Category[]
  shares      GameShare[]
  sessions    Session[]
}

model GameShare {
  id        String    @id @default(cuid())
  gameId    String
  userId    String
  canEdit   Boolean   @default(false)  // false = view-only, true = collaborative
  game      Game      @relation(fields: [gameId], references: [id], onDelete: Cascade)
  user      User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  createdAt DateTime  @default(now())

  @@unique([gameId, userId])
}

model Category {
  id        String     @id @default(cuid())
  name      String
  order     Int        // 0-5 for position
  gameId    String
  game      Game       @relation(fields: [gameId], references: [id], onDelete: Cascade)
  questions Question[]

  @@unique([gameId, order])
}

model Question {
  id          String   @id @default(cuid())
  question    String
  answer      String
  pointValue  Int      // 200, 400, 600, 800, 1000
  isDailyDouble Boolean @default(false)
  categoryId  String
  category    Category @relation(fields: [categoryId], references: [id], onDelete: Cascade)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@unique([categoryId, pointValue])
}

model Session {
  id            String   @id @default(cuid())
  gameId        String
  game          Game     @relation(fields: [gameId], references: [id])
  hostId        String?
  host          User?    @relation(fields: [hostId], references: [id])
  status        SessionStatus @default(SETUP)
  currentQuestion String?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  players       Player[]
  answeredQuestions AnsweredQuestion[]
}

enum SessionStatus {
  SETUP
  IN_PROGRESS
  COMPLETED
}

model Player {
  id        String   @id @default(cuid())
  name      String
  score     Int      @default(0)
  sessionId String
  session   Session  @relation(fields: [sessionId], references: [id], onDelete: Cascade)
  color     String?  // For UI differentiation
}

model AnsweredQuestion {
  id         String  @id @default(cuid())
  sessionId  String
  questionId String
  session    Session @relation(fields: [sessionId], references: [id], onDelete: Cascade)
}
```

---

## 🔧 Phase 2: Backend Architecture

### Directory Structure (Refactored)

```
backend/
├── prisma/
│   ├── schema.prisma          # Updated schema
│   ├── migrations/
│   └── seed.js
├── src/
│   ├── app.js                 # Express app entry
│   ├── config/
│   │   ├── database.js
│   │   ├── passport.js        # NEW: Passport config (Google OAuth)
│   │   └── email.js           # NEW: Email config (password reset)
│   ├── middleware/
│   │   ├── auth.js            # NEW: JWT verification
│   │   ├── errorHandler.js
│   │   ├── notFoundHandler.js
│   │   └── validate.js
│   ├── controllers/
│   │   ├── authController.js       # NEW
│   │   ├── userController.js       # NEW
│   │   ├── friendController.js     # NEW
│   │   ├── gameController.js       # REFACTOR
│   │   ├── categoryController.js   # REFACTOR
│   │   ├── questionController.js   # REFACTOR
│   │   ├── shareController.js      # NEW
│   │   └── sessionController.js    # REFACTOR
│   ├── services/
│   │   ├── authService.js          # NEW
│   │   ├── userService.js          # NEW
│   │   ├── friendService.js        # NEW
│   │   ├── gameService.js          # REFACTOR
│   │   ├── categoryService.js
│   │   ├── questionService.js
│   │   ├── shareService.js         # NEW
│   │   ├── emailService.js         # NEW
│   │   └── sessionService.js
│   ├── routes/
│   │   ├── index.js                # Route aggregator
│   │   ├── authRoutes.js           # NEW
│   │   ├── userRoutes.js           # NEW
│   │   ├── friendRoutes.js         # NEW
│   │   ├── gameRoutes.js           # REFACTOR
│   │   ├── categoryRoutes.js
│   │   ├── questionRoutes.js
│   │   ├── shareRoutes.js          # NEW
│   │   └── sessionRoutes.js
│   └── utils/
│       ├── validationSchemas.js    # EXTEND
│       ├── jwt.js                  # NEW
│       └── password.js             # NEW
└── package.json
```

### New API Endpoints

#### Authentication (`/api/auth`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/register` | Create account (email, username, password) | ❌ |
| POST | `/login` | Login with username/email + password | ❌ |
| GET | `/google` | Initiate Google OAuth flow | ❌ |
| GET | `/google/callback` | Google OAuth callback | ❌ |
| POST | `/forgot-password` | Send password reset email | ❌ |
| POST | `/reset-password` | Reset password with token | ❌ |
| POST | `/logout` | Invalidate token (optional) | ✅ |
| GET | `/me` | Get current user profile | ✅ |

#### Users (`/api/users`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/search?q=` | Search users by username | ✅ |
| GET | `/:id` | Get user public profile | ✅ |
| PUT | `/me` | Update own profile | ✅ |
| PUT | `/me/password` | Change password | ✅ |

#### Friends (`/api/friends`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | List all friends | ✅ |
| GET | `/requests` | List pending friend requests | ✅ |
| POST | `/request/:userId` | Send friend request | ✅ |
| POST | `/accept/:requestId` | Accept friend request | ✅ |
| POST | `/decline/:requestId` | Decline friend request | ✅ |
| DELETE | `/:friendId` | Remove friend (removes shared game access) | ✅ |

#### Games (`/api/games`) - REFACTORED
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | List own games | ✅ |
| GET | `/shared` | List games shared with me | ✅ |
| GET | `/public` | List public games | ❌ |
| GET | `/:id` | Get game details (if authorized) | ✅* |
| POST | `/` | Create new game | ✅ |
| PUT | `/:id` | Update game (title, description, isPublic) | ✅ (owner/collaborator) |
| DELETE | `/:id` | Delete game | ✅ (owner only) |

#### Categories (`/api/games/:gameId/categories`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | List categories for game | ✅ |
| PUT | `/:id` | Update category (rename) | ✅ (owner/collaborator) |

#### Questions (`/api/games/:gameId/questions`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | List all questions in game | ✅ |
| POST | `/` | Add question to cell | ✅ (owner/collaborator) |
| PUT | `/:id` | Update question | ✅ (owner/collaborator) |
| DELETE | `/:id` | Remove question from cell | ✅ (owner/collaborator) |

#### Sharing (`/api/games/:gameId/share`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | List who game is shared with | ✅ (owner) |
| POST | `/` | Share game with friend | ✅ (owner) |
| PUT | `/:shareId` | Update share permissions (view/edit) | ✅ (owner) |

#### Sessions (`/api/sessions`) - EXISTING, MINOR UPDATES
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/` | Start new game session | ✅ |
| GET | `/:id` | Get session state | ✅ |
| POST | `/:id/players` | Add player | ✅ |
| POST | `/:id/answer` | Submit answer | ✅ |
| PUT | `/:id/end` | End session | ✅ |

---

## 🎨 Phase 3: Frontend Architecture

### Directory Structure (Refactored)

```
frontend/src/
├── api/
│   ├── client.js              # Axios instance with auth interceptor
│   ├── authApi.js             # NEW
│   ├── userApi.js             # NEW
│   ├── friendApi.js           # NEW
│   ├── gameApi.js             # REFACTOR
│   ├── shareApi.js            # NEW
│   └── sessionApi.js
├── components/
│   ├── common/
│   │   ├── LoadingSpinner/
│   │   ├── Button/            # NEW: Reusable button
│   │   ├── Input/             # NEW: Form input
│   │   ├── Modal/             # NEW: Reusable modal
│   │   ├── Card/              # NEW: Card component
│   │   ├── Avatar/            # NEW: User avatar
│   │   └── Toast/             # NEW: Notifications
│   ├── auth/                  # NEW
│   │   ├── LoginForm/
│   │   ├── RegisterForm/
│   │   ├── ForgotPasswordForm/
│   │   ├── ResetPasswordForm/
│   │   ├── GoogleLoginButton/
│   │   └── ProtectedRoute/
│   ├── friends/               # NEW
│   │   ├── FriendsList/
│   │   ├── FriendRequestList/
│   │   ├── FriendCard/
│   │   ├── UserSearchModal/
│   │   └── SendRequestButton/
│   ├── game/
│   │   ├── GameBoard/         # REFACTOR
│   │   ├── GameCard/
│   │   ├── QuestionModal/
│   │   ├── ScorePanel/
│   │   ├── HostControlPanel/
│   │   └── PlayerSetup/
│   ├── editor/                # NEW - Major feature
│   │   ├── EditorGrid/        # Full grid view for cell selection
│   │   ├── EditorCell/        # Individual clickable cell
│   │   ├── CategoryHeader/    # Editable category name
│   │   ├── QuestionForm/      # Input for Q&A
│   │   ├── QuestionPreview/   # Shows current Q being placed
│   │   ├── EditQuestionModal/ # Edit existing question
│   │   └── EditorLayout/      # Responsive layout wrapper
│   ├── share/                 # NEW
│   │   ├── ShareModal/
│   │   ├── ShareList/
│   │   ├── FriendSelector/
│   │   └── PermissionToggle/
│   └── layout/
│       ├── Header/            # REFACTOR: Add user menu
│       ├── Layout/
│       ├── Sidebar/           # NEW: Navigation
│       └── UserMenu/          # NEW: Dropdown with logout
├── context/
│   ├── AuthContext.jsx        # NEW: Auth state
│   ├── GameContext.jsx        # REFACTOR
│   └── ToastContext.jsx       # NEW: Notifications
├── hooks/                     # NEW
│   ├── useAuth.js
│   ├── useFriends.js
│   ├── useGames.js
│   └── useEditor.js
├── pages/
│   ├── auth/                  # NEW
│   │   ├── LoginPage/
│   │   ├── RegisterPage/
│   │   ├── ForgotPasswordPage/
│   │   └── ResetPasswordPage/
│   ├── dashboard/             # NEW
│   │   └── DashboardPage/     # User's home after login
│   ├── friends/               # NEW
│   │   └── FriendsPage/
│   ├── games/
│   │   ├── MyGamesPage/       # NEW: List own games
│   │   ├── SharedGamesPage/   # NEW: Games shared with me
│   │   ├── PublicGamesPage/   # NEW: Browse public games
│   │   ├── GameEditorPage/    # MAJOR REFACTOR
│   │   ├── GameBoardPage/
│   │   └── GameSetupPage/
│   ├── HomePage/              # REFACTOR: Landing for logged-out users
│   └── NotFoundPage/
├── styles/
│   ├── index.css
│   ├── variables.css          # NEW: CSS custom properties
│   ├── utilities.css          # NEW: Utility classes
│   └── responsive.css         # NEW: Mobile breakpoints
├── utils/
│   ├── auth.js                # NEW: Token storage
│   ├── constants.js           # NEW
│   └── helpers.js             # NEW
├── App.jsx
└── main.jsx
```

### Key Frontend Components Detail

#### 1. Game Editor (Major New Feature)

```
┌─────────────────────────────────────────────────────────────┐
│  GAME TITLE: [Editable Title]                    [Save] [×] │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                    EDITOR GRID                       │   │
│  │  (Takes up ~70% of screen)                          │   │
│  │                                                      │   │
│  │  ┌────────┬────────┬────────┬────────┬────────┬────┐│   │
│  │  │Category│Category│Category│Category│Category│Cat ││   │
│  │  │  1     │   2    │   3    │   4    │   5    │  6 ││   │
│  │  │[edit]  │[edit]  │[edit]  │[edit]  │[edit]  │[ed]││   │
│  │  ├────────┼────────┼────────┼────────┼────────┼────┤│   │
│  │  │  200   │  200   │  200   │  200   │  200   │200 ││   │
│  │  │  [+]   │  ✓     │  [+]   │  [+]   │  ✓     │[+] ││   │
│  │  ├────────┼────────┼────────┼────────┼────────┼────┤│   │
│  │  │  400   │  400   │  400   │  400   │  400   │400 ││   │
│  │  │  ✓     │  [+]   │  ✓     │  [+]   │  [+]   │[+] ││   │
│  │  ├────────┼────────┼────────┼────────┼────────┼────┤│   │
│  │  │  ...   │  ...   │  ...   │  ...   │  ...   │... ││   │
│  │  └────────┴────────┴────────┴────────┴────────┴────┘│   │
│  │                                                      │   │
│  │  [+] = Empty cell (click to add)                    │   │
│  │  ✓  = Has question (click to edit)                  │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              QUESTION FORM (~30% of screen)          │   │
│  │                                                      │   │
│  │  Adding to: Category 2 - $400                       │   │
│  │                                                      │   │
│  │  Question: [________________________]               │   │
│  │                                                      │   │
│  │  Answer:   [________________________]               │   │
│  │                                                      │   │
│  │  [ ] Daily Double                                   │   │
│  │                                                      │   │
│  │  [Cancel]                        [Save Question]    │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Mobile Layout (Stacked):**
```
┌─────────────────────────┐
│  GAME TITLE      [Save] │
├─────────────────────────┤
│                         │
│  ┌───┬───┬───┬───┬───┐ │
│  │C1 │C2 │C3 │C4 │C5 │ │  ← Horizontal scroll
│  ├───┼───┼───┼───┼───┤ │
│  │200│200│200│200│200│ │
│  ├───┼───┼───┼───┼───┤ │
│  │...│...│...│...│...│ │
│  └───┴───┴───┴───┴───┘ │
│                         │
├─────────────────────────┤
│  Selected: C2 - $400    │
│                         │
│  Q: [________________]  │
│  A: [________________]  │
│                         │
│  [Cancel] [Save]        │
└─────────────────────────┘
```

#### 2. Share Modal

```
┌────────────────────────────────────────┐
│  Share "My Trivia Game"           [×]  │
├────────────────────────────────────────┤
│                                        │
│  Share with friends:                   │
│  ┌──────────────────────────────────┐  │
│  │ 🔍 Search friends...             │  │
│  └──────────────────────────────────┘  │
│                                        │
│  Currently shared with:                │
│  ┌──────────────────────────────────┐  │
│  │ 👤 @johndoe    [View ▼] ○ Edit   │  │
│  │ 👤 @janedoe    [View ▼] ● Edit   │  │
│  └──────────────────────────────────┘  │
│                                        │
│  ☐ Make this game public               │
│                                        │
│  [Done]                                │
└────────────────────────────────────────┘
```

---

## 📅 Implementation Phases

### Phase 1: Foundation (Week 1)
**Backend:**
- [ ] Update Prisma schema with new models
- [ ] Run migrations
- [ ] Set up JWT utilities
- [ ] Set up password hashing (bcrypt)
- [ ] Create auth middleware

**Frontend:**
- [ ] Set up AuthContext
- [ ] Create protected route component
- [ ] Set up axios interceptor for auth tokens
- [ ] Create basic auth pages (login, register) - unstyled

### Phase 2: Authentication (Week 1-2)
**Backend:**
- [ ] Implement register endpoint
- [ ] Implement login endpoint
- [ ] Implement Google OAuth with Passport.js
- [ ] Implement forgot password + email sending
- [ ] Implement reset password

**Frontend:**
- [ ] Complete login page with form validation
- [ ] Complete register page
- [ ] Add Google login button
- [ ] Forgot password flow
- [ ] Reset password page
- [ ] Add user menu to header

### Phase 3: Friends System (Week 2)
**Backend:**
- [ ] User search endpoint
- [ ] Send friend request
- [ ] Accept/decline friend request
- [ ] List friends
- [ ] Remove friend (cascade to shares)

**Frontend:**
- [ ] Friends page
- [ ] Friend request list
- [ ] User search modal
- [ ] Friend cards with remove option

### Phase 4: Game Ownership & Sharing (Week 2-3)
**Backend:**
- [ ] Refactor games to require ownership
- [ ] Add authorization checks (owner/collaborator/viewer)
- [ ] Share game endpoint
- [ ] Update share permissions
- [ ] Public games endpoint

**Frontend:**
- [ ] My Games page
- [ ] Shared Games page
- [ ] Public Games browse page
- [ ] Share modal with friend selector
- [ ] Permission toggle (view/edit)

### Phase 5: Game Editor Refactor (Week 3-4)
**Backend:**
- [ ] Create category with game endpoint
- [ ] Update category (rename) endpoint
- [ ] Add question to specific cell endpoint
- [ ] Update question endpoint
- [ ] Delete question endpoint

**Frontend:**
- [ ] EditorGrid component (full grid view)
- [ ] EditorCell component (clickable cells)
- [ ] CategoryHeader (editable inline)
- [ ] QuestionForm (Q&A input)
- [ ] EditQuestionModal
- [ ] Responsive layout (mobile-friendly)
- [ ] Integration with API

### Phase 6: Polish & Testing (Week 4)
- [ ] Error handling throughout
- [ ] Loading states
- [ ] Toast notifications
- [ ] Mobile testing
- [ ] Edge cases (empty states, unauthorized access)
- [ ] Basic automated tests

---

## 🔒 Authorization Matrix

| Action | Owner | Collaborator | Viewer | Public (logged in) | Guest |
|--------|-------|--------------|--------|-------------------|-------|
| View game | ✅ | ✅ | ✅ | ✅ (if public) | ✅ (if public) |
| Edit game settings | ✅ | ❌ | ❌ | ❌ | ❌ |
| Edit categories | ✅ | ✅ | ❌ | ❌ | ❌ |
| Add/edit questions | ✅ | ✅ | ❌ | ❌ | ❌ |
| Delete game | ✅ | ❌ | ❌ | ❌ | ❌ |
| Share game | ✅ | ❌ | ❌ | ❌ | ❌ |
| Make public | ✅ | ❌ | ❌ | ❌ | ❌ |
| Play game | ✅ | ✅ | ✅ | ✅ (if public) | ✅ (if public) |

---

## 📦 New Dependencies

### Backend
```json
{
  "bcryptjs": "^2.4.3",
  "jsonwebtoken": "^9.0.2",
  "passport": "^0.7.0",
  "passport-google-oauth20": "^2.0.0",
  "nodemailer": "^6.9.8"
}
```

### Frontend
```json
{
  "@react-oauth/google": "^0.12.1",
  "react-hot-toast": "^2.4.1"
}
```

---

## 📝 Notes & Decisions

1. **Token Storage**: Store JWT in httpOnly cookie for security (not localStorage)
2. **Friend Removal Cascade**: When unfriending, all GameShare records for that user are deleted via Prisma cascade
3. **Collaborative Edit Conflicts**: For MVP, last-write-wins. Future: add WebSocket for real-time sync
4. **Category Initialization**: Games created with 6 default categories ("Category 1" through "Category 6")
5. **Mobile Editor**: Grid uses horizontal scroll on mobile; form appears below grid
6. **Public Games**: Anyone can view/play, but must be logged in to create/edit

---

## ❓ Open Questions for Future

1. Should we add real-time collaborative editing with WebSockets?
2. Should we add game versioning/history?
3. Should we add game templates/cloning?
4. Should we add game statistics/analytics?

---

*Plan created: January 2026*
*Estimated total effort: 4 weeks (part-time) / 2 weeks (full-time)*

