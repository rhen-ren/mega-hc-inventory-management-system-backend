from pydantic import BaseModel, ConfigDict, Field


class VaccineCount(BaseModel):
    count: int

    model_config = ConfigDict(from_attributes=True)

class VaccineCreate(BaseModel):
    user_id: int = Field(default=None)
    supplier_id: int = Field(default=None)
    vaccine_name: str = Field(default=None, min_length=1)
    doses_per_vial: str = Field(default=None, min_length=1)
    dosage_form: str = Field(default=None, min_length=1)
    target_disease: str = Field(default=None, min_length=1)
    storage_condition: str = Field(default=None, min_length=1)

    model_config = ConfigDict(from_attributes=True)

class VaccineResponse(BaseModel):
    vaccine_name: str
    doses_per_vial: str
    dosage_form: str
    target_disease: str
    storage_condition: str

    model_config = ConfigDict(from_attributes=True)