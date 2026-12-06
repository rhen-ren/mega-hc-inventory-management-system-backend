from pydantic import BaseModel, ConfigDict

class ManufacturerCreate(BaseModel):
    manufacturer: str

    model_config = ConfigDict(from_attributes=True)

class ManufacturerResponse(ManufacturerCreate):
    manufacturer_id: int
