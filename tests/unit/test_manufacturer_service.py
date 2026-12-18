from types import SimpleNamespace
from unittest.mock import MagicMock

import pytest
from fastapi import HTTPException

from src.services import manufacturer_service


def test_get_manufacturers():
    db = MagicMock()
    data = [
        SimpleNamespace(manufacturer_id=1, manufacturer="Manufacturer 1"),
        SimpleNamespace(manufacturer_id=2, manufacturer="Manufacturer 2"),
    ]
    db.execute.return_value.scalars.return_value.all.return_value = data

    result = manufacturer_service.get_manufacturers(page=1, limit=10, db=db)

    assert [manufacturer.manufacturer for manufacturer in result] == [
        "Manufacturer 1",
        "Manufacturer 2",
    ]


def test_create_manufacturer():
    db = MagicMock()
    db.refresh.side_effect = lambda manufacturer: setattr(manufacturer, "manufacturer_id", 1)

    result = manufacturer_service.create_manufacturer(
        SimpleNamespace(manufacturer="Manufacturer 1"), db
    )

    assert result.manufacturer_id == 1
    assert result.manufacturer == "Manufacturer 1"
    db.add.assert_called_once()
    db.commit.assert_called_once()


def test_update_manufacturer():
    db = MagicMock()
    manufacturer = SimpleNamespace(manufacturer_id=1, manufacturer="Old name")
    db.get.return_value = manufacturer

    result = manufacturer_service.update_manufacturer(
        1, SimpleNamespace(manufacturer="Updated name"), db
    )

    assert result.manufacturer == "Updated name"
    db.commit.assert_called_once()


def test_delete_manufacturer():
    db = MagicMock()
    db.get.return_value = SimpleNamespace(brands=[])

    result = manufacturer_service.delete_manufacturer(1, db)

    assert result == {"message": "Deleted"}
    db.delete.assert_called_once()
    db.commit.assert_called_once()


def test_delete_manufacturer_with_brands():
    db = MagicMock()
    db.get.return_value = SimpleNamespace(brands=[SimpleNamespace(brand_id=1)])

    with pytest.raises(HTTPException) as error:
        manufacturer_service.delete_manufacturer(1, db)

    assert error.value.status_code == 409
