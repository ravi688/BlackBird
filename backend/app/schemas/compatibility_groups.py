from pydantic import BaseModel

# Create Compatibility Group Request
class CCGRequest(BaseModel):
    # This should be a unique string across all the compatibility group id names
    group_name: str
    # Small description of this compatibility group
    description: str

class DeleteGroupsResponse(BaseModel):
    rows_affected: int

class CompatibilityGroupData(BaseModel):
    id: int
    group_name: str
    description: str

class CompatibilityGroupModelData(BaseModel):
    id: int
    model_name: str

class EditGroupRequest(BaseModel):
    id: int
    group_name: str | None = None
    description: str | None = None

class EditGroupResponse(CompatibilityGroupData):
    pass
