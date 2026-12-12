# import pytest
# from types import SimpleNamespace
# from unittest.mock import MagicMock
# from src.services import manufacturer_service

# def test_get_manufacturers():
#     db = MagicMock()

#     data = [
#         SimpleNamespace(manufacturer_id = 1, manufacturer = "Manufacturer 1"),
#         SimpleNamespace(manufacturer_id = 2, manufacturer = "Manufacturer 2")
#     ]

#     db.execute.return_value.scalars.return_value.all.return_value = data

#     result = manufacturer_service.get_manufacturers(1, 1, db)

#     assert result[0].manufacturer_id == 1
#     assert result[0].manufacturer == "Manufacturer 1"
#     assert result[1].manufacturer_id == 2
#     assert result[1].manufacturer == "Manufacturer 2"

# def test_create_manufacturer():
#     db = MagicMock()

#     data = SimpleNamespace(manufacturer = "Manufacturer 1")

#     db.refresh.side_effect = lambda manufacturer: setattr(manufacturer, "manufacturer_id", 1)

#     result = manufacturer_service.create_manufacturer(data, db)

#     assert result.manufacturer_id == 1
#     assert result.manufacturer == "Manufacturer 1"

# def test_update_manufacturer():
#     db = MagicMock()
#     manufacturer = SimpleNamespace(manufacturer_id = 1, manufacturer = "Un updated manufacturer name")
#     data = SimpleNamespace(manufacturer = "Updated manufacturer name")

#     db.get.return_value = manufacturer

#     result = manufacturer_service.update_manufacturer(1, data, db)

#     assert result.manufacturer == "Updated manufacturer name"

# def test_delete_manufacturer():
#     db = MagicMock()
#     manufacturer = SimpleNamespace(manufacturer_id = 1, manufacturer = "Manufacuturer 1", brands = [SimpleNamespace(brand_id = 1)])


#     db.get.return_value = manufacturer

#     result = manufacturer_service.delete_manufacturer(1, db)

#     assert result == {"message": "Deleted"}
