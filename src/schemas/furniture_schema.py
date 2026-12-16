from pydantic import BaseModel, ConfigDict, Field


class FurnitureCount(BaseModel):
    count: int

    model_config = ConfigDict(from_attributes=True)

class FurnitureCreate(BaseModel):
    furniture_name: str = Field(min_length=1)
    description: str = Field(min_length=1, max_length=250)
    condition: str = Field(min_length=1, max_length=250)
    location: str = Field(min_length=1, max_length=250)

    model_config = ConfigDict(from_attributes=True)

class FurnitureResponse(BaseModel):
    furniture_id: int
    non_medical_consumable_id: int
    furniture_name: str
    description: str 
    condition: str 
    location: str 

    model_config = ConfigDict(from_attributes=True)