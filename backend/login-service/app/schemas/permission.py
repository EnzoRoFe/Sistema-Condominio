"""Schemas de permissão."""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class PermissionBase(BaseModel):
    """Schema base de permissão."""
    name: str = Field(..., min_length=1, max_length=100)
    resource: str = Field(..., min_length=1, max_length=50)
    action: str = Field(..., min_length=1, max_length=50)
    description: Optional[str] = None


class PermissionCreate(PermissionBase):
    """Schema para criação de permissão."""
    pass


class PermissionResponse(PermissionBase):
    """Schema de resposta de permissão."""
    id: int
    created_at: datetime
    
    model_config = {"from_attributes": True}


class PermissionList(BaseModel):
    """Schema de lista de permissões."""
    items: List[PermissionResponse]
    total: int
    page: int
    size: int
    pages: int

