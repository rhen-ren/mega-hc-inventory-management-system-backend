from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import String, ForeignKey, Integer, DateTime
from src.db import Base
from datetime import datetime

from typing import TYPE_CHECKING
if TYPE_CHECKING:
    from src.models.batch_model import Batch
    from src.models.vaccine_model import Vaccine
    from src.models.medecine_model import Medecine
    from src.models.medical_supplies_model import MedicalSupplies

class MedicalConsumable(Base):
    __tablename__ = "MedicalConsumable"

    medical_consumable_id: Mapped[int] = mapped_column(primary_key=True)
    type: Mapped[str] = mapped_column(String(250), nullable=False)
    quantity: Mapped[int] = mapped_column(Integer, nullable=False)
    expiration_date: Mapped[datetime] = mapped_column(DateTime, nullable=False)

    batch_id: Mapped[int] = mapped_column(ForeignKey("Batch.batch_id"), nullable=False)

    batch: Mapped["Batch"] = relationship("Batch", back_populates="medical_consumables")
    vaccine: Mapped["Vaccine"] = relationship("Vaccine", back_populates="medical_consumable")
    medecine: Mapped["Medecine"] = relationship("Medecine", back_populates="medical_consumable")
    #hindi talga madamii
    medical_supplies: Mapped["MedicalSupplies"] = relationship("MedicalSupplies", back_populates="medical_consumable")
