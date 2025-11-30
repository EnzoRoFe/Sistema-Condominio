"""Rotas de autenticação."""
from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.schemas.auth import LoginRequest, LoginResponse, TokenResponse, RefreshTokenRequest
from app.controllers.auth_controller import AuthController
from app.middleware.auth_middleware import get_current_user
from app.models import User
from app.utils.exceptions import UnauthorizedError

router = APIRouter(prefix="/api/auth", tags=["Autenticação"])


@router.post("/login", response_model=LoginResponse, summary="Login")
async def login(
    login_data: LoginRequest,
    request: Request,
    db: Session = Depends(get_db)
):
    """Realiza login do usuário."""
    return AuthController.login(db, login_data, request)


@router.post("/logout", summary="Logout")
async def logout(
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Realiza logout do usuário."""
    # Obtém token do header
    token = request.headers.get("Authorization", "").replace("Bearer ", "")
    return AuthController.logout(db, token, request)


@router.post("/refresh", response_model=TokenResponse, summary="Renovar Token")
async def refresh_token(
    refresh_data: RefreshTokenRequest,
    db: Session = Depends(get_db)
):
    """Renova o token de acesso usando refresh token."""
    return AuthController.refresh_token(db, refresh_data)


@router.get("/validate-token", summary="Validar Token")
async def validate_token(
    request: Request,
    db: Session = Depends(get_db)
):
    """Valida um token e retorna informações do usuário."""
    token = request.headers.get("Authorization", "").replace("Bearer ", "")
    if not token:
        raise UnauthorizedError("Token não fornecido")
    return AuthController.validate_token(db, token)


@router.get("/me", summary="Usuário Atual")
async def get_me(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Retorna informações do usuário atual."""
    from app.services.permission_service import PermissionService
    permissions = PermissionService.get_user_permissions(db, current_user.id)
    
    return {
        "id": current_user.id,
        "username": current_user.username,
        "email": current_user.email,
        "full_name": current_user.full_name,
        "condo_id": current_user.condo_id,
        "unit_id": current_user.unit_id,
        "is_active": current_user.is_active,
        "permissions": permissions
    }

