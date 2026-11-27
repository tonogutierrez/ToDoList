from datetime import datetime 
from sqlmodel import SQLModel, Field

class UserBase(SQLModel):
    name: str = Field(max_length=100)
    email: str = Field(max_length=255)


class UserCreate(UserBase):
    password: str = Field(min_length=8)


class UserRead(UserBase):
    id: int
    created_at: datetime


class UserUpdate(SQLModel):
    name: str | None = Field(default=None, max_length=100)
    email: str | None = Field(default=None, max_length=255)
    password: str | None = Field(default=None, min_length=8)