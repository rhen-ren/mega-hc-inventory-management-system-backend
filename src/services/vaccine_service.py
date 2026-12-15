from sqlalchemy.orm import Session
from sqlalchemy import func, select
from src.schemas.vaccine_schema import VaccineCreate, VaccineResponse, VaccineCount
from src.schemas.medical_consumable_schema import MedicalConsumableResponse, MedicalConsumableCreate, MedicalConsumableOut
from src.models.medical_consumable_model import MedicalConsumable
from src.models.vaccine_model import Vaccine
from src.models.batch_model import Batch
from src.models.history_model import History
from src.models.supplier_model import Supplier
from fastapi.exceptions import HTTPException

def vaccine_count(db: Session):
    vaccine_count = db.execute(select(func.count()).select_from(Vaccine)).scalars().one()

    return VaccineCount(
        count=vaccine_count

    )

def get_vaccines(page: int, limit: int, db: Session):
    offset = (page - 1) * limit
    vaccines: list[MedicalConsumable] = db.execute(select(MedicalConsumable).join(MedicalConsumable.batch).join(MedicalConsumable.vaccine).offset(offset).limit(limit)).scalars().all()

    return [MedicalConsumableResponse.model_validate(vaccine) for vaccine in vaccines]

def get_vaccine(batch_id: int, db: Session):
    vaccine: MedicalConsumable = db.execute(select(MedicalConsumable).join(MedicalConsumable.batch).join(MedicalConsumable.vaccine).where(Batch.batch_id == batch_id)).scalars().one()

    supplier = db.execute(select(Supplier).where(Supplier.supplier_id == vaccine.batch.supplier_id)).scalars().one()

    
    toReturn = MedicalConsumableResponse.model_validate(vaccine)
    setattr(toReturn, "supplier", supplier.business_name)

    return toReturn

def create_vaccine(data: MedicalConsumableCreate, db: Session) -> dict:
    try:
        current_supplier: Supplier = db.get(Supplier, data.vaccine.supplier_id)
        new_batch: Batch = Batch(
            supplier_id = data.vaccine.supplier_id,
            is_medical_consumable = True
        )

        db.add(new_batch)
        db.flush()

        new_history: History = History(
            batch_id = new_batch.batch_id,
            user_id = data.vaccine.user_id,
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

        new_vaccine: Vaccine = Vaccine(
            medical_consumable_id = new_medical_consumable.medical_consumable_id,
            vaccine_name = data.vaccine.vaccine_name,
            doses_per_vial = data.vaccine.doses_per_vial,
            dosage_form = data.vaccine.dosage_form,
            target_disease = data.vaccine.target_disease,
            storage_condition = data.vaccine.storage_condition
        )
        db.add(new_vaccine)
        db.commit()

        return {
            "batch_id": new_batch.batch_id,
            "vaccine_name": new_vaccine.vaccine_name,
            "doses_per_vial" : new_vaccine.doses_per_vial,
            "dosage_form": new_vaccine.dosage_form,
            "quantity": new_medical_consumable.quantity,
            "expiration_date": new_medical_consumable.expiration_date,
            "supplier_name": current_supplier.business_name
        }
    except Exception as e:
        db.rollback()
        print(repr(e))
        raise HTTPException(500)

def update_vaccine(batch_id: int, data: MedicalConsumableCreate, db: Session):
    try:
        current_vaccine: MedicalConsumable = db.execute(select(MedicalConsumable).join(MedicalConsumable.batch).join(MedicalConsumable.vaccine).where(Batch.batch_id == batch_id)).scalars().one()
        prev_quantity = current_vaccine.quantity 
        
        if data.quantity_out:
            current_vaccine.quantity -= data.quantity_out

        else:
            current_vaccine.quantity = data.quantity
            current_vaccine.batch.supplier_id = data.vaccine.supplier_id
            current_vaccine.vaccine.vaccine_name = data.vaccine.vaccine_name
            current_vaccine.vaccine.doses_per_vial = data.vaccine.doses_per_vial
            current_vaccine.vaccine.dosage_form = data.vaccine.dosage_form
            current_vaccine.expiration_date = data.expiration_date
            current_vaccine.vaccine.target_disease = data.vaccine.target_disease
            current_vaccine.vaccine.storage_condition = data.vaccine.storage_condition
            db.flush()

        
        print("2. Vaccine retrieved")

        new_history: History = History(
            batch_id = current_vaccine.batch_id,
            user_id = data.vaccine.user_id,
            in_or_out = "Out",
            quantity = prev_quantity
        )
        db.add(new_history)
        db.commit()

        return MedicalConsumableResponse.model_validate(current_vaccine)
    except Exception as e:
        db.rollback()
        print(type(e).__name__, str(e))
        raise HTTPException(status_code=500, detail=str(e))