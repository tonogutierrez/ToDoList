from fastapi import APIRouter, HTTPException, status
from dependencies import UserServiceDep, CurrentUserDep
from schemas.user import UserCreate, UserRead, UserUpdate
from Service.user_Service import UserAlreadyExists

router = APIRouter(prefix="/users",tags=["users"])

# response_model=UserRead: this is the "output shape" FastAPI will enforce.
# It does NOT change what the function returns internally — it only filters
# the final object before turning it into JSON for the client.
@router.post("/", response_model=UserRead, status_code=status.HTTP_201_CREATED)
def create_user(data: UserCreate, service: UserServiceDep):
    # data: already validated against UserCreate (password length, required fields, etc.)
    # service: FastAPI resolved the whole Depends chain for us here:
    #   get_session() -> get_user_repository(session) -> get_user_service(repo)
    try:
        # service.register(data) returns the FULL User object (includes password_hash).
        # Nothing has been filtered yet at this point.
        return service.register(data)

        # Right after this return, FastAPI takes that full User object and runs it
        # through response_model=UserRead, keeping only id/name/email/created_at.
        # That filtered result is what actually gets sent to the client as JSON.
    except UserAlreadyExists:
        # Domain-level exception (plain Python) gets translated here into an
        # HTTP-level error the client can actually understand.
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ya existe un usuario con ese email",
        )

# "/me" instead of "/{user_id}": the user comes from the token, so nobody
# can read, edit or delete another user just by changing the id in the URL.
# If the token is missing/invalid, CurrentUserDep already returns 401.
@router.get("/me", response_model=UserRead)
def read_me(current_user: CurrentUserDep):
    return current_user

@router.patch("/me", response_model=UserRead)
def update_me(data: UserUpdate, current_user: CurrentUserDep, service: UserServiceDep):
    try:
        user = service.update_user(current_user.id, data)
    except UserAlreadyExists:
        #the new email belongs to another user
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ya existe un usuario con ese email",
        )
    if user is None:
        # The service returns None when the user doesn't exist.
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    # response_model=UserRead filters out password_hash before sending it.
    return user

# 204 = success with no body to return.
@router.delete("/me", status_code=status.HTTP_204_NO_CONTENT)
def delete_me(current_user: CurrentUserDep, service: UserServiceDep):
    service.delete_user(current_user.id)
