from pydantic import BaseModel, ConfigDict

class BatchCreate(BaseModel):
    supplier_id: int
    history_id: int

    is_medical_consumable: bool

    model_config = ConfigDict(from_attributes=True)

class BatchResponse(BatchCreate):
    batch_id: int
