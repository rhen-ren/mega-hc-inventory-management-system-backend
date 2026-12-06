from sqlalchemy.orm import Session
from sqlalchemy import select
from fastapi.exceptions import HTTPException
from src.schemas.supplier_schema import SupplierCreate, SupplierResponse
from src.models.supplier_model import Supplier

def get_suppliers(db: Session) -> list[SupplierResponse]:
    suppliers: list[Supplier] = db.execute(select(Supplier)).scalars().all()
    return [SupplierResponse.model_validate(supplier) for supplier in suppliers]

def get_supplier(supplier_id: int, db: Session) -> SupplierResponse:
    supplier = db.get(Supplier, supplier_id)

    return SupplierResponse.model_validate(supplier)

def create_supplier(data: SupplierCreate, db: Session) -> SupplierResponse:
    new_supplier: Supplier = Supplier(
        business_name = data.business_name,
        business_address = data.business_address,
        business_email_address = data.business_email_address,
        business_contact_number = data.business_contact_number,
        representative_first_name = data.representative_first_name,
        representative_middle_name = data.representative_middle_name,
        representative_last_name = data.representative_last_name,
        representative_suffix = data.representative_suffix,
        representative_email_address = data.representative_email_address,
        representative_contact_number = data.representative_contact_number
    )

    db.add(new_supplier)
    db.commit()
    db.refresh(new_supplier)


    return SupplierResponse.model_validate(new_supplier)