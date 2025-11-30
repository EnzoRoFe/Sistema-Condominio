"""Schemas de função/role."""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class RoleBase(BaseModel):
    """Schema base de função."""
    name: str = Field(..., min_length=1, max_length=100)
    description: Optional[str] = None


class RoleCreate(RoleBase):
    """Schema para criação de função."""
    permission_ids: Optional[List[int]] = None


class RoleUpdate(BaseModel):
    """Schema para atualização de função."""
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    description: Optional[str] = None
    permission_ids: Optional[List[int]] = None


class RoleResponse(RoleBase):
    """Schema de resposta de função."""
    id: int
    created_at: datetime
    updated_at: datetime
    
    model_config = {"from_attributes": True}


class RoleList(BaseModel):
    """Schema de lista de funções."""
    items: List[RoleResponse]
    total: int
    page: int
    size: int
    pages: int

