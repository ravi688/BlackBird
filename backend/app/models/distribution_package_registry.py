from datetime import datetime
import enum

from sqlalchemy import Enum as SQLAlchemyEnum

from sqlalchemy import String, Text, Integer, DateTime, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app import database_core

class DistributionPackageRegistry(database_core.Base):
    __tablename__ = "distribution_package_registry"

    # Distribution Package ID
    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    # Compatibility Group ID
    group_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("compatibility_groups.id"),
        nullable=False,
        index=True
    )

    version: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )

    priority: Mapped[str] = mapped_column(
        String(10),
        nullable=False,
        default="Medium"
    )

    artifact_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("artifacts.artifact_id"),
        nullable=False
    )

    description: Mapped[str] = mapped_column(
        Text,
        nullable=False
    )

    creation_time: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    compatibility_group: Mapped["CompatibilityGroup"] = relationship(
        back_populates="distribution_packages"
    )