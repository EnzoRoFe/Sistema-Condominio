"""Schemas de autenticação."""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class LoginRequest(BaseModel):
    """Schema de requisição de login."""
    username: str = Field(..., min_length=1)
    password: str = Field(..., min_length=1)


class TokenData(BaseModel):
    """Dados do token JWT."""
    user_id: int
    username: str
    condo_id: Optional[int] = None
    unit_id: Optional[int] = None
    permissions: List[str] = []


class LoginResponse(BaseModel):
    """Schema de resposta de login."""
    token: str
    refresh_token: str
    token_type: str = "bearer"
    user: dict
    permissions: List[str] = []


class TokenResponse(BaseModel):
    """Schema de resposta de token."""
    token: str
    token_type: str = "bearer"
    expires_in: int


class RefreshTokenRequest(BaseModel):
    """Schema de requisição de refresh token."""
    refresh_token: str






