from pydantic import BaseModel

# Create Compatibility Group Mapping Request
class CCGMRequest(BaseModel):
    # Valid group id, it should exist in the Compatibility Groups Table
    group_id: str
    # Valid hardware model number, it should exist in the Hardware Models Table
    model: str
