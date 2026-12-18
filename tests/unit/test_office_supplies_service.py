from unittest.mock import MagicMock

from src.services import office_supplies_service


def test_office_supplies_count():
    db = MagicMock()
    db.execute.return_value.scalars.return_value.one.return_value = 2

    result = office_supplies_service.office_supplies_count(db)

    assert result.count == 2
