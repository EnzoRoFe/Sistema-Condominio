"""Controller de visitantes."""
from sqlalchemy.orm import Session
from typing import Optional
from fastapi import Request
from datetime import datetime
from app.models import Visitor
from app.schemas.visitor import VisitorCreate, VisitorUpdate, VisitorResponse, VisitorList
from app.utils.exceptions import NotFoundError
from app.utils.audit import create_audit_log
from math import ceil


class VisitorController:
    """Controller para operações com visitantes."""
    
    @staticmethod
    def create_visitor(db: Session, visitor_data: VisitorCreate, request: Request, current_user_id: int) -> VisitorResponse:
        """Cria um novo visitante."""
        visitor = Visitor(**visitor_data.dict())
        db.add(visitor)
        db.commit()
        db.refresh(visitor)
        
        create_audit_log(
            db=db,
            action="visitor_created",
            resource_type="visitor",
            resource_id=visitor.id,
            user_id=current_user_id,
            request=request
        )
        
        return VisitorResponse.model_validate(visitor)
    
    @staticmethod
    def authorize_visitor(db: Session, visitor_id: int, request: Request, current_user_id: int) -> VisitorResponse:
        """Autoriza entrada de visitante."""
        visitor = db.query(Visitor).filter(Visitor.id == visitor_id).first()
        if not visitor:
            raise NotFoundError("Visitante não encontrado")
        
        visitor.status = "authorized"
        visitor.entry_time = datetime.utcnow()
        visitor.authorized_by = current_user_id
        db.commit()
        db.refresh(visitor)
        
        create_audit_log(
            db=db,
            action="visitor_authorized",
            resource_type="visitor",
            resource_id=visitor.id,
            user_id=current_user_id,
            request=request
        )
        
        return VisitorResponse.model_validate(visitor)
    
    @staticmethod
    def register_exit(db: Session, visitor_id: int, request: Request, current_user_id: int) -> VisitorResponse:
        """Registra saída de visitante."""
        visitor = db.query(Visitor).filter(Visitor.id == visitor_id).first()
        if not visitor:
            raise NotFoundError("Visitante não encontrado")
        
        visitor.status = "exited"
        visitor.exit_time = datetime.utcnow()
        db.commit()
        db.refresh(visitor)
        
        create_audit_log(
            db=db,
            action="visitor_exited",
            resource_type="visitor",
            resource_id=visitor.id,
            user_id=current_user_id,
            request=request
        )
        
        return VisitorResponse.model_validate(visitor)
    
    @staticmethod
    def get_visitors(
        db: Session,
        skip: int = 0,
        limit: int = 10,
        condo_id: Optional[int] = None,
        status: Optional[str] = None
    ) -> VisitorList:
        """Lista visitantes com paginação."""
        query = db.query(Visitor)
        
        if condo_id is not None:
            query = query.filter(Visitor.condo_id == condo_id)
        
        if status:
            query = query.filter(Visitor.status == status)
        
        total = query.count()
        visitors = query.offset(skip).limit(limit).all()
        
        # Informações de unidade e morador serão preenchidas pelo frontend
        items = []
        for v in visitors:
            visitor_dict = VisitorResponse.model_validate(v).model_dump()
            visitor_dict["unit_number"] = None
            visitor_dict["unit_block"] = None
            visitor_dict["resident_name"] = None
            visitor_dict["authorized_by_name"] = None
            items.append(VisitorResponse.model_validate(visitor_dict))
        
        return VisitorList(
            items=items,
            total=total,
            page=skip // limit + 1 if limit > 0 else 1,
            size=limit,
            pages=ceil(total / limit) if limit > 0 else 1
        )




