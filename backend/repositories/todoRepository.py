from sqlmodel import Session, select
from models.todo import Todo

# Repository = only talks to the database. No business rules here.
class TodoRepository:
    def __init__(self, db: Session):
        self.db = db

    # Filtering by user_id here means a user can never touch someone else's todo.
    def get_by_id(self, todo_id: int, user_id: int):
        statement = select(Todo).where(Todo.id == todo_id, Todo.user_id == user_id)
        return self.db.exec(statement).first()

    def list_by_user(self, user_id: int, completed: bool | None, offset: int, limit: int):
        statement = select(Todo).where(Todo.user_id == user_id)
        # Only filter by status if the client asked for it.
        if completed is not None:
            statement = statement.where(Todo.completed == completed)
        statement = statement.order_by(Todo.created_at.desc()).offset(offset).limit(limit)
        return self.db.exec(statement).all()

    def create(self, todo: Todo):
        self.db.add(todo)
        self.db.commit()
        self.db.refresh(todo)
        return todo

    def update(self, todo: Todo):
        self.db.add(todo)
        self.db.commit()
        self.db.refresh(todo)
        return todo

    def delete(self, todo: Todo):
        self.db.delete(todo)
        self.db.commit()
