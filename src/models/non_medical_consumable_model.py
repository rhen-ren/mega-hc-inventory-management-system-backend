from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import String, ForeignKey
from src.db import Base

from typing import TYPE_CHECKING
if TYPE_CHECKING:
    from src.models.batch_model import Batch
    from src.models.furniture_model import Furniture
    from src.models.medical_equipment_model import MedicalEquipment
    from src.models.electronic_device_model import ElectronicDevice
    from src.models.office_supplies_model import OfficeSupplies

class NonMedicalConsumable(Base):
    __tablename__ = "NonMedicalConsumable"

    non_medical_consumable_id: Mapped[int] = mapped_column(primary_key=True)
    asset_category: Mapped[int] = mapped_column(String(250), nullable=False)

    batch_id: Mapped[int] = mapped_column(ForeignKey("Batch.batch_id"))

    batch: Mapped["Batch"] = relationship("Batch", back_populates="non_medical_consumables")
    furnitures: Mapped[list["Furniture"]] = relationship("Furniture", back_populates="non_medical_consumable")
    medical_equipments: Mapped[list["MedicalEquipment"]] = relationship("MedicalEquipment", back_populates="non_medical_consumable")
    electronic_devices: Mapped[list["ElectronicDevice"]] = relationship("ElectronicDevice", back_populates="non_medical_consumable")
    #madamiii
    office_supplieses: Mapped[list["OfficeSupplies"]] = relationship("OfficeSupplies", back_populates="non_medical_consumable")