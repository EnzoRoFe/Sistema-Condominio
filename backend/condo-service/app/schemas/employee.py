"""Schemas de funcionário."""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime, date
from decimal import Decimal


class EmployeeBase(BaseModel):
    """Schema base de funcionário."""
    name: str = Field(..., min_length=1, max_length=255)
    cpf: Optional[str] = Field(None, max_length=14)
    rg: Optional[str] = Field(None, max_length=20)
    role: str = Field(..., min_length=1, max_length=100)
    phone: Optional[str] = Field(None, max_length=20)
    email: Optional[str] = Field(None, max_length=255)
    hire_date: date
    salary: Optional[Decimal] = None


class EmployeeCreate(EmployeeBase):
    """Schema para criação de funcionário."""
    condo_id: int


class EmployeeUpdate(BaseModel):
    """Schema para atualização de funcionário."""
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    cpf: Optional[str] = Field(None, max_length=14)
    rg: Optional[str] = Field(None, max_length=20)
    role: Optional[str] = Field(None, min_length=1, max_length=100)
    phone: Optional[str] = Field(None, max_length=20)
    email: Optional[str] = Field(None, max_length=255)
    hire_date: Optional[date] = None
    salary: Optional[Decimal] = None
    is_active: Optional[bool] = None


class EmployeeResponse(EmployeeBase):
    """Schema de resposta de funcionário."""
    id: int
    condo_id: int
    condo_name: Optional[str] = None
    is_active: bool
    created_at: datetime
    updated_at: datetime
    
    model_config = {"from_attributes": True}


class EmployeeList(BaseModel):
    """Schema de lista de funcionários."""
    items: List[EmployeeResponse]
    total: int
    page: int
    size: int
    pages: int


class EmployeeHistoryResponse(BaseModel):
    """Schema de resposta de histórico de funcionário."""
    id: int
    employee_id: int
    action: str
    details: Optional[str] = None
    changed_by: Optional[int] = None
    created_at: datetime
    
    model_config = {"from_attributes": True}




