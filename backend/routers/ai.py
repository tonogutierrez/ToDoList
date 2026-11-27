from fastapi import APIRouter, HTTPException, status
from dependencies import AIServiceDep, CurrentUserDep, TodoServiceDep
from schemas.ai import ParseRequest, TodoSuggestion
from Service.ai_Service import AIError

router = APIRouter(prefix="/ai", tags=["ai"])

# Only SUGGESTS todos, it does not save anything.
# current_user is not used inside, but asking for it means only logged-in
# users can call this endpoint (and spend your API money).
@router.post("/parse-todos", response_model=list[TodoSuggestion])
def parse_todos(data: ParseRequest, current_user: CurrentUserDep, service: AIServiceDep):
    try:
        return service.parse_todos(data.text)
    except AIError as e:
        raise HTTPException(status_code=e.status_code, detail=str(e))

# Suggests subtasks for one of YOUR todos (also saves nothing).
# Two services in one endpoint: TodoService finds the todo, AIService talks to Claude.
@router.post("/todos/{todo_id}/breakdown", response_model=list[TodoSuggestion])
def breakdown_todo(todo_id: int, current_user: CurrentUserDep, todo_service: TodoServiceDep, ai_service: AIServiceDep):
    # get_todo filters by user_id: you can't break down someone else's todo.
    todo = todo_service.get_todo(current_user.id, todo_id)
    if todo is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Todo not found")
    try:
        return ai_service.breakdown_todo(todo.title, todo.description)
    except AIError as e:
        raise HTTPException(status_code=e.status_code, detail=str(e))