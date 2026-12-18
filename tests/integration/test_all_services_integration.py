from fastapi import HTTPException

from test_db import db_session
from src.services import (
    batch_service,
    brand_service,
    dashboard_service,
    electronic_device_service,
    furniture_service,
    history_service,
    login_service,
    medical_equipment_service,
    medical_supplies_service,
    medicine_service,
    office_supplies_service,
    supplier_service,
    user_service,
    vaccine_service,
)


def test_batch_service(db_session):
    assert batch_service.get_batches(db_session) == []


def test_brand_service(db_session):
    assert brand_service.get_brands_count(db_session).count == 0


def test_dashboard_service(db_session):
    assert dashboard_service.get_dashboard_summary(db_session).total_assets == 0


def test_electronic_device_service(db_session):
    assert electronic_device_service.electronic_device_count(db_session).count == 0


def test_furniture_service(db_session):
    assert furniture_service.furniture_count(db_session).count == 0


def test_history_service(db_session):
    assert history_service.history_count(db_session).count == 0


def test_login_service(db_session):
    try:
        login_service.login_user("missing@example.com", "password", db_session)
    except HTTPException as error:
        assert error.status_code == 401
    else:
        assert False


def test_medical_equipment_service(db_session):
    assert medical_equipment_service.medical_equipment_count(db_session).count == 0


def test_medical_supplies_service(db_session):
    assert medical_supplies_service.medical_supplies_count(db_session).count == 0


def test_medicine_service(db_session):
    assert medicine_service.medicine_count(db_session).count == 0


def test_office_supplies_service(db_session):
    assert office_supplies_service.office_supplies_count(db_session).count == 0


def test_supplier_service(db_session):
    assert supplier_service.get_supplier_brands_count(db_session).count == 0


def test_user_service(db_session):
    assert user_service.get_users_count(db_session).count == 0


def test_vaccine_service(db_session):
    assert vaccine_service.vaccine_count(db_session).count == 0
