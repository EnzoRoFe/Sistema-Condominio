"""Rotas de avisos."""
from fastapi import APIRouter, Depends, Query, Request
from sqlalchemy.orm import Session
from typing import Optional
from app.database.connection import get_db
from app.schemas.announcement import AnnouncementCreate, AnnouncementUpdate, AnnouncementResponse, AnnouncementList, AnnouncementBoardResponse
from app.controllers.announcement_controller import AnnouncementController
from app.middleware.auth_middleware import get_current_user, require_permission

router = APIRouter(prefix="/api/announcements", tags=["Avisos"])


@router.post("", response_model=AnnouncementResponse, status_code=201)
async def create_announcement(
    announcement_data: AnnouncementCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("announcement:create"))
):
    return AnnouncementController.create_announcement(db, announcement_data, request, current_user["id"])


@router.post("/{announcement_id}/publish", response_model=AnnouncementResponse)
async def publish_announcement(
    announcement_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("announcement:publish"))
):
    return AnnouncementController.publish_announcement(db, announcement_id, request, current_user["id"])


@router.get("/board/{condo_id}", response_model=list[AnnouncementBoardResponse])
async def get_announcement_board(
    condo_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    return AnnouncementController.get_announcement_board(db, condo_id)


@router.get("", response_model=AnnouncementList)
async def get_announcements(
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    condo_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    skip = (page - 1) * size
    return AnnouncementController.get_announcements(db, skip, size, condo_id, None)


@router.get("/{announcement_id}", response_model=AnnouncementResponse, summary="Obter Aviso")
async def get_announcement(
    announcement_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Obtém um aviso por ID."""
    return AnnouncementController.get_announcement(db, announcement_id)


@router.put("/{announcement_id}", response_model=AnnouncementResponse, summary="Atualizar Aviso")
async def update_announcement(
    announcement_id: int,
    announcement_data: AnnouncementUpdate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("announcement:update"))
):
    """Atualiza um aviso."""
    return AnnouncementController.update_announcement(db, announcement_id, announcement_data, request, current_user["id"])


@router.get("/{announcement_id}/history", summary="Histórico do Aviso")
async def get_announcement_history(
    announcement_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Obtém histórico de um aviso."""
    return AnnouncementController.get_announcement_history(db, announcement_id)

