from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from src.services import supplier_service
from src.dependency import get_db, get_current_user
from src.schemas.supplier_schema import SupplierCreate, SupplierResponse, SupplierCount

router = APIRouter(prefix="/suppliers", tags=["Suppliers"])

@router.get("/count", response_model=SupplierCount, dependencies=[Depends(get_current_user)])
def get_brands_count(db: Session = Depends(get_db)) -> SupplierCount:
    count: SupplierCount = supplier_service.get_supplier_brands_count(db)

    return count

@router.get("/", response_model=list[SupplierResponse], dependencies=[Depends(get_current_user)])
def get_suppliers(page:int, limit:int, db: Session = Depends(get_db)) -> list[SupplierResponse]:
    suppliers: list[SupplierResponse] = supplier_service.get_suppliers(page, limit, db)
    return suppliers

@router.get("/{supplier_id}/{brand_name}", dependencies=[Depends(get_current_user)])
def get_supplier(supplier_id: int, brand_name: str,  db: Session = Depends(get_db)):
    return supplier_service.get_supplier(supplier_id, brand_name, db)

# @router.post("/", dependencies=[Depends(get_current_user)], response_model=SupplierResponse)
# def create_supplier(data: SupplierCreate, db: Session = Depends(get_db)) -> SupplierResponse:
#         new_supplier: SupplierResponse = supplier_service.create_supplier(data, db)
#         return new_supplier

@router.post("/", response_model=SupplierResponse, dependencies=[Depends(get_current_user)])
def create_supplier(data: SupplierCreate, db: Session = Depends(get_db)) -> SupplierResponse:
        new_supplier: SupplierResponse = supplier_service.create_supplier(data, db)
        return new_supplier

@router.patch("/{supplier_id}/{brand_id}", response_model=SupplierResponse, dependencies=[Depends(get_current_user)])
def update_supplier(supplier_id: int, brand_id: int, data: SupplierCreate, db: Session = Depends(get_db)) -> SupplierResponse:
     updated_supplier: SupplierResponse = supplier_service.update_supplier(supplier_id, brand_id, data, db)

     return updated_supplier

@router.delete("/{supplier_id}", dependencies=[Depends(get_current_user)])
def delete_supplier(supplier_id: int, db: Session = Depends(get_db)) -> dict:
     return supplier_service.delete_supplier(supplier_id, db)