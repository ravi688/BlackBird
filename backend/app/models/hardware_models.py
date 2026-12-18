from sqlalchemy import String, Integer, Text
from sqlalchemy.orm import Mapped, mapped_column

from app import database_core

class HardwareModel(database_core.Base):
    __tablename__ = "hardware_models"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    model_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        unique=True
    )

    description: Mapped[str] = mapped_column(
        Text,
        nullable=True
    )
