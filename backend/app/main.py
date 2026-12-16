from contextlib import asynccontextmanager
from fastapi import FastAPI

from app.routers import admin_auth, admin, public
from app.routers.admin import (
    artifacts,
    devices,
    compatibility_groups,
    compatibility_group_mappings,
    distribution_packages
    )
from app.database_core import init_db


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(
        title="BlackBird Backend",
        description="BlackBird Backend",
        version="0.0.1",
        lifespan=lifespan
        )

app.include_router(admin_auth.router, prefix="/api")
app.include_router(public.router, prefix="/api")

app.include_router(artifacts.router, prefix="/api/admin")
app.include_router(devices.router, prefix="/api/admin")
app.include_router(compatibility_groups.router, prefix="/api/admin")
app.include_router(compatibility_group_mappings.router, prefix="/api/admin")
app.include_router(distribution_packages.router, prefix="/api/admin")
