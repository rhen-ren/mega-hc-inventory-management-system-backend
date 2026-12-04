from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import String, Date, func, ForeignKey
from src.db import Base
from datetime import datetime

from typing import TYPE_CHECKING
if TYPE_CHECKING:
    from src.models.supplier_brand_model import SupplierBrand
    from src.models.batch_model import Batch

class Supplier(Base):
    __tablename__ = "Supplier"

    supplier_id: Mapped[int] = mapped_column(primary_key=True)
    business_name: Mapped[str] = mapped_column(String(250), nullable=False)
    business_address: Mapped[str] = mapped_column(String(250), nullable=False)
    business_email_address: Mapped[str] = mapped_column(String(250), nullable=False)
    business_contact_number: Mapped[str] = mapped_column(String(12))
    representative_first_name: Mapped[str] = mapped_column(String(250), nullable=False)
    representative_last_name: Mapped[str] = mapped_column(String(250), nullable=False)
    representative_middle_name: Mapped[str] = mapped_column(String(250), nullable=True)
    representative_suffix: Mapped[str] = mapped_column(String(250), nullable=True)
    representative_email_address: Mapped[str] = mapped_column(String(250), nullable=False)
    representative_contact_number: Mapped[str] = mapped_column(String(12), nullable=False)
    # supplier_since: Mapped[datetime.date] = mapped_column(Date, default=func.now())
    # status: Mapped[str] = mapped_column(String(250), nullable=False)

    # brand_id: Mapped[int] = mapped_column(ForeignKey("Brand.brand_id"), nullable=True)

    supplier_brands: Mapped[list["SupplierBrand"]] = relationship("SupplierBrand", back_populates="supplier")
    batches: Mapped[list["Batch"]] = relationship("Batch", back_populates="supplier")



