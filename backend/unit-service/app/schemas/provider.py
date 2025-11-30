"""Schemas de prestador."""
from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List
from datetime import datetime


class ProviderBase(BaseModel):
    """Schema base de prestador."""
    name: str = Field(..., min_length=1, max_length=255)
    cnpj_cpf: Optional[str] = Field(None, max_length=18)
    contact_name: Optional[str] = Field(None, max_length=255)
    phone: Optional[str] = Field(None, max_length=20)
    email: Optional[EmailStr] = None
    address: Optional[str] = None
    service_type: str = Field(..., min_length=1, max_length=50)


class ProviderCreate(ProviderBase):
    """Schema para criação de prestador."""
    condo_id: int


class ProviderUpdate(BaseModel):
    """Schema para atualização de prestador."""
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    cnpj_cpf: Optional[str] = Field(None, max_length=18)
    contact_name: Optional[str] = Field(None, max_length=255)
    phone: Optional[str] = Field(None, max_length=20)
    email: Optional[EmailStr] = None
    address: Optional[str] = None
    service_type: Optional[str] = Field(None, min_length=1, max_length=50)
    is_active: Optional[bool] = None


class ProviderResponse(ProviderBase):
    """Schema de resposta de prestador."""
    id: int
    condo_id: int
    condo_name: Optional[str] = None
    is_active: bool
    created_at: datetime
    updated_at: datetime
    
    model_config = {"from_attributes": True}


class ProviderList(BaseModel):
    """Schema de lista de prestadores."""
    items: List[ProviderResponse]
    total: int
    page: int
    size: int
    pages: int




