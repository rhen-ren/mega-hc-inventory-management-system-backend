from fastapi.exceptions import HTTPException
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from src.models.batch_model import Batch
from src.models.non_medical_consumable_model import NonMedicalConsumable
from src.models.office_supplies_model import OfficeSupplies
from src.models.supplier_model import Supplier
from src.schemas.non_medical_consumable_schema import (
    NonMedicalConsumableCreate,
    NonMedicalConsumableResponse,
)
from src.schemas.office_supplies_schema import (
    OfficeSuppliesCount,
    OfficeSuppliesResponse,
)


def office_supplies_count(db: Session) -> OfficeSuppliesCount:
    """Return the total count of office supplies records."""
    count = db.execute(select(func.count()).select_from(OfficeSupplies)).scalars().one()

    return OfficeSuppliesCount(count=count)


def get_office_supplies(page: int, limit: int, db: Session) -> list[NonMedicalConsumableResponse]:
    """Return a paginated list of non-medical consumables with office supplies."""
    offset = (page - 1) * limit
    office_supplies_list: list[NonMedicalConsumable] = (
        db.execute(
            select(NonMedicalConsumable)
            .join(NonMedicalConsumable.batch)
            .join(NonMedicalConsumable.office_supplieses)
            .offset(offset)
            .limit(limit)
        )
        .scalars()
        .all()
    )

    return [
        NonMedicalConsumableResponse.model_validate(item)
        for item in office_supplies_list
    ]


def get_office_supply(office_supplies_id: int, db: Session) -> NonMedicalConsumableResponse:
    """Return a single office supply record wrapped in its non-medical consumable."""
    office_supply = (
        db.execute(
            select(NonMedicalConsumable)
            .join(NonMedicalConsumable.office_supplieses)
            .where(OfficeSupplies.office_supplies_id == office_supplies_id)
        )
        .scalars()
        .first()
    )

    if not office_supply:
        raise HTTPException(404, "Office supply not found")

    supplier = office_supply.batch.supplier

    to_return = NonMedicalConsumableResponse.model_validate(office_supply)
    to_return.supplier = supplier.business_name
    to_return.supplier_id = supplier.supplier_id

    return to_return


def create_office_supplies(
    data: NonMedicalConsumableCreate | list[NonMedicalConsumableCreate], db: Session
) -> dict:
    """Create a batch of non-medical consumable office supply records."""
    items = data if isinstance(data, list) else [data]
    if not items:
        raise HTTPException(400, "No office supplies data provided")

    try:
        current_supplier: Supplier | None = (
            db.get(Supplier, items[0].supplier_id)
            if items[0].supplier_id is not None
            else None
        )
        if not current_supplier:
            raise HTTPException(404, "Supplier not found")

        new_batch = Batch(
            supplier_id=current_supplier.supplier_id,
            is_medical_consumable=False,
        )

        db.add(new_batch)
        db.flush()

        new_office_supply: OfficeSupplies | None = None
        for item in items:
            if item.office_supplies is None:
                raise HTTPException(400, "Office supplies data is required")

            new_non_medical_consumable = NonMedicalConsumable(
                batch_id=new_batch.batch_id,
                asset_category="Office Supplies",
            )

            db.add(new_non_medical_consumable)
            db.flush()

            new_office_supply = OfficeSupplies(
                non_medical_consumable_id=new_non_medical_consumable.non_medical_consumable_id,
                office_supplies_name=item.office_supplies.office_supplies_name,
                description=item.office_supplies.description,
                quantity=item.office_supplies.quantity,
            )
            db.add(new_office_supply)

        db.commit()

        return {
            "batch_id": new_batch.batch_id,
            "office_supplies_name": new_office_supply.office_supplies_name,
            "description": new_office_supply.description,
            "quantity": new_office_supply.quantity,
        }
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        print(repr(e))
        raise HTTPException(500)


def update_office_supply(
    office_supplies_id: int, data: NonMedicalConsumableCreate, db: Session
) -> OfficeSuppliesResponse:
    """Update an office supply record or subtract quantity_out from stock."""
    try:
        current_supply: OfficeSupplies | None = (
            db.execute(
                select(OfficeSupplies)
                .join(OfficeSupplies.non_medical_consumable)
                .where(OfficeSupplies.office_supplies_id == office_supplies_id)
            )
            .scalars()
            .first()
        )

        if not current_supply:
            raise HTTPException(404, "Office supply not found")

        if data.quantity_out is not None:
            if data.quantity_out > current_supply.quantity:
                raise HTTPException(400, "Quantity out exceeds available quantity")
            current_supply.quantity -= data.quantity_out
        else:
            if data.office_supplies is None:
                raise HTTPException(400, "Office supplies data is required")

            batch: Batch = db.get(Batch, current_supply.non_medical_consumable.batch_id)

            current_supply.office_supplies_name = data.office_supplies.office_supplies_name
            current_supply.description = data.office_supplies.description
            current_supply.quantity = data.office_supplies.quantity
            if data.supplier_id is not None:
                batch.supplier_id = data.supplier_id

        db.commit()

        return OfficeSuppliesResponse.model_validate(current_supply)
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        print(type(e).__name__, str(e))
        raise HTTPException(status_code=500, detail=str(e))
