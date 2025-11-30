"""Middleware de autenticação integrado com Login Service."""
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.services.login_service_client import LoginServiceClient
from app.utils.exceptions import UnauthorizedError, ForbiddenError
from typing import Optional, Callable

security = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
) -> dict:
    """Dependency para obter o usuário atual a partir do token."""
    token = credentials.credentials
    
    user_info = LoginServiceClient.validate_token_sync(token)
    if not user_info or not user_info.get("valid"):
        raise UnauthorizedError("Token inválido ou expirado")
    
    return user_info.get("user", {})


def require_permission(permission: str):
    """Dependency factory para verificar permissão."""
    def permission_checker(
        credentials: HTTPAuthorizationCredentials = Depends(security),
        db: Session = Depends(get_db)
    ) -> dict:
        token = credentials.credentials
        
        # Valida token
        user_info = LoginServiceClient.validate_token_sync(token)
        if not user_info or not user_info.get("valid"):
            raise UnauthorizedError("Token inválido ou expirado")
        
        # Verifica permissão
        has_permission = LoginServiceClient.check_permission_sync(token, permission)
        if not has_permission:
            raise ForbiddenError(f"Permissão necessária: {permission}")
        
        return user_info.get("user", {})
    
    return permission_checker






