from pydantic import BaseModel, ConfigDict, field_validator, Field
from src.schemas.manufacturer_schema import ManufacturerResponse

class BrandCount(BaseModel):
    count: int = Field(ge=0)

    model_config = ConfigDict(from_attributes=True)

class BrandCreate(BaseModel):
    manufacturer_id: int
    brand_name: str = Field(min_length=1)

    model_config = ConfigDict(from_attributes=True)

    @field_validator("brand_name")
    @classmethod
    def clean_brand(cls, value):
        if not value.strip():
            raise ValueError("Cannot be empty")

        return value
    
class BrandResponse(BrandCreate):
    brand_id: int = Field(ge=1)
    manufacturer: ManufacturerResponse | None = None
