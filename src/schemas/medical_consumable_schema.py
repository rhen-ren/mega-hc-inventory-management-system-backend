from pydantic import BaseModel, ConfigDict, Field
from datetime import date

from src.schemas.batch_schema import BatchResponse
from src.schemas.medicine_schema import MedicineResponse, MedicineCreate
from src.schemas.vaccine_schema import VaccineResponse, VaccineCreate
from src.schemas.medical_supplies_schema import MedicalSuppliesCreate, MedicalSuppliesResponse

class MedicalConsumableCreate(BaseModel):
    
    type: str = Field(default=None, min_length=1)
    quantity: int = Field(default=None, ge=1)
    expiration_date: date = Field(default=None)
    quantity_out: int = Field(default=None, ge=1)

    medicine: MedicineCreate | None = None
    vaccine: VaccineCreate | None = None
    medical_supplies: MedicalSuppliesCreate | None = None


    model_config = ConfigDict(from_attributes=True)

class MedicalConsumableOut(BaseModel):
    quantity_out: int = Field(default=None, ge=1)

class MedicalConsumableResponse(BaseModel):

    quantity: int
    expiration_date: date
    medical_consumable_id: int
    batch_id: int
    batch: BatchResponse
    medicine: MedicineResponse | None = None
    vaccine: VaccineResponse | None = None
    medical_supplies: MedicalSuppliesResponse | None = None
    batch: BatchResponse
    supplier: str | None = None
    type: str | None = None

    model_config = ConfigDict(from_attributes=True)