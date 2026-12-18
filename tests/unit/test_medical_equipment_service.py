from unittest.mock import MagicMock

from src.services import medical_equipment_service


def test_medical_equipment_count():
    db = MagicMock()
    db.execute.return_value.scalars.return_value.one.return_value = 2

    result = medical_equipment_service.medical_equipment_count(db)

    assert result.count == 2
