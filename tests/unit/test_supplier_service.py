from types import SimpleNamespace
from unittest.mock import MagicMock

from src.services import supplier_service


def _supplier(supplier_id, business_name):
    return SimpleNamespace(
        supplier_id=supplier_id,
        supplier_brands=[],
        business_name=business_name,
        business_address="Quezon City",
        business_email_address="supplies@example.com",
        business_contact_number="09123456789",
        representative_first_name="Alex",
        representative_middle_name=None,
        representative_last_name="Reyes",
        representative_suffix=None,
        representative_email_address="alex@example.com",
        representative_contact_number="09987654321",
    )


def test_create_supplier():
    db = MagicMock()
    added_objects = []
    db.add.side_effect = lambda obj: added_objects.append(obj)
    db.flush.side_effect = lambda: setattr(added_objects[0], "supplier_id", 1)

    data = SimpleNamespace(
        business_name="ABC Supplies",
        business_address="Quezon City",
        business_email_address="abc@example.com",
        business_contact_number="09123456789",
        representative_first_name="John",
        representative_middle_name=None,
        representative_last_name="Doe",
        representative_suffix=None,
        representative_email_address="john@example.com",
        representative_contact_number="09987654321",
        brand_id=1,
        brand_status="Active",
    )

    result = supplier_service.create_supplier(data, db)

    assert result.supplier_id == 1
    assert result.business_name == "ABC Supplies"
    assert len(added_objects) == 2
    assert added_objects[1].supplier_id == 1
    assert added_objects[1].brand_id == 1
    assert added_objects[1].status == "Active"


def test_get_suppliers():
    db = MagicMock()
    data = [_supplier(1, "ABC Supplies"), _supplier(2, "CBA Supplies")]
    db.execute.return_value.scalars.return_value.all.return_value = data

    result = supplier_service.get_suppliers(page=1, limit=10, db=db)

    assert [supplier.business_name for supplier in result] == [
        "ABC Supplies",
        "CBA Supplies",
    ]


def test_get_supplier():
    db = MagicMock()
    db.execute.return_value.scalars.return_value.one.side_effect = [
        1,
        _supplier(1, "ABC Supplies"),
    ]

    result = supplier_service.get_supplier(1, "ABC Supplies Brand", db)

    assert result.supplier_id == 1
    assert result.business_name == "ABC Supplies"
