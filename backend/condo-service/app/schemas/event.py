"""Schemas de evento."""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime, date, time


class EventBase(BaseModel):
    """Schema base de evento."""
    title: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    event_date: date
    event_time: Optional[time] = None
    location: Optional[str] = Field(None, max_length=255)
    max_participants: Optional[int] = Field(None, ge=1)


class EventCreate(EventBase):
    """Schema para criação de evento."""
    condo_id: int


class EventUpdate(BaseModel):
    """Schema para atualização de evento."""
    title: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    event_date: Optional[date] = None
    event_time: Optional[time] = None
    location: Optional[str] = Field(None, max_length=255)
    max_participants: Optional[int] = Field(None, ge=1)
    is_active: Optional[bool] = None


class EventResponse(EventBase):
    """Schema de resposta de evento."""
    id: int
    condo_id: int
    condo_name: Optional[str] = None
    is_active: bool
    created_by: int
    created_at: datetime
    updated_at: datetime
    
    model_config = {"from_attributes": True}


class EventList(BaseModel):
    """Schema de lista de eventos."""
    items: List[EventResponse]
    total: int
    page: int
    size: int
    pages: int




