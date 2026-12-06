from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import String, ForeignKey
from src.db import Base

from typing import TYPE_CHECKING
if TYPE_CHECKING:
    from src.models.manufacturer_model import Manufacturer
    from src.models.supplier_brand_model import SupplierBrand

class Brand(Base):
    __tablename__ = "Brand"
    brand_id: Mapped[int] = mapped_column(primary_key=True)
    brand_name: Mapped[str] = mapped_column(String(250), nullable=False)

    manufacturer_id: Mapped[int] = mapped_column(ForeignKey("Manufacturer.manufacturer_id"), nullable=False)

    manufacturer: Mapped["Manufacturer"] = relationship("Manufacturer", back_populates="brands")
    supplier_brands: Mapped[list["SupplierBrand"]] = relationship("SupplierBrand", back_populates="brand", foreign_keys="SupplierBrand.brand_id")