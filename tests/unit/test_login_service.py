import pytest
from types import SimpleNamespace
from unittest.mock import MagicMock
from src.services import login_service
from pwdlib import PasswordHash

password_hash = PasswordHash.recommended()


def test_login_user():
    db = MagicMock()

    user = SimpleNamespace(username = "test123", hashed_password = password_hash.hash("password"))

    db.execute.return_value.scalars.return_value.first.return_value = user

    result = login_service.login_user("test123", "password", db)

    assert result == user

