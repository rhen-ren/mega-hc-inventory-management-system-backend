from fastapi.exceptions import HTTPException
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from src.models.batch_model import Batch
from src.models.electronic_device_model import ElectronicDevice
from src.models.non_medical_consumable_model import NonMedicalConsumable
from src.models.supplier_model import Supplier
from src.schemas.electronic_device_schema import (
    ElectronicDeviceCount,
    ElectronicDeviceResponse,
)
from src.schemas.non_medical_consumable_schema import (
    NonMedicalConsumableCreate,
    NonMedicalConsumableResponse,
)


def electronic_device_count(db: Session) -> ElectronicDeviceCount:
    """Return the total count of electronic device records."""
    count = db.execute(select(func.count()).select_from(ElectronicDevice)).scalars().one()

    return ElectronicDeviceCount(count=count)


def get_electronic_devices(page: int, limit: int, db: Session) -> list[NonMedicalConsumableResponse]:
    """Return a paginated list of non-medical consumables with electronic devices."""
    offset = (page - 1) * limit
    electronic_devices: list[NonMedicalConsumable] = (
        db.execute(
            select(NonMedicalConsumable)
            .join(NonMedicalConsumable.batch)
            .join(NonMedicalConsumable.electronic_devices)
            .offset(offset)
            .limit(limit)
        )
        .scalars()
        .all()
    )

    return [
        NonMedicalConsumableResponse.model_validate(device)
        for device in electronic_devices
    ]


def get_electronic_device(electronic_device_id: int, db: Session) -> NonMedicalConsumableResponse:
    """Return a single electronic device record wrapped in its non-medical consumable."""
    electronic_device = (
        db.execute(
            select(NonMedicalConsumable)
            .join(NonMedicalConsumable.electronic_devices)
            .where(ElectronicDevice.electronic_device_id == electronic_device_id)
        )
        .scalars()
        .first()
    )

    if not electronic_device:
        raise HTTPException(404, "Electronic device not found")

    supplier = electronic_device.batch.supplier

    to_return = NonMedicalConsumableResponse.model_validate(electronic_device)
    to_return.supplier = supplier.business_name
    to_return.supplier_id = supplier.supplier_id

    return to_return


def create_electronic_device(data: list[NonMedicalConsumableCreate], db: Session) -> dict:
    """Create a batch of non-medical consumable electronic device records."""
    if not data:
        raise HTTPException(400, "No electronic device data provided")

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

        new_electronic_device: ElectronicDevice | None = None
        for item in data:
            if item.electronic_device is None:
                raise HTTPException(400, "Electronic device data is required")

            new_non_medical_consumable = NonMedicalConsumable(
                batch_id=new_batch.batch_id,
                asset_category="Electronic Device",
            )

            db.add(new_non_medical_consumable)
            db.flush()

            new_electronic_device = ElectronicDevice(
                non_medical_consumable_id=new_non_medical_consumable.non_medical_consumable_id,
                electronic_device_name=item.electronic_device.electronic_device_name,
                model=item.electronic_device.model,
                serial_number=item.electronic_device.serial_number,
                assigned_department=item.electronic_device.assigned_department,
                condition=item.electronic_device.condition,
            )
            db.add(new_electronic_device)

        db.commit()

        return {
            "batch_id": new_batch.batch_id,
            "electronic_device_name": new_electronic_device.electronic_device_name,
            "model": new_electronic_device.model,
            "serial_number": new_electronic_device.serial_number,
            "assigned_department": new_electronic_device.assigned_department,
            "condition": new_electronic_device.condition,
        }
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        print(repr(e))
        raise HTTPException(500)


def update_electronic_device(
    electronic_device_id: int, data: NonMedicalConsumableCreate, db: Session
) -> ElectronicDeviceResponse:
    """Update an electronic device record and optionally its batch supplier."""
    try:
        current_device: ElectronicDevice | None = (
            db.execute(
                select(ElectronicDevice)
                .join(ElectronicDevice.non_medical_consumable)
                .where(ElectronicDevice.electronic_device_id == electronic_device_id)
            )
            .scalars()
            .first()
        )

        if not current_device:
            raise HTTPException(404, "Electronic device not found")

        if data.electronic_device is None:
            raise HTTPException(400, "Electronic device data is required")

        batch: Batch = db.get(Batch, current_device.non_medical_consumable.batch_id)

        current_device.electronic_device_name = data.electronic_device.electronic_device_name
        current_device.model = data.electronic_device.model
        current_device.serial_number = data.electronic_device.serial_number
        current_device.assigned_department = data.electronic_device.assigned_department
        current_device.condition = data.electronic_device.condition
        if data.supplier_id is not None:
            batch.supplier_id = data.supplier_id

        db.commit()

        return ElectronicDeviceResponse.model_validate(current_device)
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        print(type(e).__name__, str(e))
        raise HTTPException(status_code=500, detail=str(e))
