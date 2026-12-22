from pydantic import BaseModel

# Create Compatibility Group Mapping Request
class CCGMRequest(BaseModel):
    # Valid group id, it should exist in the Compatibility Groups Table
    group_id: int
    # Valid hardware model id, it should exist in the Hardware Models Table
    model_id: int

class DCGMResponse(BaseModel):
    rows_affected: int
