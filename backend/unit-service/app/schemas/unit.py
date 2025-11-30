"""Schemas de unidade."""
from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List
from datetime import datetime
from decimal import Decimal


class UnitBase(BaseModel):
    """Schema base de unidade."""
    block: Optional[str] = Field(None, max_length=10)
    number: str = Field(..., min_length=1, max_length=20)
    type: str = Field("apartment", max_length=50)
    area: Optional[Decimal] = None
    owner_name: Optional[str] = Field(None, max_length=255)
    owner_document: Optional[str] = Field(None, max_length=20)
    owner_phone: Optional[str] = Field(None, max_length=20)
    owner_email: Optional[EmailStr] = None


class UnitCreate(UnitBase):
    """Schema para criação de unidade."""
    condo_id: int
    user_id: Optional[int] = None
    status: Optional[str] = Field(None, max_length=20)


class UnitUpdate(BaseModel):
    """Schema para atualização de unidade."""
    block: Optional[str] = Field(None, max_length=10)
    number: Optional[str] = Field(None, min_length=1, max_length=20)
    type: Optional[str] = Field(None, max_length=50)
    area: Optional[Decimal] = None
    owner_name: Optional[str] = Field(None, max_length=255)
    owner_document: Optional[str] = Field(None, max_length=20)
    owner_phone: Optional[str] = Field(None, max_length=20)
    owner_email: Optional[EmailStr] = None
    user_id: Optional[int] = None
    status: Optional[str] = Field(None, max_length=20)
    is_occupied: Optional[bool] = None


class UnitResponse(UnitBase):
    """Schema de resposta de unidade."""
    id: int
    condo_id: int
    user_id: Optional[int] = None
    status: Optional[str] = None
    is_occupied: bool
    created_at: datetime
    updated_at: datetime
    
    model_config = {"from_attributes": True}


class UnitList(BaseModel):
    """Schema de lista de unidades."""
    items: List[UnitResponse]
    total: int
    page: int
    size: int
    pages: int




