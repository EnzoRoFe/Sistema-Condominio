"""Service para autenticação."""
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import Optional
from app.models import User, Session as SessionModel
from app.services.password_service import PasswordService
from app.services.jwt_service import JWTService
from app.services.permission_service import PermissionService
from app.config import settings
import hashlib


class AuthService:
    """Service para operações de autenticação."""
    
    @staticmethod
    def authenticate_user(db: Session, username: str, password: str) -> Optional[User]:
        """Autentica um usuário."""
        user = db.query(User).filter(User.username == username).first()
        
        if not user:
            return None
        
        if not user.is_active:
            return None
        
        if not PasswordService.verify_password(password, user.password_hash):
            return None
        
        return user
    
    @staticmethod
    def create_session(db: Session, user: User, token: str, refresh_token: str) -> SessionModel:
        """Cria uma sessão para o usuário."""
        # Hash dos tokens para armazenamento
        token_hash = hashlib.sha256(token.encode()).hexdigest()
        refresh_token_hash = hashlib.sha256(refresh_token.encode()).hexdigest()
        
        # Calcula expiração
        expires_at = datetime.utcnow() + timedelta(hours=settings.JWT_EXPIRATION_HOURS)
        
        session = SessionModel(
            user_id=user.id,
            token_hash=token_hash,
            refresh_token_hash=refresh_token_hash,
            expires_at=expires_at
        )
        
        db.add(session)
        db.commit()
        db.refresh(session)
        
        return session
    
    @staticmethod
    def invalidate_session(db: Session, token: str) -> bool:
        """Invalida uma sessão."""
        token_hash = hashlib.sha256(token.encode()).hexdigest()
        session = db.query(SessionModel).filter(SessionModel.token_hash == token_hash).first()
        
        if session:
            db.delete(session)
            db.commit()
            return True
        
        return False
    
    @staticmethod
    def invalidate_all_user_sessions(db: Session, user_id: int) -> int:
        """Invalida todas as sessões de um usuário."""
        deleted = db.query(SessionModel).filter(SessionModel.user_id == user_id).delete()
        db.commit()
        return deleted
    
    @staticmethod
    def update_last_login(db: Session, user: User):
        """Atualiza o último login do usuário."""
        user.last_login = datetime.utcnow()
        db.commit()
        db.refresh(user)
    
    @staticmethod
    def create_tokens_for_user(db: Session, user: User) -> tuple[str, str]:
        """Cria tokens de acesso e refresh para um usuário."""
        # Obtém permissões do usuário
        permissions = PermissionService.get_user_permissions(db, user.id)
        
        # Dados do token
        token_data = {
            "user_id": user.id,
            "username": user.username,
            "condo_id": user.condo_id,
            "unit_id": user.unit_id,
            "permissions": permissions
        }
        
        # Cria tokens
        access_token = JWTService.create_access_token(token_data)
        refresh_token = JWTService.create_refresh_token({"user_id": user.id})
        
        # Cria sessão
        AuthService.create_session(db, user, access_token, refresh_token)
        
        # Atualiza último login
        AuthService.update_last_login(db, user)
        
        return access_token, refresh_token






