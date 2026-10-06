# AI-Assisted SWE Survival Bootcamp

*From "observing" to "actually doing" — a practical crash course*

---

## The Honest Reality

**What AI (like me) CAN do for you:**
- Write boilerplate and repetitive code
- Explain unfamiliar code in plain English
- Debug error messages and stack traces
- Generate tests, documentation, SQL queries
- Suggest fixes for code review feedback
- Help you sound competent in technical discussions

**What you MUST learn yourself (no shortcuts):**
- Reading and following code flow
- Git basics (commits, branches, pull requests)
- Running projects locally
- Terminal/CLI fundamentals
- Enough fundamentals to validate AI output isn't garbage
- The "why" behind decisions (so you don't get exposed in meetings)

---

## Phase 1: Absolute Survival Skills (Week 1-2)

*Goal: Be able to clone, run, and make small changes to a project without breaking it*

### 1.1 Terminal/CLI Basics (Day 1-2)

You need to stop being scared of the black screen. Practice these until muscle memory:

```bash
cd folder-name          # move into folder
cd ..                   # go back one level
ls  (or dir on Windows) # list files
pwd                     # where am I?
mkdir folder-name       # create folder
code .                  # open VS Code here
```

**Practice:** Navigate around your computer using only terminal for 2 hours.

### 1.2 Git Survival Commands (Day 2-4)

You will use Git every single day. Memorize this workflow:

```bash
git clone <url>              # download a project
git status                   # what's changed?
git pull                     # get latest from team
git checkout -b my-branch    # create your own branch
git add .                    # stage all changes
git commit -m "message"      # save checkpoint
git push                     # upload to remote
```

**The golden rule:** Never commit directly to `main` or `master`. Always branch.

**Practice:** Create a GitHub account, make a repo, practice the flow 10+ times.

### 1.3 Running Any Project (Day 4-7)

Every project follows this pattern:

1. Clone it
2. Read the README
3. Install dependencies
4. Run it locally

**JavaScript/Node projects:**
```bash
npm install        # install dependencies
npm run dev        # or npm start — run the thing
```

**Python projects:**
```bash
pip install -r requirements.txt
python app.py      # or whatever the main file is
```

**.NET projects:**
```bash
dotnet restore
dotnet run
```

**Practice:** Start with the project in this repo: follow `Jeopardy-Game/README.md` → "Getting Started" (it uses SQLite, so there is no database server to install). **Check:** `http://localhost:3001/api/health` returns `{"status":"ok",...}` and you can log in at `http://localhost:5173` as `alice@example.com` / `password123`. Then clone a few other GitHub projects and repeat.

### 1.4 How to Read Code (Not Write — READ)

This is the #1 skill. You'll spend 80% of your job reading, not writing.

**The method:**
1. Find the entry point (main.py, index.js, App.tsx, Program.cs)
2. Follow the function calls like a detective
3. Use Ctrl+Click (or Cmd+Click) to jump to definitions
4. Read function/variable names — they tell you what things do
5. Ignore what you don't understand, focus on the flow

**AI-Assisted Reading:**
Copy confusing code and ask me:
> "Explain what this code does step by step in plain English"

**Practice:** In `Jeopardy-Game/`, the entry points are `backend/src/app.js` and `frontend/src/main.jsx`. Trace one click end to end — "Delete" on a game: `MyGamesPage.jsx` → `api/gameApi.js` → `routes/gameRoutes.js` → `controllers/gameController.js` → `services/gameService.js`. **Check:** you can say, without looking, why a non-owner gets a 403 and what `deleteGame` actually changes in the database (hint: it does not delete the row). Then spend 2 hours reading another open-source project the same way.

---

## Phase 2: Making Changes Without Breaking Things (Week 2-3)

*Goal: Complete simple tickets/tasks using AI assistance*

### 2.1 The Safe Change Workflow

```
1. git pull (get latest)
2. git checkout -b feature/my-change
3. Find the file that needs changing
4. Make the SMALLEST possible change
5. Test it locally (refresh the page, run the tests)
6. git add, commit, push
7. Open a Pull Request
8. Wait for review
```

**Golden rule:** Small changes. One thing at a time. Don't refactor "while you're in there."

### 2.2 How to Use AI to Write Code For You

**Bad prompt:**
> "Write me a user authentication system"

**Good prompt:**
> "I have a React component in `src/components/LoginForm.tsx`. I need to add a 'Remember Me' checkbox that saves the email to localStorage. Here's my current code: [paste code]. Show me exactly what to add and where."

**The formula:**
1. Context (what file, what framework, what exists)
2. Specific ask (exactly what you need)
3. Current code (paste it)
4. Ask for the diff, not a rewrite

### 2.3 How to Debug (The #1 Skill That Exposes Novices)

When something breaks:

**Step 1:** Read the error message. Actually read it.

**Step 2:** Copy the error, paste it to AI:
> "I got this error: [paste error]. Here's my code: [paste code]. What's wrong?"

**Step 3:** If AI's fix doesn't work, try:
- Google the exact error message
- Check if the file/import path is correct
- Check if you saved the file
- Check if the dev server restarted

**Step 4:** If still stuck after 30 minutes, ASK A HUMAN (coworker, Stack Overflow)

### 2.4 Reading Pull Request Feedback

When someone reviews your code and requests changes:

1. Don't panic
2. Copy their comment + your code
3. Ask AI: "My reviewer said [their comment]. Here's my code: [paste]. How should I fix this?"
4. Make the change, push, reply "Done"

---

## Phase 3: Building Core Understanding (Week 3-6)

*Goal: Understand enough to have technical conversations and validate AI output*

### 3.1 Minimum Viable JavaScript/TypeScript

You need to understand these without looking them up:

```javascript
// Variables
const x = 5;              // can't reassign
let y = 10;               // can reassign

// Functions
function add(a, b) { return a + b; }
const add = (a, b) => a + b;  // arrow function

// Arrays
const arr = [1, 2, 3];
arr.map(x => x * 2);      // [2, 4, 6]
arr.filter(x => x > 1);   // [2, 3]
arr.find(x => x === 2);   // 2

// Objects
const user = { name: 'John', age: 30 };
user.name;                // 'John'
const { name, age } = user;  // destructuring

// Async
const data = await fetch('/api/users');
const json = await data.json();
```

**Practice:** Write 20 small functions by hand. No AI. Get the syntax into your fingers.

### 3.2 Minimum Viable React

```jsx
// Component
function Button({ label, onClick }) {
  return <button onClick={onClick}>{label}</button>;
}

// State
const [count, setCount] = useState(0);

// Effect (runs after render)
useEffect(() => {
  fetchData();
}, []);  // empty array = run once

// Conditional rendering
{isLoggedIn ? <Dashboard /> : <Login />}

// List rendering
{users.map(user => <UserCard key={user.id} user={user} />)}
```

**Practice:** Build a todo app from scratch. Then build it again. Then again.

### 3.3 Minimum Viable SQL

```sql
SELECT * FROM users WHERE age > 21;
SELECT name, email FROM users WHERE active = true;
INSERT INTO users (name, email) VALUES ('John', 'john@x.com');
UPDATE users SET name = 'Jane' WHERE id = 1;
DELETE FROM users WHERE id = 1;

-- Joins (you will be asked about these)
SELECT orders.id, users.name 
FROM orders 
JOIN users ON orders.user_id = users.id;
```

**Practice:** Use SQLite or PostgreSQL. Create tables, insert data, query it.

### 3.4 How to Sound Competent in Meetings

**Phrases that buy you time:**
- "Let me look into that and get back to you"
- "I'd want to see the code before committing to an estimate"
- "What's the acceptance criteria for this?"
- "Are there any existing patterns in the codebase I should follow?"
- "I'll need to spike on that" (means: research/prototype)

**Questions that make you look thoughtful:**
- "How does this interact with [other feature]?"
- "What's the expected load/scale for this?"
- "Is there existing test coverage I should be aware of?"
- "Who's the best person to review this?"

**When you don't understand something:**
- "Can you walk me through how that works at a high level?"
- "I'm not as familiar with that part of the codebase — where should I start?"

---

## Phase 4: AI-Powered Daily Workflow (Ongoing)

*How to actually use AI to do your job*

### 4.1 Morning Routine

1. `git pull` on your branch
2. Read any PR comments/Slack messages
3. Look at your ticket/task
4. Ask AI: "I need to [task]. The codebase uses [tech stack]. Where should I start?"

### 4.2 When You're Stuck

**Template prompt:**
```
I'm working on [task description].

Tech stack: [React/Node/etc]
File I'm in: [filename]
What I've tried: [what you tried]
Error I'm getting: [paste error]

Here's the relevant code:
[paste code]

What should I do?
```

### 4.3 Before Submitting a PR

Ask AI:
> "Review this code for obvious issues, bugs, or things a senior dev would call out: [paste code]"

Then actually read the suggestions.

### 4.4 Learning On The Job

Every time AI solves something for you:
1. Read the solution
2. Ask "why does this work?"
3. Try to explain it in your own words
4. If you can't explain it, you don't understand it yet

---

## Phase 5: Weekly Practice Schedule

| Day | Focus | Time |
|-----|-------|------|
| Mon | Tutorial/Course (Scrimba, FreeCodeCamp) | 2 hrs |
| Tue | Build something small from scratch (no AI) | 2 hrs |
| Wed | Contribute to open source (find "good first issue") | 2 hrs |
| Thu | Read production code (study real projects) | 1 hr |
| Fri | Mock interview prep (LeetCode easy, explain solutions) | 1 hr |
| Sat | Build a portfolio project | 3 hrs |
| Sun | Rest / Review notes | - |

---

## Recommended Resources (Pick ONE per category, don't get distracted)

### JavaScript/TypeScript
- **Scrimba** — Interactive, forces you to code
- **javascript.info** — Best written reference

### React
- **React.dev (official docs)** — Actually good now
- **Build a project, then build it again**

### General CS (enough to pass interviews)
- **NeetCode.io** — LeetCode but explained
- **Do 50 "Easy" problems** — That's enough for most jobs

### System Design (for senior-ish roles)
- **"System Design Interview" by Alex Xu** — The standard
- **Just learn the basics: load balancers, caching, databases**

---

## The 30-Day Emergency Plan

If you need a job ASAP:

**Week 1:** Git, terminal, running projects, reading code
**Week 2:** Make changes with AI help, debug errors, submit PRs
**Week 3:** JS/TS/React fundamentals, SQL basics, build 2 small projects
**Week 4:** Interview prep, portfolio polish, apply aggressively

**During interviews:**
- Be honest about experience level (you're looking for "growth opportunities")
- Show enthusiasm and ability to learn
- Demonstrate you can actually use the tools (live coding with AI is increasingly accepted)
- Talk about your projects, even if small

---

## Honest Self-Assessment Checkpoints

### Checkpoint 1 (After Week 2)
- [ ] I can clone any repo and run it locally
- [ ] I can create a branch, make changes, commit, push
- [ ] I can read a simple component and explain what it does
- [ ] I know how to copy an error and get help

### Checkpoint 2 (After Week 4)
- [ ] I can complete a simple ticket independently (with AI help)
- [ ] I can explain what useState and useEffect do
- [ ] I can write a basic SQL query
- [ ] I've built at least one thing from scratch

### Checkpoint 3 (After Week 6)
- [ ] I can review my own code and spot obvious issues
- [ ] I can participate in technical discussions without panicking
- [ ] I can debug most issues within 30 minutes
- [ ] I can explain my code to someone else

---

## Final Truth

**You don't need to know everything.** Even senior devs Google constantly and ask AI for help. The difference is:

1. They know WHAT to ask
2. They can validate if the answer is correct
3. They understand the fundamentals well enough to adapt

Your goal isn't to memorize everything. It's to build enough foundation that you can learn anything quickly and use tools effectively.

**The secret:** Most developers are also somewhat winging it. You just need to wing it well enough to ship working code and not break production.

You've got this. Start today.

---

*Last updated: January 2026*

