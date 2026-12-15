from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from src.schemas.history_schema import HistoryCreate, HistoryResponse, HistoryCount
from src.services import history_service
from src.dependency import get_current_user, get_db

router = APIRouter(prefix="/histories", tags=["Vaccine"])

@router.get("/count", response_model=HistoryCount, dependencies=[Depends(get_current_user)])
def get_history_count(db: Session = Depends(get_db)) -> HistoryCount:
    return history_service.history_count(db)

@router.get("/", response_model=list[HistoryResponse], dependencies=[Depends(get_current_user)])
def get_histories(page:int, limit: int, db: Session = Depends(get_db)):
    histories: list[HistoryResponse] = history_service.get_histories(page, limit, db)
    return histories

# @router.get("/{batch_id}", response_model=MedicalConsumableResponse, dependencies=[Depends(get_current_user)])
# def get_vaccine(batch_id: int, db: Session = Depends(get_db)):
#     vaccine: MedicalConsumableResponse = vaccine_service.get_vaccine(batch_id, db)

#     return vaccine

# @router.post("/", dependencies=[Depends(get_current_user)])
# def create_vaccine(data: MedicalConsumableCreate, db: Session = Depends(get_db)) -> dict:
#     created_vaccine: dict = vaccine_service.create_vaccine(data, db)

#     return created_vaccine

@router.get("/{batch_id}/{user_id}", dependencies=[Depends(get_current_user)])
def revert_history(batch_id: int, user_id: int , db: Session = Depends(get_db)) -> dict:
    return history_service.revert_history(batch_id, user_id, db)