from sqlalchemy.orm import Session
from sqlalchemy import select
from fastapi.exceptions import HTTPException
from pwdlib import PasswordHash
from src.models.user_model import User
from src.schemas.user_schema import UserLoginResponse

def login_user(username: str, password: str, db: Session) -> UserLoginResponse:
    password_hash = PasswordHash.recommended()

    user: User = db.execute(select(User).where(User.email_address == username)).scalars().first()

    if not user:
        raise HTTPException(401)

    if user.role_id > 2:
        raise HTTPException(403)
    
    is_valid = password_hash.verify(password, user.hashed_password)

    if not is_valid:
        raise HTTPException(500)


    
    return UserLoginResponse.model_validate(user)