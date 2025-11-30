"""Schemas de condomínio."""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class CondoBase(BaseModel):
    """Schema base de condomínio."""
    name: str = Field(..., min_length=1, max_length=255)
    cnpj: Optional[str] = Field(None, max_length=18)
    address: str = Field(..., min_length=1)
    address_number: Optional[str] = Field(None, max_length=20)
    city: str = Field(..., min_length=1, max_length=100)
    state: str = Field(..., min_length=2, max_length=2)
    zip_code: Optional[str] = Field(None, max_length=10)
    phone: Optional[str] = Field(None, max_length=20)
    email: Optional[str] = Field(None, max_length=255)
    syndicate_id: Optional[int] = None


class CondoCreate(CondoBase):
    """Schema para criação de condomínio."""
    pass


class CondoUpdate(BaseModel):
    """Schema para atualização de condomínio."""
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    cnpj: Optional[str] = Field(None, max_length=18)
    address: Optional[str] = Field(None, min_length=1)
    address_number: Optional[str] = Field(None, max_length=20)
    city: Optional[str] = Field(None, min_length=1, max_length=100)
    state: Optional[str] = Field(None, min_length=2, max_length=2)
    zip_code: Optional[str] = Field(None, max_length=10)
    phone: Optional[str] = Field(None, max_length=20)
    email: Optional[str] = Field(None, max_length=255)
    syndicate_id: Optional[int] = None
    is_active: Optional[bool] = None


class CondoResponse(CondoBase):
    """Schema de resposta de condomínio."""
    id: int
    is_active: bool
    created_at: datetime
    updated_at: datetime
    
    model_config = {"from_attributes": True}


class CondoList(BaseModel):
    """Schema de lista de condomínios."""
    items: List[CondoResponse]
    total: int
    page: int
    size: int
    pages: int




