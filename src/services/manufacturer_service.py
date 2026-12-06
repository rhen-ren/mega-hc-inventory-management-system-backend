from sqlalchemy.orm import Session
from sqlalchemy import select
from src.schemas.manufacturer_schema import ManufacturerResponse, ManufacturerCreate
from src.models.manufacturer_model import Manufacturer

def get_manufacturers(db: Session) -> ManufacturerResponse:
    manufacturers: list[Manufacturer] = db.execute(select(Manufacturer)).scalars().all()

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