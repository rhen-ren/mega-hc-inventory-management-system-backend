from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from src.schemas.vaccine_schema import VaccineCount, VaccineResponse, VaccineCreate
from src.schemas.medical_consumable_schema import MedicalConsumableResponse, MedicalConsumableCreate
from src.dependency import get_current_user, get_db
from src.services import vaccine_service

router = APIRouter(prefix="/vaccines", tags=["MedicalConsumable"])

@router.get("/count", response_model=VaccineCount, dependencies=[Depends(get_current_user)])
def get_vaccines_count(db: Session = Depends(get_db)) -> VaccineCount:
    return vaccine_service.vaccine_count(db)

@router.get("/", response_model=list[MedicalConsumableResponse], dependencies=[Depends(get_current_user)])
def get_vaccines(page:int, limit: int, db: Session = Depends(get_db)):
    vaccines: list[MedicalConsumableResponse] = vaccine_service.get_vaccines(page, limit, db)
    return vaccines

@router.get("/{batch_id}", response_model=MedicalConsumableResponse, dependencies=[Depends(get_current_user)])
def get_vaccine(batch_id: int, db: Session = Depends(get_db)):
    vaccine: MedicalConsumableResponse = vaccine_service.get_vaccine(batch_id, db)

    return vaccine

@router.post("/", dependencies=[Depends(get_current_user)])
def create_vaccine(data: MedicalConsumableCreate, db: Session = Depends(get_db)) -> dict:
    created_vaccine: dict = vaccine_service.create_vaccine(data, db)

    return created_vaccine

@router.patch("/{batch_id}", response_model=MedicalConsumableResponse, dependencies=[Depends(get_current_user)])
def udate_router(batch_id: int, data: MedicalConsumableCreate, db: Session = Depends(get_db)):
    current_vaccine: MedicalConsumableResponse = vaccine_service.update_vaccine(batch_id, data, db)

    return current_vaccine