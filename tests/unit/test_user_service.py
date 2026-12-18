from datetime import date
from types import SimpleNamespace
from unittest.mock import MagicMock

from src.services import user_service


def _user(user_id, first_name):
    return SimpleNamespace(
        user_id=user_id,
        role_id=1,
        role=SimpleNamespace(role_id=1, role="Inventory Personnel"),
        first_name=first_name,
        middle_name="Middle",
        last_name="Name",
        suffix=None,
        birthdate=date(2000, 1, 1),
        phone_number="09123456789",
        employee_number=f"EMP-{user_id}",
        email_address=f"user{user_id}@example.com",
    )


def test_get_user():
    db = MagicMock()
    db.get.return_value = _user(1, "Alex")

    result = user_service.get_user(1, db)

    assert result.user_id == 1
    assert result.first_name == "Alex"


def test_get_users():
    db = MagicMock()
    db.execute.return_value.scalars.return_value.all.return_value = [
        _user(1, "Alex"),
        _user(2, "Sam"),
    ]

    result = user_service.get_users(page=1, limit=10, db=db)

    assert len(result) == 2
    assert [user.first_name for user in result] == ["Alex", "Sam"]
