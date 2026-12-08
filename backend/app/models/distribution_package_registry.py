from datetime import datetime
import enum

from sqlalchemy import Enum as SQLAlchemyEnum

from sqlalchemy import String, Text, Integer, DateTime, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.sql import func

from app import database_core

class Priority(enum.Enum):
    HIGH="High"
    MEDIUM="Medium"
    LOW="Low"

class DistributionPackageRegistry(database_core.Base):
    __tablename__ = "distribution_package_registry"

    # Distribution Package ID
    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    # Compatibility Group ID
    compatiblity_group_id: Mapped[str] = mapped_column(
        String(255),
        ForeignKey("compatibility_groups.group_id"),
        nullable=False,
        index=True
    )

    firmware_version: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )

    priority: Mapped[Priority] = mapped_column(
        SQLAlchemyEnum(Priority),
        nullable=False,
        default=Priority.MEDIUM
    )

    firmware_object_id: Mapped[str] = mapped_column(
        String(512),
        nullable=False
    )

    description: Mapped[str] = mapped_column(
        Text,
        nullable=False
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False
    )
