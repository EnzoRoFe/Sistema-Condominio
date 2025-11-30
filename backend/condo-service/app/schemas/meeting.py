"""Schemas de reunião."""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime, date, time


class MeetingBase(BaseModel):
    """Schema base de reunião."""
    title: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    agenda: Optional[str] = None  # Pauta
    meeting_date: date
    meeting_time: time
    location: Optional[str] = Field(None, max_length=255)
    meeting_type: str = Field("ordinary")
    participants: Optional[List[int]] = None  # Lista de IDs de usuários participantes


class MeetingCreate(MeetingBase):
    """Schema para criação de reunião."""
    condo_id: int


class MeetingUpdate(BaseModel):
    """Schema para atualização de reunião."""
    title: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    agenda: Optional[str] = None
    meeting_date: Optional[date] = None
    meeting_time: Optional[time] = None
    location: Optional[str] = Field(None, max_length=255)
    meeting_type: Optional[str] = None
    status: Optional[str] = None
    participants: Optional[List[int]] = None


class MeetingResponse(MeetingBase):
    """Schema de resposta de reunião."""
    id: int
    condo_id: int
    condo_name: Optional[str] = None
    status: str
    has_minutes: Optional[bool] = False  # Indica se tem ata
    pdf_path: Optional[str] = None
    created_by: int
    created_at: datetime
    updated_at: datetime
    
    model_config = {"from_attributes": True}


class MeetingList(BaseModel):
    """Schema de lista de reuniões."""
    items: List[MeetingResponse]
    total: int
    page: int
    size: int
    pages: int


class MeetingHistoryResponse(BaseModel):
    """Schema de resposta de histórico de reunião."""
    id: int
    meeting_id: int
    action: str
    details: Optional[str] = None
    field_name: Optional[str] = None
    old_value: Optional[str] = None
    new_value: Optional[str] = None
    changed_by: Optional[int] = None
    changed_by_name: Optional[str] = None
    created_at: datetime
    
    model_config = {"from_attributes": True}

