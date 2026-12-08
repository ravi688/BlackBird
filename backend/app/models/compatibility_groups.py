from sqlalchemy import String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app import database_core

class CompatibilityGroup(database_core.Base):
    __tablename__ = "compatibility_groups"

    group_id: Mapped[str] = mapped_column(
        String(255),
        primary_key=True
    )

    description: Mapped[str | None] = mapped_column(
        Text
    )

    hardware_models: Mapped[list["CompatibilityGroupMapping"]] = relationship(
        back_populates="compatibility_group",
        cascade="all, delete-orphan"
    )
