from fastapi import APIRouter
from fastapi import (
    Request,
    Response,
    Depends,
)

from app.schemas.admin_auth import LoginRequest
from app import auth

router = APIRouter(
    prefix="/admin_auth",
    tags=["AdminAuth"]
    )

@router.post("/login")
def login(data: LoginRequest, response: Response):
    auth.login(data.username, data.password, response)
    return {
        "message": "Login successful"
    }

@router.post("/logout")
def logout(
    request: Request,
    response: Response,
):
    auth.logout(request, response)
    return {"message": "Logged out"}


@router.get("/me")
def get_current_admin(
    admin: str = Depends(auth.authenticate_admin),
):
    return {
        "authenticated": True,
        "username": admin,
    }
