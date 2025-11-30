"""Controller de condomínios."""
from sqlalchemy.orm import Session
from typing import Optional
from fastapi import Request
from app.models import Condo
from app.schemas.condo import CondoCreate, CondoUpdate, CondoResponse, CondoList
from app.utils.exceptions import NotFoundError, ConflictError
from app.utils.audit import create_audit_log
from math import ceil


class CondoController:
    """Controller para operações com condomínios."""
    
    @staticmethod
    def create_condo(db: Session, condo_data: CondoCreate, request: Request, current_user_id: int) -> CondoResponse:
        """Cria um novo condomínio."""
        # Verifica se CNPJ já existe
        if condo_data.cnpj:
            existing_condo = db.query(Condo).filter(Condo.cnpj == condo_data.cnpj).first()
            if existing_condo:
                raise ConflictError("CNPJ já cadastrado")
        
        condo = Condo(**condo_data.dict())
        db.add(condo)
        db.commit()
        db.refresh(condo)
        
        create_audit_log(
            db=db,
            action="condo_created",
            resource_type="condo",
            resource_id=condo.id,
            user_id=current_user_id,
            request=request
        )
        
        return CondoResponse.model_validate(condo)
    
    @staticmethod
    def get_condo(db: Session, condo_id: int) -> CondoResponse:
        """Obtém um condomínio por ID."""
        condo = db.query(Condo).filter(Condo.id == condo_id).first()
        if not condo:
            raise NotFoundError("Condomínio não encontrado")
        return CondoResponse.model_validate(condo)
    
    @staticmethod
    def get_condos(db: Session, skip: int = 0, limit: int = 10, is_active: Optional[bool] = None) -> CondoList:
        """Lista condomínios com paginação."""
        query = db.query(Condo)
        
        if is_active is not None:
            query = query.filter(Condo.is_active == is_active)
        
        total = query.count()
        condos = query.offset(skip).limit(limit).all()
        
        return CondoList(
            items=[CondoResponse.model_validate(condo) for condo in condos],
            total=total,
            page=skip // limit + 1 if limit > 0 else 1,
            size=limit,
            pages=ceil(total / limit) if limit > 0 else 1
        )
    
    @staticmethod
    def update_condo(
        db: Session,
        condo_id: int,
        condo_data: CondoUpdate,
        request: Request,
        current_user_id: int
    ) -> CondoResponse:
        """Atualiza um condomínio."""
        condo = db.query(Condo).filter(Condo.id == condo_id).first()
        if not condo:
            raise NotFoundError("Condomínio não encontrado")
        
        update_data = condo_data.dict(exclude_unset=True)
        
        if "cnpj" in update_data and update_data["cnpj"]:
            existing_condo = db.query(Condo).filter(
                Condo.cnpj == update_data["cnpj"],
                Condo.id != condo_id
            ).first()
            if existing_condo:
                raise ConflictError("CNPJ já cadastrado")
        
        for key, value in update_data.items():
            setattr(condo, key, value)
        
        db.commit()
        db.refresh(condo)
        
        create_audit_log(
            db=db,
            action="condo_updated",
            resource_type="condo",
            resource_id=condo.id,
            user_id=current_user_id,
            request=request,
            details=update_data
        )
        
        return CondoResponse.model_validate(condo)
    
    @staticmethod
    def delete_condo(db: Session, condo_id: int, request: Request, current_user_id: int) -> dict:
        """Deleta um condomínio."""
        condo = db.query(Condo).filter(Condo.id == condo_id).first()
        if not condo:
            raise NotFoundError("Condomínio não encontrado")
        
        db.delete(condo)
        db.commit()
        
        create_audit_log(
            db=db,
            action="condo_deleted",
            resource_type="condo",
            resource_id=condo_id,
            user_id=current_user_id,
            request=request
        )
        
        return {"message": "Condomínio deletado com sucesso"}






