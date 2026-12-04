from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import Boolean, ForeignKey

from src.db import Base

from typing import TYPE_CHECKING
if TYPE_CHECKING:
    from src.models.history_model import History
    from src.models.medical_consumable_model import MedicalConsumable
    from src.models.non_medical_consumable_model import NonMedicalConsumable
    from src.models.supplier_model import Supplier

class Batch(Base):
    __tablename__ = "Batch"
    batch_id: Mapped[int] = mapped_column(primary_key=True)
    is_medical_consumable: Mapped[bool] = mapped_column(Boolean, default=False)

    supplier_id: Mapped[int] = mapped_column(ForeignKey("Supplier.supplier_id"), nullable=False)
    history_id: Mapped[int] = mapped_column(ForeignKey("History.history_id"), nullable=False)

    histories: Mapped[list["History"]] = relationship("History", back_populates="batch")
    medical_consumables: Mapped[list["MedicalConsumable"]] = relationship("MedicalConsumable", back_populates="batch")
    non_medical_consumables: Mapped[list["NonMedicalConsumable"]] = relationship("NonMedicalConsumable", back_populates="batch")
    supplier: Mapped["Supplier"] = relationship("Supplier", back_populates="batches")

