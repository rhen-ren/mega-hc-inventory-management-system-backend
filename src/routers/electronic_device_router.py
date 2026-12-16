from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from src.dependency import get_current_user, get_db
from src.schemas.electronic_device_schema import (
    ElectronicDeviceCount,
    ElectronicDeviceResponse,
)
from src.schemas.non_medical_consumable_schema import (
    NonMedicalConsumableCreate,
    NonMedicalConsumableResponse,
)
from src.services import electronic_device_service

router = APIRouter(prefix="/electronic_devices", tags=["NonMedicalConsumable"])


@router.get("/count", response_model=ElectronicDeviceCount, dependencies=[Depends(get_current_user)])
def get_electronic_device_count(db: Session = Depends(get_db)) -> ElectronicDeviceCount:
    return electronic_device_service.electronic_device_count(db)


@router.get("/", response_model=list[NonMedicalConsumableResponse], dependencies=[Depends(get_current_user)])
def get_electronic_devices(page: int, limit: int, db: Session = Depends(get_db)):
    electronic_devices: list[NonMedicalConsumableResponse] = (
        electronic_device_service.get_electronic_devices(page, limit, db)
    )
    return electronic_devices


@router.get("/{electronic_device_id}", response_model=NonMedicalConsumableResponse, dependencies=[Depends(get_current_user)])
def get_electronic_device(electronic_device_id: int, db: Session = Depends(get_db)):
    electronic_device: NonMedicalConsumableResponse = (
        electronic_device_service.get_electronic_device(electronic_device_id, db)
    )
    return electronic_device


@router.post("/", dependencies=[Depends(get_current_user)])
def create_electronic_device(data: list[NonMedicalConsumableCreate], db: Session = Depends(get_db)) -> dict:
    created_electronic_device: dict = electronic_device_service.create_electronic_device(data, db)
    return created_electronic_device


@router.patch("/{electronic_device_id}", response_model=ElectronicDeviceResponse, dependencies=[Depends(get_current_user)])
def update_electronic_device(
    electronic_device_id: int, data: NonMedicalConsumableCreate, db: Session = Depends(get_db)
):
    current_electronic_device: ElectronicDeviceResponse = (
        electronic_device_service.update_electronic_device(electronic_device_id, data, db)
    )
    return current_electronic_device
