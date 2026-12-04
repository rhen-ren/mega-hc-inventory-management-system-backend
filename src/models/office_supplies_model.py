from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import String, ForeignKey, Integer
from src.db import Base

from typing import TYPE_CHECKING
if TYPE_CHECKING:
    from src.models.non_medical_consumable_model import NonMedicalConsumable

class OfficeSupplies(Base):
    __tablename__ = "OfficeSupplies"

    office_supplies_id: Mapped[int] = mapped_column(primary_key=True)
    non_medical_consumable_id: Mapped[int] = mapped_column(ForeignKey("NonMedicalConsumable.non_medical_consumable_id"))
    office_supplies_name: Mapped[str] = mapped_column(String(250), nullable=False)
    description: Mapped[str] = mapped_column(String(250), nullable=True)
    quantity: Mapped[int] = mapped_column(Integer, nullable=False)

    non_medical_consumable: Mapped["NonMedicalConsumable"] = relationship("NonMedicalConsumable", back_populates="office_supplieses")