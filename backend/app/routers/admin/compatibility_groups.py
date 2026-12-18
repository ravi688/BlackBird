from fastapi import APIRouter
from app import database

from fastapi import (
    HTTPException,
    Depends
)
from app.schemas.compatibility_groups import (
    CCGRequest,
    CompatibilityGroupData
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
        database.add_compatibility_group(request.group_name, request.description)
    except Exception as e:
        raise HTTPException(status_code=403, detail=f"{e}")
    return { "message" : "ok" }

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
