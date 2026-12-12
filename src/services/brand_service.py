from sqlalchemy.orm import Session
from sqlalchemy import select, func
from src.schemas.brand_schema import BrandResponse, BrandCreate, BrandCount
from src.models.brand_model import Brand
from fastapi.exceptions import HTTPException

def get_brands_count(db: Session) -> BrandCount:
    manufacturers_count = db.execute(select(func.count()).select_from(Brand)).scalars().one()


    return BrandCount(count=manufacturers_count)

def get_brands(page: int, limit: int, db: Session) -> list[BrandResponse]:
    offset = (page - 1) * limit
    brands: list[Brand] = db.execute(select(Brand).offset(offset).limit(limit)).scalars().all()

    return [BrandResponse.model_validate(brand) for brand in brands]

def get_brand(brand_id: int, db: Session) -> BrandResponse:
    brand = db.get(Brand, brand_id)

    return BrandResponse.model_validate(brand)

def create_brand(data: BrandCreate, db: Session) -> BrandResponse:
    brand: Brand = Brand(
        manufacturer_id = data.manufacturer_id,
        brand_name = data.brand_name
    )

    db.add(brand)
    db.commit()
    db.refresh(brand)


    return BrandResponse.model_validate(brand)

def update_brand(brand_id: int, data: BrandCreate, db: Session):
    current_brand = db.get(Brand, brand_id)

    current_brand.brand_name = data.brand_name
    current_brand.manufacturer_id = data.manufacturer_id

    db.commit()
    db.refresh(current_brand)

    return BrandResponse.model_validate(current_brand)

def delete_brand(brand_id: int, db: Session) -> dict:
    current_brand = db.get(Brand, brand_id)

    if current_brand.supplier_brands:
        raise HTTPException(409)

    db.delete(current_brand)
    db.commit()

    return {"message" : "Deleted"}
