"""Utilitários para auditoria."""
from sqlalchemy.orm import Session
from typing import Optional, Dict, Any
from app.models import AuditLog
from fastapi import Request


def create_audit_log(
    db: Session,
    action: str,
    user_id: Optional[int] = None,
    resource_type: Optional[str] = None,
    resource_id: Optional[int] = None,
    request: Optional[Request] = None,
    details: Optional[Dict[str, Any]] = None
):
    """Cria um log de auditoria."""
    ip_address = None
    user_agent = None
    
    if request:
        ip_address = request.client.host if request.client else None
        user_agent = request.headers.get("user-agent")
    
    audit_log = AuditLog(
        user_id=user_id,
        action=action,
        resource_type=resource_type,
        resource_id=resource_id,
        ip_address=ip_address,
        user_agent=user_agent,
        details=details
    )
    
    db.add(audit_log)
    db.commit()


def get_audit_logs(
    db: Session,
    resource_type: Optional[str] = None,
    resource_id: Optional[int] = None,
    user_id: Optional[int] = None,
    limit: int = 100
):
    """Obtém logs de auditoria."""
    query = db.query(AuditLog)
    
    if resource_type:
        query = query.filter(AuditLog.resource_type == resource_type)
    if resource_id:
        query = query.filter(AuditLog.resource_id == resource_id)
    if user_id:
        query = query.filter(AuditLog.user_id == user_id)
    
    logs = query.order_by(AuditLog.created_at.desc()).limit(limit).all()
    
    # Formata os logs para retorno
    result = []
    for log in logs:
        from app.models import User
        user = db.query(User).filter(User.id == log.user_id).first() if log.user_id else None
        
        result.append({
            "id": log.id,
            "action": log.action,
            "resource_type": log.resource_type,
            "resource_id": log.resource_id,
            "field_name": None,  # Pode ser extraído de details se necessário
            "old_value": None,   # Pode ser extraído de details se necessário
            "new_value": None,   # Pode ser extraído de details se necessário
            "changed_by": log.user_id,
            "changed_by_name": user.full_name if user else None,
            "created_at": log.created_at.isoformat() if log.created_at else None,
            "details": log.details
        })
    
    return result




