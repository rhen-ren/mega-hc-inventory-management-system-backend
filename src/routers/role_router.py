from fastapi import APIRouter, Depends
from src.dependency import get_db
from sqlalchemy.orm import Session

router = APIRouter(prefix="/roles", tags=["Roles"])

@router.get("/")
def get_roles(db: Session = Depends(get_db)):
    pass

@router.get("/{user_id}")
def get_role(user_id: int, db: Session = Depends(get_db)):
    pass
