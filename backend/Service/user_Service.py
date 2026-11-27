from repositories.userRepository import UserRepository
from schemas.user import UserCreate,UserUpdate
from models.users import User
from core.security import hash_password, verify_password

class UserAlreadyExists(Exception):
    pass

class UserService:
    def __init__(self, repo: UserRepository):
        self.repo = repo

    def register(self, data: UserCreate):
        if self.repo.get_by_email(data.email):
            raise UserAlreadyExists(data.email)
        user = User(
            name = data.name,
            email = data.email,
            password_hash=hash_password(data.password)
        )
        return self.repo.create(user)

    def get_user(self, user_id: int):   
        return self.repo.get_by_id(user_id)

    def update_user(self, user_id: int, data: UserUpdate):
        user = self.repo.get_by_id(user_id)
        if user is None:
            return None

        #Turn the request body into a dict, keeping ONLY the fields the client sent
        #Without exclude_unset, missing values would come as None
        update_data = data.model_dump(exclude_unset=True)

        #Obtain the new email
        new_email = update_data.get("email")
        if new_email and new_email != user.email:
            if self.repo.get_by_email(new_email):
                raise UserAlreadyExists(new_email)

        if "password" in update_data:
            user.password_hash = hash_password(update_data.pop("password"))

        user.sqlmodel_update(update_data)
        return self.repo.update(user)

    def delete_user(self, user_id: int) -> bool:
        user = self.repo.get_by_id(user_id)
        if user is None:
            return False
        self.repo.delete(user)
        return True

    def authenticate(self, email: str, password: str):
        # Returns the user if email + password match, otherwise None.
        # Same answer for "wrong email" and "wrong password" so attackers
        # can't find out which emails are registered.
        user = self.repo.get_by_email(email)
        if user is None or not verify_password(password, user.password_hash):
            return None
        return user

