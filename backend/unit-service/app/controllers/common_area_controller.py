"""Controller de áreas comuns."""
from sqlalchemy.orm import Session
from typing import Optional
from fastapi import Request
from app.models import CommonArea
from app.schemas.common_area import CommonAreaCreate, CommonAreaUpdate, CommonAreaResponse, CommonAreaList
from app.utils.exceptions import NotFoundError
from app.utils.audit import create_audit_log
from math import ceil


class CommonAreaController:
    """Controller para operações com áreas comuns."""
    
    @staticmethod
    def create_common_area(db: Session, area_data: CommonAreaCreate, request: Request, current_user_id: int) -> CommonAreaResponse:
        """Cria uma nova área comum."""
        area = CommonArea(**area_data.dict())
        db.add(area)
        db.commit()
        db.refresh(area)
        
        create_audit_log(
            db=db,
            action="common_area_created",
            resource_type="common_area",
            resource_id=area.id,
            user_id=current_user_id,
            request=request
        )
        
        return CommonAreaResponse.model_validate(area)
    
    @staticmethod
    def get_common_areas(
        db: Session,
        skip: int = 0,
        limit: int = 10,
        condo_id: Optional[int] = None
    ) -> CommonAreaList:
        """Lista áreas comuns com paginação."""
        query = db.query(CommonArea)
        
        if condo_id is not None:
            query = query.filter(CommonArea.condo_id == condo_id)
        
        total = query.count()
        areas = query.offset(skip).limit(limit).all()
        
        return CommonAreaList(
            items=[CommonAreaResponse.model_validate(a) for a in areas],
            total=total,
            page=skip // limit + 1 if limit > 0 else 1,
            size=limit,
            pages=ceil(total / limit) if limit > 0 else 1
        )






