"""Rotas de orçamentos de compra."""
from fastapi import APIRouter, Depends, Request, Query
from sqlalchemy.orm import Session
from typing import Optional
from app.database.connection import get_db
from app.schemas.purchase_budget import PurchaseBudgetCreate, PurchaseBudgetResponse, PurchaseBudgetList, PurchaseBudgetHistoryResponse
from app.controllers.purchase_budget_controller import PurchaseBudgetController
from app.middleware.auth_middleware import get_current_user, require_permission

router = APIRouter(prefix="/api/purchase-budgets", tags=["Orçamentos de Compra"])


@router.post("", response_model=PurchaseBudgetResponse, status_code=201, summary="Criar Orçamento de Compra")
async def create_purchase_budget(
    budget_data: PurchaseBudgetCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("purchase_budget:create"))
):
    """Cria um novo orçamento de compra."""
    return PurchaseBudgetController.create_purchase_budget(db, budget_data, request, current_user["id"])


@router.get("", response_model=PurchaseBudgetList, summary="Listar Orçamentos de Compra")
async def get_purchase_budgets(
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    condo_id: Optional[int] = Query(None),
    status: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Lista orçamentos de compra com paginação."""
    skip = (page - 1) * size
    return PurchaseBudgetController.get_purchase_budgets(db, skip, size, condo_id, status)


@router.get("/{budget_id}", response_model=PurchaseBudgetResponse, summary="Obter Orçamento de Compra")
async def get_purchase_budget(
    budget_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Obtém um orçamento de compra por ID."""
    return PurchaseBudgetController.get_purchase_budget(db, budget_id)


@router.post("/{budget_id}/approve", response_model=PurchaseBudgetResponse, summary="Aprovar Orçamento")
async def approve_budget(
    budget_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("purchase_budget:approve"))
):
    """Aprova um orçamento de compra."""
    return PurchaseBudgetController.approve_budget(db, budget_id, request, current_user["id"])


@router.get("/{budget_id}/history", summary="Histórico do Orçamento")
async def get_purchase_budget_history(
    budget_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Obtém histórico de um orçamento de compra."""
    return PurchaseBudgetController.get_purchase_budget_history(db, budget_id)






