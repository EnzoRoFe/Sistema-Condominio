"""Rotas de visitantes."""
from fastapi import APIRouter, Depends, Query, Request
from sqlalchemy.orm import Session
from typing import Optional
from app.database.connection import get_db
from app.schemas.visitor import VisitorCreate, VisitorResponse, VisitorList
from app.controllers.visitor_controller import VisitorController
from app.middleware.auth_middleware import get_current_user, require_permission

router = APIRouter(prefix="/api/visitors", tags=["Visitantes"])


@router.post("", response_model=VisitorResponse, status_code=201)
async def create_visitor(
    visitor_data: VisitorCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("visitor:create"))
):
    return VisitorController.create_visitor(db, visitor_data, request, current_user["id"])


@router.post("/{visitor_id}/authorize", response_model=VisitorResponse)
async def authorize_visitor(
    visitor_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("visitor:authorize"))
):
    return VisitorController.authorize_visitor(db, visitor_id, request, current_user["id"])


@router.post("/{visitor_id}/exit", response_model=VisitorResponse)
async def register_exit(
    visitor_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("visitor:update"))
):
    return VisitorController.register_exit(db, visitor_id, request, current_user["id"])


@router.get("", response_model=VisitorList)
async def get_visitors(
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    condo_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    skip = (page - 1) * size
    return VisitorController.get_visitors(db, skip, size, condo_id, None)


@router.get("/{visitor_id}/history")
async def get_visitor_history(
    visitor_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Obtém o histórico de um visitante."""
    from app.utils.audit import get_audit_logs
    logs = get_audit_logs(db, resource_type="visitor", resource_id=visitor_id)
    return logs

