from sqlalchemy.orm import Session
from models.users import User

class UserRepository:
    def __init__(self, db:Session):
        self.db = db

    #Returns an object of type User
    def get_by_id(self, user_id: int):
        return self.db.get(User, user_id)

    def get_by_email(self, user_email: str):
        return self.db.query(User).filter(User.email == user_email).first()

    def create(self, user: User):
        self.db.add(user)
        self.db.commit()
        self.db.refresh(user)
        return user

    def update(self,user: User):
        self.db.add(user)
        self.db.commit()
        self.db.refresh(user)
        return user

    def delete(self, user: User):
        # Todos are deleted too thanks to cascade_delete in models/users.py
        self.db.delete(user)
        self.db.commit()
