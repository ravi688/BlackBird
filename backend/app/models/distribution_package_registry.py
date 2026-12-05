from datetime import datetime

from sqlalchemy import String, Text, DateTime
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.sql import func

from app import database_core

class DistributionPackageRegistry(database_core.Base):
    __tablename__ = "firmware_registry"

    device_model_number: Mapped[str] = mapped_column(
        String(100),
        primary_key=True
    )

    firmware_version: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )

    urgency: Mapped[str] = mapped_column(
        String(20),
        nullable=False
    )

    firmware_url: Mapped[str] = mapped_column(
        Text,
        nullable=False
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False
    )
