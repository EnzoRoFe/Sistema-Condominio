"""Rotas de orçamentos de serviço."""
from fastapi import APIRouter, Depends, Request, Query
from sqlalchemy.orm import Session
from typing import Optional
from app.database.connection import get_db
from app.schemas.service_budget import ServiceBudgetCreate, ServiceBudgetResponse, ServiceBudgetList, ServiceBudgetHistoryResponse
from app.controllers.service_budget_controller import ServiceBudgetController
from app.middleware.auth_middleware import get_current_user, require_permission

router = APIRouter(prefix="/api/service-budgets", tags=["Orçamentos de Serviço"])


@router.post("", response_model=ServiceBudgetResponse, status_code=201, summary="Criar Orçamento de Serviço")
async def create_service_budget(
    budget_data: ServiceBudgetCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("service_budget:create"))
):
    """Cria um novo orçamento de serviço."""
    return ServiceBudgetController.create_service_budget(db, budget_data, request, current_user["id"])


@router.get("", response_model=ServiceBudgetList, summary="Listar Orçamentos de Serviço")
async def get_service_budgets(
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    condo_id: Optional[int] = Query(None),
    status: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Lista orçamentos de serviço com paginação."""
    skip = (page - 1) * size
    return ServiceBudgetController.get_service_budgets(db, skip, size, condo_id, status)


@router.get("/{budget_id}", response_model=ServiceBudgetResponse, summary="Obter Orçamento de Serviço")
async def get_service_budget(
    budget_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Obtém um orçamento de serviço por ID."""
    return ServiceBudgetController.get_service_budget(db, budget_id)


@router.post("/{budget_id}/approve", response_model=ServiceBudgetResponse, summary="Aprovar Orçamento")
async def approve_budget(
    budget_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("service_budget:approve"))
):
    """Aprova um orçamento de serviço."""
    return ServiceBudgetController.approve_budget(db, budget_id, request, current_user["id"])


@router.post("/{budget_id}/send-email", summary="Enviar Orçamento por E-mail")
async def send_budget_email(
    budget_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("service_budget:send_email"))
):
    """Envia orçamento de serviço por e-mail."""
    return await ServiceBudgetController.send_budget_email(db, budget_id, request, current_user["id"])


@router.get("/{budget_id}/history", summary="Histórico do Orçamento")
async def get_service_budget_history(
    budget_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Obtém histórico de um orçamento de serviço."""
    return ServiceBudgetController.get_service_budget_history(db, budget_id)






