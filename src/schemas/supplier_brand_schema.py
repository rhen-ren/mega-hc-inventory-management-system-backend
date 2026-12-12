from pydantic import BaseModel, ConfigDict, Field
from src.schemas.brand_schema import BrandResponse


class SupplierBrandResponse(BaseModel):
    supplier_id: int
    brand_id: int
    status: str

    brand: BrandResponse | None = None

    model_config = ConfigDict(from_attributes=True)