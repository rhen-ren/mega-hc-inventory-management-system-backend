import pytest
from types import SimpleNamespace
from unittest.mock import MagicMock
from src.services import brand_service

def test_brand_create():
    db = MagicMock()

    data = SimpleNamespace(
        manufacturer_id = 1,
        brand_name = "advil",
    )

    db.refresh.side_effect = lambda supplier: setattr(supplier, "brand_id", 1)

    result = brand_service.create_brand(data, db)

    assert result.brand_id == 1
    assert result.manufacturer_id == 1
    assert result.brand_name == "advil"