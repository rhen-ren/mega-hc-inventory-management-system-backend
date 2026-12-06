from sqlalchemy.orm import mapped_column, Mapped, relationship
from sqlalchemy import String, Date, Integer, ForeignKey
from src.db import Base
from datetime import datetime

from typing import TYPE_CHECKING
if TYPE_CHECKING:
    from src.models.role_model import Role
    from src.models.history_model import History
    
class User(Base):
    __tablename__ = "User"
    user_id: Mapped[int] = mapped_column(primary_key=True)
    employee_number: Mapped[str] = mapped_column(String(250), nullable=False)
    first_name: Mapped[str] = mapped_column(String(250), nullable=False)
    middle_name: Mapped[str] = mapped_column(String(250), nullable=True)
    last_name: Mapped[str] = mapped_column(String(250), nullable=False)
    suffix: Mapped[str] = mapped_column(String(250), nullable=True)
    birthdate: Mapped[datetime.date] = mapped_column(Date)
    phone_number: Mapped[str] = mapped_column(String(12), nullable=False, unique=True)
    email_address: Mapped[str] = mapped_column(String(250), nullable=False, unique=True)
    hashed_password: Mapped[str] = mapped_column(String(250), nullable=False)

    role_id: Mapped[int] = mapped_column(ForeignKey("Role.role_id"), nullable=False)

    role: Mapped["Role"] = relationship("Role", back_populates="users")
    histories: Mapped[list["History"]] = relationship("History", back_populates="user", foreign_keys="History.user_id")
