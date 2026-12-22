from sqlalchemy import Integer, String, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app import database_core

class CompatibilityGroupMapping(database_core.Base):
    __tablename__ = "compatibility_group_mappings"

    compatibility_group_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("compatibility_groups.id"),
        nullable=False,
        index=True
    )

    # Hardware Model Number (Globally Unique)
    model_id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True
    )

    # Relationship
    compatibility_group: Mapped["CompatibilityGroup"] = relationship(
        back_populates="hardware_models"
    )
