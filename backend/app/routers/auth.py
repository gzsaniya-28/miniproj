from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.core.security import (
    create_access_token,
    get_current_user,
    hash_password,
    is_password_hashed,
    verify_password,
)
from app.db.mongodb import users_col

router = APIRouter(tags=["Auth"])


class LoginRequest(BaseModel):
    username: str = Field(min_length=1)
    password: str = Field(min_length=1)


class SignupRequest(BaseModel):
    username: str = Field(min_length=2, max_length=64)
    password: str = Field(min_length=4, max_length=128)
    role: str = "citizen"
    department_name: str | None = None
    full_name: str | None = None


@router.post("/auth/login")
async def login(req: LoginRequest):
    username = req.username.strip()
    user = await users_col().find_one({"username": username})
    if not user or not verify_password(req.password, user.get("password")):
        raise HTTPException(status_code=401, detail="Invalid username or password")

    if user.get("active") is False:
        raise HTTPException(status_code=403, detail="Account is deactivated")

    # Upgrade legacy plaintext password to salted PBKDF2 hash transparently
    if not is_password_hashed(user.get("password")):
        await users_col().update_one(
            {"username": username},
            {"$set": {"password": hash_password(req.password), "updated_at": datetime.now(timezone.utc)}},
        )

    token = create_access_token(
        username=user["username"],
        role=user["role"],
        department_name=user.get("department_name"),
    )

    return {
        "success": True,
        "access_token": token,
        "token_type": "bearer",
        "username": user["username"],
        "full_name": user.get("full_name") or user["username"],
        "role": user["role"],
        "department_name": user.get("department_name"),
    }


@router.post("/auth/signup")
async def signup(req: SignupRequest):
    username = req.username.strip()
    if req.role not in ["citizen", "admin", "department"]:
        raise HTTPException(status_code=400, detail="Invalid role")

    existing = await users_col().find_one({"username": username})
    if existing:
        raise HTTPException(status_code=409, detail="User already exists")

    now = datetime.now(timezone.utc)
    new_user = {
        "username": username,
        "password": hash_password(req.password),
        "role": req.role,
        "full_name": (req.full_name or username).strip(),
        "trust_score": 0.5,
        "active": True,
        "created_at": now,
    }

    if req.role == "department":
        new_user["department_name"] = req.department_name or "BBMP Roads Department"

    await users_col().insert_one(new_user)

    token = create_access_token(
        username=username,
        role=req.role,
        department_name=new_user.get("department_name"),
    )

    return {
        "success": True,
        "message": "User created successfully",
        "access_token": token,
        "token_type": "bearer",
        "username": username,
        "full_name": new_user["full_name"],
        "role": req.role,
        "department_name": new_user.get("department_name"),
    }


@router.get("/auth/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    return {
        "success": True,
        "username": current_user["username"],
        "full_name": current_user.get("full_name") or current_user["username"],
        "role": current_user["role"],
        "department_name": current_user.get("department_name"),
        "email": current_user.get("email", ""),
        "phone": current_user.get("phone", ""),
        "ward_id": current_user.get("ward_id"),
    }
