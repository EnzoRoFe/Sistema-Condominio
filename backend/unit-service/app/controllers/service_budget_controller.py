"""Controller de orçamentos de serviço."""
from sqlalchemy.orm import Session
from typing import Optional
from fastapi import Request
from datetime import date
from app.models import ServiceBudget, ServiceBudgetItem, ServiceBudgetHistory
from app.schemas.service_budget import (
    ServiceBudgetCreate, ServiceBudgetUpdate, ServiceBudgetResponse,
    ServiceBudgetList, ServiceBudgetHistoryResponse
)
from app.utils.exceptions import NotFoundError
from app.utils.audit import create_audit_log
from math import ceil
import json
from decimal import Decimal


class ServiceBudgetController:
    """Controller para operações com orçamentos de serviço."""
    
    @staticmethod
    def create_service_budget(db: Session, budget_data: ServiceBudgetCreate, request: Request, current_user_id: int) -> ServiceBudgetResponse:
        """Cria um novo orçamento de serviço."""
        # Calcula total
        total_amount = sum(item.quantity * item.unit_price for item in budget_data.items)
        
        # Cria orçamento
        budget = ServiceBudget(
            condo_id=budget_data.condo_id,
            title=budget_data.title,
            description=budget_data.description,
            provider_id=budget_data.provider_id,
            total_amount=total_amount,
            request_date=budget_data.request_date,
            service_start_date=budget_data.service_start_date,
            service_end_date=budget_data.service_end_date,
            requested_by=current_user_id
        )
        db.add(budget)
        db.flush()
        
        # Cria itens
        for item_data in budget_data.items:
            item = ServiceBudgetItem(
                service_budget_id=budget.id,
                description=item_data.description,
                quantity=item_data.quantity,
                unit_price=item_data.unit_price,
                total_price=item_data.quantity * item_data.unit_price
            )
            db.add(item)
        
        # Cria histórico
        history = ServiceBudgetHistory(
            service_budget_id=budget.id,
            action="created",
            changed_by=current_user_id
        )
        db.add(history)
        db.commit()
        db.refresh(budget)
        
        create_audit_log(
            db=db,
            action="service_budget_created",
            resource_type="service_budget",
            resource_id=budget.id,
            user_id=current_user_id,
            request=request
        )
        
        return ServiceBudgetResponse.model_validate(budget)
    
    @staticmethod
    def get_service_budget(db: Session, budget_id: int) -> ServiceBudgetResponse:
        """Obtém um orçamento por ID."""
        budget = db.query(ServiceBudget).filter(ServiceBudget.id == budget_id).first()
        if not budget:
            raise NotFoundError("Orçamento não encontrado")
        return ServiceBudgetResponse.model_validate(budget)
    
    @staticmethod
    def approve_budget(db: Session, budget_id: int, request: Request, current_user_id: int) -> ServiceBudgetResponse:
        """Aprova um orçamento."""
        budget = db.query(ServiceBudget).filter(ServiceBudget.id == budget_id).first()
        if not budget:
            raise NotFoundError("Orçamento não encontrado")
        
        budget.status = "approved"
        budget.approved_by = current_user_id
        budget.approval_date = date.today()
        db.commit()
        
        # Cria histórico
        history = ServiceBudgetHistory(
            service_budget_id=budget.id,
            action="approved",
            changed_by=current_user_id
        )
        db.add(history)
        db.commit()
        db.refresh(budget)
        
        create_audit_log(
            db=db,
            action="service_budget_approved",
            resource_type="service_budget",
            resource_id=budget.id,
            user_id=current_user_id,
            request=request
        )
        
        return ServiceBudgetResponse.model_validate(budget)
    
    @staticmethod
    async def send_budget_email(db: Session, budget_id: int, request: Request, current_user_id: int) -> dict:
        """Envia orçamento por e-mail."""
        budget = db.query(ServiceBudget).filter(ServiceBudget.id == budget_id).first()
        if not budget:
            raise NotFoundError("Orçamento não encontrado")
        
        # Busca configuração de e-mail
        from app.services.email_service import EmailService
        email_config = await EmailService.get_email_config(budget.condo_id)
        if not email_config:
            return {"success": False, "message": "Configuração de e-mail não encontrada"}
        
        # Renderiza template
        template = EmailService.get_budget_email_template()
        html_content = EmailService.render_template(template, {
            "title": budget.title,
            "budget_type": "Serviço",
            "total_amount": str(budget.total_amount),
            "status": budget.status,
            "description": budget.description or "",
            "items": [{"description": i.description, "quantity": str(i.quantity), "total_price": str(i.total_price)} for i in budget.items]
        })
        
        # TODO: Obter lista de e-mails dos usuários do condomínio
        to_emails = []  # Implementar busca de e-mails
        
        if to_emails:
            success = await EmailService.send_email(
                email_config,
                to_emails,
                f"Orçamento de Serviço: {budget.title}",
                html_content
            )
            
            if success:
                # Cria histórico
                history = ServiceBudgetHistory(
                    service_budget_id=budget.id,
                    action="email_sent",
                    changed_by=current_user_id
                )
                db.add(history)
                db.commit()
                
                create_audit_log(
                    db=db,
                    action="service_budget_email_sent",
                    resource_type="service_budget",
                    resource_id=budget.id,
                    user_id=current_user_id,
                    request=request
                )
            
            return {"success": success}
        
        return {"success": False, "message": "Nenhum e-mail para enviar"}
    
    @staticmethod
    def get_service_budget_history(db: Session, budget_id: int) -> list[ServiceBudgetHistoryResponse]:
        """Obtém histórico de um orçamento."""
        budget = db.query(ServiceBudget).filter(ServiceBudget.id == budget_id).first()
        if not budget:
            raise NotFoundError("Orçamento não encontrado")
        
        history = db.query(ServiceBudgetHistory).filter(
            ServiceBudgetHistory.service_budget_id == budget_id
        ).order_by(ServiceBudgetHistory.created_at.desc()).all()
        
        result = []
        for h in history:
            history_dict = ServiceBudgetHistoryResponse.model_validate(h).model_dump()
            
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
            
            result.append(ServiceBudgetHistoryResponse.model_validate(history_dict))
        
        return result
    
    @staticmethod
    def get_service_budgets(
        db: Session,
        skip: int = 0,
        limit: int = 10,
        condo_id: Optional[int] = None,
        status: Optional[str] = None
    ) -> ServiceBudgetList:
        """Lista orçamentos com paginação."""
        from app.models import Provider
        
        query = db.query(ServiceBudget)
        
        if condo_id is not None:
            query = query.filter(ServiceBudget.condo_id == condo_id)
        
        if status:
            query = query.filter(ServiceBudget.status == status)
        
        total = query.count()
        budgets = query.offset(skip).limit(limit).all()
        
        # Enriquecer com informações de condomínio e prestador
        items = []
        for b in budgets:
            budget_dict = ServiceBudgetResponse.model_validate(b).model_dump()
            budget_dict["condo_name"] = None
            budget_dict["provider_name"] = None
            
            # Busca informações do prestador
            if b.provider_id:
                provider = db.query(Provider).filter(Provider.id == b.provider_id).first()
                if provider:
                    budget_dict["provider_name"] = provider.name
            
            items.append(ServiceBudgetResponse.model_validate(budget_dict))
        
        return ServiceBudgetList(
            items=items,
            total=total,
            page=skip // limit + 1 if limit > 0 else 1,
            size=limit,
            pages=ceil(total / limit) if limit > 0 else 1
        )




