from pydantic import BaseModel, ConfigDict

class SupplierCreate(BaseModel):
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

class SupplierResponse(SupplierCreate):
    supplier_id: int