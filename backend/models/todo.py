from sqlmodel import Field, SQLModel, create_engine, Relationship
from datetime import datetime
from sqlalchemy import Column, DateTime, func
from typing import Optional, TYPE_CHECKING

if TYPE_CHECKING:
    from .users import User

class Todo(SQLModel, table=True):
    __tablename__ = "todos"

    id: int | None = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="users.id")
    title: str = Field(max_length=200)
    description: str | None = None
    completed: bool = Field(default=False)
    created_at: datetime = Field(
        sa_column=Column(DateTime(timezone=True), server_default=func.now())
    )
    updated_at: datetime = Field(
        sa_column=Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    )

    user: Optional["User"] = Relationship(back_populates="Todos")