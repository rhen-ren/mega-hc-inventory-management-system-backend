from pydantic import BaseModel, ConfigDict, Field


class OfficeSuppliesCount(BaseModel):
    count: int

    model_config = ConfigDict(from_attributes=True)

class OfficeSuppliesCreate(BaseModel):
    office_supplies_name: str = Field(min_length=1)
    description: str = Field(min_length=1, max_length=250)
    quantity: int = Field(ge=1)

    model_config = ConfigDict(from_attributes=True)

class OfficeSuppliesResponse(BaseModel):
    office_supplies_id: int
    non_medical_consumable_id: int
    office_supplies_name: str
    description: str | None = None
    quantity: int

    model_config = ConfigDict(from_attributes=True)