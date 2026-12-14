from sqlalchemy.orm import Session
from sqlalchemy import select, func
from fastapi.exceptions import HTTPException
from src.schemas.supplier_schema import SupplierCreate, SupplierResponse, SupplierCount
from src.models.supplier_model import Supplier
from src.models.supplier_brand_model import SupplierBrand
from src.models.brand_model import Brand

def get_supplier_brands_count(db: Session) -> SupplierCount:
    supplier_brand_count = db.execute(select(func.count()).select_from(SupplierBrand)).scalars().one()

    return SupplierCount(count=supplier_brand_count)

def get_suppliers(page:int, limit: int, db: Session) -> list[SupplierResponse]:
    offset = (page - 1)*limit
    suppliers: list[Supplier] = db.execute(select(Supplier).offset(offset).limit(limit)).scalars().all()
    return [SupplierResponse.model_validate(supplier) for supplier in suppliers]

def get_supplier(supplier_id: int, brand_name: str, db: Session) -> SupplierResponse:
    brand_id = db.execute(select(Brand.brand_id).where(Brand.brand_name == brand_name)).scalars().one()
    supplier = db.execute(select(Supplier).join(Supplier.supplier_brands).where(Supplier.supplier_id == supplier_id, SupplierBrand.brand_id == brand_id)).scalars().one()

    return SupplierResponse.model_validate(supplier)

def create_supplier(data: SupplierCreate, db: Session) -> SupplierResponse:
    try:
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
            representative_contact_number = data.representative_contact_number,
        )

        db.add(new_supplier)
        db.flush()

        new_supplier_brand: SupplierBrand = SupplierBrand(
            supplier_id = new_supplier.supplier_id,
            brand_id = data.brand_id,
            status = data.brand_status
        )

        db.add(new_supplier_brand)
        db.commit()
        db.refresh(new_supplier)

        return SupplierResponse.model_validate(new_supplier)

    except Exception as e:
        db.rollback()
        raise e

def update_supplier(supplier_id: int, brand_id: int, data: SupplierCreate,  db: Session):
    current_supplier: Supplier = db.get(Supplier, supplier_id)
    

    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(current_supplier, key, value)

    db.flush()

    current_supplier_brand: SupplierBrand = db.execute(select(SupplierBrand).where(SupplierBrand.supplier_id == supplier_id, SupplierBrand.brand_id == brand_id)).scalars().one()

    current_supplier_brand.brand_id = data.brand_id
    current_supplier_brand.status = data.brand_status

    db.commit()
    db.refresh(current_supplier)

    return SupplierResponse.model_validate(current_supplier)

def delete_supplier(supplier_id: int, db: Session) -> dict:
    create_supplier: Supplier = db.get(Supplier, supplier_id)

    db.delete(create_supplier)
    db.commit()

    return {
        "message" : "Deleted"
    }



  