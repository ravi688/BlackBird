from pydantic import BaseModel

class CFURequest(BaseModel):
	# Model number of the device requesting for firmware update
	model: str
	# Current version of the firmware
	version: str
	# Serial number of the device unit
	serial: str

class CFUResponse(BaseModel):
	# Latest available firmware version
	version: str
	# How urgent the new firmware needs to be installed
	priority: str
	# Unique tracking token encoding version, and serial number
	# The client has to send its progress update along with this tracking_token
	tracking_token: str
	# Link to the firmware file which can be downloaded by the client
	link: str

class DUSRequest(BaseModel):
	# Tracking token created by create_token()
	tracking_token: str
	# Status of the device currently being updated
	status: str
