from pydantic import BaseModel, ConfigDict, Field
from datetime import date
from src.schemas.role_schema import RoleResponse

class UsersCount(BaseModel):
    count: int
    model_config = ConfigDict(from_attributes=True)

class UserLoginResponse(BaseModel):
    user_id: int
    role_id: int
    first_name: str
    role: RoleResponse

    model_config = ConfigDict(from_attributes=True)

class UserResponse(UserLoginResponse):
    middle_name: str | None = None
    last_name: str
    suffix: str | None = None
    birthdate: date
    phone_number: str
    employee_number: str
    email_address: str

class UserCreate(BaseModel):
    role_id: int | None = None
    first_name: str = Field(min_length=1)
    middle_name: str | None
    last_name: str = Field(min_length=1)
    suffix: str = Field(default=None, max_length=3)
    birthdate: date = Field()
    phone_number: str = Field(min_length=1)
    employee_number: str| None = None
    email_address: str = Field(min_length=1)
    password: str = Field(default=None, min_length=1)

    model_config = ConfigDict(from_attributes=True)




