"""Schemas de grupo."""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class GroupBase(BaseModel):
    """Schema base de grupo."""
    name: str = Field(..., min_length=1, max_length=100)
    description: Optional[str] = None
    condo_id: int


class GroupCreate(GroupBase):
    """Schema para criação de grupo."""
    role_ids: Optional[List[int]] = None


class GroupUpdate(BaseModel):
    """Schema para atualização de grupo."""
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    description: Optional[str] = None
    role_ids: Optional[List[int]] = None


class GroupResponse(GroupBase):
    """Schema de resposta de grupo."""
    id: int
    created_at: datetime
    updated_at: datetime
    
    model_config = {"from_attributes": True}


class GroupList(BaseModel):
    """Schema de lista de grupos."""
    items: List[GroupResponse]
    total: int
    page: int
    size: int
    pages: int

