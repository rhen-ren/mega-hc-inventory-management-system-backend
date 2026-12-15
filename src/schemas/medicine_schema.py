from pydantic import BaseModel, ConfigDict, Field


class MedicineCount(BaseModel):
    count: int

    model_config = ConfigDict(from_attributes=True)

class MedicineCreate(BaseModel):
    user_id: int = Field(default=None, ge=1)
    supplier_id: int = Field(default=None, ge=1)
    medicine_name: str = Field(default=None, min_length=1)
    dosage_strength: str = Field(default=None, min_length=1)
    form: str = Field(default=None, min_length=1)

    model_config = ConfigDict(from_attributes=True)

class MedicineResponse(BaseModel):
    medicine_name: str
    dosage_strength: str
    form: str

    model_config = ConfigDict(from_attributes=True)