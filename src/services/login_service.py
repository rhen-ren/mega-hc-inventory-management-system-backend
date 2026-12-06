from sqlalchemy.orm import Session
from sqlalchemy import select
from fastapi.exceptions import HTTPException
from pwdlib import PasswordHash
from src.models.user_model import User

def login_user(username: str, password: str, db: Session):
    password_hash = PasswordHash.recommended()

    user: User = db.execute(select(User).where(User.first_name == username)).scalars().first()

    password_hash.verify(password, user.hashed_password)
    if not password_hash:
        raise HTTPException(500)

    return user