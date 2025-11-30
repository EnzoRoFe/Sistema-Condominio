"""Rotas de auditoria."""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional
from app.database.connection import get_db
from app.schemas.audit import AuditLogResponse, AuditLogList
from app.controllers.audit_controller import AuditController
from app.middleware.auth_middleware import get_current_user, require_permission

router = APIRouter(prefix="/api/audit-logs", tags=["Auditoria"])


@router.get("", response_model=AuditLogList, summary="Listar Logs de Auditoria")
async def get_audit_logs(
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    user_id: Optional[int] = Query(None),
    action: Optional[str] = Query(None),
    resource_type: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("audit:read"))
):
    """Lista logs de auditoria com paginação e filtros."""
    skip = (page - 1) * size
    return AuditController.get_audit_logs(db, skip, size, user_id, action, resource_type)


@router.get("/{log_id}", response_model=AuditLogResponse, summary="Obter Log de Auditoria")
async def get_audit_log(
    log_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("audit:read"))
):
    """Obtém um log de auditoria por ID."""
    return AuditController.get_audit_log(db, log_id)






