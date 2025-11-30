"""Schemas de auditoria."""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class AuditLogResponse(BaseModel):
    """Schema de resposta de log de auditoria."""
    id: int
    user_id: Optional[int] = None
    action: str
    resource_type: str
    resource_id: Optional[int] = None
    ip_address: Optional[str] = None
    user_agent: Optional[str] = None
    details: Optional[str] = None
    created_at: datetime
    
    model_config = {"from_attributes": True}


class AuditLogList(BaseModel):
    """Schema de lista de logs de auditoria."""
    items: List[AuditLogResponse]
    total: int
    page: int
    size: int
    pages: int






