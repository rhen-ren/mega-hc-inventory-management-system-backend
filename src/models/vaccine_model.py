from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import String, ForeignKey

from src.db import Base

from typing import TYPE_CHECKING
if TYPE_CHECKING:
    from src.models.medical_consumable_model import MedicalConsumable
    
class Vaccine(Base):
    __tablename__ = "Vaccine"

    medical_consumable_id: Mapped[int] = mapped_column(ForeignKey("MedicalConsumable.medical_consumable_id"), primary_key=True)
    vaccine_name: Mapped[str] = mapped_column(String(250), nullable=False)
    doses_per_vial: Mapped[str] = mapped_column(String(250), nullable=False)
    dosage_form: Mapped[str] = mapped_column(String(250), nullable=False)
    target_disease: Mapped[str] = mapped_column(String(250), nullable=True)
    storage_condition: Mapped[str] = mapped_column(String(250), nullable=True)

    medical_consumable: Mapped["MedicalConsumable"] = relationship("MedicalConsumable", back_populates="vaccine")
