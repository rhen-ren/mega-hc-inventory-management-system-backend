from sqlalchemy.orm import Session
from sqlalchemy import select
from src.schemas.batch_schema import BatchResponse, BatchCreate
from src.models.batch_model import Batch

def get_batches(db: Session) -> list[BatchResponse]:
    batches: list[Batch] = db.execute(select(Batch)).scalars().all()

    return [BatchResponse.model_validate(batch) for batch in batches]

def get_batch(batch_id: int, db: Session) -> BatchResponse:
    batch: Batch = db.get(Batch, batch_id)

    return BatchResponse.model_validate(batch)

def create_batch(data: BatchCreate, db: Session):
    new_batch: Batch = db.add(
        Batch(
            supplier_id = data.supplier_id,
            is_medical_consumable = data.is_medical_consumable
        )
    )

    db.add(new_batch)
    db.commit()
    db.refresh(new_batch)

    return BatchResponse.model_validate(new_batch)

