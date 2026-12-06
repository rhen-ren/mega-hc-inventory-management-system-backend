from sqlalchemy.orm import Session
from sqlalchemy import select
from src.schemas.brand_schema import BrandResponse, BrandCreate
from src.models.brand_model import Brand


def get_brands(db: Session) -> list[BrandResponse]:
    brands: list[Brand] = db.execute(select(Brand)).scalars().all()

    return [BrandResponse.model_validate(brand) for brand in brands]

def create_brand(data: BrandCreate, db: Session) -> BrandResponse:
    brand: Brand = Brand(
        manufacturer_id = data.manufacturer_id,
        brand_name = data.brand_name
    )

    db.add(brand)
    db.commit()
    db.refresh(brand)


    return BrandResponse.model_validate(brand)
