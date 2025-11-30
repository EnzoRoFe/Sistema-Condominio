"""Controller de unidades."""
from sqlalchemy.orm import Session
from typing import Optional
from fastapi import Request
from app.models import Unit
from app.schemas.unit import UnitCreate, UnitUpdate, UnitResponse, UnitList
from app.utils.exceptions import NotFoundError, ConflictError
from app.utils.audit import create_audit_log
from math import ceil


class UnitController:
    """Controller para operações com unidades."""
    
    @staticmethod
    def create_unit(db: Session, unit_data: UnitCreate, request: Request, current_user_id: int) -> UnitResponse:
        """Cria uma nova unidade."""
        # Verifica se unidade já existe no condomínio
        existing = db.query(Unit).filter(
            Unit.condo_id == unit_data.condo_id,
            Unit.block == unit_data.block,
            Unit.number == unit_data.number
        ).first()
        if existing:
            raise ConflictError("Unidade já existe neste condomínio")
        
        unit_dict = unit_data.dict()
        # Mapeia status para is_occupied
        if 'status' in unit_dict and unit_dict['status']:
            unit_dict['is_occupied'] = unit_dict['status'] == 'ocupada'
        
        unit = Unit(**unit_dict)
        db.add(unit)
        db.commit()
        db.refresh(unit)
        
        create_audit_log(
            db=db,
            action="unit_created",
            resource_type="unit",
            resource_id=unit.id,
            user_id=current_user_id,
            request=request
        )
        
        return UnitResponse.model_validate(unit)
    
    @staticmethod
    def get_unit(db: Session, unit_id: int) -> UnitResponse:
        """Obtém uma unidade por ID."""
        unit = db.query(Unit).filter(Unit.id == unit_id).first()
        if not unit:
            raise NotFoundError("Unidade não encontrada")
        return UnitResponse.model_validate(unit)
    
    @staticmethod
    def get_units(
        db: Session,
        skip: int = 0,
        limit: int = 10,
        condo_id: Optional[int] = None
    ) -> UnitList:
        """Lista unidades com paginação."""
        query = db.query(Unit)
        
        if condo_id is not None:
            query = query.filter(Unit.condo_id == condo_id)
        
        total = query.count()
        units = query.offset(skip).limit(limit).all()
        
        return UnitList(
            items=[UnitResponse.model_validate(u) for u in units],
            total=total,
            page=skip // limit + 1 if limit > 0 else 1,
            size=limit,
            pages=ceil(total / limit) if limit > 0 else 1
        )




