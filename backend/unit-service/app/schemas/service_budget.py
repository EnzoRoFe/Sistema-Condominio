"""Schemas de orçamento de serviço."""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime, date
from decimal import Decimal


class ServiceBudgetItemCreate(BaseModel):
    """Schema para criação de item de orçamento."""
    description: str = Field(..., min_length=1, max_length=255)
    quantity: Decimal = Field(..., gt=0)
    unit_price: Decimal = Field(..., ge=0)


class ServiceBudgetBase(BaseModel):
    """Schema base de orçamento de serviço."""
    title: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    provider_id: Optional[int] = None
    request_date: date
    service_start_date: Optional[date] = None
    service_end_date: Optional[date] = None
    items: List[ServiceBudgetItemCreate] = Field(..., min_items=1)


class ServiceBudgetCreate(ServiceBudgetBase):
    """Schema para criação de orçamento de serviço."""
    condo_id: int


class ServiceBudgetUpdate(BaseModel):
    """Schema para atualização de orçamento de serviço."""
    title: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    provider_id: Optional[int] = None
    request_date: Optional[date] = None
    service_start_date: Optional[date] = None
    service_end_date: Optional[date] = None
    status: Optional[str] = None


class ServiceBudgetItemResponse(BaseModel):
    """Schema de resposta de item de orçamento."""
    id: int
    service_budget_id: int
    description: str
    quantity: Decimal
    unit_price: Decimal
    total_price: Decimal
    created_at: datetime
    
    model_config = {"from_attributes": True}


class ServiceBudgetResponse(BaseModel):
    """Schema de resposta de orçamento de serviço."""
    id: int
    condo_id: int
    condo_name: Optional[str] = None
    title: str
    description: Optional[str] = None
    provider_id: Optional[int] = None
    provider_name: Optional[str] = None
    total_amount: Decimal
    status: str
    request_date: date
    approval_date: Optional[date] = None
    executed_date: Optional[date] = None
    service_start_date: Optional[date] = None
    service_end_date: Optional[date] = None
    requested_by: int
    approved_by: Optional[int] = None
    created_at: datetime
    updated_at: datetime
    items: List[ServiceBudgetItemResponse] = []
    
    model_config = {"from_attributes": True}


class ServiceBudgetList(BaseModel):
    """Schema de lista de orçamentos de serviço."""
    items: List[ServiceBudgetResponse]
    total: int
    page: int
    size: int
    pages: int


class ServiceBudgetHistoryResponse(BaseModel):
    """Schema de resposta de histórico de orçamento."""
    id: int
    service_budget_id: int
    action: str
    details: Optional[str] = None
    changed_by: Optional[int] = None
    changed_by_name: Optional[str] = None
    field_name: Optional[str] = None
    old_value: Optional[str] = None
    new_value: Optional[str] = None
    created_at: datetime
    
    model_config = {"from_attributes": True}




