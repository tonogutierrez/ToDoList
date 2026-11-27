# ToDoList
 AI-Powered ToDoList

<!-- 1–2 sentences: what it is and what makes it different.
     e.g. "A to-do app where you type in plain language and AI organizes your tasks for you." -->
[short description]

<!-- A screenshot or GIF is worth more than any text. Save it in a docs/ folder -->
![Screenshot](docs/screenshot.png)

## ✨ Features
<!-- Short list, start with the most impressive part (the AI) -->
- [Create tasks by writing in natural language]
- [Break a task into subtasks with AI (✨ button)]
- [JWT authentication]
- [Task CRUD, filters and search]

## 🛠️ Tech Stack
<!-- Split backend and frontend -->
**Backend:** [FastAPI, SQLModel, PostgreSQL, ...]
**Frontend:** [React 19, Vite, ...]
**AI:** [Claude API / the model you use]

## 🏗️ Architecture
<!-- Explain the backend layers. This shows recruiters you know how to organize code -->
[routers → Service → repositories → models, and what each one does in 1 line]

## 🚀 Getting Started

### Prerequisites
<!-- What someone needs installed before starting -->
- [Python 3.x, Node.js, PostgreSQL, Anthropic API key]

### Backend
<!-- Numbered steps: go to the folder, create venv, install, set up .env, run -->
1. [...]

### Environment Variables
<!-- Table with every variable read by core/config.py. NEVER put real values -->
| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | [...] |
| `SECRET_KEY` | [...] |
| [...] | [...] |

### Frontend
<!-- Steps: go to the folder, npm install, copy .env.example, npm run dev -->
1. [...]

## 📡 API
<!-- Table of the main endpoints. Tip: check FastAPI's /docs to see them all -->
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/auth/login` | [...] |
| [...] | [...] | [...] |

## 🗺️ Roadmap
<!-- What you plan to add next. Shows the project is still alive -->
- [ ] [AI chat that can create/edit tasks (tool use)]
