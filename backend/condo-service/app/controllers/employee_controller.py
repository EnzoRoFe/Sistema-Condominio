"""Controller de funcionários."""
from sqlalchemy.orm import Session
from typing import Optional
from fastapi import Request
from app.models import Employee, EmployeeHistory
from app.schemas.employee import EmployeeCreate, EmployeeUpdate, EmployeeResponse, EmployeeList, EmployeeHistoryResponse
from app.utils.exceptions import NotFoundError
from app.utils.audit import create_audit_log
from math import ceil
import json


class EmployeeController:
    """Controller para operações com funcionários."""
    
    @staticmethod
    def create_employee(db: Session, employee_data: EmployeeCreate, request: Request, current_user_id: int) -> EmployeeResponse:
        """Cria um novo funcionário."""
        employee = Employee(**employee_data.dict())
        db.add(employee)
        db.commit()
        db.refresh(employee)
        
        # Cria histórico
        history = EmployeeHistory(
            employee_id=employee.id,
            action="hired",
            changed_by=current_user_id,
            details=json.dumps({"hire_date": str(employee.hire_date)})
        )
        db.add(history)
        db.commit()
        
        create_audit_log(
            db=db,
            action="employee_created",
            resource_type="employee",
            resource_id=employee.id,
            user_id=current_user_id,
            request=request
        )
        
        return EmployeeResponse.model_validate(employee)
    
    @staticmethod
    def get_employee(db: Session, employee_id: int) -> EmployeeResponse:
        """Obtém um funcionário por ID."""
        from app.models import Condo
        
        employee = db.query(Employee).filter(Employee.id == employee_id).first()
        if not employee:
            raise NotFoundError("Funcionário não encontrado")
        
        # Busca nome do condomínio
        condo = db.query(Condo).filter(Condo.id == employee.condo_id).first()
        
        # Cria dicionário com os dados do employee
        employee_data = EmployeeResponse.model_validate(employee).model_dump()
        employee_data["condo_name"] = condo.name if condo else None
        
        return EmployeeResponse.model_validate(employee_data)
    
    @staticmethod
    def get_employees(
        db: Session,
        skip: int = 0,
        limit: int = 10,
        condo_id: Optional[int] = None,
        is_active: Optional[bool] = None
    ) -> EmployeeList:
        """Lista funcionários com paginação."""
        from app.models import Condo
        
        query = db.query(Employee)
        
        if condo_id is not None:
            query = query.filter(Employee.condo_id == condo_id)
        
        if is_active is not None:
            query = query.filter(Employee.is_active == is_active)
        
        total = query.count()
        employees = query.offset(skip).limit(limit).all()
        
        # Busca nomes dos condomínios
        condo_ids = [emp.condo_id for emp in employees]
        condos = {c.id: c.name for c in db.query(Condo).filter(Condo.id.in_(condo_ids)).all()}
        
        items = []
        for emp in employees:
            emp_data = EmployeeResponse.model_validate(emp).model_dump()
            emp_data["condo_name"] = condos.get(emp.condo_id)
            items.append(EmployeeResponse.model_validate(emp_data))
        
        return EmployeeList(
            items=items,
            total=total,
            page=skip // limit + 1 if limit > 0 else 1,
            size=limit,
            pages=ceil(total / limit) if limit > 0 else 1
        )
    
    @staticmethod
    def update_employee(
        db: Session,
        employee_id: int,
        employee_data: EmployeeUpdate,
        request: Request,
        current_user_id: int
    ) -> EmployeeResponse:
        """Atualiza um funcionário."""
        employee = db.query(Employee).filter(Employee.id == employee_id).first()
        if not employee:
            raise NotFoundError("Funcionário não encontrado")
        
        old_data = {
            "role": employee.role,
            "salary": str(employee.salary) if employee.salary else None,
            "is_active": employee.is_active
        }
        
        update_data = employee_data.dict(exclude_unset=True)
        
        # Detecta mudanças para histórico
        action = "updated"
        history_details = {}
        
        if "role" in update_data and update_data["role"] != old_data["role"]:
            action = "promoted"
            history_details = {
                "field_name": "role",
                "old_value": old_data["role"],
                "new_value": update_data["role"]
            }
        elif "is_active" in update_data:
            if update_data["is_active"] != old_data["is_active"]:
                action = "activated" if update_data["is_active"] else "deactivated"
                history_details = {
                    "field_name": "is_active",
                    "old_value": "Ativo" if old_data["is_active"] else "Inativo",
                    "new_value": "Ativo" if update_data["is_active"] else "Inativo"
                }
        elif "salary" in update_data:
            action = "salary_change"
            history_details = {
                "field_name": "salary",
                "old_value": old_data["salary"],
                "new_value": str(update_data["salary"]) if update_data["salary"] else None
            }
        else:
            # Outras atualizações cadastrais
            history_details = update_data.copy()
        
        for key, value in update_data.items():
            setattr(employee, key, value)
        
        db.commit()
        db.refresh(employee)
        
        # Cria histórico
        history = EmployeeHistory(
            employee_id=employee.id,
            action=action,
            changed_by=current_user_id,
            details=json.dumps(history_details)
        )
        db.add(history)
        db.commit()
        
        create_audit_log(
            db=db,
            action="employee_updated",
            resource_type="employee",
            resource_id=employee.id,
            user_id=current_user_id,
            request=request,
            details=update_data
        )
        
        return EmployeeResponse.model_validate(employee)
    
    @staticmethod
    def get_employee_history(db: Session, employee_id: int) -> list[dict]:
        """Obtém histórico de um funcionário."""
        employee = db.query(Employee).filter(Employee.id == employee_id).first()
        if not employee:
            raise NotFoundError("Funcionário não encontrado")
        
        history = db.query(EmployeeHistory).filter(
            EmployeeHistory.employee_id == employee_id
        ).order_by(EmployeeHistory.created_at.desc()).all()
        
        # Formata o histórico para incluir informações adicionais
        result = []
        for h in history:
            history_dict = EmployeeHistoryResponse.model_validate(h).model_dump()
            
            # Parse dos detalhes para extrair informações
            details_dict = {}
            if h.details:
                try:
                    details_dict = json.loads(h.details)
                except:
                    details_dict = {"details": h.details}
            
            # Adiciona informações formatadas
            history_dict["field_name"] = details_dict.get("field_name")
            history_dict["old_value"] = details_dict.get("old_value")
            history_dict["new_value"] = details_dict.get("new_value")
            history_dict["changed_by_name"] = None  # Será preenchido pelo frontend se necessário
            
            result.append(history_dict)
        
        return result




