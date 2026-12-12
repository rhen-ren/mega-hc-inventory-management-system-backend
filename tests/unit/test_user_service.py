# import pytest
# from types import SimpleNamespace
# from unittest.mock import MagicMock
# from src.services import user_service

# def test_get_user():
#     db = MagicMock()

#     user = SimpleNamespace(user_id = 1,
#                             role_id = 1,
#                             first_name = "test1",
#                             middle_name = "middle",
#                             last_name = "last",
#                             suffix = "III",
#                             birthdate = "2026-01-01",
#                             phone_number = "00000000000",
#                             email_address = "email.com")
    
#     db.get.return_value = user

#     result = user_service.get_user(1, db)

#     assert user.user_id == 1
#     assert user.first_name == "test1"

# def test_get_users():
#     db = MagicMock()

#     user = [SimpleNamespace(user_id = 1,
#                             role_id = 1,
#                             first_name = "test1",
#                             middle_name = "middle",
#                             last_name = "last",
#                             suffix = "III",
#                             birthdate = "2026-01-01",
#                             phone_number = "00000000000",
#                             email_address = "email.com"),
#             SimpleNamespace(user_id = 2,
#                             role_id = 2,
#                             first_name = "test2",
#                             middle_name = "middle",
#                             last_name = "last",
#                             suffix = "III",
#                             birthdate = "2026-01-01",
#                             phone_number = "00000000001",
#                             email_address = "email.com")]

#     db.execute.return_value.scalars.return_value.all.return_value = user

#     result = user_service.get_users(db)

#     assert len(result) == 2

