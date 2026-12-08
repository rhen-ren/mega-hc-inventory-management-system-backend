from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from src.dependency import get_db, get_current_user
from src.schemas.brand_schema import BrandResponse, BrandCreate
from src.services import brand_service

router = APIRouter(prefix="/brands", tags=["Brand"])

@router.get("/", response_model=list[BrandResponse], dependencies=[Depends(get_current_user)])
def get_brands(db: Session = Depends(get_db)) -> list[BrandResponse]:
    brands: list[BrandResponse] = brand_service.get_brands(db)

    return brands

@router.get("/{brand_id}", response_model=BrandResponse, dependencies=[Depends(get_current_user)])
def get_brand(brand_id: int, db: Session = Depends(get_db)) -> BrandResponse:
    brand: BrandResponse = brand_service.get_brand(brand_id, db)

    return brand

@router.post("/", response_model=BrandResponse, dependencies=[Depends(get_current_user)])
def create_brand(data: BrandCreate, db: Session = Depends(get_db)):
    brand: BrandResponse = brand_service.create_brand(data, db)

    return brand