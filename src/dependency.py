from src.db import SessionLocal
from fastapi import Request, Depends
from fastapi.exceptions import HTTPException
from sqlalchemy.orm import Session
from src.services import user_service
from datetime import datetime

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def get_current_user(request: Request, db: Session = Depends(get_db)):
    user_id:int = request.session.get("user_id")
    if not user_id:
        raise HTTPException(401)

    user = user_service.get_current_user(user_id, db)
    if not user:
        request.session.clear()
        raise HTTPException(401)

    request.session["last_activity"] = datetime.now().isoformat()


