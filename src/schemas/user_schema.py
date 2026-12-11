from pydantic import BaseModel, ConfigDict
from datetime import date

class UserLoginResponse(BaseModel):
    user_id: int
    role_id: int
    first_name: str

    model_config = ConfigDict(from_attributes=True)

class UserResponse(UserLoginResponse):
    user_id: int
    role_id: int
    first_name: str
    middle_name: str
    last_name: str
    suffix: str
    birthdate: date
    phone_number: str
    email_address: str


