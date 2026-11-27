from typing import Annotated
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlmodel import Session

from functools import lru_cache
import anthropic
from Service.ai_Service import AIService


from core.security import decode_access_token
from database import get_session
from models.users import User
from repositories.userRepository import UserRepository
from repositories.todoRepository import TodoRepository
from Service.user_Service import UserService
from Service.todo_Service import TodoService

SessionDep = Annotated[Session, Depends(get_session)]

# ---------- Users ----------
def get_user_repository(session: SessionDep):
    return UserRepository(session)

UserRepositoryDep = Annotated[UserRepository, Depends(get_user_repository)]

def get_user_service(repo: UserRepositoryDep):
    return UserService(repo)

UserServiceDep = Annotated[UserService, Depends(get_user_service)]

# ---------- Todos ----------
def get_todo_repository(session: SessionDep):
    return TodoRepository(session)

TodoRepositoryDep = Annotated[TodoRepository, Depends(get_todo_repository)]

def get_todo_service(repo: TodoRepositoryDep):
    return TodoService(repo)

TodoServiceDep = Annotated[TodoService, Depends(get_todo_service)]

# ---------- Auth ----------
# Reads the "Authorization: Bearer <token>" header.
# tokenUrl tells Swagger (/docs) where to log in, so the "Authorize" button works.
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

def get_current_user(token: Annotated[str, Depends(oauth2_scheme)], repo: UserRepositoryDep) -> User:
    credentials_error = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid or expired token",
        headers={"WWW-Authenticate": "Bearer"},
    )
    user_id = decode_access_token(token)
    if user_id is None:
        raise credentials_error
    # The token can be valid but the user could have been deleted after.
    user = repo.get_by_id(user_id)
    if user is None:
        raise credentials_error
    return user

# Add this to any endpoint that needs a logged-in user.
CurrentUserDep = Annotated[User, Depends(get_current_user)]

# ---------- AI ----------
# lru_cache = run this function only ONCE and reuse the result.
# One client for the whole app (it keeps connections open, faster).
@lru_cache
def get_anthropic_client():
    return anthropic.Anthropic()  # reads ANTHROPIC_API_KEY from the environment

def get_ai_service():
    return AIService(get_anthropic_client())

AIServiceDep = Annotated[AIService, Depends(get_ai_service)]
