"""Controller de auditoria."""
from sqlalchemy.orm import Session
from typing import Optional
from app.models import AuditLog
from app.schemas.audit import AuditLogResponse, AuditLogList
from app.utils.exceptions import NotFoundError
from math import ceil


class AuditController:
    """Controller para operações de auditoria."""
    
    @staticmethod
    def get_audit_logs(
        db: Session,
        skip: int = 0,
        limit: int = 10,
        user_id: Optional[int] = None,
        action: Optional[str] = None,
        resource_type: Optional[str] = None
    ) -> AuditLogList:
        """Lista logs de auditoria com paginação e filtros."""
        query = db.query(AuditLog)
        
        if user_id is not None:
            query = query.filter(AuditLog.user_id == user_id)
        
        if action:
            query = query.filter(AuditLog.action == action)
        
        if resource_type:
            query = query.filter(AuditLog.resource_type == resource_type)
        
        query = query.order_by(AuditLog.created_at.desc())
        
        total = query.count()
        logs = query.offset(skip).limit(limit).all()
        
        return AuditLogList(
            items=[AuditLogResponse.model_validate(log) for log in logs],
            total=total,
            page=skip // limit + 1 if limit > 0 else 1,
            size=limit,
            pages=ceil(total / limit) if limit > 0 else 1
        )
    
    @staticmethod
    def get_audit_log(db: Session, log_id: int) -> AuditLogResponse:
        """Obtém um log de auditoria por ID."""
        log = db.query(AuditLog).filter(AuditLog.id == log_id).first()
        if not log:
            raise NotFoundError("Log de auditoria não encontrado")
        return AuditLogResponse.model_validate(log)






