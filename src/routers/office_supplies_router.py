from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from src.dependency import get_current_user, get_db
from src.schemas.non_medical_consumable_schema import (
    NonMedicalConsumableCreate,
    NonMedicalConsumableResponse,
)
from src.schemas.office_supplies_schema import (
    OfficeSuppliesCount,
    OfficeSuppliesResponse,
)
from src.services import office_supplies_service

router = APIRouter(prefix="/office_supplies", tags=["NonMedicalConsumable"])


@router.get("/count", response_model=OfficeSuppliesCount, dependencies=[Depends(get_current_user)])
def get_office_supplies_count(db: Session = Depends(get_db)) -> OfficeSuppliesCount:
    return office_supplies_service.office_supplies_count(db)


@router.get("/", response_model=list[NonMedicalConsumableResponse], dependencies=[Depends(get_current_user)])
def get_office_supplies(page: int, limit: int, db: Session = Depends(get_db)):
    office_supplies: list[NonMedicalConsumableResponse] = (
        office_supplies_service.get_office_supplies(page, limit, db)
    )
    return office_supplies


@router.get("/{office_supplies_id}", response_model=NonMedicalConsumableResponse, dependencies=[Depends(get_current_user)])
def get_office_supply(office_supplies_id: int, db: Session = Depends(get_db)):
    office_supply: NonMedicalConsumableResponse = (
        office_supplies_service.get_office_supply(office_supplies_id, db)
    )
    return office_supply


@router.post("/", dependencies=[Depends(get_current_user)])
def create_office_supplies(
    data: NonMedicalConsumableCreate | list[NonMedicalConsumableCreate],
    db: Session = Depends(get_db),
) -> dict:
    created_office_supply: dict = office_supplies_service.create_office_supplies(data, db)
    return created_office_supply


@router.patch("/{office_supplies_id}", response_model=OfficeSuppliesResponse, dependencies=[Depends(get_current_user)])
def update_office_supply(
    office_supplies_id: int, data: NonMedicalConsumableCreate, db: Session = Depends(get_db)
):
    current_office_supply: OfficeSuppliesResponse = (
        office_supplies_service.update_office_supply(office_supplies_id, data, db)
    )
    return current_office_supply
