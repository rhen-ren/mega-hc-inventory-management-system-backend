from types import SimpleNamespace
from unittest.mock import MagicMock

from src.services import login_service


def test_login_user(monkeypatch):
    db = MagicMock()
    user = SimpleNamespace(
        user_id=1,
        role_id=1,
        role=SimpleNamespace(role_id=1, role="Inventory Personnel"),
        first_name="Alex",
        hashed_password="hashed-password",
    )
    db.execute.return_value.scalars.return_value.first.return_value = user
    password_hash = MagicMock()
    password_hash.verify.return_value = True
    monkeypatch.setattr(login_service.PasswordHash, "recommended", lambda: password_hash)

    result = login_service.login_user("alex@example.com", "password", db)

    assert result.user_id == 1
    assert result.first_name == "Alex"
    assert result.role_id == 1
    password_hash.verify.assert_called_once_with("password", "hashed-password")
