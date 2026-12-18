from fastapi import APIRouter
from app import database

from fastapi import (
    HTTPException,
    Depends
)
from app.schemas.compatibility_groups import (
    CCGRequest,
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

