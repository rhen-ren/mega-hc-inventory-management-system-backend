from pydantic import BaseModel, ConfigDict, field_validator, Field
from src.schemas.batch_schema import BatchResponse
from src.schemas.medical_consumable_schema import MedicalConsumableResponse
from src.schemas.medicine_schema import MedicineResponse
from src.schemas.vaccine_schema import VaccineResponse
from datetime import datetime

# class HistoryMedicalConsumableResponse(BaseModel):

#     quantity: int
#     expiration_date: date
#     medical_consumable_id: int
#     batch_id: int
#     batch: BatchResponse
#     medicine: MedicineResponse | None = None
#     vaccine: VaccineResponse | None = None
#     medical_supplies: MedicalSuppliesResponse | None = None
#     batch: BatchResponse
#     supplier: str | None = None

#     model_config = ConfigDict(from_attributes=True)

class HistoryCount(BaseModel):
    count: int = Field(ge=0)

    model_config = ConfigDict(from_attributes=True)

class HistoryCreate(BaseModel):
    batch_id: int 
    user_id: int
    in_or_out: str = Field(min_length=1, max_length=3)
    time_stamp: datetime

    model_config = ConfigDict(from_attributes=True)

    
class HistoryResponse(HistoryCreate):
    history_id: int = Field(ge=1)
    batch: BatchResponse | None
    quantity: int
    medical_consumable: MedicalConsumableResponse | None = None

