from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from src.schemas.manufacturer_schema import ManufacturerCreate, ManufacturerResponse
from src.dependency import get_current_user, get_db
from src.services import manufacturer_service

router = APIRouter(prefix="/manufacturers", tags=["Manufacturer"])

@router.get("/", response_model=list[ManufacturerResponse], dependencies=[Depends(get_current_user)])
def get_manufacturers(db: Session = Depends(get_db)) -> list[ManufacturerResponse]:
    manufacturers: list[ManufacturerResponse] = manufacturer_service.get_manufacturers(db)

    return manufacturers

@router.get("/{manufacturer_id}", response_model=ManufacturerResponse, dependencies=[Depends(get_current_user)])
def get_manufacturer(manufacturer_id: int, db: Session = Depends(get_db)) -> ManufacturerResponse:
    manufacturer: ManufacturerResponse = manufacturer_service.get_manufacturer(manufacturer_id, db)

    return manufacturer

@router.post("/", response_model=ManufacturerResponse, dependencies=[Depends(get_current_user)])
def create_manufacturer(data: ManufacturerCreate, db: Session = Depends(get_db)) -> ManufacturerResponse:
    manufacturer: ManufacturerResponse = manufacturer_service.create_manufacturer(data, db)

    return manufacturer