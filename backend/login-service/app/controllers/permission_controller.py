"""Controller de permissões."""
from sqlalchemy.orm import Session
from fastapi import Request
from app.models import Permission
from app.schemas.permission import PermissionCreate, PermissionResponse, PermissionList
from app.utils.exceptions import NotFoundError, ConflictError
from app.utils.audit import create_audit_log
from math import ceil


class PermissionController:
    """Controller para operações com permissões."""
    
    @staticmethod
    def create_permission(
        db: Session,
        permission_data: PermissionCreate,
        request: Request,
        current_user_id: int
    ) -> PermissionResponse:
        """Cria uma nova permissão."""
        # Verifica se permissão já existe
        existing_permission = db.query(Permission).filter(
            Permission.name == permission_data.name
        ).first()
        if existing_permission:
            raise ConflictError("Permissão já existe")
        
        permission = Permission(
            name=permission_data.name,
            resource=permission_data.resource,
            action=permission_data.action,
            description=permission_data.description
        )
        
        db.add(permission)
        db.commit()
        db.refresh(permission)
        
        # Log de auditoria
        create_audit_log(
            db=db,
            action="permission_created",
            user_id=current_user_id,
            resource_type="permission",
            resource_id=permission.id,
            request=request
        )
        
        return PermissionResponse.model_validate(permission)
    
    @staticmethod
    def get_permission(db: Session, permission_id: int) -> PermissionResponse:
        """Obtém uma permissão por ID."""
        permission = db.query(Permission).filter(Permission.id == permission_id).first()
        if not permission:
            raise NotFoundError("Permissão não encontrada")
        return PermissionResponse.model_validate(permission)
    
    @staticmethod
    def get_permissions(db: Session, skip: int = 0, limit: int = 10) -> PermissionList:
        """Lista permissões com paginação."""
        total = db.query(Permission).count()
        permissions = db.query(Permission).offset(skip).limit(limit).all()
        
        return PermissionList(
            items=[PermissionResponse.model_validate(permission) for permission in permissions],
            total=total,
            page=skip // limit + 1 if limit > 0 else 1,
            size=limit,
            pages=ceil(total / limit) if limit > 0 else 1
        )
    
    @staticmethod
    def delete_permission(
        db: Session,
        permission_id: int,
        request: Request,
        current_user_id: int
    ) -> dict:
        """Deleta uma permissão."""
        permission = db.query(Permission).filter(Permission.id == permission_id).first()
        if not permission:
            raise NotFoundError("Permissão não encontrada")
        
        db.delete(permission)
        db.commit()
        
        # Log de auditoria
        create_audit_log(
            db=db,
            action="permission_deleted",
            user_id=current_user_id,
            resource_type="permission",
            resource_id=permission_id,
            request=request
        )
        
        return {"message": "Permissão deletada com sucesso"}

