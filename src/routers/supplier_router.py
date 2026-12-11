from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from src.services import supplier_service
from src.dependency import get_db, get_current_user
from src.schemas.supplier_schema import SupplierCreate, SupplierResponse

router = APIRouter(prefix="/suppliers", tags=["Suppliers"])

@router.get("/", response_model=list[SupplierResponse], dependencies=[Depends(get_current_user)])
def get_suppliers(db: Session = Depends(get_db)) -> list[SupplierResponse]:
    suppliers: list[SupplierResponse] = supplier_service.get_suppliers(db)
    return suppliers

@router.get("/{supplier_id}", dependencies=[Depends(get_current_user)])
def get_supplier(supplier_id: int, db: Session = Depends(get_db)):
    return supplier_service.get_supplier(supplier_id, db)

# @router.post("/", dependencies=[Depends(get_current_user)], response_model=SupplierResponse)
# def create_supplier(data: SupplierCreate, db: Session = Depends(get_db)) -> SupplierResponse:
#         new_supplier: SupplierResponse = supplier_service.create_supplier(data, db)
#         return new_supplier

@router.post("/", response_model=SupplierResponse)
def create_supplier(data: SupplierCreate, db: Session = Depends(get_db)) -> SupplierResponse:
        new_supplier: SupplierResponse = supplier_service.create_supplier(data, db)
        return new_supplier
