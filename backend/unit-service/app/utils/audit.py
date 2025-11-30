"""Utilitários para auditoria."""
from sqlalchemy.orm import Session
from typing import Optional, Dict, Any
from app.models import AuditLog
from fastapi import Request
import json


def create_audit_log(
    db: Session,
    action: str,
    resource_type: str,
    user_id: Optional[int] = None,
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
    
    details_str = json.dumps(details) if details else None
    
    audit_log = AuditLog(
        user_id=user_id,
        action=action,
        resource_type=resource_type,
        resource_id=resource_id,
        ip_address=ip_address,
        user_agent=user_agent,
        details=details_str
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
        # Parse dos detalhes
        details_dict = {}
        if log.details:
            try:
                details_dict = json.loads(log.details)
            except:
                details_dict = {"details": log.details}
        
        # Extrai informações de mudanças de status, horário, etc.
        field_name = None
        old_value = None
        new_value = None
        
        if details_dict:
            if "status" in details_dict:
                field_name = "Status"
                old_value = details_dict["status"].get("old")
                new_value = details_dict["status"].get("new")
            elif "reservation_date" in details_dict:
                field_name = "Data"
                old_value = details_dict["reservation_date"].get("old")
                new_value = details_dict["reservation_date"].get("new")
            elif "start_time" in details_dict:
                field_name = "Hora de Início"
                old_value = details_dict["start_time"].get("old")
                new_value = details_dict["start_time"].get("new")
            elif "end_time" in details_dict:
                field_name = "Hora de Fim"
                old_value = details_dict["end_time"].get("old")
                new_value = details_dict["end_time"].get("new")
        
        result.append({
            "id": log.id,
            "action": log.action,
            "resource_type": log.resource_type,
            "resource_id": log.resource_id,
            "field_name": field_name,
            "old_value": old_value,
            "new_value": new_value,
            "changed_by": log.user_id,
            "changed_by_name": None,  # Será preenchido pelo frontend se necessário
            "created_at": log.created_at.isoformat() if log.created_at else None,
            "details": details_dict
        })
    
    return result




