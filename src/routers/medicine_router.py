from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from src.schemas.medicine_schema import MedicineResponse, MedicineCreate, MedicineCount
from src.schemas.medical_consumable_schema import MedicalConsumableResponse, MedicalConsumableCreate
from src.dependency import get_current_user, get_db
from src.services import medicine_service

router = APIRouter(prefix="/medicines", tags=["MedicalConsumable"])

@router.get("/count", response_model=MedicineCount, dependencies=[Depends(get_current_user)])
def get_medicines_count(db: Session = Depends(get_db)) -> MedicineCount:
    return medicine_service.medicine_count(db)

@router.get("/", response_model=list[MedicalConsumableResponse], dependencies=[Depends(get_current_user)])
def get_medicines(page:int, limit: int, db: Session = Depends(get_db)):
    medicines: list[MedicalConsumableResponse] = medicine_service.get_medicines(page, limit, db)
    return medicines

@router.get("/{batch_id}", response_model=MedicalConsumableResponse, dependencies=[Depends(get_current_user)])
def get_medicine(batch_id: int, db: Session = Depends(get_db)):
    medicine: MedicalConsumableResponse = medicine_service.get_medicine(batch_id, db)

    return medicine

@router.post("/", dependencies=[Depends(get_current_user)])
def create_medicine(data: MedicalConsumableCreate, db: Session = Depends(get_db)) -> dict:
    created_medicine: dict = medicine_service.create_medicine(data, db)

    return created_medicine

@router.patch("/{batch_id}", response_model=MedicalConsumableResponse, dependencies=[Depends(get_current_user)])
def update_medicine(batch_id: int, data: MedicalConsumableCreate, db: Session = Depends(get_db)):
    current_medicine: MedicalConsumableResponse = medicine_service.update_medicine(batch_id, data, db)

    return current_medicine