"""Rotas de eventos."""
from fastapi import APIRouter, Depends, Query, Request
from sqlalchemy.orm import Session
from typing import Optional
from app.database.connection import get_db
from app.schemas.event import EventCreate, EventUpdate, EventResponse, EventList
from app.controllers.event_controller import EventController
from app.middleware.auth_middleware import get_current_user, require_permission

router = APIRouter(prefix="/api/events", tags=["Eventos"])


@router.post("", response_model=EventResponse, status_code=201)
async def create_event(
    event_data: EventCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("event:create"))
):
    return EventController.create_event(db, event_data, request, current_user["id"])


@router.get("", response_model=EventList)
async def get_events(
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    condo_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    skip = (page - 1) * size
    return EventController.get_events(db, skip, size, condo_id, None)


@router.get("/{event_id}", response_model=EventResponse, summary="Obter Evento")
async def get_event(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Obtém um evento por ID."""
    return EventController.get_event(db, event_id)


@router.put("/{event_id}", response_model=EventResponse, summary="Atualizar Evento")
async def update_event(
    event_id: int,
    event_data: EventUpdate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("event:update"))
):
    """Atualiza um evento."""
    return EventController.update_event(db, event_id, event_data, request, current_user["id"])


@router.get("/{event_id}/history", summary="Histórico do Evento")
async def get_event_history(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Obtém o histórico de um evento."""
    from app.utils.audit import get_audit_logs
    logs = get_audit_logs(db, resource_type="event", resource_id=event_id)
    return logs

