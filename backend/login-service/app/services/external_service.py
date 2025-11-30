"""Service para comunicação com outros microserviços."""
import httpx
from typing import Optional, Dict, Any
from app.config import settings
from app.utils.exceptions import NotFoundError


class ExternalService:
    """Service para comunicação com serviços externos."""
    
    @staticmethod
    async def validate_condo(condo_id: int) -> bool:
        """Valida se um condomínio existe no Condo Service."""
        if not settings.CONDO_SERVICE_URL:
            return True  # Se não configurado, assume válido
        
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(
                    f"{settings.CONDO_SERVICE_URL}/api/condos/{condo_id}",
                    timeout=5.0
                )
                return response.status_code == 200
        except Exception:
            return False
    
    @staticmethod
    async def validate_unit(unit_id: int) -> bool:
        """Valida se uma unidade existe no Unit Service."""
        if not settings.UNIT_SERVICE_URL:
            return True  # Se não configurado, assume válido
        
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(
                    f"{settings.UNIT_SERVICE_URL}/api/units/{unit_id}",
                    timeout=5.0
                )
                return response.status_code == 200
        except Exception:
            return False
    
    @staticmethod
    async def get_condo_info(condo_id: int) -> Optional[Dict[str, Any]]:
        """Obtém informações de um condomínio."""
        if not settings.CONDO_SERVICE_URL:
            return None
        
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(
                    f"{settings.CONDO_SERVICE_URL}/api/condos/{condo_id}",
                    timeout=5.0
                )
                if response.status_code == 200:
                    return response.json()
                return None
        except Exception:
            return None
    
    @staticmethod
    async def get_unit_info(unit_id: int) -> Optional[Dict[str, Any]]:
        """Obtém informações de uma unidade."""
        if not settings.UNIT_SERVICE_URL:
            return None
        
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(
                    f"{settings.UNIT_SERVICE_URL}/api/units/{unit_id}",
                    timeout=5.0
                )
                if response.status_code == 200:
                    return response.json()
                return None
        except Exception:
            return None






