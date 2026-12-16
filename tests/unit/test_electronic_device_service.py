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
from src.routers import electronic_device_router
from src.schemas.electronic_device_schema import ElectronicDeviceCreate
from src.schemas.non_medical_consumable_schema import NonMedicalConsumableCreate
from src.services import electronic_device_service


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
        business_name="TechCo Inc.",
        business_address="456 Tech Blvd",
        business_email_address="sales@techco.test",
        business_contact_number="09171234567",
        representative_first_name="Alex",
        representative_middle_name=None,
        representative_last_name="Reyes",
        representative_suffix=None,
        representative_email_address="alex@techco.test",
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


def test_electronic_device_crud_flow(db_session):
    db, supplier = db_session

    assert electronic_device_service.electronic_device_count(db).count == 0

    payload = [
        NonMedicalConsumableCreate(
            supplier_id=supplier.supplier_id,
            electronic_device=ElectronicDeviceCreate(
                electronic_device_name="Laptop",
                model="ThinkPad T14",
                serial_number="SN-ED-001",
                assigned_department="Laboratory",
                condition="Good",
            ),
        ),
        NonMedicalConsumableCreate(
            supplier_id=supplier.supplier_id,
            electronic_device=ElectronicDeviceCreate(
                electronic_device_name="Desktop PC",
                model="OptiPlex 7090",
                serial_number="SN-ED-002",
                assigned_department="Admin",
                condition="Like New",
            ),
        ),
    ]

    created = electronic_device_service.create_electronic_device(payload, db)
    assert created["batch_id"] == 1
    assert created["electronic_device_name"] == "Desktop PC"

    assert electronic_device_service.electronic_device_count(db).count == 2

    items = electronic_device_service.get_electronic_devices(page=1, limit=10, db=db)
    assert len(items) == 2
    assert items[0].electronic_devices is not None
    assert items[0].electronic_devices[0].electronic_device_name == "Laptop"

    first_id = items[0].electronic_devices[0].electronic_device_id
    detail = electronic_device_service.get_electronic_device(first_id, db)
    assert detail.supplier == "TechCo Inc."
    assert detail.supplier_id == supplier.supplier_id
    assert detail.electronic_devices[0].serial_number == "SN-ED-001"

    updated = electronic_device_service.update_electronic_device(
        first_id,
        NonMedicalConsumableCreate(
            supplier_id=supplier.supplier_id,
            electronic_device=ElectronicDeviceCreate(
                electronic_device_name="Laptop Pro",
                model="ThinkPad T14s",
                serial_number="SN-ED-001-A",
                assigned_department="Pharmacy",
                condition="Fair",
            ),
        ),
        db,
    )
    assert updated.electronic_device_id == first_id
    assert updated.electronic_device_name == "Laptop Pro"
    assert updated.assigned_department == "Pharmacy"


def test_electronic_device_router_endpoints(db_session):
    db, supplier = db_session

    app = FastAPI()
    app.include_router(electronic_device_router.router)
    app.dependency_overrides[get_db] = lambda: db
    app.dependency_overrides[get_current_user] = lambda: {"user_id": 1}

    client = TestClient(app)

    create_resp = client.post(
        "/electronic_devices/",
        json=[
            {
                "supplier_id": supplier.supplier_id,
                "electronic_device": {
                    "electronic_device_name": "Printer",
                    "model": "LaserJet Pro",
                    "serial_number": "SN-PR-900",
                    "assigned_department": "Reception",
                    "condition": "New",
                },
            }
        ],
    )
    assert create_resp.status_code == 200
    assert create_resp.json()["electronic_device_name"] == "Printer"

    count_resp = client.get("/electronic_devices/count")
    assert count_resp.status_code == 200
    assert count_resp.json() == {"count": 1}

    list_resp = client.get("/electronic_devices/?page=1&limit=10")
    assert list_resp.status_code == 200
    items = list_resp.json()
    assert len(items) == 1
    dev_id = items[0]["electronic_devices"][0]["electronic_device_id"]

    detail_resp = client.get(f"/electronic_devices/{dev_id}")
    assert detail_resp.status_code == 200
    assert detail_resp.json()["supplier"] == "TechCo Inc."

    patch_resp = client.patch(
        f"/electronic_devices/{dev_id}",
        json={
            "supplier_id": supplier.supplier_id,
            "electronic_device": {
                "electronic_device_name": "Printer XL",
                "model": "LaserJet Pro M404",
                "serial_number": "SN-PR-900",
                "assigned_department": "Billing",
                "condition": "Damaged",
            },
        },
    )
    assert patch_resp.status_code == 200
    assert patch_resp.json()["electronic_device_name"] == "Printer XL"
    assert patch_resp.json()["condition"] == "Damaged"

    missing_resp = client.get("/electronic_devices/9999")
    assert missing_resp.status_code == 404
