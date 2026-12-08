from sqlalchemy import String, Integer, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app import database_core


class LatestDistributionPackage(database_core.Base):
    __tablename__ = "latest_distribution_packages"

    # Compatibility Group ID (Primary Key)
    compatibility_group_id: Mapped[str] = mapped_column(
        String(255),
        ForeignKey("compatibility_groups.group_id"),
        primary_key=True
    )

    # Distribution Package ID (Foreign Key)
    distribution_package_id: Mapped[int | None] = mapped_column(
        Integer,
        ForeignKey("distribution_package_registry.id"),
        nullable=True
    )
