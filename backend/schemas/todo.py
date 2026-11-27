from datetime import datetime
from sqlmodel import SQLModel, Field

# Same pattern as schemas/user.py:
# Base = shared fields, Create = input, Read = output, Update = partial input.

class TodoBase(SQLModel):
    title: str = Field(min_length=1, max_length=200)
    description: str | None = None


class TodoCreate(TodoBase):
    # user_id is NOT here: it comes from the token, never from the client.
    pass


class TodoRead(TodoBase):
    id: int
    completed: bool
    created_at: datetime
    updated_at: datetime


class TodoUpdate(SQLModel):
    # Everything optional so PATCH can change just one field.
    title: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = None
    completed: bool | None = None
