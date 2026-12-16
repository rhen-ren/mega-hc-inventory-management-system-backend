from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from src.models.batch_model import Batch
from src.schemas.batch_schema import (
    BatchCreate,
    BatchInventoryResponse,
    BatchResponse,
)


def _batch_summary(batch: Batch) -> BatchInventoryResponse:
    types = []
    names = []
    quantity = 0

    def add_item(item_type: str, item_name: str, item_quantity: int) -> None:
        nonlocal quantity
        if item_type and item_type not in types:
            types.append(item_type)
        if item_name:
            names.append(item_name)
        quantity += item_quantity

    for consumable in getattr(batch, "medical_consumables", []) or []:
        quantity += int(consumable.quantity or 0)
        if consumable.medicine:
            add_item("Medicine", consumable.medicine.medicine_name, 0)
        elif consumable.vaccine:
            add_item("Vaccine", consumable.vaccine.vaccine_name, 0)
        elif consumable.medical_supplies:
            add_item("Medical Supplies", consumable.medical_supplies.item_name, 0)
        else:
            add_item(consumable.type or "Medical Consumable", "", 0)

    for consumable in getattr(batch, "non_medical_consumables", []) or []:
        for item in consumable.furnitures:
            add_item("Furniture", item.furniture_name, 1)
        for item in consumable.medical_equipments:
            add_item("Medical Equipment", item.medical_equipment_name, 1)
        for item in consumable.electronic_devices:
            add_item("Electronic Device", item.electronic_device_name, 1)
        for item in consumable.office_supplieses:
            add_item("Office Supplies", item.office_supplies_name, int(item.quantity or 0))

    supplier = getattr(batch, "supplier", None)
    return BatchInventoryResponse(
        batch_id=batch.batch_id,
        supplier_id=batch.supplier_id,
        is_medical_consumable=batch.is_medical_consumable,
        type=", ".join(types) or "Uncategorized",
        name=", ".join(dict.fromkeys(names)) or "No item name",
        quantity=quantity,
        supplier_name=supplier.business_name if supplier else "",
    )


def get_batches(db: Session) -> list[BatchInventoryResponse]:
    batches = db.execute(select(Batch).order_by(Batch.batch_id)).scalars().all()
    return [_batch_summary(batch) for batch in batches]


def get_batch(batch_id: int, db: Session) -> BatchInventoryResponse:
    batch = db.get(Batch, batch_id)
    if not batch:
        raise HTTPException(status_code=404, detail="Batch not found")
    return _batch_summary(batch)


def create_batch(data: BatchCreate, db: Session) -> BatchResponse:
    new_batch = Batch(
        supplier_id=data.supplier_id,
        is_medical_consumable=data.is_medical_consumable,
    )
    db.add(new_batch)
    db.commit()
    db.refresh(new_batch)
    return BatchResponse.model_validate(new_batch)
