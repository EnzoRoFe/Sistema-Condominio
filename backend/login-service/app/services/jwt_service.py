"""Service para gerenciamento de tokens JWT."""
import jwt
from datetime import datetime, timedelta
from typing import Optional, Dict, Any
from app.config import settings
from app.schemas.auth import TokenData


class JWTService:
    """Service para operações com JWT."""
    
    @staticmethod
    def create_access_token(data: Dict[str, Any], expires_delta: Optional[timedelta] = None) -> str:
        """Cria um token JWT de acesso."""
        to_encode = data.copy()
        
        if expires_delta:
            expire = datetime.utcnow() + expires_delta
        else:
            expire = datetime.utcnow() + timedelta(hours=settings.JWT_EXPIRATION_HOURS)
        
        to_encode.update({"exp": expire, "type": "access"})
        encoded_jwt = jwt.encode(to_encode, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)
        return encoded_jwt
    
    @staticmethod
    def create_refresh_token(data: Dict[str, Any]) -> str:
        """Cria um token JWT de refresh."""
        to_encode = data.copy()
        expire = datetime.utcnow() + timedelta(days=settings.JWT_REFRESH_EXPIRATION_DAYS)
        to_encode.update({"exp": expire, "type": "refresh"})
        encoded_jwt = jwt.encode(to_encode, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)
        return encoded_jwt
    
    @staticmethod
    def decode_token(token: str) -> Optional[Dict[str, Any]]:
        """Decodifica um token JWT."""
        try:
            payload = jwt.decode(token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM])
            return payload
        except jwt.ExpiredSignatureError:
            return None
        except jwt.InvalidTokenError:
            return None
    
    @staticmethod
    def verify_token(token: str) -> bool:
        """Verifica se um token é válido."""
        payload = JWTService.decode_token(token)
        return payload is not None
    
    @staticmethod
    def get_token_data(token: str) -> Optional[TokenData]:
        """Extrai dados do token."""
        payload = JWTService.decode_token(token)
        if not payload:
            return None
        
        if payload.get("type") != "access":
            return None
        
        return TokenData(
            user_id=payload.get("user_id"),
            username=payload.get("username"),
            condo_id=payload.get("condo_id"),
            unit_id=payload.get("unit_id"),
            permissions=payload.get("permissions", [])
        )






