"""Controller de orçamentos de compra."""
from sqlalchemy.orm import Session
from typing import Optional
from fastapi import Request
from datetime import date
from app.models import PurchaseBudget, PurchaseBudgetItem, PurchaseBudgetHistory
from app.schemas.purchase_budget import (
    PurchaseBudgetCreate, PurchaseBudgetUpdate, PurchaseBudgetResponse,
    PurchaseBudgetList, PurchaseBudgetHistoryResponse
)
from app.utils.exceptions import NotFoundError
from app.utils.audit import create_audit_log
from math import ceil
import json
from decimal import Decimal


class PurchaseBudgetController:
    """Controller para operações com orçamentos de compra."""
    
    @staticmethod
    def create_purchase_budget(db: Session, budget_data: PurchaseBudgetCreate, request: Request, current_user_id: int) -> PurchaseBudgetResponse:
        """Cria um novo orçamento de compra."""
        # Calcula total
        total_amount = sum(item.quantity * item.unit_price for item in budget_data.items)
        
        # Cria orçamento
        budget = PurchaseBudget(
            condo_id=budget_data.condo_id,
            title=budget_data.title,
            description=budget_data.description,
            provider_id=budget_data.provider_id,
            total_amount=total_amount,
            request_date=budget_data.request_date,
            requested_by=current_user_id
        )
        db.add(budget)
        db.flush()
        
        # Cria itens
        for item_data in budget_data.items:
            item = PurchaseBudgetItem(
                purchase_budget_id=budget.id,
                description=item_data.description,
                quantity=item_data.quantity,
                unit_price=item_data.unit_price,
                total_price=item_data.quantity * item_data.unit_price
            )
            db.add(item)
        
        # Cria histórico
        history = PurchaseBudgetHistory(
            purchase_budget_id=budget.id,
            action="created",
            changed_by=current_user_id
        )
        db.add(history)
        db.commit()
        db.refresh(budget)
        
        create_audit_log(
            db=db,
            action="purchase_budget_created",
            resource_type="purchase_budget",
            resource_id=budget.id,
            user_id=current_user_id,
            request=request
        )
        
        return PurchaseBudgetResponse.model_validate(budget)
    
    @staticmethod
    def get_purchase_budget(db: Session, budget_id: int) -> PurchaseBudgetResponse:
        """Obtém um orçamento por ID."""
        budget = db.query(PurchaseBudget).filter(PurchaseBudget.id == budget_id).first()
        if not budget:
            raise NotFoundError("Orçamento não encontrado")
        return PurchaseBudgetResponse.model_validate(budget)
    
    @staticmethod
    def approve_budget(db: Session, budget_id: int, request: Request, current_user_id: int) -> PurchaseBudgetResponse:
        """Aprova um orçamento."""
        budget = db.query(PurchaseBudget).filter(PurchaseBudget.id == budget_id).first()
        if not budget:
            raise NotFoundError("Orçamento não encontrado")
        
        budget.status = "approved"
        budget.approved_by = current_user_id
        budget.approval_date = date.today()
        db.commit()
        
        # Cria histórico
        history = PurchaseBudgetHistory(
            purchase_budget_id=budget.id,
            action="approved",
            changed_by=current_user_id
        )
        db.add(history)
        db.commit()
        db.refresh(budget)
        
        create_audit_log(
            db=db,
            action="purchase_budget_approved",
            resource_type="purchase_budget",
            resource_id=budget.id,
            user_id=current_user_id,
            request=request
        )
        
        return PurchaseBudgetResponse.model_validate(budget)
    
    @staticmethod
    def get_purchase_budget_history(db: Session, budget_id: int) -> list[PurchaseBudgetHistoryResponse]:
        """Obtém histórico de um orçamento."""
        import json
        
        budget = db.query(PurchaseBudget).filter(PurchaseBudget.id == budget_id).first()
        if not budget:
            raise NotFoundError("Orçamento não encontrado")
        
        history = db.query(PurchaseBudgetHistory).filter(
            PurchaseBudgetHistory.purchase_budget_id == budget_id
        ).order_by(PurchaseBudgetHistory.created_at.desc()).all()
        
        result = []
        for h in history:
            history_dict = PurchaseBudgetHistoryResponse.model_validate(h).model_dump()
            
            # Parse dos detalhes
            if h.details:
                try:
                    details_dict = json.loads(h.details)
                    # Extrai informações de mudanças
                    if "total_amount" in details_dict:
                        history_dict["field_name"] = "Valor"
                        history_dict["old_value"] = str(details_dict["total_amount"].get("old", ""))
                        history_dict["new_value"] = str(details_dict["total_amount"].get("new", ""))
                    elif "status" in details_dict:
                        history_dict["field_name"] = "Status"
                        history_dict["old_value"] = str(details_dict["status"].get("old", ""))
                        history_dict["new_value"] = str(details_dict["status"].get("new", ""))
                except:
                    pass
            
            result.append(PurchaseBudgetHistoryResponse.model_validate(history_dict))
        
        return result
    
    @staticmethod
    def get_purchase_budgets(
        db: Session,
        skip: int = 0,
        limit: int = 10,
        condo_id: Optional[int] = None,
        status: Optional[str] = None
    ) -> PurchaseBudgetList:
        """Lista orçamentos com paginação."""
        from app.models import Provider
        
        query = db.query(PurchaseBudget)
        
        if condo_id is not None:
            query = query.filter(PurchaseBudget.condo_id == condo_id)
        
        if status:
            query = query.filter(PurchaseBudget.status == status)
        
        total = query.count()
        budgets = query.offset(skip).limit(limit).all()
        
        # Enriquecer com informações de condomínio e prestador
        items = []
        for b in budgets:
            budget_dict = PurchaseBudgetResponse.model_validate(b).model_dump()
            budget_dict["condo_name"] = None
            budget_dict["provider_name"] = None
            
            # Busca informações do prestador
            if b.provider_id:
                provider = db.query(Provider).filter(Provider.id == b.provider_id).first()
                if provider:
                    budget_dict["provider_name"] = provider.name
            
            items.append(PurchaseBudgetResponse.model_validate(budget_dict))
        
        return PurchaseBudgetList(
            items=items,
            total=total,
            page=skip // limit + 1 if limit > 0 else 1,
            size=limit,
            pages=ceil(total / limit) if limit > 0 else 1
        )




