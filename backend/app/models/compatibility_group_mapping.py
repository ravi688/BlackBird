from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column

from app import database_core

class CompatibilityGroupMapping(database_core.Base):
    __tablename__ = "compatiblitiy_group_mapping"

    compatiblity_group_id: Mapped[str] = mapped_column(
        String(100),
        nulable=False
    )

    hardware_model_number: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )
