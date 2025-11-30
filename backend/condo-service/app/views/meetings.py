"""Rotas de reuniões."""
from fastapi import APIRouter, Depends, Request, Query
from sqlalchemy.orm import Session
from typing import Optional
from app.database.connection import get_db
from app.schemas.meeting import MeetingCreate, MeetingUpdate, MeetingResponse, MeetingList
from app.controllers.meeting_controller import MeetingController
from app.middleware.auth_middleware import get_current_user, require_permission

router = APIRouter(prefix="/api/meetings", tags=["Reuniões"])


@router.post("", response_model=MeetingResponse, status_code=201, summary="Criar Reunião")
async def create_meeting(
    meeting_data: MeetingCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("meeting:create"))
):
    """Cria uma nova reunião."""
    return MeetingController.create_meeting(db, meeting_data, request, current_user["id"])


@router.get("", response_model=MeetingList, summary="Listar Reuniões")
async def get_meetings(
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    condo_id: Optional[int] = Query(None),
    status: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Lista reuniões com paginação."""
    skip = (page - 1) * size
    return MeetingController.get_meetings(db, skip, size, condo_id, status)


@router.get("/{meeting_id}", response_model=MeetingResponse, summary="Obter Reunião")
async def get_meeting(
    meeting_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Obtém uma reunião por ID."""
    return MeetingController.get_meeting(db, meeting_id)


@router.get("/{meeting_id}/history", summary="Histórico da Reunião")
async def get_meeting_history(
    meeting_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Obtém histórico de uma reunião."""
    return MeetingController.get_meeting_history(db, meeting_id)


@router.post("/{meeting_id}/send-email", summary="Enviar Convite de Reunião por E-mail")
async def send_meeting_email(
    meeting_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("meeting:send_email"))
):
    """Envia convite de reunião por e-mail."""
    return await MeetingController.send_email(db, meeting_id, request, current_user["id"])


@router.post("/{meeting_id}/generate-pdf", summary="Gerar PDF da Reunião")
async def generate_meeting_pdf(
    meeting_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("meeting:generate_pdf"))
):
    """Gera PDF da reunião."""
    return MeetingController.generate_pdf(db, meeting_id, request, current_user["id"])


@router.put("/{meeting_id}", response_model=MeetingResponse, summary="Atualizar Reunião")
async def update_meeting(
    meeting_id: int,
    meeting_data: MeetingUpdate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("meeting:update"))
):
    """Atualiza uma reunião."""
    return MeetingController.update_meeting(db, meeting_id, meeting_data, request, current_user["id"])



