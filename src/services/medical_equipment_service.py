from fastapi.exceptions import HTTPException
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from src.models.batch_model import Batch
from src.models.medical_equipment_model import MedicalEquipment
from src.models.non_medical_consumable_model import NonMedicalConsumable
from src.models.supplier_model import Supplier
from src.schemas.medical_equipment_schema import (
    MedicalEquipmentCount,
    MedicalEquipmentResponse,
)
from src.schemas.non_medical_consumable_schema import (
    NonMedicalConsumableCreate,
    NonMedicalConsumableResponse,
)


def medical_equipment_count(db: Session) -> MedicalEquipmentCount:
    """Return the total count of medical equipment records."""
    count = db.execute(select(func.count()).select_from(MedicalEquipment)).scalars().one()

    return MedicalEquipmentCount(count=count)


def get_medical_equipments(page: int, limit: int, db: Session) -> list[NonMedicalConsumableResponse]:
    """Return a paginated list of non-medical consumables with medical equipment."""
    offset = (page - 1) * limit
    medical_equipments: list[NonMedicalConsumable] = (
        db.execute(
            select(NonMedicalConsumable)
            .join(NonMedicalConsumable.batch)
            .join(NonMedicalConsumable.medical_equipments)
            .offset(offset)
            .limit(limit)
        )
        .scalars()
        .all()
    )

    return [
        NonMedicalConsumableResponse.model_validate(medical_equipment)
        for medical_equipment in medical_equipments
    ]


def get_medical_equipment(medical_equipment_id: int, db: Session) -> NonMedicalConsumableResponse:
    """Return a single medical equipment record wrapped in its non-medical consumable."""
    medical_equipment = (
        db.execute(
            select(NonMedicalConsumable)
            .join(NonMedicalConsumable.medical_equipments)
            .where(MedicalEquipment.medical_equipment_id == medical_equipment_id)
        )
        .scalars()
        .first()
    )

    if not medical_equipment:
        raise HTTPException(404, "Medical equipment not found")

    supplier = medical_equipment.batch.supplier

    to_return = NonMedicalConsumableResponse.model_validate(medical_equipment)
    to_return.supplier = supplier.business_name
    to_return.supplier_id = supplier.supplier_id

    return to_return


def create_medical_equipment(data: list[NonMedicalConsumableCreate], db: Session) -> dict:
    """Create a batch of non-medical consumable medical equipment records."""
    if not data:
        raise HTTPException(400, "No medical equipment data provided")

    try:
        current_supplier: Supplier | None = (
            db.get(Supplier, data[0].supplier_id)
            if data[0].supplier_id is not None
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

        new_medical_equipment: MedicalEquipment | None = None
        for item in data:
            if item.medical_equipment is None:
                raise HTTPException(400, "Medical equipment data is required")

            new_non_medical_consumable = NonMedicalConsumable(
                batch_id=new_batch.batch_id,
                asset_category="Medical Equipment",
            )

            db.add(new_non_medical_consumable)
            db.flush()

            new_medical_equipment = MedicalEquipment(
                non_medical_consumable_id=new_non_medical_consumable.non_medical_consumable_id,
                medical_equipment_name=item.medical_equipment.medical_equipment_name,
                model=item.medical_equipment.model,
                serial_number=item.medical_equipment.serial_number,
                condition=item.medical_equipment.condition,
            )
            db.add(new_medical_equipment)

        db.commit()

        return {
            "batch_id": new_batch.batch_id,
            "medical_equipment_name": new_medical_equipment.medical_equipment_name,
            "model": new_medical_equipment.model,
            "serial_number": new_medical_equipment.serial_number,
            "condition": new_medical_equipment.condition,
        }
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        print(repr(e))
        raise HTTPException(500)


def update_medical_equipment(
    medical_equipment_id: int, data: NonMedicalConsumableCreate, db: Session
) -> MedicalEquipmentResponse:
    """Update a medical equipment record and optionally its batch supplier."""
    try:
        current_medical_equipment: MedicalEquipment | None = (
            db.execute(
                select(MedicalEquipment)
                .join(MedicalEquipment.non_medical_consumable)
                .where(MedicalEquipment.medical_equipment_id == medical_equipment_id)
            )
            .scalars()
            .first()
        )

        if not current_medical_equipment:
            raise HTTPException(404, "Medical equipment not found")

        if data.medical_equipment is None:
            raise HTTPException(400, "Medical equipment data is required")

        batch: Batch = db.get(Batch, current_medical_equipment.non_medical_consumable.batch_id)

        current_medical_equipment.medical_equipment_name = data.medical_equipment.medical_equipment_name
        current_medical_equipment.model = data.medical_equipment.model
        current_medical_equipment.serial_number = data.medical_equipment.serial_number
        current_medical_equipment.condition = data.medical_equipment.condition
        if data.supplier_id is not None:
            batch.supplier_id = data.supplier_id

        db.commit()

        return MedicalEquipmentResponse.model_validate(current_medical_equipment)
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        print(type(e).__name__, str(e))
        raise HTTPException(status_code=500, detail=str(e))
