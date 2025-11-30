"""Cliente para comunicação com Login Service."""
import httpx
from typing import Optional, Dict, Any
from app.config import settings
from app.utils.exceptions import UnauthorizedError, ForbiddenError


class LoginServiceClient:
    """Cliente para comunicação com Login Service."""
    
    @staticmethod
    def validate_token_sync(token: str) -> Optional[Dict[str, Any]]:
        """Valida token de forma síncrona."""
        try:
            with httpx.Client() as client:
                response = client.get(
                    f"{settings.LOGIN_SERVICE_URL}/api/auth/validate-token",
                    headers={"Authorization": f"Bearer {token}"},
                    timeout=5.0
                )
                if response.status_code == 200:
                    return response.json()
                return None
        except Exception:
            return None
    
    @staticmethod
    def check_permission_sync(token: str, permission: str) -> bool:
        """Verifica permissão de forma síncrona."""
        try:
            user_info = LoginServiceClient.validate_token_sync(token)
            if not user_info or not user_info.get("valid"):
                return False
            
            permissions = user_info.get("permissions", [])
            return permission in permissions
        except Exception:
            return False






