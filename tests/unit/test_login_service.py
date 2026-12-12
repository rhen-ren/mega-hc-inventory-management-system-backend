# import pytest
# from types import SimpleNamespace
# from unittest.mock import MagicMock
# from src.services import login_service
# from pwdlib import PasswordHash

# password_hash = PasswordHash.recommended()


# def test_login_user():
#     db = MagicMock()

#     user = SimpleNamespace(user_id = 1, first_name= "test123", hashed_password = password_hash.hash("password"), role_id = 1)

#     db.execute.return_value.scalars.return_value.first.return_value = user

#     result = login_service.login_user("test123", "password", db)

#     assert result.user_id == 1
#     assert result.first_name == "test123"
#     assert result.role_id == 1
