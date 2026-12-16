from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from src.schemas.non_medical_consumable_schema import NonMedicalConsumableCreate, NonMedicalConsumableResponse
from src.schemas.furniture_schema import FurnitureCount, FurnitureResponse
from src.dependency import get_current_user, get_db
from src.services import furniture_service

router = APIRouter(prefix="/furnitures", tags=["NonMedicalConsumable"])

@router.get("/count", response_model=FurnitureCount, dependencies=[Depends(get_current_user)])
def get_furniture_count(db: Session = Depends(get_db)) -> FurnitureCount:
    return furniture_service.furniture_count(db)

@router.get("/", response_model=list[NonMedicalConsumableResponse], dependencies=[Depends(get_current_user)])
def get_furnitures(page:int, limit: int, db: Session = Depends(get_db)):
    furnitures: list[NonMedicalConsumableResponse] = furniture_service.get_furnitures(page, limit, db)
    return furnitures

@router.get("/{furniture_id}", response_model=NonMedicalConsumableResponse, dependencies=[Depends(get_current_user)])
def get_furniture(furniture_id: int, db: Session = Depends(get_db)):
    furniture: NonMedicalConsumableResponse = furniture_service.get_furniture(furniture_id, db)

    return furniture

@router.post("/", dependencies=[Depends(get_current_user)])
def create_furniture(data: list[NonMedicalConsumableCreate], db: Session = Depends(get_db)) -> dict:
    created_furniture: dict = furniture_service.create_furniture(data, db)

    return created_furniture

@router.patch("/{furniture_id}", response_model=FurnitureResponse, dependencies=[Depends(get_current_user)])
def update_furniture(furniture_id: int, data: NonMedicalConsumableCreate, db: Session = Depends(get_db)):
    current_furniture: FurnitureResponse = furniture_service.update_furniture(furniture_id, data, db)

    return current_furniture