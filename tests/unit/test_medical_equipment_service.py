import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from src.db import Base
from src.dependency import get_current_user, get_db
from src.models import *  # noqa: F401,F403 - register all ORM tables
from src.models.supplier_model import Supplier
from src.routers import medical_equipment_router
from src.schemas.medical_equipment_schema import MedicalEquipmentCreate
from src.schemas.non_medical_consumable_schema import NonMedicalConsumableCreate
from src.services import medical_equipment_service


@pytest.fixture()
def db_session():
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(bind=engine)
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    session = TestingSessionLocal()

    supplier = Supplier(
        business_name="MedEquip Co.",
        business_address="123 Health Ave",
        business_email_address="sales@medequip.test",
        business_contact_number="09171234567",
        representative_first_name="Jane",
        representative_middle_name=None,
        representative_last_name="Doe",
        representative_suffix=None,
        representative_email_address="jane@medequip.test",
        representative_contact_number="09179876543",
    )
    session.add(supplier)
    session.commit()
    session.refresh(supplier)

    try:
        yield session, supplier
    finally:
        session.close()
        Base.metadata.drop_all(bind=engine)


def test_medical_equipment_crud_flow(db_session):
    db, supplier = db_session

    assert medical_equipment_service.medical_equipment_count(db).count == 0

    payload = [
        NonMedicalConsumableCreate(
            supplier_id=supplier.supplier_id,
            medical_equipment=MedicalEquipmentCreate(
                medical_equipment_name="ECG Machine",
                model="ECG-100",
                serial_number="SN-001",
                condition="Good",
            ),
        ),
        NonMedicalConsumableCreate(
            supplier_id=supplier.supplier_id,
            medical_equipment=MedicalEquipmentCreate(
                medical_equipment_name="Pulse Oximeter",
                model="PO-200",
                serial_number="SN-002",
                condition="Good",
            ),
        ),
    ]

    created = medical_equipment_service.create_medical_equipment(payload, db)
    assert created["batch_id"] == 1
    assert created["medical_equipment_name"] == "Pulse Oximeter"

    assert medical_equipment_service.medical_equipment_count(db).count == 2

    items = medical_equipment_service.get_medical_equipments(page=1, limit=10, db=db)
    assert len(items) == 2
    assert items[0].medical_equipments is not None
    assert items[0].medical_equipments[0].medical_equipment_name == "ECG Machine"

    first_id = items[0].medical_equipments[0].medical_equipment_id
    detail = medical_equipment_service.get_medical_equipment(first_id, db)
    assert detail.supplier == "MedEquip Co."
    assert detail.medical_equipments[0].serial_number == "SN-001"

    updated = medical_equipment_service.update_medical_equipment(
        first_id,
        NonMedicalConsumableCreate(
            supplier_id=supplier.supplier_id,
            medical_equipment=MedicalEquipmentCreate(
                medical_equipment_name="ECG Machine Pro",
                model="ECG-101",
                serial_number="SN-001-A",
                condition="Needs Calibration",
            ),
        ),
        db,
    )
    assert updated.medical_equipment_id == first_id
    assert updated.medical_equipment_name == "ECG Machine Pro"
    assert updated.condition == "Needs Calibration"


def test_medical_equipment_router_endpoints(db_session):
    db, supplier = db_session

    app = FastAPI()
    app.include_router(medical_equipment_router.router)
    app.dependency_overrides[get_db] = lambda: db
    app.dependency_overrides[get_current_user] = lambda: {"user_id": 1}

    client = TestClient(app)

    create_resp = client.post(
        "/medical_equipments/",
        json=[
            {
                "supplier_id": supplier.supplier_id,
                "medical_equipment": {
                    "medical_equipment_name": "Autoclave",
                    "model": "AC-50",
                    "serial_number": "SN-900",
                    "condition": "Good",
                },
            }
        ],
    )
    assert create_resp.status_code == 200
    assert create_resp.json()["medical_equipment_name"] == "Autoclave"

    count_resp = client.get("/medical_equipments/count")
    assert count_resp.status_code == 200
    assert count_resp.json() == {"count": 1}

    list_resp = client.get("/medical_equipments/?page=1&limit=10")
    assert list_resp.status_code == 200
    items = list_resp.json()
    assert len(items) == 1
    eq_id = items[0]["medical_equipments"][0]["medical_equipment_id"]

    detail_resp = client.get(f"/medical_equipments/{eq_id}")
    assert detail_resp.status_code == 200
    assert detail_resp.json()["supplier"] == "MedEquip Co."

    patch_resp = client.patch(
        f"/medical_equipments/{eq_id}",
        json={
            "supplier_id": supplier.supplier_id,
            "medical_equipment": {
                "medical_equipment_name": "Autoclave XL",
                "model": "AC-55",
                "serial_number": "SN-900",
                "condition": "Damaged",
            },
        },
    )
    assert patch_resp.status_code == 200
    assert patch_resp.json()["medical_equipment_name"] == "Autoclave XL"
    assert patch_resp.json()["condition"] == "Damaged"

    missing_resp = client.get("/medical_equipments/9999")
    assert missing_resp.status_code == 404
