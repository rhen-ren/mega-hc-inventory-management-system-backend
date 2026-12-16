from pydantic import BaseModel, ConfigDict, Field


class MedicalEquipmentCount(BaseModel):
    count: int

    model_config = ConfigDict(from_attributes=True)

class MedicalEquipmentCreate(BaseModel):
    medical_equipment_name: str = Field(min_length=1)
    model: str = Field(min_length=1)
    condition: str = Field(min_length=1, max_length=250)
    serial_number: str = Field(min_length=1, max_length=250)

    model_config = ConfigDict(from_attributes=True)

class MedicalEquipmentResponse(BaseModel):
    medical_equipment_id: int
    non_medical_consumable_id: int
    medical_equipment_name: str
    model: str
    condition: str
    serial_number: str

    model_config = ConfigDict(from_attributes=True)