"""Schemas de visitante."""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class VisitorBase(BaseModel):
    """Schema base de visitante."""
    visitor_name: str = Field(..., min_length=1, max_length=255)
    visitor_document: Optional[str] = Field(None, max_length=20)
    visitor_phone: Optional[str] = Field(None, max_length=20)
    unit_id: int
    notes: Optional[str] = None


class VisitorCreate(VisitorBase):
    """Schema para criação de visitante."""
    condo_id: int


class VisitorUpdate(BaseModel):
    """Schema para atualização de visitante."""
    visitor_name: Optional[str] = Field(None, min_length=1, max_length=255)
    visitor_document: Optional[str] = Field(None, max_length=20)
    visitor_phone: Optional[str] = Field(None, max_length=20)
    notes: Optional[str] = None
    status: Optional[str] = None


class VisitorResponse(VisitorBase):
    """Schema de resposta de visitante."""
    id: int
    condo_id: int
    unit_number: Optional[str] = None
    unit_block: Optional[str] = None
    resident_name: Optional[str] = None
    authorized_by_name: Optional[str] = None
    entry_time: Optional[datetime] = None
    exit_time: Optional[datetime] = None
    authorized_by: Optional[int] = None
    status: str
    created_at: datetime
    updated_at: datetime
    
    model_config = {"from_attributes": True}


class VisitorList(BaseModel):
    """Schema de lista de visitantes."""
    items: List[VisitorResponse]
    total: int
    page: int
    size: int
    pages: int




