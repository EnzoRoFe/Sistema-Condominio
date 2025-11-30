"""Middleware de autenticação."""
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.models import User
from app.services.jwt_service import JWTService
from app.utils.exceptions import UnauthorizedError

security = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
) -> User:
    """Dependency para obter o usuário atual a partir do token."""
    token = credentials.credentials
    
    token_data = JWTService.get_token_data(token)
    if not token_data:
        raise UnauthorizedError("Token inválido ou expirado")
    
    user = db.query(User).filter(User.id == token_data.user_id).first()
    if not user:
        raise UnauthorizedError("Usuário não encontrado")
    
    return user


def get_current_active_user(
    current_user: User = Depends(get_current_user)
) -> User:
    """Dependency para obter o usuário ativo atual."""
    if not current_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Usuário inativo"
        )
    return current_user






