from repositories.todoRepository import TodoRepository
from schemas.todo import TodoCreate, TodoUpdate
from models.todo import Todo

# Service = business logic. Every method receives user_id so all actions
# are scoped to the logged-in user.
class TodoService:
    def __init__(self, repo: TodoRepository):
        self.repo = repo

    def create_todo(self, user_id: int, data: TodoCreate):
        todo = Todo(**data.model_dump(), user_id=user_id)
        return self.repo.create(todo)

    def list_todos(self, user_id: int, completed: bool | None = None, offset: int = 0, limit: int = 100):
        return self.repo.list_by_user(user_id, completed, offset, limit)

    def get_todo(self, user_id: int, todo_id: int):
        # Returns None if it doesn't exist OR belongs to another user.
        return self.repo.get_by_id(todo_id, user_id)

    def update_todo(self, user_id: int, todo_id: int, data: TodoUpdate):
        todo = self.repo.get_by_id(todo_id, user_id)
        if todo is None:
            return None
        # Same trick as update_user: only apply the fields the client sent.
        todo.sqlmodel_update(data.model_dump(exclude_unset=True))
        return self.repo.update(todo)

    def delete_todo(self, user_id: int, todo_id: int) -> bool:
        todo = self.repo.get_by_id(todo_id, user_id)
        if todo is None:
            return False
        self.repo.delete(todo)
        return True
