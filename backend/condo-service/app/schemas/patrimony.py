"""Schemas de patrimônio."""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime, date
from decimal import Decimal


class PatrimonyBase(BaseModel):
    """Schema base de patrimônio."""
    name: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    category: str = Field(..., min_length=1, max_length=50)
    brand: Optional[str] = Field(None, max_length=100)
    model: Optional[str] = Field(None, max_length=100)
    serial_number: Optional[str] = Field(None, max_length=100)
    acquisition_date: Optional[date] = None
    acquisition_value: Optional[Decimal] = None
    current_value: Optional[Decimal] = None
    location: Optional[str] = Field(None, max_length=255)


class PatrimonyCreate(PatrimonyBase):
    """Schema para criação de patrimônio."""
    condo_id: int
    status: Optional[str] = Field(None, max_length=20)


class PatrimonyUpdate(BaseModel):
    """Schema para atualização de patrimônio."""
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    category: Optional[str] = Field(None, min_length=1, max_length=50)
    brand: Optional[str] = Field(None, max_length=100)
    model: Optional[str] = Field(None, max_length=100)
    serial_number: Optional[str] = Field(None, max_length=100)
    acquisition_date: Optional[date] = None
    acquisition_value: Optional[Decimal] = None
    current_value: Optional[Decimal] = None
    location: Optional[str] = Field(None, max_length=255)
    status: Optional[str] = None


class PatrimonyResponse(PatrimonyBase):
    """Schema de resposta de patrimônio."""
    id: int
    condo_id: int
    condo_name: Optional[str] = None
    status: str
    created_at: datetime
    updated_at: datetime
    
    model_config = {"from_attributes": True}


class PatrimonyList(BaseModel):
    """Schema de lista de patrimônio."""
    items: List[PatrimonyResponse]
    total: int
    page: int
    size: int
    pages: int


class PatrimonyHistoryResponse(BaseModel):
    """Schema de resposta de histórico de patrimônio."""
    id: int
    patrimony_id: int
    action: str
    details: Optional[str] = None
    field_name: Optional[str] = None
    old_value: Optional[str] = None
    new_value: Optional[str] = None
    changed_by: Optional[int] = None
    changed_by_name: Optional[str] = None
    created_at: datetime
    
    model_config = {"from_attributes": True}




