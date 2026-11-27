from typing import Annotated
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm

from core.security import create_access_token
from dependencies import UserServiceDep
from schemas.auth import Token

router = APIRouter(prefix="/auth", tags=["auth"])

# OAuth2PasswordRequestForm expects form data with "username" and "password".
# The standard calls it "username", but we put the EMAIL there.
@router.post("/login", response_model=Token)
def login(form: Annotated[OAuth2PasswordRequestForm, Depends()], service: UserServiceDep):
    user = service.authenticate(form.username, form.password)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email o contraseña incorrectos",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return Token(access_token=create_access_token(user.id))
