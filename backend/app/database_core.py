import os

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase
from app import triggers

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql+psycopg://blackbird:secret@localhost:5432/blackbird_db"
    )

engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True
    )

SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    expire_on_commit=False
    )

class Base(DeclarativeBase):
    pass

    
def init_db():
    Base.metadata.create_all(bind=engine)

from sqlalchemy import DDL, event

create_lastest_distribution_package = DDL("""
    CREATE OR REPLACE FUNCTION create_latest_distribution_package()
    RETURNS TRIGGER AS $$
    BEGIN
        INSERT INTO latest_distribution_packages (
            compatibility_group_id,
            distribution_package_id
        )
        VALUES (
            NEW.group_id,
            NULL
        );

        RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;

    DROP TRIGGER IF EXISTS compatibility_group_created
    ON compatibility_groups;

    CREATE TRIGGER compatibility_group_created
    AFTER INSERT ON compatibility_groups
    FOR EACH ROW
    EXECUTE FUNCTION create_latest_distribution_package();
""")

event.listen(
    Base.metadata,
    "after_create",
    create_lastest_distribution_package
)