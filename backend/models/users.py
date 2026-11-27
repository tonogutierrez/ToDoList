from sqlmodel import Field, SQLModel, create_engine, Relationship
from datetime import datetime
from sqlalchemy import Column, DateTime, func
from typing import Optional, TYPE_CHECKING

if TYPE_CHECKING:
    from .todo import Todo

class User(SQLModel, table=True):
    __tablename__ = "users"

    id: int | None = Field(default=None, primary_key=True)
    name: str = Field(max_length=100)
    email: str = Field(unique=True,max_length=255)
    password_hash: str = Field(max_length=255)
    created_at: datetime = Field(sa_column=Column(DateTime(timezone=True), server_default=func.now()))

    # cascade_delete: when a user is deleted, their todos are deleted too.
    Todos: list["Todo"] = Relationship(back_populates="user", cascade_delete=True)
