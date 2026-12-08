from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from src.dependency import get_db, get_current_user
from src.schemas.batch_schema import BatchCreate, BatchResponse
from src.services import batch_service

router = APIRouter(prefix="/batches", tags=["Batch"])

@router.get("/", response_model=list[BatchResponse], dependencies=[Depends(get_current_user)])
def get_batches(db: Session = Depends(get_db)) -> list[BatchResponse]:
    batches: list[BatchResponse] = batch_service.get_batches(db)

    return batches

@router.get("/{batch_id}")
def get_batch(batch_id: int, db: Session = Depends(get_db)) -> BatchResponse:
    batch: BatchResponse = batch_service.get_batch(batch_id, db)

    return batch