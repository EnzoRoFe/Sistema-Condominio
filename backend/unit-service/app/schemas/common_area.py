"""Schemas de área comum."""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class CommonAreaBase(BaseModel):
    """Schema base de área comum."""
    name: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    capacity: Optional[int] = Field(None, ge=1)
    has_equipment: bool = False
    equipment_description: Optional[str] = None


class CommonAreaCreate(CommonAreaBase):
    """Schema para criação de área comum."""
    condo_id: int


class CommonAreaUpdate(BaseModel):
    """Schema para atualização de área comum."""
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    capacity: Optional[int] = Field(None, ge=1)
    has_equipment: Optional[bool] = None
    equipment_description: Optional[str] = None
    is_active: Optional[bool] = None


class CommonAreaResponse(CommonAreaBase):
    """Schema de resposta de área comum."""
    id: int
    condo_id: int
    is_active: bool
    created_at: datetime
    updated_at: datetime
    
    model_config = {"from_attributes": True}


class CommonAreaList(BaseModel):
    """Schema de lista de áreas comuns."""
    items: List[CommonAreaResponse]
    total: int
    page: int
    size: int
    pages: int






