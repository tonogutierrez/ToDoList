from fastapi import APIRouter, HTTPException, Query, status
from dependencies import TodoServiceDep, CurrentUserDep
from schemas.todo import TodoCreate, TodoRead, TodoUpdate

router = APIRouter(prefix="/todos", tags=["todos"])

# Every endpoint uses CurrentUserDep -> all of them require login,
# and every action only affects the todos of that user.

def todo_not_found():
    # 404 (not 403) for other users' todos too, so we don't reveal they exist.
    return HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Todo not found")


@router.post("/", response_model=TodoRead, status_code=status.HTTP_201_CREATED)
def create_todo(data: TodoCreate, current_user: CurrentUserDep, service: TodoServiceDep):
    return service.create_todo(current_user.id, data)


# Query params: GET /todos/?completed=false&offset=0&limit=20
@router.get("/", response_model=list[TodoRead])
def list_todos(
    current_user: CurrentUserDep,
    service: TodoServiceDep,
    completed: bool | None = None,
    offset: int = Query(default=0, ge=0),
    limit: int = Query(default=100, ge=1, le=100),  # cap so nobody asks for 1M rows
):
    return service.list_todos(current_user.id, completed, offset, limit)


@router.get("/{todo_id}", response_model=TodoRead)
def read_todo(todo_id: int, current_user: CurrentUserDep, service: TodoServiceDep):
    todo = service.get_todo(current_user.id, todo_id)
    if todo is None:
        raise todo_not_found()
    return todo


# PATCH also covers "mark as done": send {"completed": true}
@router.patch("/{todo_id}", response_model=TodoRead)
def update_todo(todo_id: int, data: TodoUpdate, current_user: CurrentUserDep, service: TodoServiceDep):
    todo = service.update_todo(current_user.id, todo_id, data)
    if todo is None:
        raise todo_not_found()
    return todo


@router.delete("/{todo_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_todo(todo_id: int, current_user: CurrentUserDep, service: TodoServiceDep):
    if not service.delete_todo(current_user.id, todo_id):
        raise todo_not_found()
