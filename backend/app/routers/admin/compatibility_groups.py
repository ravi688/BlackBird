from fastapi import APIRouter
from app import database

from fastapi import (
    HTTPException,
    Depends
)
from app.schemas.compatibility_groups import (
    CCGRequest,
    DeleteGroupsResponse,
    CompatibilityGroupData,
    CompatibilityGroupModelData,
    EditGroupRequest,
    EditGroupResponse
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

@router.post("/delete", response_model=DeleteGroupsResponse)
def delete_groups(request: list[int]):
    # Note: remove_groups doesn't throw any exception in itself
    # So let the deeper exception throws come out from the database
    rows_affected: int = database.remove_groups(request)
    return DeleteGroupsResponse(rows_affected=rows_affected)

@router.patch("/edit", response_model=EditGroupResponse)
def edit_group(request: EditGroupRequest):
    try:
        group = database.edit_compatibility_group(request.id, request.group_name, request.description)
    except LookupError as e:
        raise HTTPException(status_code=404, detail=f"{e}")
    return EditGroupResponse(
                id=group.id,
                group_name=group.group_name,
                description=group.description
    )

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
