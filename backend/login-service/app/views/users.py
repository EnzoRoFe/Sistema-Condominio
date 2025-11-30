"""Rotas de usuários."""
from fastapi import APIRouter, Depends, Request, Query
from sqlalchemy.orm import Session
from typing import Optional
from app.database.connection import get_db
from app.schemas.user import UserCreate, UserUpdate, UserResponse, UserList
from app.controllers.user_controller import UserController
from app.middleware.auth_middleware import get_current_active_user
from app.models import User

router = APIRouter(prefix="/api/users", tags=["Usuários"])


@router.post("", response_model=UserResponse, status_code=201, summary="Criar Usuário")
async def create_user(
    user_data: UserCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Cria um novo usuário."""
    return UserController.create_user(db, user_data, request, current_user.id)


@router.get("", response_model=UserList, summary="Listar Usuários")
async def get_users(
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    condo_id: Optional[int] = Query(None),
    is_active: Optional[bool] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Lista usuários com paginação."""
    skip = (page - 1) * size
    return UserController.get_users(db, skip, size, condo_id, is_active)


@router.get("/{user_id}", response_model=UserResponse, summary="Obter Usuário")
async def get_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Obtém um usuário por ID."""
    return UserController.get_user(db, user_id)


@router.put("/{user_id}", response_model=UserResponse, summary="Atualizar Usuário")
async def update_user(
    user_id: int,
    user_data: UserUpdate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Atualiza um usuário."""
    return UserController.update_user(db, user_id, user_data, request, current_user.id)


@router.delete("/{user_id}", summary="Deletar Usuário")
async def delete_user(
    user_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Deleta um usuário."""
    return UserController.delete_user(db, user_id, request, current_user.id)


@router.get("/{user_id}/permissions", summary="Obter Permissões do Usuário")
async def get_user_permissions(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Obtém permissões de um usuário."""
    permissions = UserController.get_user_permissions(db, user_id)
    return {"user_id": user_id, "permissions": permissions}






