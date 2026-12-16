from pydantic import BaseModel, ConfigDict, Field


class ElectronicDeviceCount(BaseModel):
    count: int

    model_config = ConfigDict(from_attributes=True)

class ElectronicDeviceCreate(BaseModel):
    electronic_device_name: str = Field(min_length=1)
    model: str = Field(min_length=1, max_length=250)
    serial_number: str = Field(min_length=1, max_length=250)
    assigned_department: str = Field(min_length=1, max_length=250)
    condition: str = Field(min_length=1, max_length=250)

    model_config = ConfigDict(from_attributes=True)

class ElectronicDeviceResponse(BaseModel):
    electronic_device_id: int
    non_medical_consumable_id: int
    electronic_device_name: str
    model: str
    serial_number: str
    assigned_department: str | None = None
    condition: str

    model_config = ConfigDict(from_attributes=True)