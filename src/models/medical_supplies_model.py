from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import String, ForeignKey, Integer
from src.db import Base

from typing import TYPE_CHECKING
if TYPE_CHECKING:
    from src.models.medical_consumable_model import MedicalConsumable

class MedicalSupplies(Base):
    __tablename__ = "MedcialSupplies"

    medical_consumable_id: Mapped[int] = mapped_column(ForeignKey("MedicalConsumable.medical_consumable_id"), primary_key=True)
    item_name: Mapped[str] = mapped_column(String(250), nullable=False)
    description: Mapped[str] = mapped_column(String(250), nullable=True)
    unit: Mapped[int] = mapped_column(Integer, nullable=False)

    medical_consumable: Mapped["MedicalConsumable"] = relationship("MedicalConsumable", back_populates="medical_supplies")