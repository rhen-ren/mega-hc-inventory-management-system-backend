from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from src.dependency import get_db, get_current_user
from src.schemas.brand_schema import BrandResponse, BrandCreate, BrandCount
from src.services import brand_service

router = APIRouter(prefix="/brands", tags=["Brand"])

@router.get("/count", response_model=BrandCount, dependencies=[Depends(get_current_user)])
def get_brands_count(db: Session = Depends(get_db)) -> BrandCount:
    count: BrandCount = brand_service.get_brands_count(db)

    return count

@router.get("/", response_model=list[BrandResponse], dependencies=[Depends(get_current_user)])
def get_brands(page: int, limit: int, db: Session = Depends(get_db)) -> list[BrandResponse]:

    brands: list[BrandResponse] = brand_service.get_brands(page, limit, db)

    return brands

@router.get("/{brand_id}", response_model=BrandResponse, dependencies=[Depends(get_current_user)])
def get_brand(brand_id: int, db: Session = Depends(get_db)) -> BrandResponse:
    brand: BrandResponse = brand_service.get_brand(brand_id, db)

    return brand

@router.post("/", response_model=BrandResponse, dependencies=[Depends(get_current_user)])
def create_brand(data: BrandCreate, db: Session = Depends(get_db)) -> BrandResponse:
    brand: BrandResponse = brand_service.create_brand(data, db)

    return brand

@router.patch("/{brand_id}", response_model=BrandResponse, dependencies=[Depends(get_current_user)])
def update_brand(brand_id: int, data: BrandCreate, db: Session = Depends(get_db)) -> BrandResponse:
    brand: BrandResponse = brand_service.update_brand(brand_id, data, db)

    return brand

@router.delete("/{brand_id}", dependencies=[Depends(get_current_user)])
def delete_brand(brand_id: int, db: Session = Depends(get_db)) -> dict:
    return brand_service.delete_brand(brand_id, db)