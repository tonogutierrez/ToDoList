# LockedIn — AI-Powered ToDoList

A full-stack to-do app where you can type your plans in plain language and let AI turn them into organized tasks. It can also break any big task down into smaller, actionable subtasks.

## ✨ Features

- **Natural language tasks** — write something like *"study for the exam on Friday and buy groceries"* and the AI suggests separate, well-formed todos. You review them before saving.
- **AI task breakdown** — click ✨ on any task to get suggested subtasks.
- **JWT authentication** — register, log in, and manage your own profile.
- **Private todos** — every user only sees and edits their own tasks.
- **Task management** — create, edit, complete and delete tasks, with filters and search.
- **Optimistic UI** — completing a task updates instantly, without waiting for the server.

## 🛠️ Tech Stack

**Backend:** FastAPI, SQLModel, PostgreSQL, PyJWT, bcrypt
**Frontend:** React 19, Vite, plain CSS (no UI libraries)
**AI:** Anthropic Claude API (structured outputs)

## 🏗️ Architecture

The backend is split into layers, so each part has one job:

```
backend/
├── routers/        # HTTP layer: receives requests, returns responses and status codes
├── Service/        # Business logic: the rules of the app (and the calls to Claude)
├── repositories/   # Database access: the only place that runs queries
├── models/         # Database tables (User, Todo)
├── schemas/        # Shapes of the data going in and out of the API
├── core/           # Settings and security (password hashing, JWT)
└── dependencies.py # Wires everything together with FastAPI's Depends
```

A request flows like this: **router → service → repository → database**.

The frontend keeps all API calls in `src/api.js`, and shares state through React Context (`AuthContext`, `ToastContext`) and custom hooks (`useTodos`).

## 🚀 Getting Started

### Prerequisites

- Python 3.12+
- Node.js 20+
- PostgreSQL
- An [Anthropic API key](https://console.anthropic.com/)

### Backend

1. Go to the backend folder:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   venv\Scripts\activate        # Windows
   source venv/bin/activate     # macOS / Linux
   ```
3. Install the dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Create a `.env` file inside `backend/` (see the variables below).
5. Run the server:
   ```bash
   fastapi dev main.py
   ```
   The API runs on `http://localhost:8000`, and the interactive docs on `http://localhost:8000/docs`.
   Tables are created automatically on startup.

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | ✅ | PostgreSQL connection string, e.g. `postgresql://user:password@localhost:5432/lockedin` |
| `SECRET_KEY` | ✅ | Secret used to sign JWT tokens. Use a long random string |
| `ANTHROPIC_API_KEY` | ✅ | Your Anthropic API key, used by the AI features |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | ❌ | How long a login lasts (default: `60`) |
| `AI_MODEL` | ❌ | Claude model to use (default: `claude-opus-5-5`) |

### Frontend

1. Go to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install the dependencies:
   ```bash
   npm install
   ```
3. *(Optional)* If your backend is not on `http://localhost:8000`, copy `.env.example` to `.env` and change `VITE_API_URL`.
4. Run the app:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

## 📡 API

All routes except register and login require a `Bearer` token.

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/users/` | Register a new user |
| POST | `/auth/login` | Log in with email and password, returns a JWT |
| GET | `/users/me` | Get your profile |
| PATCH | `/users/me` | Update your profile |
| DELETE | `/users/me` | Delete your account (and all your todos) |
| POST | `/todos/` | Create a todo |
| GET | `/todos/` | List your todos (`?completed=`, `?offset=`, `?limit=`) |
| GET | `/todos/{id}` | Get one todo |
| PATCH | `/todos/{id}` | Update a todo (also used to mark it as done) |
| DELETE | `/todos/{id}` | Delete a todo |
| POST | `/ai/parse-todos` | Turn plain text into suggested todos |
| POST | `/ai/todos/{id}/breakdown` | Suggest subtasks for one of your todos |

> The AI endpoints only **suggest** todos. Nothing is saved until the user confirms.

## 🗺️ Roadmap

- [ ] Real subtasks linked to a parent task (`parent_id`)
- [ ] AI chat assistant that can create and edit tasks (tool use)
- [ ] MCP server so other AI tools can manage your todos
- [ ] Deploy backend and frontend
