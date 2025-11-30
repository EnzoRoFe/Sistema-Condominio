"""Controller de patrimônio."""
from sqlalchemy.orm import Session
from typing import Optional
from fastapi import Request
from app.models import Patrimony, PatrimonyHistory, Condo
from app.schemas.patrimony import PatrimonyCreate, PatrimonyUpdate, PatrimonyResponse, PatrimonyList, PatrimonyHistoryResponse
from app.utils.exceptions import NotFoundError
from app.utils.audit import create_audit_log
from math import ceil
import json


class PatrimonyController:
    """Controller para operações com patrimônio."""
    
    @staticmethod
    def create_patrimony(db: Session, patrimony_data: PatrimonyCreate, request: Request, current_user_id: int) -> PatrimonyResponse:
        """Cria um novo patrimônio."""
        patrimony = Patrimony(**patrimony_data.dict())
        db.add(patrimony)
        db.commit()
        db.refresh(patrimony)
        
        # Cria histórico
        history = PatrimonyHistory(
            patrimony_id=patrimony.id,
            action="created",
            changed_by=current_user_id,
            details=json.dumps({"action_type": "cadastro"})
        )
        db.add(history)
        db.commit()
        
        create_audit_log(
            db=db,
            action="patrimony_created",
            resource_type="patrimony",
            resource_id=patrimony.id,
            user_id=current_user_id,
            request=request
        )
        
        return PatrimonyController.get_patrimony(db, patrimony.id)
    
    @staticmethod
    def get_patrimony(db: Session, patrimony_id: int) -> PatrimonyResponse:
        """Obtém um patrimônio por ID."""
        patrimony = db.query(Patrimony).filter(Patrimony.id == patrimony_id).first()
        if not patrimony:
            raise NotFoundError("Patrimônio não encontrado")
        
        # Busca nome do condomínio
        condo = db.query(Condo).filter(Condo.id == patrimony.condo_id).first()
        
        patrimony_dict = PatrimonyResponse.model_validate(patrimony).model_dump()
        patrimony_dict["condo_name"] = condo.name if condo else None
        
        return PatrimonyResponse.model_validate(patrimony_dict)
    
    @staticmethod
    def get_patrimony_history(db: Session, patrimony_id: int) -> list[PatrimonyHistoryResponse]:
        """Obtém histórico de um patrimônio."""
        patrimony = db.query(Patrimony).filter(Patrimony.id == patrimony_id).first()
        if not patrimony:
            raise NotFoundError("Patrimônio não encontrado")
        
        history = db.query(PatrimonyHistory).filter(
            PatrimonyHistory.patrimony_id == patrimony_id
        ).order_by(PatrimonyHistory.created_at.desc()).all()
        
        # Formata histórico
        result = []
        for h in history:
            history_dict = PatrimonyHistoryResponse.model_validate(h).model_dump()
            
            # Parse dos detalhes
            if h.details:
                try:
                    details_json = json.loads(h.details)
                    history_dict["field_name"] = details_json.get("field_name")
                    history_dict["old_value"] = details_json.get("old_value")
                    history_dict["new_value"] = details_json.get("new_value")
                except:
                    pass
            
            result.append(PatrimonyHistoryResponse.model_validate(history_dict))
        
        return result
    
    @staticmethod
    def get_patrimony_list(
        db: Session,
        skip: int = 0,
        limit: int = 10,
        condo_id: Optional[int] = None,
        status: Optional[str] = None
    ) -> PatrimonyList:
        """Lista patrimônio com paginação."""
        query = db.query(Patrimony)
        
        if condo_id is not None:
            query = query.filter(Patrimony.condo_id == condo_id)
        
        if status:
            query = query.filter(Patrimony.status == status)
        
        total = query.count()
        patrimony = query.offset(skip).limit(limit).all()
        
        # Enriquecer com informações
        items = []
        for p in patrimony:
            # Busca nome do condomínio
            condo = db.query(Condo).filter(Condo.id == p.condo_id).first()
            
            patrimony_dict = PatrimonyResponse.model_validate(p).model_dump()
            patrimony_dict["condo_name"] = condo.name if condo else None
            
            items.append(PatrimonyResponse.model_validate(patrimony_dict))
        
        return PatrimonyList(
            items=items,
            total=total,
            page=skip // limit + 1 if limit > 0 else 1,
            size=limit,
            pages=ceil(total / limit) if limit > 0 else 1
        )
    
    @staticmethod
    def update_patrimony(
        db: Session,
        patrimony_id: int,
        patrimony_data: PatrimonyUpdate,
        request: Request,
        current_user_id: int
    ) -> PatrimonyResponse:
        """Atualiza um patrimônio."""
        patrimony = db.query(Patrimony).filter(Patrimony.id == patrimony_id).first()
        if not patrimony:
            raise NotFoundError("Patrimônio não encontrado")
        
        old_data = {
            "name": patrimony.name,
            "category": patrimony.category,
            "location": patrimony.location,
            "status": patrimony.status,
            "acquisition_value": str(patrimony.acquisition_value) if patrimony.acquisition_value else None,
            "current_value": str(patrimony.current_value) if patrimony.current_value else None,
        }
        
        update_data = patrimony_data.dict(exclude_unset=True)
        
        # Detecta mudanças
        changes = {}
        for key, value in update_data.items():
            old_value = getattr(patrimony, key, None)
            if old_value != value:
                changes[key] = {"old": str(old_value) if old_value else None, "new": str(value) if value else None}
                setattr(patrimony, key, value)
        
        db.commit()
        db.refresh(patrimony)
        
        # Cria histórico para cada mudança
        for field_name, change_data in changes.items():
            # Determina tipo de ação
            action_type = "alteracao_cadastral"
            if field_name == "location":
                action_type = "movimentacao"
            elif field_name in ["status"] and change_data["new"] in ["maintenance", "repair"]:
                action_type = "manutencao"
            
            history = PatrimonyHistory(
                patrimony_id=patrimony.id,
                action=action_type,
                changed_by=current_user_id,
                details=json.dumps({
                    "field_name": field_name,
                    "old_value": change_data["old"],
                    "new_value": change_data["new"],
                    "action_type": action_type
                })
            )
            db.add(history)
        
        db.commit()
        
        create_audit_log(
            db=db,
            action="patrimony_updated",
            resource_type="patrimony",
            resource_id=patrimony.id,
            user_id=current_user_id,
            request=request,
            details=changes if changes else None
        )
        
        return PatrimonyController.get_patrimony(db, patrimony_id)
    
    @staticmethod
    def register_maintenance(
        db: Session,
        patrimony_id: int,
        maintenance_details: dict,
        request: Request,
        current_user_id: int
    ) -> PatrimonyResponse:
        """Registra uma manutenção."""
        patrimony = db.query(Patrimony).filter(Patrimony.id == patrimony_id).first()
        if not patrimony:
            raise NotFoundError("Patrimônio não encontrado")
        
        # Cria histórico de manutenção
        history = PatrimonyHistory(
            patrimony_id=patrimony.id,
            action="manutencao",
            changed_by=current_user_id,
            details=json.dumps({
                "action_type": "manutencao",
                "maintenance_details": maintenance_details
            })
        )
        db.add(history)
        db.commit()
        
        create_audit_log(
            db=db,
            action="patrimony_maintenance",
            resource_type="patrimony",
            resource_id=patrimony.id,
            user_id=current_user_id,
            request=request,
            details=maintenance_details
        )
        
        return PatrimonyController.get_patrimony(db, patrimony_id)
    
    @staticmethod
    def register_movement(
        db: Session,
        patrimony_id: int,
        new_location: str,
        request: Request,
        current_user_id: int
    ) -> PatrimonyResponse:
        """Registra uma movimentação."""
        patrimony = db.query(Patrimony).filter(Patrimony.id == patrimony_id).first()
        if not patrimony:
            raise NotFoundError("Patrimônio não encontrado")
        
        old_location = patrimony.location
        patrimony.location = new_location
        db.commit()
        
        # Cria histórico de movimentação
        history = PatrimonyHistory(
            patrimony_id=patrimony.id,
            action="movimentacao",
            changed_by=current_user_id,
            details=json.dumps({
                "action_type": "movimentacao",
                "field_name": "location",
                "old_value": old_location,
                "new_value": new_location
            })
        )
        db.add(history)
        db.commit()
        
        create_audit_log(
            db=db,
            action="patrimony_movement",
            resource_type="patrimony",
            resource_id=patrimony.id,
            user_id=current_user_id,
            request=request,
            details={"old_location": old_location, "new_location": new_location}
        )
        
        return PatrimonyController.get_patrimony(db, patrimony_id)




