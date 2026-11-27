from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import create_db_and_tables
from routers.auth import router as auth_router
from routers.users import router as users_router
from routers.todos import router as todos_router
from routers.ai import router as ai_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    create_db_and_tables()
    yield

app = FastAPI(title="LockedIn ToDoList API", lifespan=lifespan)

# CORS: lets the React frontend (another port = another "origin") call this API.
# For development we allow localhost on ANY port (5173, 5174...).
# In production, replace this with the real frontend URL.
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"http://(localhost|127\.0\.0\.1):\d+",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(users_router)
app.include_router(todos_router)
app.include_router(ai_router)
