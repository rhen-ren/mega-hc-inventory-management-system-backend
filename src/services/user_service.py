from fastapi.exceptions import HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import select
from src.models.user_model import User

from src.schemas.user_schema import UserResponse

def get_current_user(user_id: int, db: Session):

    current_user: User = db.get(User, user_id)
    if not current_user:
        raise HTTPException(401, "User not found")

    return current_user

def get_users(db: Session):
    users: list[User] = db.execute(select(User)).scalars().all()
    if not users:
        raise HTTPException(404, "Not Found")

    return [UserResponse.model_validate(user) for user in users]

def get_user(user_id: int, db: Session):

    user: User = db.get(User, user_id)
    if not user:
        raise HTTPException(404, "Not Found")

    return UserResponse.model_validate(user)