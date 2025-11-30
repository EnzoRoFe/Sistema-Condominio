"""Schemas de ata."""
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class MinutesBase(BaseModel):
    """Schema base de ata."""
    title: Optional[str] = Field(None, max_length=255)
    content: str = Field(..., min_length=1)
    status: Optional[str] = Field("draft", max_length=20)
    attachments: Optional[list] = None  # Lista de documentos anexos


class MinutesCreate(MinutesBase):
    """Schema para criação de ata."""
    meeting_id: int


class MinutesUpdate(BaseModel):
    """Schema para atualização de ata."""
    title: Optional[str] = Field(None, max_length=255)
    content: Optional[str] = Field(None, min_length=1)
    status: Optional[str] = Field(None, max_length=20)
    is_final: Optional[bool] = None
    attachments: Optional[list] = None


class MinutesResponse(MinutesBase):
    """Schema de resposta de ata."""
    id: int
    meeting_id: int
    meeting_title: Optional[str] = None  # Título da reunião vinculada
    meeting_date: Optional[datetime] = None  # Data da reunião
    approved_by: Optional[int] = None
    approval_date: Optional[datetime] = None
    version: int
    is_final: bool
    pdf_path: Optional[str] = None
    email_sent: bool
    email_sent_at: Optional[datetime] = None
    created_by: int
    created_at: datetime
    updated_at: datetime
    
    model_config = {"from_attributes": True}


class MinutesHistoryResponse(BaseModel):
    """Schema de resposta de histórico de ata."""
    id: int
    minutes_id: int
    action: str
    details: Optional[str] = None
    field_name: Optional[str] = None
    old_value: Optional[str] = None
    new_value: Optional[str] = None
    changed_by: Optional[int] = None
    changed_by_name: Optional[str] = None
    created_at: datetime
    
    model_config = {"from_attributes": True}


class MinutesList(BaseModel):
    """Schema de lista de atas."""
    items: list[MinutesResponse]
    total: int
    page: int
    size: int
    pages: int



