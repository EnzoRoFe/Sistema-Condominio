"""Rotas de patrimônio."""
from fastapi import APIRouter, Depends, Query, Request, Body
from sqlalchemy.orm import Session
from typing import Optional
from app.database.connection import get_db
from app.schemas.patrimony import PatrimonyCreate, PatrimonyUpdate, PatrimonyResponse, PatrimonyList
from app.controllers.patrimony_controller import PatrimonyController
from app.middleware.auth_middleware import get_current_user, require_permission

router = APIRouter(prefix="/api/patrimony", tags=["Patrimônio"])


@router.post("", response_model=PatrimonyResponse, status_code=201)
async def create_patrimony(
    patrimony_data: PatrimonyCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("patrimony:create"))
):
    return PatrimonyController.create_patrimony(db, patrimony_data, request, current_user["id"])


@router.get("/{patrimony_id}/history")
async def get_patrimony_history(
    patrimony_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    return PatrimonyController.get_patrimony_history(db, patrimony_id)


@router.get("", response_model=PatrimonyList)
async def get_patrimony_list(
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    condo_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    skip = (page - 1) * size
    return PatrimonyController.get_patrimony_list(db, skip, size, condo_id, None)


@router.get("/{patrimony_id}", response_model=PatrimonyResponse, summary="Obter Patrimônio")
async def get_patrimony(
    patrimony_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Obtém um patrimônio por ID."""
    return PatrimonyController.get_patrimony(db, patrimony_id)


@router.put("/{patrimony_id}", response_model=PatrimonyResponse, summary="Atualizar Patrimônio")
async def update_patrimony(
    patrimony_id: int,
    patrimony_data: PatrimonyUpdate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("patrimony:update"))
):
    """Atualiza um patrimônio."""
    return PatrimonyController.update_patrimony(db, patrimony_id, patrimony_data, request, current_user["id"])


@router.post("/{patrimony_id}/maintenance", response_model=PatrimonyResponse, summary="Registrar Manutenção")
async def register_maintenance(
    patrimony_id: int,
    maintenance_details: dict,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("patrimony:update"))
):
    """Registra uma manutenção no patrimônio."""
    return PatrimonyController.register_maintenance(db, patrimony_id, maintenance_details, request, current_user["id"])


@router.post("/{patrimony_id}/movement", response_model=PatrimonyResponse, summary="Registrar Movimentação")
async def register_movement(
    patrimony_id: int,
    data: dict = Body(...),
    request: Request = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("patrimony:update"))
):
    """Registra uma movimentação do patrimônio."""
    new_location = data.get("new_location", "")
    return PatrimonyController.register_movement(db, patrimony_id, new_location, request, current_user["id"])

