from sqlalchemy.orm import Session
from sqlalchemy import func, select
from src.schemas.furniture_schema import FurnitureCount, FurnitureResponse
from src.schemas.non_medical_consumable_schema import NonMedicalConsumableResponse, NonMedicalConsumableCreate
from src.models.vaccine_model import Vaccine
from src.models.batch_model import Batch
from src.models.non_medical_consumable_model import NonMedicalConsumable
from src.models.furniture_model import Furniture
from src.models.supplier_model import Supplier
from fastapi.exceptions import HTTPException

def furniture_count(db: Session):
    furniture_count = db.execute(select(func.count()).select_from(Furniture)).scalars().one()

    return FurnitureCount(
        count=furniture_count

    )

def get_furnitures(page: int, limit: int, db: Session):
    offset = (page - 1) * limit
    furnitures: list[NonMedicalConsumable] = db.execute(select(NonMedicalConsumable).join(NonMedicalConsumable.batch).join(NonMedicalConsumable.furnitures).offset(offset).limit(limit)).scalars().all()

    return [NonMedicalConsumableResponse.model_validate(furniture) for furniture in furnitures]

def get_furniture(furniture_id: int, db: Session):
    furniture = db.execute(
        select(NonMedicalConsumable)
        .join(NonMedicalConsumable.furnitures)
        .where(Furniture.furniture_id == furniture_id)
    ).scalars().first()

    if not furniture:
        raise HTTPException(404, "Furniture not found")

    supplier = furniture.batch.supplier

    toReturn = NonMedicalConsumableResponse.model_validate(furniture)
    toReturn.supplier = supplier.business_name
    toReturn.supplier_id = supplier.supplier_id

    return toReturn

def create_furniture(data: list[NonMedicalConsumableCreate], db: Session) -> dict:
    try:
        current_supplier: Supplier = db.get(Supplier, data[0].supplier_id)
        
        new_batch: Batch = Batch(
            supplier_id = current_supplier.supplier_id,
            is_medical_consumable = False
        )

        db.add(new_batch)
        db.flush()


        for i in data:

            new_non_medical_consumable: NonMedicalConsumable = NonMedicalConsumable(
                batch_id = new_batch.batch_id,
                asset_category = "Furniture"
            )
            
            db.add(new_non_medical_consumable)
            db.flush()

            new_furniture: Furniture = Furniture(
                non_medical_consumable_id = new_non_medical_consumable.non_medical_consumable_id,
                furniture_name = i.furniture.furniture_name,
                description = i.furniture.description,
                condition = i.furniture.condition,
                location = i.furniture.location
            )
            db.add(new_furniture)

        db.commit()

        return {
            "batch_id": new_batch.batch_id,
            "furniture_name": new_furniture.furniture_name,
            "description" : new_furniture.description,
            "condition": new_furniture.condition,
            "location": new_furniture.location,
        }
    except Exception as e:
        db.rollback()
        print(repr(e))
        raise HTTPException(500)

def update_furniture(furniture_id: int,data: NonMedicalConsumableCreate, db: Session):
    try:
        current_furniture: Furniture | None = db.execute(
            select(Furniture)
            .join(Furniture.non_medical_consumable)
            .where(Furniture.furniture_id == furniture_id)
        ).scalars().first()
        if current_furniture is None:
            raise HTTPException(status_code=404, detail="Furniture not found")
        if data.furniture is None:
            raise HTTPException(status_code=400, detail="Furniture data is required")

        batch: Batch | None = db.get(Batch, current_furniture.non_medical_consumable.batch_id)
        if batch is None:
            raise HTTPException(status_code=404, detail="Furniture batch not found")

        current_furniture.furniture_name = data.furniture.furniture_name
        current_furniture.description = data.furniture.description
        current_furniture.condition = data.furniture.condition
        current_furniture.location = data.furniture.location
        if data.supplier_id is not None:
            batch.supplier_id = data.supplier_id

        db.commit()

        return FurnitureResponse.model_validate(current_furniture)
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        print(type(e).__name__, str(e))
        raise HTTPException(status_code=500, detail=str(e))