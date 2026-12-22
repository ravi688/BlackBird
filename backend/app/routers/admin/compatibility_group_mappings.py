from fastapi import APIRouter
from app import database

from fastapi import (
    HTTPException,
    Depends
)
from app.schemas.compatibility_group_mappings import (
    CCGMRequest,
    DCGMResponse
    )
from app import auth

router = APIRouter(
    prefix="/compatibility-group-mappings",
    tags=["Admin - CompatibilityGroupMappings"],
    dependencies=[Depends(auth.authenticate_admin)]
    )

@router.post("/create")
def create_compatibility_group_mapping(request: CCGMRequest):
    try:
        database.add_compatibility_group_mapping(request.group_id, request.model_id)
    except ValueError as e:
        raise HTTPException(status_code=403, detail=f"{e}")
    return { "message" : "ok" }

@router.post("/{group_id}/delete", response_model=DCGMResponse)
def delete_compatibility_group_mappings(group_id: int, request: list[int]):
    try:
        num_rows_affected: int = database.remove_compatibility_group_mappings(group_id, request)
    except ValueError as e:
        raise HTTPException(status_code=403, detail=f"{e}")
    return DCGMResponse(rows_affected=num_rows_affected)
