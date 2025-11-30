"""Controller de autenticação."""
from sqlalchemy.orm import Session
from fastapi import Request
from app.schemas.auth import LoginRequest, LoginResponse, TokenResponse, RefreshTokenRequest
from app.services.auth_service import AuthService
from app.services.jwt_service import JWTService
from app.utils.exceptions import UnauthorizedError
from app.utils.audit import create_audit_log
from app.models import User


class AuthController:
    """Controller para operações de autenticação."""
    
    @staticmethod
    def login(db: Session, login_data: LoginRequest, request: Request) -> LoginResponse:
        """Realiza login do usuário."""
        # Autentica usuário
        user = AuthService.authenticate_user(db, login_data.username, login_data.password)
        
        if not user:
            create_audit_log(
                db=db,
                action="login_failed",
                request=request,
                details={"username": login_data.username}
            )
            raise UnauthorizedError("Credenciais inválidas")
        
        # Cria tokens
        access_token, refresh_token = AuthService.create_tokens_for_user(db, user)
        
        # Obtém permissões
        from app.services.permission_service import PermissionService
        permissions = PermissionService.get_user_permissions(db, user.id)
        
        # Cria log de auditoria
        create_audit_log(
            db=db,
            action="login",
            user_id=user.id,
            request=request
        )
        
        return LoginResponse(
            token=access_token,
            refresh_token=refresh_token,
            user={
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "full_name": user.full_name,
                "condo_id": user.condo_id,
                "unit_id": user.unit_id,
            },
            permissions=permissions
        )
    
    @staticmethod
    def logout(db: Session, token: str, request: Request) -> dict:
        """Realiza logout do usuário."""
        # Invalida sessão
        AuthService.invalidate_session(db, token)
        
        # Obtém user_id do token para log
        payload = JWTService.decode_token(token)
        user_id = payload.get("user_id") if payload else None
        
        # Cria log de auditoria
        create_audit_log(
            db=db,
            action="logout",
            user_id=user_id,
            request=request
        )
        
        return {"message": "Logout realizado com sucesso"}
    
    @staticmethod
    def refresh_token(db: Session, refresh_data: RefreshTokenRequest) -> TokenResponse:
        """Renova o token de acesso usando refresh token."""
        payload = JWTService.decode_token(refresh_data.refresh_token)
        
        if not payload or payload.get("type") != "refresh":
            raise UnauthorizedError("Refresh token inválido")
        
        user_id = payload.get("user_id")
        user = db.query(User).filter(User.id == user_id).first()
        
        if not user or not user.is_active:
            raise UnauthorizedError("Usuário inválido")
        
        # Obtém permissões
        from app.services.permission_service import PermissionService
        permissions = PermissionService.get_user_permissions(db, user.id)
        
        # Cria novo token
        token_data = {
            "user_id": user.id,
            "username": user.username,
            "condo_id": user.condo_id,
            "unit_id": user.unit_id,
            "permissions": permissions
        }
        
        access_token = JWTService.create_access_token(token_data)
        
        return TokenResponse(
            token=access_token,
            expires_in=3600  # 1 hora
        )
    
    @staticmethod
    def validate_token(db: Session, token: str) -> dict:
        """Valida um token e retorna informações do usuário."""
        payload = JWTService.decode_token(token)
        
        if not payload or payload.get("type") != "access":
            raise UnauthorizedError("Token inválido")
        
        user_id = payload.get("user_id")
        user = db.query(User).filter(User.id == user_id).first()
        
        if not user or not user.is_active:
            raise UnauthorizedError("Usuário inválido")
        
        # Obtém permissões atualizadas
        from app.services.permission_service import PermissionService
        permissions = PermissionService.get_user_permissions(db, user.id)
        
        return {
            "valid": True,
            "user": {
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "full_name": user.full_name,
                "condo_id": user.condo_id,
                "unit_id": user.unit_id,
            },
            "permissions": permissions
        }
    
    @staticmethod
    def get_current_user(db: Session, token: str) -> User:
        """Obtém o usuário atual a partir do token."""
        token_data = JWTService.get_token_data(token)
        
        if not token_data:
            raise UnauthorizedError("Token inválido")
        
        user = db.query(User).filter(User.id == token_data.user_id).first()
        
        if not user or not user.is_active:
            raise UnauthorizedError("Usuário inválido")
        
        return user






