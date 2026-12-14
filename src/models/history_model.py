from sqlalchemy.orm import mapped_column, Mapped, relationship
from sqlalchemy import ForeignKey, String, DateTime, func, Integer
from src.db import Base
from datetime import datetime

from typing import TYPE_CHECKING
if TYPE_CHECKING:
    from src.models.batch_model import Batch
    from src.models.user_model import User

class History(Base):
    __tablename__ = "History"
    history_id: Mapped[int] = mapped_column(primary_key=True)
    in_or_out: Mapped[str] = mapped_column(String(3), nullable=False)
    time_stamp: Mapped[datetime] = mapped_column(DateTime, default=func.now())

    user_id: Mapped[int] = mapped_column(ForeignKey("User.user_id"), nullable=False)
    batch_id: Mapped[int] = mapped_column(ForeignKey("Batch.batch_id"), nullable=True)

    quantity: Mapped[int] = mapped_column(Integer, nullable=False)
    batch: Mapped["Batch"] = relationship("Batch", back_populates="histories", foreign_keys=[batch_id])
    user: Mapped["User"] = relationship("User", back_populates="histories", foreign_keys=[user_id])


