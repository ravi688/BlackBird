from sqlalchemy import Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app import database_core

class CompatibilityGroup(database_core.Base):
    __tablename__ = "compatibility_groups"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    group_name: Mapped[str] = mapped_column(
        String(255),
        unique=True,
        nullable=False
    )

    description: Mapped[str | None] = mapped_column(
        Text
    )

    hardware_models: Mapped[list["CompatibilityGroupMapping"]] = relationship(
        back_populates="compatibility_group",
        cascade="all, delete-orphan"
    )

    distribution_packages: Mapped[list["DistributionPackageRegistry"]] = relationship(
        back_populates="compatibility_group",
        cascade="all, delete-orphan"
    )
