from test_db import db_session

from src.schemas.manufacturer_schema import ManufacturerCreate
from src.services import manufacturer_service


def test_create_and_get_manufacturer(db_session):
    created = manufacturer_service.create_manufacturer(
        ManufacturerCreate(manufacturer="Test Manufacturer"),
        db_session,
    )
    result = manufacturer_service.get_manufacturer(
        created.manufacturer_id,
        db_session,
    )

    assert result.manufacturer_id == created.manufacturer_id
    assert result.manufacturer == "Test Manufacturer"
