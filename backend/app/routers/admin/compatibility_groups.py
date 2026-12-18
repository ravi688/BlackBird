from fastapi import APIRouter
from app import database

from fastapi import (
    HTTPException,
    Depends
)
from app.schemas.compatibility_groups import (
    CCGRequest,
    CompatibilityGroupData,
    CompatibilityGroupModelData
    )
from app import auth

router = APIRouter(
    prefix="/compatibility-groups",
    tags=["Admin - CompatibilityGroups"],
    dependencies=[Depends(auth.authenticate_admin)]
    )

@router.post("/create")
def create_compatibility_group(request: CCGRequest):
    try:
        group_id: int = database.add_compatibility_group(request.group_name, request.description)
    except Exception as e:
        raise HTTPException(status_code=403, detail=f"{e}")
    return { "id" : group_id }

@router.get("/list", response_model=list[CompatibilityGroupData])
def get_compatibility_group_list():
    try:
        result = database.get_compatibility_groups()
    except ValueError as e:
        raise HTTPException(status_code=403, detail=f"{e}")
    groups = [
        {
            "id" : item.id,
            "group_name" : item.group_name,
            "description" : item.description
        }
        for item in result
    ]
    return groups

@router.get("/{group_id}/models", response_model=list[CompatibilityGroupModelData])
def get_models_for_group(group_id: int):
    try:
        result = database.get_models_for_group(group_id)
    except LookupError as e:
        raise HTTPException(status_code=404, detail=f"{e}")
    models = [
        {
            "id" : item.id,
            "model_name" : item.model_name
        }
        for item in result
    ]
    return models
