"""Rotas de condomínios."""
from fastapi import APIRouter, Depends, Request, Query
from sqlalchemy.orm import Session
from typing import Optional
from app.database.connection import get_db
from app.schemas.condo import CondoCreate, CondoUpdate, CondoResponse, CondoList
from app.controllers.condo_controller import CondoController
from app.middleware.auth_middleware import get_current_user, require_permission

router = APIRouter(prefix="/api/condos", tags=["Condomínios"])


@router.post("", response_model=CondoResponse, status_code=201, summary="Criar Condomínio")
async def create_condo(
    condo_data: CondoCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("condo:create"))
):
    """Cria um novo condomínio."""
    return CondoController.create_condo(db, condo_data, request, current_user["id"])


@router.get("", response_model=CondoList, summary="Listar Condomínios")
async def get_condos(
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    is_active: Optional[bool] = Query(None),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Lista condomínios com paginação."""
    skip = (page - 1) * size
    return CondoController.get_condos(db, skip, size, is_active)


@router.get("/{condo_id}", response_model=CondoResponse, summary="Obter Condomínio")
async def get_condo(
    condo_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Obtém um condomínio por ID."""
    return CondoController.get_condo(db, condo_id)


@router.put("/{condo_id}", response_model=CondoResponse, summary="Atualizar Condomínio")
async def update_condo(
    condo_id: int,
    condo_data: CondoUpdate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("condo:update"))
):
    """Atualiza um condomínio."""
    return CondoController.update_condo(db, condo_id, condo_data, request, current_user["id"])


@router.delete("/{condo_id}", summary="Deletar Condomínio")
async def delete_condo(
    condo_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("condo:delete"))
):
    """Deleta um condomínio."""
    return CondoController.delete_condo(db, condo_id, request, current_user["id"])






