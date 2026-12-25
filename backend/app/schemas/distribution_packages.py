from pydantic import BaseModel

class CDPRequest(BaseModel):
    # Valid compatibility group id
    group_id: int
    # Unique identifier referring to firmware file uploaded to the object storage
    # The file being referred here will be distributed across the devices mentioned.
    artifact_id: int
    # Priority of this update/distribution
    # Possible values: High, Medium, Low
    priority: str
    # Version of the firmware
    version: str
    # Small description of the firmware update, what is new? etc.
    # It will be displayed on the receiving device to let the user know what is special to the update
    description: str

class DistributionPackageData(BaseModel):
    package_id: int
    group_id: int
    artifact_id: int
    priority: str
    version: str
    creation_time: str
    description: str

class CDPResponse(DistributionPackageData):
    pass
