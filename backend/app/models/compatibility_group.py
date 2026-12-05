from sqlalchemy import String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app import database_core

class CompatibilityGroup(database_core.Base):
    __tablename__ = "compatiblitiy_group"

    compatiblity_group_id: Mapped[str] = mapped_column(
        String(100),
        primary_key=True
    )

    description: Mapped[str] = mapped_column(
        Text,
        nullable=False
    )
