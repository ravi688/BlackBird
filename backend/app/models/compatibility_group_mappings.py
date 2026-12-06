from sqlalchemy import String, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app import database_core

class CompatibilityGroupMapping(database_core.Base):
    __tablename__ = "compatiblitiy_group_mappings"

    compatibility_group_id: Mapped[str] = mapped_column(
        String(255),
        ForeignKey("compatiblitiy_groups.group_id"),
        nullable=False,
        index=True
    )

    # Hardware Model Number (Globally Unique)
    hardware_model_number: Mapped[str] = mapped_column(
        String(50),
        primary_key=True
    )

    # Relationship
    compatibility_group: Mapped["CompatibilityGroup"] = relationship(
        back_populates="hardware_models"
    )
