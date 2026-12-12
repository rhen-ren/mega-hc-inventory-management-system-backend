from pydantic import BaseModel, ConfigDict, Field
from src.schemas.supplier_brand_schema import SupplierBrandResponse

class SupplierCount(BaseModel):
    count: int

    model_config = ConfigDict(from_attributes=True)
    
class SupplierCreate(BaseModel):
    business_name: str = Field(min_length=1)
    business_address: str = Field(min_length=1)
    business_email_address: str = Field(min_length=1)
    business_contact_number: str = Field(min_length=1)
    representative_first_name: str = Field(min_length=1)
    representative_middle_name: str | None = None
    representative_last_name: str = Field(min_length=1)
    representative_suffix: str | None = None
    representative_email_address: str = Field(min_length=1)
    representative_contact_number: str = Field(min_length=1)

    brand_id: int = Field(ge=1)
    brand_status: str = Field(min_length=1)

    model_config = ConfigDict(from_attributes=True)

class SupplierResponse(BaseModel):
    supplier_id: int
    # business_name: str = Field(min_length=1)
    # business_address: str = Field(min_length=1)
    # business_email_address: str = Field(min_length=1)
    # business_contact_number: str = Field(min_length=1)
    # representative_first_name: str = Field(min_length=1)
    # representative_middle_name: str | None = None
    # representative_last_name: str = Field(min_length=1)
    # representative_suffix: str | None = None
    # representative_email_address: str = Field(min_length=1)
    # representative_contact_number: str = Field(min_length=1)
    supplier_brands: list[SupplierBrandResponse]

    business_name: str
    business_address: str 
    business_email_address: str 
    business_contact_number: str 
    representative_first_name: str 
    representative_middle_name: str | None = None
    representative_last_name: str 
    representative_suffix: str | None = None
    representative_email_address: str
    representative_contact_number: str 

    model_config = ConfigDict(from_attributes=True)