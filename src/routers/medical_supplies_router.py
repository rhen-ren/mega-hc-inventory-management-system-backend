from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from src.schemas.medical_supplies_schema import MedicalSuppliesCount, MedicalSuppliesResponse, MedicalSuppliesCreate
from src.schemas.medical_consumable_schema import MedicalConsumableResponse, MedicalConsumableCreate
from src.dependency import get_current_user, get_db
from src.services import medical_supplies_service

router = APIRouter(prefix="/medical_supplies", tags=["MedicalConsumable"])

@router.get("/count", response_model=MedicalSuppliesCount, dependencies=[Depends(get_current_user)])
def get_medical_supplies_count(db: Session = Depends(get_db)) -> MedicalSuppliesCount:
    return medical_supplies_service.medical_supplies_count(db)

@router.get("/", response_model=list[MedicalConsumableResponse], dependencies=[Depends(get_current_user)])
def get_medical_supplies(page:int, limit: int, db: Session = Depends(get_db)):
    medical_supplies: list[MedicalConsumableResponse] = medical_supplies_service.get_medical_supplies(page, limit, db)
    return medical_supplies

@router.get("/{batch_id}", response_model=MedicalConsumableResponse, dependencies=[Depends(get_current_user)])
def get_medical_supply(batch_id: int, db: Session = Depends(get_db)):
    medical_supply: MedicalConsumableResponse = medical_supplies_service.get_medical_supply(batch_id, db)

    return medical_supply

@router.post("/", dependencies=[Depends(get_current_user)])
def create_medical_supplies(data: MedicalConsumableCreate, db: Session = Depends(get_db)) -> dict:
    medical_supplies: dict = medical_supplies_service.create_medical_supplies(data, db)

    return medical_supplies

@router.patch("/{batch_id}", response_model=MedicalConsumableResponse, dependencies=[Depends(get_current_user)])
def update_medical_supplies(batch_id: int, data: MedicalConsumableCreate, db: Session = Depends(get_db)):
    current_medical_supplies: MedicalConsumableResponse = medical_supplies_service.update_medical_supplies(batch_id, data, db)

    return current_medical_supplies