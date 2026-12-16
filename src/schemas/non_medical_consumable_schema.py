from pydantic import BaseModel, ConfigDict, Field
from datetime import date

from src.schemas.batch_schema import BatchResponse
from src.schemas.furniture_schema import FurnitureCreate, FurnitureResponse
from src.schemas.medical_equipment_schema import MedicalEquipmentCreate, MedicalEquipmentResponse
from src.schemas.electronic_device_schema import ElectronicDeviceCreate, ElectronicDeviceResponse
from src.schemas.office_supplies_schema import OfficeSuppliesCreate, OfficeSuppliesResponse


class NonMedicalConsumableCreate(BaseModel):
    

    supplier_id: int | None = None
    quantity_out: int | None = Field(default=None, ge=1)
    furniture: FurnitureCreate | None = None
    medical_equipment: MedicalEquipmentCreate | None = None
    electronic_device: ElectronicDeviceCreate | None = None 
    office_supplies: OfficeSuppliesCreate | None = None





    model_config = ConfigDict(from_attributes=True)

class NonMedicalConsumableResponse(NonMedicalConsumableCreate):

    non_medical_consumable_id: int

    furnitures: list[FurnitureResponse] | None = None
    medical_equipments: list[MedicalEquipmentResponse] | None = None
    electronic_devices: list[ElectronicDeviceResponse] | None = None
    electronic_device: ElectronicDeviceResponse | None = None 
    office_supplieses: list[OfficeSuppliesResponse] | None = None
    office_supplies: OfficeSuppliesResponse | None = None
    supplier: str | None = None
    batch_id: int | None = None