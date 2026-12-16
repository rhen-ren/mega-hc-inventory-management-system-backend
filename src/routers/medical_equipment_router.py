from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from src.dependency import get_current_user, get_db
from src.schemas.medical_equipment_schema import (
    MedicalEquipmentCount,
    MedicalEquipmentResponse,
)
from src.schemas.non_medical_consumable_schema import (
    NonMedicalConsumableCreate,
    NonMedicalConsumableResponse,
)
from src.services import medical_equipment_service

router = APIRouter(prefix="/medical_equipments", tags=["NonMedicalConsumable"])


@router.get("/count", response_model=MedicalEquipmentCount, dependencies=[Depends(get_current_user)])
def get_medical_equipment_count(db: Session = Depends(get_db)) -> MedicalEquipmentCount:
    return medical_equipment_service.medical_equipment_count(db)


@router.get("/", response_model=list[NonMedicalConsumableResponse], dependencies=[Depends(get_current_user)])
def get_medical_equipments(page: int, limit: int, db: Session = Depends(get_db)):
    medical_equipments: list[NonMedicalConsumableResponse] = (
        medical_equipment_service.get_medical_equipments(page, limit, db)
    )
    return medical_equipments


@router.get("/{medical_equipment_id}", response_model=NonMedicalConsumableResponse, dependencies=[Depends(get_current_user)])
def get_medical_equipment(medical_equipment_id: int, db: Session = Depends(get_db)):
    medical_equipment: NonMedicalConsumableResponse = (
        medical_equipment_service.get_medical_equipment(medical_equipment_id, db)
    )
    return medical_equipment


@router.post("/", dependencies=[Depends(get_current_user)])
def create_medical_equipment(data: list[NonMedicalConsumableCreate], db: Session = Depends(get_db)) -> dict:
    created_medical_equipment: dict = medical_equipment_service.create_medical_equipment(data, db)
    return created_medical_equipment


@router.patch("/{medical_equipment_id}", response_model=MedicalEquipmentResponse, dependencies=[Depends(get_current_user)])
def update_medical_equipment(
    medical_equipment_id: int, data: NonMedicalConsumableCreate, db: Session = Depends(get_db)
):
    current_medical_equipment: MedicalEquipmentResponse = (
        medical_equipment_service.update_medical_equipment(medical_equipment_id, data, db)
    )
    return current_medical_equipment
