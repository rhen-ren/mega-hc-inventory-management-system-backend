from sqlalchemy.orm import Session, selectinload
from sqlalchemy import func, select
from src.schemas.history_schema import HistoryCount, HistoryResponse, HistoryCreate
from src.schemas.medical_consumable_schema import MedicalConsumableResponse
from src.models.medical_consumable_model import MedicalConsumable
from src.models.medicine_model import Medicine
from src.models.batch_model import Batch
from src.models.history_model import History
from src.models.supplier_model import Supplier
from fastapi.exceptions import HTTPException

def history_count(db: Session):
    history_count = db.execute(select(func.count()).select_from(History)).scalars().one()

    return HistoryCount(
        count=history_count

    )

def get_histories(page: int, limit: int, db: Session):
    offset = (page - 1) * limit

    histories = db.execute(
        select(History)
        .options(selectinload(History.batch))
        .offset(offset)
        .limit(limit)
    ).scalars().all()

    responses = []

    for history in histories:
        medical_consumable = db.execute(
            select(MedicalConsumable)
            .where(MedicalConsumable.batch_id == history.batch_id)
        ).scalar_one_or_none()

        response = HistoryResponse(
            history_id=history.history_id,
            in_or_out=history.in_or_out,
            quantity=history.quantity,
            user_id=history.user_id,
            time_stamp=history.time_stamp,
            batch=history.batch,
            batch_id=history.batch_id,
            medical_consumable=(
        MedicalConsumableResponse.model_validate(medical_consumable)
        if medical_consumable else None))

        responses.append(response)

    return responses

def revert_history(batch_id: int, user_id: int, db: Session):
    history: History = db.execute(select(History).where(History.batch_id == batch_id).order_by(History.history_id.desc())).scalars().first()
    medical_consumable: MedicalConsumable = db.execute(select(MedicalConsumable).where(MedicalConsumable.batch_id == batch_id)).scalars().one()

    if(history.user_id != user_id):
        raise HTTPException(401)
    
    new_history: History = History(
            in_or_out = history.in_or_out,
            time_stamp = history.time_stamp,
            user_id = user_id,
            batch_id = history.batch_id,
            quantity = medical_consumable.quantity

    )

    db.add(new_history)
    # reverts the history
    medical_consumable.quantity = history.quantity

    db.commit()

    return {"Message": "Reverted"}

# def get_medicine(batch_id: int, db: Session):
#     medicine: MedicalConsumable = db.execute(select(MedicalConsumable).join(MedicalConsumable.batch).join(MedicalConsumable.medicine).where(Batch.batch_id == batch_id)).scalars().one()

#     supplier = db.execute(select(Supplier).where(Supplier.supplier_id == medicine.batch.supplier_id)).scalars().one()

    
#     toReturn = MedicalConsumableResponse.model_validate(medicine)
#     setattr(toReturn, "supplier", supplier.business_name)

#     return toReturn

# def create_medicine(data: MedicalConsumableCreate, db: Session) -> dict:
#     try:
#         current_supplier: Supplier = db.get(Supplier, data.medicine.supplier_id)
#         new_batch: Batch = Batch(
#             supplier_id = data.medicine.supplier_id,
#             is_medical_consumable = True
#         )

#         db.add(new_batch)
#         db.flush()

#         new_history: History = History(
#             batch_id = new_batch.batch_id,
#             user_id = data.medicine.user_id,
#             in_or_out = "In",
#             quantity = data.quantity
#         )

#         db.add(new_history)
#         db.flush()

#         new_medical_consumable: MedicalConsumable = MedicalConsumable(
#             batch_id = new_batch.batch_id,
#             type = data.type,
#             quantity = data.quantity,
#             expiration_date = data.expiration_date
#         )

#         db.add(new_medical_consumable)
#         db.flush()

#         new_medicine: Medicine = Medicine(
#             medical_consumable_id = new_medical_consumable.medical_consumable_id,
#             medicine_name = data.medicine.medicine_name,
#             dosage_strength = data.medicine.dosage_strength,
#             form = data.medicine.form
#         )
#         db.add(new_medicine)
#         db.commit()

#         return {
#             "batch_id": new_batch.batch_id,
#             "medicine_name": new_medicine.medicine_name,
#             "dosage_strength" : new_medicine.dosage_strength,
#             "form": new_medicine.form,
#             "quantity": new_medical_consumable.quantity,
#             "expiration_date": new_medical_consumable.expiration_date,
#             "supplier_name": current_supplier.business_name
#         }
#     except Exception as e:
#         db.rollback()
#         print(repr(e))
#         raise HTTPException(500)

# def update_medicine(batch_id: int, data: MedicalConsumableCreate, db: Session):
#     try:
#         current_medicine: MedicalConsumable = db.execute(select(MedicalConsumable).join(MedicalConsumable.batch).join(MedicalConsumable.medicine).where(Batch.batch_id == batch_id)).scalars().one()

        
#         if data.quantity_out:
#             current_medicine.quantity -= data.quantity_out
#             db.flush()
#         else:
#             current_medicine.quantity = data.quantity
#             current_medicine.batch.supplier_id = data.medicine.supplier_id
#             current_medicine.medicine.medicine_name = data.medicine.medicine_name
#             current_medicine.medicine.dosage_strength = data.medicine.dosage_strength
#             current_medicine.medicine.form = data.medicine.form
#             current_medicine.expiration_date = data.expiration_date
#             db.flush()

#         new_history: History = History(
#             batch_id = current_medicine.batch_id,
#             user_id = data.medicine.user_id,
#             in_or_out = "Out",
#             quantity = current_medicine.quantity
#         )
#         db.add(new_history)
#         db.commit()

#         return MedicalConsumableResponse.model_validate(current_medicine)
#     except Exception as e:
#         db.rollback()
#         raise HTTPException(500)