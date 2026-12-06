from pydantic import BaseModel, ConfigDict

class BrandCreate(BaseModel):
    manufacturer_id: int
    brand_name: str

    model_config = ConfigDict(from_attributes=True)

class BrandResponse(BrandCreate):
    brand_id: int
