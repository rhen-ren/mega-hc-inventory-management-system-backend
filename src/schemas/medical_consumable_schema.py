from pydantic import BaseModel, ConfigDict, Field
from datetime import date

from src.schemas.batch_schema import BatchResponse
from src.schemas.medicine_schema import MedicineResponse, MedicineCreate

class MedicalConsumableCreate(MedicineCreate):
    
    type: str = Field(default=None, min_length=1)
    quantity: int = Field(default=None, ge=1)
    expiration_date: date = Field(default=None)
    quantity_out: int = Field(default=None, ge=1)

    model_config = ConfigDict(from_attributes=True)

class MedicalConsumableOut(BaseModel):
    quantity_out: int = Field(default=None, ge=1)

class MedicalConsumableResponse(BaseModel):

    quantity: int
    expiration_date: date
    medical_consumable_id: int
    batch_id: int
    batch: BatchResponse
    medicine: MedicineResponse
    batch: BatchResponse
    supplier: str | None = None

    model_config = ConfigDict(from_attributes=True)