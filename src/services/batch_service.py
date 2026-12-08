from sqlalchemy.orm import Session
from sqlalchemy import select
from src.schemas.batch_schema import BatchResponse
from src.models.batch_model import Batch

def get_batches(db: Session) -> list[BatchResponse]:
    batches: list[Batch] = db.execute(select(Batch)).scalars().all()

    return [BatchResponse.model_validate(batch) for batch in batches]