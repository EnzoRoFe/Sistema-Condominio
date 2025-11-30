"""Schemas de auditoria."""
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime


class AuditLogResponse(BaseModel):
    """Schema de resposta de log de auditoria."""
    id: int
    user_id: Optional[int] = None
    user_name: Optional[str] = None
    action: str
    resource_type: Optional[str] = None
    resource_id: Optional[int] = None
    ip_address: Optional[str] = None
    user_agent: Optional[str] = None
    details: Optional[Dict[str, Any]] = None
    created_at: datetime
    
    model_config = {"from_attributes": True}


class AuditLogList(BaseModel):
    """Schema de lista de logs de auditoria."""
    items: List[AuditLogResponse]
    total: int
    page: int
    size: int
    pages: int

