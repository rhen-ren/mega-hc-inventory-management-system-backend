from types import SimpleNamespace
from unittest.mock import MagicMock

from fastapi import HTTPException

from src.services import (
    batch_service,
    brand_service,
    dashboard_service,
    electronic_device_service,
    furniture_service,
    history_service,
    login_service,
    manufacturer_service,
    medical_equipment_service,
    medical_supplies_service,
    medicine_service,
    office_supplies_service,
    supplier_service,
    user_service,
    vaccine_service,
)


def _db_with_count(count: int) -> MagicMock:
    db = MagicMock()
    db.execute.return_value.scalars.return_value.one.return_value = count
    return db


def test_manufacturer_service_count():
    assert manufacturer_service.get_manufacturers_count(_db_with_count(2)).count == 2


def test_vaccine_service_count():
    assert vaccine_service.vaccine_count(_db_with_count(2)).count == 2


def test_user_service_current_user():
    user = SimpleNamespace(user_id=1)
    db = MagicMock()
    db.get.return_value = user

    assert user_service.get_current_user(1, db) is user


def test_supplier_service_count():
    assert supplier_service.get_supplier_brands_count(_db_with_count(2)).count == 2


def test_office_supplies_service_count():
    assert office_supplies_service.office_supplies_count(_db_with_count(2)).count == 2


def test_medicine_service_count():
    assert medicine_service.medicine_count(_db_with_count(2)).count == 2


def test_medical_supplies_service_count():
    assert medical_supplies_service.medical_supplies_count(_db_with_count(2)).count == 2


def test_medical_equipment_service_count():
    assert medical_equipment_service.medical_equipment_count(_db_with_count(2)).count == 2


def test_electronic_device_service_count():
    assert electronic_device_service.electronic_device_count(_db_with_count(2)).count == 2


def test_dashboard_service_summary():
    db = MagicMock()
    db.execute.return_value.scalar_one.return_value = 0
    db.execute.return_value.scalars.return_value.all.return_value = []
    db.execute.return_value.all.return_value = []

    summary = dashboard_service.get_dashboard_summary(db)

    assert summary.medicine_vaccine_units == 0
    assert summary.total_assets == 0
    assert summary.batches_in_stock == 0


def test_brand_service_count():
    assert brand_service.get_brands_count(_db_with_count(2)).count == 2


def test_batch_service_empty_list():
    db = MagicMock()
    db.execute.return_value.scalars.return_value.all.return_value = []

    assert batch_service.get_batches(db) == []


def test_history_service_count():
    assert history_service.history_count(_db_with_count(2)).count == 2


def test_furniture_service_count():
    assert furniture_service.furniture_count(_db_with_count(2)).count == 2


def test_login_service_rejects_unknown_user():
    db = MagicMock()
    db.execute.return_value.scalars.return_value.first.return_value = None

    try:
        login_service.login_user("missing", "password", db)
    except HTTPException as error:
        assert error.status_code == 401
    else:
        raise AssertionError("Expected login for an unknown user to fail")
