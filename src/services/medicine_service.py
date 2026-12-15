from sqlalchemy.orm import Session
from sqlalchemy import func, select
from src.schemas.medicine_schema import MedicineCreate, MedicineResponse, MedicineCount
from src.schemas.medical_consumable_schema import MedicalConsumableResponse, MedicalConsumableCreate, MedicalConsumableOut
from src.models.medical_consumable_model import MedicalConsumable
from src.models.medicine_model import Medicine
from src.models.batch_model import Batch
from src.models.history_model import History
from src.models.supplier_model import Supplier
from fastapi.exceptions import HTTPException

def medicine_count(db: Session):
    medicine_count = db.execute(select(func.count()).select_from(Medicine)).scalars().one()

    return MedicineCount(
        count=medicine_count

    )

def get_medicines(page: int, limit: int, db: Session):
    offset = (page - 1) * limit
    medicines: list[MedicalConsumable] = db.execute(select(MedicalConsumable).join(MedicalConsumable.batch).join(MedicalConsumable.medicine).offset(offset).limit(limit)).scalars().all()

    return [MedicalConsumableResponse.model_validate(medicine) for medicine in medicines]

def get_medicine(batch_id: int, db: Session):
    medicine: MedicalConsumable = db.execute(select(MedicalConsumable).join(MedicalConsumable.batch).join(MedicalConsumable.medicine).where(Batch.batch_id == batch_id)).scalars().one()

    supplier = db.execute(select(Supplier).where(Supplier.supplier_id == medicine.batch.supplier_id)).scalars().one()

    
    toReturn = MedicalConsumableResponse.model_validate(medicine)
    setattr(toReturn, "supplier", supplier.business_name)

    return toReturn

def create_medicine(data: MedicalConsumableCreate, db: Session) -> dict:
    try:
        current_supplier: Supplier = db.get(Supplier, data.medicine.supplier_id)
        new_batch: Batch = Batch(
            supplier_id = data.medicine.supplier_id,
            is_medical_consumable = True
        )

        db.add(new_batch)
        db.flush()

        new_history: History = History(
            batch_id = new_batch.batch_id,
            user_id = data.medicine.user_id,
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

        new_medicine: Medicine = Medicine(
            medical_consumable_id = new_medical_consumable.medical_consumable_id,
            medicine_name = data.medicine.medicine_name,
            dosage_strength = data.medicine.dosage_strength,
            form = data.medicine.form
        )
        db.add(new_medicine)
        db.commit()

        return {
            "batch_id": new_batch.batch_id,
            "medicine_name": new_medicine.medicine_name,
            "dosage_strength" : new_medicine.dosage_strength,
            "form": new_medicine.form,
            "quantity": new_medical_consumable.quantity,
            "expiration_date": new_medical_consumable.expiration_date,
            "supplier_name": current_supplier.business_name
        }
    except Exception as e:
        db.rollback()
        print(repr(e))
        raise HTTPException(500)

def update_medicine(batch_id: int, data: MedicalConsumableCreate, db: Session):
    try:
        
        current_medicine: MedicalConsumable = db.execute(select(MedicalConsumable).join(MedicalConsumable.batch).join(MedicalConsumable.medicine).where(Batch.batch_id == batch_id)).scalars().one()
        prev_quantity = current_medicine.quantity
        
        if data.quantity_out:
            current_medicine.quantity -= data.quantity_out

        else:
            current_medicine.quantity = data.quantity
            current_medicine.batch.supplier_id = data.medicine.supplier_id
            current_medicine.medicine.medicine_name = data.medicine.medicine_name
            current_medicine.medicine.dosage_strength = data.medicine.dosage_strength
            current_medicine.medicine.form = data.medicine.form
            current_medicine.expiration_date = data.expiration_date
            db.flush()

        new_history: History = History(
            batch_id = current_medicine.batch_id,
            user_id = data.medicine.user_id,
            in_or_out = "Out",
            quantity = prev_quantity
        )
        db.add(new_history)
        db.commit()

        return MedicalConsumableResponse.model_validate(current_medicine)
    except Exception as e:
        db.rollback()
        raise HTTPException(500)