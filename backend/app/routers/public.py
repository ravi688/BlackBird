from fastapi import APIRouter
from pydantic import BaseModel

import json
import base64

router = APIRouter(
	prefix="/public",
	tags=["Public"]
	)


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

# Params:
# 	serial: serial number of the device
#	version: version offered by the OTA server (latest available firmware version)
def encode_token(serial: str, version: str) -> str:
	payload = {
	"serial": serial,
	"version": version
	}
	json_bytes = json.dumps(
		payload,
		separators=(",", ":")
		).encode("utf-8")

	return base64.urlsafe_b64encode(json_bytes).decode("ascii").rstrip("=")

# Params:
#	token: string value created by encode_token() function
def decode_token(token: str) -> tuple[str, str]:
	padding = "=" * (-len(token) % 4)
	decoded = base64.urlsafe_b64decode(token + padding)
	payload = json.loads(decoded.decode("utf-8"))
	return payload["serial"], payload["version"]


def get_latest_firmware_details(mode: str) -> tuple[str, str, str]:
	return "1.0.1", "high", "https://cdn.heliumbyte.com/hb-ipkvm-hk-001-r1-1.0.1.bin"

@router.post("/check-for-update", response_model=CFUResponse)
async def check_for_update(request: CFURequest):
	token = encode_token(request.serial, request.version)
	version, priority, link = get_latest_firmware_details(request.model)
	return CFUResponse(
			version=version,
			priority=priority,
			tracking_token=token,
			link=link
			)

@router.post("/device-update-status")
async def device_update_status():
	return { "message" : "ok" }
