from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from src.dependency import get_db, get_current_user
from src.schemas.batch_schema import BatchInventoryResponse
from src.services import batch_service

router = APIRouter(prefix="/batches", tags=["Batch"])

@router.get(
    "/",
    response_model=list[BatchInventoryResponse],
    dependencies=[Depends(get_current_user)],
)
def get_batches(db: Session = Depends(get_db)) -> list[BatchInventoryResponse]:
    batches = batch_service.get_batches(db)

    return batches

@router.get(
    "/{batch_id}",
    response_model=BatchInventoryResponse,
    dependencies=[Depends(get_current_user)],
)
def get_batch(batch_id: int, db: Session = Depends(get_db)) -> BatchInventoryResponse:
    batch = batch_service.get_batch(batch_id, db)

    return batch