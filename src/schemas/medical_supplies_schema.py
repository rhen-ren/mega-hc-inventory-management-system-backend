from pydantic import BaseModel, ConfigDict, Field


class MedicalSuppliesCount(BaseModel):
    count: int

    model_config = ConfigDict(from_attributes=True)

class MedicalSuppliesCreate(BaseModel):
    user_id: int = Field(default=None)
    supplier_id: int = Field(default=None)
    item_name: str = Field(default=None, min_length=1)
    description: str = Field(default=None, min_length=1)
    unit: int = Field(default=None, ge=1)

    model_config = ConfigDict(from_attributes=True)

class MedicalSuppliesResponse(BaseModel):
    item_name: str
    description: str | None = None
    unit: int

    model_config = ConfigDict(from_attributes=True)