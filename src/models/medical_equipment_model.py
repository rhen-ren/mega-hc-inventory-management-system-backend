from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import String, ForeignKey
from src.db import Base

from typing import TYPE_CHECKING
if TYPE_CHECKING:
    from src.models.non_medical_consumable_model import NonMedicalConsumable

class MedicalEquipment(Base):
    __tablename__ = "MedicalEquipment"

    medical_equipment_id: Mapped[int] = mapped_column(primary_key=True)
    non_medical_consumable_id: Mapped[int] = mapped_column(ForeignKey("NonMedicalConsumable.non_medical_consumable_id"))
    medical_equipment_name: Mapped[str] = mapped_column(String(250), nullable=False)
    model: Mapped[str] = mapped_column(String(250), nullable=False)
    serial_number: Mapped[str] = mapped_column(String(250), nullable=False)
    condition: Mapped[str] = mapped_column(String(250), nullable=False)

    non_medical_consumable: Mapped["NonMedicalConsumable"] = relationship("NonMedicalConsumable", back_populates="medical_equipments")