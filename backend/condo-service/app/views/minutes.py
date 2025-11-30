"""Rotas de atas."""
from fastapi import APIRouter, Depends, Request, Query
from sqlalchemy.orm import Session
from typing import Optional
from app.database.connection import get_db
from app.schemas.minutes import MinutesCreate, MinutesUpdate, MinutesResponse, MinutesList
from app.controllers.minutes_controller import MinutesController
from app.middleware.auth_middleware import get_current_user, require_permission

router = APIRouter(prefix="/api/minutes", tags=["Atas"])


@router.get("", response_model=MinutesList, summary="Listar Atas")
async def get_minutes(
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    meeting_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Lista atas com paginação."""
    skip = (page - 1) * size
    return MinutesController.get_minutes(db, skip, size, meeting_id)


@router.post("", response_model=MinutesResponse, status_code=201, summary="Criar Ata")
async def create_minutes(
    minutes_data: MinutesCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("minutes:create"))
):
    """Cria uma nova ata."""
    return MinutesController.create_minutes(db, minutes_data, request, current_user["id"])


@router.post("/{minutes_id}/generate-pdf", summary="Gerar PDF da Ata")
async def generate_pdf(
    minutes_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("minutes:read"))
):
    """Gera PDF da ata."""
    return MinutesController.generate_pdf(db, minutes_id, request, current_user["id"])


@router.post("/{minutes_id}/send-email", summary="Enviar Ata por E-mail")
async def send_email(
    minutes_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("minutes:send_email"))
):
    """Envia ata por e-mail."""
    return await MinutesController.send_email(db, minutes_id, request, current_user["id"])


@router.get("/{minutes_id}", response_model=MinutesResponse, summary="Obter Ata")
async def get_minutes(
    minutes_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Obtém uma ata por ID."""
    return MinutesController.get_minutes_by_id(db, minutes_id)


@router.put("/{minutes_id}", response_model=MinutesResponse, summary="Atualizar Ata")
async def update_minutes(
    minutes_id: int,
    minutes_data: MinutesUpdate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("minutes:update"))
):
    """Atualiza uma ata."""
    return MinutesController.update_minutes(db, minutes_id, minutes_data, request, current_user["id"])


@router.get("/{minutes_id}/history", summary="Histórico da Ata")
async def get_minutes_history(
    minutes_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Obtém histórico de uma ata."""
    return MinutesController.get_minutes_history(db, minutes_id)



