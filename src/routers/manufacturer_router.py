from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from src.schemas.manufacturer_schema import ManufacturerCreate, ManufacturerResponse, ManufacturerCount
from src.dependency import get_current_user, get_db
from src.services import manufacturer_service

router = APIRouter(prefix="/manufacturers", tags=["Manufacturer"])

@router.get("/count", response_model=ManufacturerCount, dependencies=[Depends(get_current_user)])
def get_manufacturers_count(db: Session = Depends(get_db)) -> ManufacturerCount:
    count: ManufacturerCount = manufacturer_service.get_manufacturers_count(db)

    return count

@router.get("/", response_model=list[ManufacturerResponse], dependencies=[Depends(get_current_user)])
def get_manufacturers(page:int, limit:int, db: Session = Depends(get_db)) -> list[ManufacturerResponse]:
    manufacturers: list[ManufacturerResponse] = manufacturer_service.get_manufacturers(page, limit, db)

    return manufacturers

@router.get("/{manufacturer_id}", response_model=ManufacturerResponse, dependencies=[Depends(get_current_user)])
def get_manufacturer(manufacturer_id: int, db: Session = Depends(get_db)) -> ManufacturerResponse:
    manufacturer: ManufacturerResponse = manufacturer_service.get_manufacturer(manufacturer_id, db)

    return manufacturer

@router.post("/", response_model=ManufacturerResponse, dependencies=[Depends(get_current_user)])
def create_manufacturer(data: ManufacturerCreate, db: Session = Depends(get_db)) -> ManufacturerResponse:
    manufacturer: ManufacturerResponse = manufacturer_service.create_manufacturer(data, db)

    return manufacturer

@router.patch("/{manufacturer_id}", response_model=ManufacturerResponse, dependencies=[Depends(get_current_user)])
def update_manufacturer(manufacturer_id: int, data: ManufacturerCreate, db: Session = Depends(get_db)) -> ManufacturerResponse:
    manufacturer: ManufacturerResponse = manufacturer_service.update_manufacturer(manufacturer_id, data, db)

    return manufacturer

@router.delete("/{manufacturer_id}", dependencies=[Depends(get_current_user)])
def delete_manufacturer(manufacturer_id: int, db: Session = Depends(get_db)) -> dict:
    manufacturer: dict = manufacturer_service.delete_manufacturer(manufacturer_id, db)

    return manufacturer


