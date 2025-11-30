"""Rotas de áreas comuns."""
from fastapi import APIRouter, Depends, Request, Query
from sqlalchemy.orm import Session
from typing import Optional
from app.database.connection import get_db
from app.schemas.common_area import CommonAreaCreate, CommonAreaUpdate, CommonAreaResponse, CommonAreaList
from app.controllers.common_area_controller import CommonAreaController
from app.middleware.auth_middleware import get_current_user, require_permission

router = APIRouter(prefix="/api/common-areas", tags=["Áreas Comuns"])


@router.post("", response_model=CommonAreaResponse, status_code=201, summary="Criar Área Comum")
async def create_common_area(
    area_data: CommonAreaCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("common_area:create"))
):
    """Cria uma nova área comum."""
    return CommonAreaController.create_common_area(db, area_data, request, current_user["id"])


@router.get("", response_model=CommonAreaList, summary="Listar Áreas Comuns")
async def get_common_areas(
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    condo_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Lista áreas comuns com paginação."""
    skip = (page - 1) * size
    return CommonAreaController.get_common_areas(db, skip, size, condo_id)






