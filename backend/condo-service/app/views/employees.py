"""Rotas de funcionários."""
from fastapi import APIRouter, Depends, Query, Request
from sqlalchemy.orm import Session
from typing import Optional
from app.database.connection import get_db
from app.schemas.employee import EmployeeCreate, EmployeeUpdate, EmployeeResponse, EmployeeList
from app.controllers.employee_controller import EmployeeController
from app.middleware.auth_middleware import get_current_user, require_permission

router = APIRouter(prefix="/api/employees", tags=["Funcionários"])


@router.post("", response_model=EmployeeResponse, status_code=201)
async def create_employee(
    employee_data: EmployeeCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("employee:create"))
):
    return EmployeeController.create_employee(db, employee_data, request, current_user["id"])


@router.get("", response_model=EmployeeList)
async def get_employees(
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    condo_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    skip = (page - 1) * size
    return EmployeeController.get_employees(db, skip, size, condo_id, None)


@router.get("/{employee_id}", response_model=EmployeeResponse)
async def get_employee(
    employee_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    return EmployeeController.get_employee(db, employee_id)


@router.put("/{employee_id}", response_model=EmployeeResponse)
async def update_employee(
    employee_id: int,
    employee_data: EmployeeUpdate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_permission("employee:update"))
):
    return EmployeeController.update_employee(db, employee_id, employee_data, request, current_user["id"])


@router.get("/{employee_id}/history")
async def get_employee_history(
    employee_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    return EmployeeController.get_employee_history(db, employee_id)

