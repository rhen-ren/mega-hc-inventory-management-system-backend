from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import Date, ForeignKey, func, String
from src.db import Base
from datetime import datetime

from typing import TYPE_CHECKING
if TYPE_CHECKING:
    from src.models.supplier_model import Supplier
    from src.models.brand_model import Brand

class SupplierBrand(Base):
    __tablename__ = "SupplierBrand"
    supplier_id: Mapped[int] = mapped_column(ForeignKey("Supplier.supplier_id"), primary_key=True)
    brand_id: Mapped[int] = mapped_column(ForeignKey("Brand.brand_id"), primary_key=True)

    supplier_since: Mapped[datetime.date] = mapped_column(Date, default=func.current_date())
    #TODO: might change into enum
    status: Mapped[str] = mapped_column(String(250), nullable=False)

    supplier: Mapped["Supplier"] = relationship("Supplier", back_populates="supplier_brands")
    brand: Mapped["Brand"] = relationship("Brand", back_populates="supplier_brands")
