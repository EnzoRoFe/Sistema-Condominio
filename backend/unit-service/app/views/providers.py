"""Rotas de prestadores."""
from fastapi import APIRouter, Depends, Request, Query
from sqlalchemy.orm import Session
from typing import Optional
from app.database.connection import get_db
from app.schemas.provider import ProviderCreate, ProviderUpdate, ProviderResponse, ProviderList
from app.controllers.provider_controller import ProviderController
from app.middleware.auth_middleware import get_current_user, require_permission

router = APIRouter(prefix="/api/providers", tags=["Prestadores"])


@router.post("", response_model=ProviderResponse, status_code=201, summary="Criar Prestador")
async def create_provider(
    provider_data: ProviderCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("provider:create"))
):
    """Cria um novo prestador."""
    return ProviderController.create_provider(db, provider_data, request, current_user["id"])


@router.get("", response_model=ProviderList, summary="Listar Prestadores")
async def get_providers(
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    condo_id: Optional[int] = Query(None),
    service_type: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Lista prestadores com paginação."""
    skip = (page - 1) * size
    return ProviderController.get_providers(db, skip, size, condo_id, service_type)


@router.get("/{provider_id}", response_model=ProviderResponse, summary="Obter Prestador")
async def get_provider(
    provider_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Obtém um prestador por ID."""
    return ProviderController.get_provider(db, provider_id)


@router.put("/{provider_id}", response_model=ProviderResponse, summary="Atualizar Prestador")
async def update_provider(
    provider_id: int,
    provider_data: ProviderUpdate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("provider:update"))
):
    """Atualiza um prestador."""
    return ProviderController.update_provider(db, provider_id, provider_data, request, current_user["id"])


@router.get("/{provider_id}/history", summary="Histórico do Prestador")
async def get_provider_history(
    provider_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Obtém o histórico de um prestador."""
    from app.utils.audit import get_audit_logs
    logs = get_audit_logs(db, resource_type="provider", resource_id=provider_id)
    return logs




