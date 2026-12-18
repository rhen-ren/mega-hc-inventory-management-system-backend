from unittest.mock import MagicMock

from src.services import electronic_device_service


def test_electronic_device_count():
    db = MagicMock()
    db.execute.return_value.scalars.return_value.one.return_value = 2

    result = electronic_device_service.electronic_device_count(db)

    assert result.count == 2
