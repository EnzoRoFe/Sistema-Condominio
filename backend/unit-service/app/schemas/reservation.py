"""Schemas de reserva."""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime, date, time


class ReservationBase(BaseModel):
    """Schema base de reserva."""
    common_area_id: int
    unit_id: int
    reservation_date: date
    start_time: time
    end_time: time
    notes: Optional[str] = None


class ReservationCreate(ReservationBase):
    """Schema para criação de reserva."""
    pass


class ReservationUpdate(BaseModel):
    """Schema para atualização de reserva."""
    reservation_date: Optional[date] = None
    start_time: Optional[time] = None
    end_time: Optional[time] = None
    notes: Optional[str] = None
    status: Optional[str] = None


class ReservationResponse(ReservationBase):
    """Schema de resposta de reserva."""
    id: int
    status: str
    common_area_name: Optional[str] = None
    condo_id: Optional[int] = None
    condo_name: Optional[str] = None
    unit_number: Optional[str] = None
    unit_block: Optional[str] = None
    created_by: int
    created_by_name: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    
    model_config = {"from_attributes": True}


class ReservationList(BaseModel):
    """Schema de lista de reservas."""
    items: List[ReservationResponse]
    total: int
    page: int
    size: int
    pages: int




