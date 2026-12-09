from pydantic import BaseModel, ConfigDict, Field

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

    model_config = ConfigDict(from_attributes=True)

class SupplierResponse(SupplierCreate):
    supplier_id: int