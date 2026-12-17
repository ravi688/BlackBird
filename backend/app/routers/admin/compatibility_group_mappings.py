from fastapi import APIRouter
from app import database

from fastapi import (
    HTTPException,
    Depends
)
from app.schemas.admin import (
    CCGMRequest,
    )
from app import auth

router = APIRouter(
    prefix="/compatibility-group-mappings",
    tags=["Admin - CompatibilityGroupMappings"],
    dependencies=[Depends(auth.authenticate_admin)]
    )

@router.post("/compatibility-group-mappings")
def create_compatibility_group_mapping(request: CCGMRequest):
    try:
        database.add_compatibility_group_mapping(request.group_id, request.model)
    except ValueError as e:
        raise HTTPException(status_code=403, detail=f"{e}")
    return { "message" : "ok" }
