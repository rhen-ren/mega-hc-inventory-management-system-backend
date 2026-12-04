from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import String
from src.db import Base

from typing import TYPE_CHECKING
if TYPE_CHECKING:
    from src.models.brand_model import Brand

class Manufacturer(Base):
    __tablename__ = "Manufacturer"

    manufacturer_id: Mapped[int] = mapped_column(primary_key=True)
    manufacturer: Mapped[str] = mapped_column(String(250), nullable=False)

    brands: Mapped[list["Brand"]] = relationship("Brand", back_populates="manufacturer")
    