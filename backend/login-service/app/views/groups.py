"""Rotas de grupos."""
from fastapi import APIRouter, Depends, Request, Query
from sqlalchemy.orm import Session
from typing import Optional
from app.database.connection import get_db
from app.schemas.group import GroupCreate, GroupUpdate, GroupResponse, GroupList
from app.controllers.group_controller import GroupController
from app.middleware.auth_middleware import get_current_active_user
from app.models import User

router = APIRouter(prefix="/api/groups", tags=["Grupos"])


@router.post("", response_model=GroupResponse, status_code=201, summary="Criar Grupo")
async def create_group(
    group_data: GroupCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Cria um novo grupo."""
    return GroupController.create_group(db, group_data, request, current_user.id)


@router.get("", response_model=GroupList, summary="Listar Grupos")
async def get_groups(
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    condo_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Lista grupos com paginação."""
    skip = (page - 1) * size
    return GroupController.get_groups(db, skip, size, condo_id)


@router.get("/{group_id}", response_model=GroupResponse, summary="Obter Grupo")
async def get_group(
    group_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Obtém um grupo por ID."""
    return GroupController.get_group(db, group_id)


@router.put("/{group_id}", response_model=GroupResponse, summary="Atualizar Grupo")
async def update_group(
    group_id: int,
    group_data: GroupUpdate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Atualiza um grupo."""
    return GroupController.update_group(db, group_id, group_data, request, current_user.id)


@router.delete("/{group_id}", summary="Deletar Grupo")
async def delete_group(
    group_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Deleta um grupo."""
    return GroupController.delete_group(db, group_id, request, current_user.id)






