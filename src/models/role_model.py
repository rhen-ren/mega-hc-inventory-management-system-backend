from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import String
from src.db import Base

from typing import TYPE_CHECKING
if TYPE_CHECKING:
    from src.models.user_model import User

class Role(Base):
    __tablename__ = "Role"
    role_id: Mapped[int] = mapped_column(primary_key=True)
    role: Mapped[str] = mapped_column(String(250), nullable=False)

    users: Mapped[list["User"]] = relationship("User", back_populates="role")