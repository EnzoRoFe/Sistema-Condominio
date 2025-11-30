"""Rotas de reservas."""
from fastapi import APIRouter, Depends, Request, Query
from sqlalchemy.orm import Session
from typing import Optional
from datetime import date
from app.database.connection import get_db
from app.schemas.reservation import ReservationCreate, ReservationUpdate, ReservationResponse, ReservationList
from app.controllers.reservation_controller import ReservationController
from app.middleware.auth_middleware import get_current_user, require_permission

router = APIRouter(prefix="/api/reservations", tags=["Reservas"])


@router.post("", response_model=ReservationResponse, status_code=201, summary="Criar Reserva")
async def create_reservation(
    reservation_data: ReservationCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("reservation:create"))
):
    """Cria uma nova reserva."""
    return ReservationController.create_reservation(db, reservation_data, request, current_user["id"])


@router.get("", response_model=ReservationList, summary="Listar Reservas")
async def get_reservations(
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    common_area_id: Optional[int] = Query(None),
    unit_id: Optional[int] = Query(None),
    reservation_date: Optional[date] = Query(None),
    status: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Lista reservas com paginação."""
    skip = (page - 1) * size
    return ReservationController.get_reservations(db, skip, size, common_area_id, unit_id, reservation_date, status)


@router.get("/by-area/{area_id}", response_model=ReservationList, summary="Listar Reservas por Área")
async def get_reservations_by_area(
    area_id: int,
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Lista reservas de uma área comum."""
    skip = (page - 1) * size
    return ReservationController.get_reservations(db, skip, size, area_id, None, None, None)


@router.get("/by-date/{date}", response_model=ReservationList, summary="Listar Reservas por Data")
async def get_reservations_by_date(
    date: date,
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Lista reservas de uma data específica."""
    skip = (page - 1) * size
    return ReservationController.get_reservations(db, skip, size, None, None, date, None)


@router.get("/{reservation_id}", response_model=ReservationResponse, summary="Obter Reserva")
async def get_reservation(
    reservation_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Obtém uma reserva por ID."""
    return ReservationController.get_reservation(db, reservation_id)


@router.put("/{reservation_id}", response_model=ReservationResponse, summary="Atualizar Reserva")
async def update_reservation(
    reservation_id: int,
    reservation_data: ReservationUpdate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("reservation:update"))
):
    """Atualiza uma reserva."""
    return ReservationController.update_reservation(db, reservation_id, reservation_data, request, current_user["id"])


@router.post("/{reservation_id}/approve", response_model=ReservationResponse, summary="Aprovar Reserva")
async def approve_reservation(
    reservation_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("reservation:approve"))
):
    """Aprova uma reserva."""
    return ReservationController.approve_reservation(db, reservation_id, request, current_user["id"])


@router.post("/{reservation_id}/reject", response_model=ReservationResponse, summary="Reprovar Reserva")
async def reject_reservation(
    reservation_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("reservation:approve"))
):
    """Reprova uma reserva."""
    return ReservationController.reject_reservation(db, reservation_id, request, current_user["id"])


@router.post("/{reservation_id}/cancel", response_model=ReservationResponse, summary="Cancelar Reserva")
async def cancel_reservation(
    reservation_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("reservation:update"))
):
    """Cancela uma reserva."""
    return ReservationController.cancel_reservation(db, reservation_id, request, current_user["id"])


@router.get("/{reservation_id}/history", summary="Histórico da Reserva")
async def get_reservation_history(
    reservation_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Obtém o histórico de uma reserva."""
    from app.utils.audit import get_audit_logs
    logs = get_audit_logs(db, resource_type="reservation", resource_id=reservation_id)
    return logs




