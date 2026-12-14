from fastapi.exceptions import HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import select, func
from src.models.user_model import User
from src.models.role_model import Role
from pwdlib import PasswordHash

from src.schemas.user_schema import UserResponse, UserCreate, UsersCount

def get_users_count(db: Session):
    user_count: UsersCount = db.execute(select(func.count()).select_from(User).join(Role).where(Role.role != "Inactive")).scalars().one()

    return UsersCount(
        count=user_count
    )

def get_current_user(user_id: int, db: Session):

    current_user: User = db.get(User, user_id)
    if not current_user:
        raise HTTPException(401, "User not found")

    return current_user

def get_users(page:int, limit:int, db: Session):
    offset = (page - 1) * limit;
    users: list[User] = db.execute(select(User).offset(offset).limit(limit)).scalars().all()
    if not users:
        raise HTTPException(404, "Not Found")

    return [UserResponse.model_validate(user) for user in users]

def get_user(user_id: int, db: Session):

    user: User = db.get(User, user_id)
    if not user:
        raise HTTPException(404, "Not Found")

    return UserResponse.model_validate(user)

def update_user(user_id: int, data: UserCreate, db: Session) -> UserResponse:
    password_hash = PasswordHash.recommended()

    current_user: User = db.get(User, user_id)

    if data.password:
        new_user_hashed_password: str = password_hash.hash(data.password)
        current_user.hashed_password = new_user_hashed_password

    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(current_user, key, value)

    

    db.commit()
    db.refresh(current_user)

    return UserResponse.model_validate(current_user)

def create_user(data: UserCreate, db: Session):
    password_hash = PasswordHash.recommended()

    password_in_hash = password_hash.hash(data.password)

    new_user: User = User(
    employee_number = data.employee_number,
    first_name = data.first_name,
    middle_name = data.middle_name,
    last_name = data.last_name,
    suffix = data.suffix,
    birthdate = data.birthdate,
    phone_number = data.phone_number,
    email_address = data.email_address,
    hashed_password = password_in_hash,
    role_id = data.role_id
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return UserResponse.model_validate(new_user)


    