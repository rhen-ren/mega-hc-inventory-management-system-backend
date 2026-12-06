import pytest
from types import SimpleNamespace
from unittest.mock import MagicMock
from src.services import supplier_service

def mock_refresh(supplier):
    return setattr(supplier, "supplier_id", 1)

def test_create_supplier():
    db = MagicMock()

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
    representative_contact_number="09987654321")

    db.refresh.side_effect = mock_refresh

    result = supplier_service.create_supplier(data, db)

    assert result.supplier_id == 1
    assert result.business_name == "ABC Supplies"
    assert result.business_address == "Quezon City"

def test_get_suppliers():
    db = MagicMock()

    data = [
        SimpleNamespace(supplier_id = 1,
                        business_name="ABC Supplies",
                        business_address="Quezon City",
                        business_email_address="abc@example.com",
                        business_contact_number="09123456789",
                        representative_first_name="John",
                        representative_middle_name=None,
                        representative_last_name="Doe",
                        representative_suffix=None,
                        representative_email_address="john@example.com",
                        representative_contact_number="09987654321"),
        SimpleNamespace(supplier_id = 2,
                        business_name="CBA Supplies",
                        business_address="Quezon City",
                        business_email_address="abc@example.com",
                        business_contact_number="09323456789",
                        representative_first_name="Jane",
                        representative_middle_name=None,
                        representative_last_name="Doe",
                        representative_suffix=None,
                        representative_email_address="jane@example.com",
                        representative_contact_number="09917654321"),]

    db.execute.return_value.scalars.return_value.all.return_value = data

    suppliers = supplier_service.get_suppliers(db)

    assert suppliers[0].supplier_id == 1
    assert suppliers[0].business_name == "ABC Supplies"
    assert suppliers[1].supplier_id == 2
    assert suppliers[1].business_name == "CBA Supplies"

def test_get_supplier():
    db = MagicMock()

    data = SimpleNamespace(supplier_id = 1,
                        business_name="ABC Supplies",
                        business_address="Quezon City",
                        business_email_address="abc@example.com",
                        business_contact_number="09123456789",
                        representative_first_name="John",
                        representative_middle_name=None,
                        representative_last_name="Doe",
                        representative_suffix=None,
                        representative_email_address="john@example.com",
                        representative_contact_number="09987654321")

    db.get.return_value = data

    supplier = supplier_service.get_supplier(1, db)

    assert supplier.supplier_id == 1
    assert supplier.business_name == "ABC Supplies"

