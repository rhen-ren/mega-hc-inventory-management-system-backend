from pydantic import BaseModel, ConfigDict, Field, field_validator

class ManufacturerCount(BaseModel):
    count: int = Field(ge=0)

    model_config = ConfigDict(from_attributes=True)

class ManufacturerCreate(BaseModel):
    manufacturer: str = Field(min_length=1)

    model_config = ConfigDict(from_attributes=True)

    @field_validator("manufacturer")
    @classmethod
    def clean_manufacturer(cls, value: str):
        if not value.strip():
            raise ValueError("Cannot be empty")

        return value

class ManufacturerResponse(ManufacturerCreate):
    manufacturer_id: int

