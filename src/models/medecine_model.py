from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import String, ForeignKey
from src.db import Base

from typing import TYPE_CHECKING
if TYPE_CHECKING:
    from src.models.medical_consumable_model import MedicalConsumable

class Medecine(Base):
    __tablename__ = "Medecine"
    medical_consumable_id: Mapped[int] = mapped_column(ForeignKey("MedicalConsumable.medical_consumable_id"), primary_key=True)
    medecine_name: Mapped[str] = mapped_column(String(250), nullable=False)
    dosage_strength: Mapped[str] = mapped_column(String(250), nullable=False)
    form: Mapped[str] = mapped_column(String(250), nullable=False)

    medical_consumable: Mapped["MedicalConsumable"] = relationship("MedicalConsumable", back_populates="medecine")

