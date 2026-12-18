from pydantic import BaseModel

# Create Compatibility Group Request
class CCGRequest(BaseModel):
    # This should be a unique string across all the compatibility group id names
    group_name: str
    # Small description of this compatibility group
    description: str
