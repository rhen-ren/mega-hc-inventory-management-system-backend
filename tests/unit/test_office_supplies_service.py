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
from src.routers import office_supplies_router
from src.schemas.non_medical_consumable_schema import NonMedicalConsumableCreate
from src.schemas.office_supplies_schema import OfficeSuppliesCreate
from src.services import office_supplies_service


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
        business_name="PaperWorks Inc.",
        business_address="789 Paper St",
        business_email_address="sales@paperworks.test",
        business_contact_number="09171234567",
        representative_first_name="Maria",
        representative_middle_name=None,
        representative_last_name="Santos",
        representative_suffix=None,
        representative_email_address="maria@paperworks.test",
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


def test_office_supplies_crud_and_out_flow(db_session):
    db, supplier = db_session

    assert office_supplies_service.office_supplies_count(db).count == 0

    payload = NonMedicalConsumableCreate(
        supplier_id=supplier.supplier_id,
        office_supplies=OfficeSuppliesCreate(
            office_supplies_name="A4 Bond Paper (Ream)",
            description="80gsm white bond paper",
            quantity=10,
        ),
    )

    created = office_supplies_service.create_office_supplies(payload, db)
    assert created["batch_id"] == 1
    assert created["office_supplies_name"] == "A4 Bond Paper (Ream)"
    assert created["quantity"] == 10

    assert office_supplies_service.office_supplies_count(db).count == 1

    items = office_supplies_service.get_office_supplies(page=1, limit=10, db=db)
    assert len(items) == 1
    assert items[0].office_supplieses is not None
    assert items[0].office_supplieses[0].office_supplies_name == "A4 Bond Paper (Ream)"

    supply_id = items[0].office_supplieses[0].office_supplies_id
    detail = office_supplies_service.get_office_supply(supply_id, db)
    assert detail.supplier == "PaperWorks Inc."
    assert detail.supplier_id == supplier.supplier_id
    assert detail.office_supplieses[0].quantity == 10

    after_out = office_supplies_service.update_office_supply(
        supply_id,
        NonMedicalConsumableCreate(quantity_out=3),
        db,
    )
    assert after_out.quantity == 7

    updated = office_supplies_service.update_office_supply(
        supply_id,
        NonMedicalConsumableCreate(
            supplier_id=supplier.supplier_id,
            office_supplies=OfficeSuppliesCreate(
                office_supplies_name="A4 Bond Paper (Box)",
                description="80gsm box of 5 reams",
                quantity=15,
            ),
        ),
        db,
    )
    assert updated.office_supplies_id == supply_id
    assert updated.office_supplies_name == "A4 Bond Paper (Box)"
    assert updated.quantity == 15


def test_office_supplies_router_endpoints(db_session):
    db, supplier = db_session

    app = FastAPI()
    app.include_router(office_supplies_router.router)
    app.dependency_overrides[get_db] = lambda: db
    app.dependency_overrides[get_current_user] = lambda: {"user_id": 1}

    client = TestClient(app)

    create_resp = client.post(
        "/office_supplies/",
        json={
            "supplier_id": supplier.supplier_id,
            "office_supplies": {
                "office_supplies_name": "Ballpen Black",
                "description": "Box of 12 pens",
                "quantity": 20,
            },
        },
    )
    assert create_resp.status_code == 200
    assert create_resp.json()["office_supplies_name"] == "Ballpen Black"

    count_resp = client.get("/office_supplies/count")
    assert count_resp.status_code == 200
    assert count_resp.json() == {"count": 1}

    list_resp = client.get("/office_supplies/?page=1&limit=10")
    assert list_resp.status_code == 200
    items = list_resp.json()
    assert len(items) == 1
    sup_id = items[0]["office_supplieses"][0]["office_supplies_id"]

    detail_resp = client.get(f"/office_supplies/{sup_id}")
    assert detail_resp.status_code == 200
    assert detail_resp.json()["supplier"] == "PaperWorks Inc."

    out_resp = client.patch(
        f"/office_supplies/{sup_id}",
        json={"quantity_out": 5},
    )
    assert out_resp.status_code == 200
    assert out_resp.json()["quantity"] == 15

    bad_out_resp = client.patch(
        f"/office_supplies/{sup_id}",
        json={"quantity_out": 50},
    )
    assert bad_out_resp.status_code == 400

    patch_resp = client.patch(
        f"/office_supplies/{sup_id}",
        json={
            "supplier_id": supplier.supplier_id,
            "office_supplies": {
                "office_supplies_name": "Ballpen Blue",
                "description": "Box of 24 pens",
                "quantity": 30,
            },
        },
    )
    assert patch_resp.status_code == 200
    assert patch_resp.json()["office_supplies_name"] == "Ballpen Blue"
    assert patch_resp.json()["quantity"] == 30

    missing_resp = client.get("/office_supplies/9999")
    assert missing_resp.status_code == 404
