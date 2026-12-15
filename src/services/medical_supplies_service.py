from sqlalchemy.orm import Session
from sqlalchemy import func, select
from src.schemas.medical_supplies_schema import MedicalSuppliesCreate, MedicalSuppliesResponse, MedicalSuppliesCount
from src.schemas.medical_consumable_schema import MedicalConsumableResponse, MedicalConsumableCreate, MedicalConsumableOut
from src.models.medical_consumable_model import MedicalConsumable
from src.models.medical_supplies_model import MedicalSupplies
from src.models.batch_model import Batch
from src.models.history_model import History
from src.models.supplier_model import Supplier
from fastapi.exceptions import HTTPException

def medical_supplies_count(db: Session):
    medical_supplies_count = db.execute(select(func.count()).select_from(MedicalSupplies)).scalars().one()

    return MedicalSuppliesCount(
        count=medical_supplies_count

    )

def get_medical_supplies(page: int, limit: int, db: Session):
    offset = (page - 1) * limit
    medical_supplies: list[MedicalConsumable] = db.execute(select(MedicalConsumable).join(MedicalConsumable.batch).join(MedicalConsumable.medical_supplies).offset(offset).limit(limit)).scalars().all()

    return [MedicalConsumableResponse.model_validate(medical_supply) for medical_supply in medical_supplies]

def get_medical_supply(batch_id: int, db: Session):
    medical_supply: MedicalConsumable = db.execute(select(MedicalConsumable).join(MedicalConsumable.batch).join(MedicalConsumable.medical_supplies).where(Batch.batch_id == batch_id)).scalars().one()

    supplier = db.execute(select(Supplier).where(Supplier.supplier_id == medical_supply.batch.supplier_id)).scalars().one()

    
    toReturn = MedicalConsumableResponse.model_validate(medical_supply)
    setattr(toReturn, "supplier", supplier.business_name)

    return toReturn

def create_medical_supplies(data: MedicalConsumableCreate, db: Session) -> dict:
    try:
        current_supplier: Supplier = db.get(Supplier, data.medical_supplies.supplier_id)
        new_batch: Batch = Batch(
            supplier_id = data.medical_supplies.supplier_id,
            is_medical_consumable = True
        )

        db.add(new_batch)
        db.flush()

        new_history: History = History(
            batch_id = new_batch.batch_id,
            user_id = data.medical_supplies.user_id,
            in_or_out = "In",
            quantity = data.quantity
        )

        db.add(new_history)
        db.flush()

        new_medical_consumable: MedicalConsumable = MedicalConsumable(
            batch_id = new_batch.batch_id,
            type = data.type,
            quantity = data.quantity,
            expiration_date = data.expiration_date
        )

        db.add(new_medical_consumable)
        db.flush()

        new_medical_supplies: MedicalSupplies = MedicalSupplies(
            medical_consumable_id = new_medical_consumable.medical_consumable_id,
            item_name = data.medical_supplies.item_name,
            unit = data.medical_supplies.unit,
            description = data.medical_supplies.description
        )
        db.add(new_medical_supplies)
        db.commit()

        return {
            "batch_id": new_batch.batch_id,
            "item_name": new_medical_supplies.item_name,
            "unit" : new_medical_supplies.unit,
            "description": new_medical_supplies.description,
            "quantity": new_medical_consumable.quantity,
            "expiration_date": new_medical_consumable.expiration_date,
            "supplier_name": current_supplier.business_name
        }
    except Exception as e:
        db.rollback()
        print("Error" + str(e))
        raise HTTPException(500)

def update_medical_supplies(batch_id: int, data: MedicalConsumableCreate, db: Session):
    try:
        
        current_medical_supplies: MedicalConsumable = db.execute(select(MedicalConsumable).join(MedicalConsumable.batch).join(MedicalConsumable.medical_supplies).where(Batch.batch_id == batch_id)).scalars().one()
        prev_quantity = current_medical_supplies.medical_supplies.unit
        # this is actually the unit
    
        if data.quantity_out:
            current_medical_supplies.medical_supplies.unit -= data.quantity_out

        else:
            current_medical_supplies.batch.supplier_id = data.medical_supplies.supplier_id
            current_medical_supplies.medical_supplies.item_name = data.medical_supplies.item_name
            current_medical_supplies.quantity = data.quantity
            current_medical_supplies.medical_supplies.unit = data.medical_supplies.unit
            current_medical_supplies.expiration_date = data.expiration_date
            current_medical_supplies.medical_supplies.description = data.medical_supplies.description
            db.flush()

        new_history: History = History(
            batch_id = current_medical_supplies.batch_id,
            user_id = data.medical_supplies.user_id,
            in_or_out = "Out",
            quantity = prev_quantity
        )
        db.add(new_history)
        db.commit()

        return MedicalConsumableResponse.model_validate(current_medical_supplies)
    except Exception as e:
        db.rollback()
        print(type(e).__name__, str(e))
        raise HTTPException(status_code=500, detail=str(e))