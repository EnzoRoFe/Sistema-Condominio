"""Schemas de aviso."""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class AnnouncementBase(BaseModel):
    """Schema base de aviso."""
    title: str = Field(..., min_length=1, max_length=255)
    content: str = Field(..., min_length=1)
    priority: str = Field("medium")
    target_audience: str = Field("all")
    publish_date: Optional[datetime] = None
    expiry_date: Optional[datetime] = None


class AnnouncementCreate(AnnouncementBase):
    """Schema para criação de aviso."""
    condo_id: int


class AnnouncementUpdate(BaseModel):
    """Schema para atualização de aviso."""
    title: Optional[str] = Field(None, min_length=1, max_length=255)
    content: Optional[str] = Field(None, min_length=1)
    priority: Optional[str] = None
    target_audience: Optional[str] = None
    publish_date: Optional[datetime] = None
    expiry_date: Optional[datetime] = None
    is_published: Optional[bool] = None


class AnnouncementResponse(AnnouncementBase):
    """Schema de resposta de aviso."""
    id: int
    condo_id: int
    condo_name: Optional[str] = None
    is_published: bool
    status: Optional[str] = None  # Calculado: draft, published, expired
    attachment_path: Optional[str] = None
    attachment_name: Optional[str] = None
    created_by: int
    created_at: datetime
    updated_at: datetime
    
    model_config = {"from_attributes": True}


class AnnouncementList(BaseModel):
    """Schema de lista de avisos."""
    items: List[AnnouncementResponse]
    total: int
    page: int
    size: int
    pages: int


class AnnouncementHistoryResponse(BaseModel):
    """Schema de resposta de histórico de aviso."""
    id: int
    announcement_id: int
    action: str
    details: Optional[str] = None
    field_name: Optional[str] = None
    old_value: Optional[str] = None
    new_value: Optional[str] = None
    changed_by: Optional[int] = None
    changed_by_name: Optional[str] = None
    created_at: datetime
    
    model_config = {"from_attributes": True}


class AnnouncementBoardResponse(BaseModel):
    """Schema de resposta de quadro de avisos."""
    id: int
    announcement_id: int
    display_order: int
    views_count: int
    created_at: datetime
    announcement: Optional[AnnouncementResponse] = None
    
    model_config = {"from_attributes": True}

