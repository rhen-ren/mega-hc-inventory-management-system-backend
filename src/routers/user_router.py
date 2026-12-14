from fastapi import APIRouter, Body, Request, Depends
from fastapi.exceptions import HTTPException
from sqlalchemy.orm import Session
from src.dependency import get_db, get_current_user
from src.services import login_service
from src.services import user_service
from src.schemas.user_schema import UserResponse, UserLoginResponse, UserCreate, UsersCount

router = APIRouter(prefix="/users", tags=["Users"])

@router.post("/login", response_model=UserLoginResponse)
def user_login(request: Request, username: str = Body(), password: str = Body(), db: Session = Depends(get_db)) -> UserLoginResponse:

    user = login_service.login_user(username, password, db)
    if user:
        request.session["user_id"] = user.user_id

    return user

@router.get("/count", response_model=UsersCount, dependencies=[Depends(get_current_user)])
def get_users_count(db: Session = Depends(get_db)) -> UsersCount:
    return user_service.get_users_count(db)


@router.post("/logout")
def user_logout(request: Request) -> dict:
    request.session.clear()

    return {
        "message":"Successfully logged out"
    }

@router.get("/test")
def get_users(current_user = Depends(get_current_user), db: Session = Depends(get_db)) -> dict:    
    return {
        "message" : "you are authenticated"
    }

@router.get("/",dependencies=[Depends(get_current_user)] ,response_model=list[UserResponse])
def get_users(page: int, limit: int, db: Session = Depends(get_db)) -> list[UserResponse]:
    return user_service.get_users(page, limit, db)

@router.get("/{user_id}", response_model=UserResponse, dependencies=[Depends(get_current_user)])
def get_user(user_id: int, db: Session = Depends(get_db)) -> UserResponse:
    return user_service.get_user(user_id, db)

@router.patch("/{user_id}", response_model=UserResponse, dependencies=[Depends(get_current_user)])
def get_user(user_id: int, data: UserCreate, db: Session = Depends(get_db)) -> UserResponse:
    return user_service.update_user(user_id, data, db)

@router.post("/", response_model=UserResponse, dependencies=[Depends(get_current_user)])
def create_user(data: UserCreate, db: Session = Depends(get_db)) -> UserResponse:
    new_user: UserCreate = user_service.create_user(data, db)

    return new_user