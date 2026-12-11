from sqlalchemy.orm import Session
from sqlalchemy import select, func
from src.schemas.manufacturer_schema import ManufacturerResponse, ManufacturerCreate, ManufacturerCount
from src.models.manufacturer_model import Manufacturer
from fastapi.exceptions import HTTPException

def get_manufacturers_count(db: Session):
    manufacturers_count = db.execute(select(func.count()).select_from(Manufacturer)).scalars().one()


    return ManufacturerCount(count=manufacturers_count)

def get_manufacturers(page: int, limit: int, db: Session) -> list[ManufacturerResponse]:
    offset = (page - 1) * limit
    manufacturers: list[Manufacturer] = db.execute(select(Manufacturer).offset(offset).limit(limit)).scalars().all()

    return [ManufacturerResponse.model_validate(manufacturer) for manufacturer in manufacturers]

def get_manufacturer(manufacturer_id: int, db: Session) -> ManufacturerResponse:
    manufacturer: Manufacturer = db.get(Manufacturer, manufacturer_id)

    return ManufacturerResponse.model_validate(manufacturer)

def create_manufacturer(data: ManufacturerCreate, db: Session):
    manufacturer: Manufacturer = Manufacturer(
        manufacturer = data.manufacturer
    )

    db.add(manufacturer)
    db.commit()
    db.refresh(manufacturer)

    return ManufacturerResponse.model_validate(manufacturer)

def update_manufacturer(manufacturer_id: int, data: ManufacturerCreate, db: Session):
    current_manufacturer = db.get(Manufacturer, manufacturer_id)

    if not current_manufacturer:
        raise HTTPException(404)

    current_manufacturer.manufacturer = data.manufacturer

    db.commit()
    db.refresh(current_manufacturer)

    return current_manufacturer

def delete_manufacturer(manufacturer_id: int, db: Session):
    current_manufacturer: Manufacturer = db.get(Manufacturer, manufacturer_id)

    if current_manufacturer.brands:
        raise HTTPException(409)
        
    db.delete(current_manufacturer)
    db.commit()
    return {"message" : "Deleted"}