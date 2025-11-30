"""Rotas de unidades."""
from fastapi import APIRouter, Depends, Request, Query
from sqlalchemy.orm import Session
from typing import Optional
from app.database.connection import get_db
from app.schemas.unit import UnitCreate, UnitUpdate, UnitResponse, UnitList
from app.controllers.unit_controller import UnitController
from app.middleware.auth_middleware import get_current_user, require_permission

router = APIRouter(prefix="/api/units", tags=["Unidades"])


@router.post("", response_model=UnitResponse, status_code=201, summary="Criar Unidade")
async def create_unit(
    unit_data: UnitCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("unit:create"))
):
    """Cria uma nova unidade."""
    return UnitController.create_unit(db, unit_data, request, current_user["id"])


@router.get("", response_model=UnitList, summary="Listar Unidades")
async def get_units(
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    condo_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Lista unidades com paginação."""
    skip = (page - 1) * size
    return UnitController.get_units(db, skip, size, condo_id)


@router.get("/{unit_id}", response_model=UnitResponse, summary="Obter Unidade")
async def get_unit(
    unit_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Obtém uma unidade por ID."""
    return UnitController.get_unit(db, unit_id)


@router.get("/by-condo/{condo_id}", response_model=UnitList, summary="Listar Unidades por Condomínio")
async def get_units_by_condo(
    condo_id: int,
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    """Lista unidades de um condomínio."""
    skip = (page - 1) * size
    return UnitController.get_units(db, skip, size, condo_id)






