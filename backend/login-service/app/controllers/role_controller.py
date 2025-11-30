"""Controller de funções/roles."""
from sqlalchemy.orm import Session
from fastapi import Request
from app.models import Role, Permission
from app.models.role_permission import RolePermission
from app.schemas.role import RoleCreate, RoleUpdate, RoleResponse, RoleList
from app.utils.exceptions import NotFoundError, ConflictError
from app.utils.audit import create_audit_log
from math import ceil


class RoleController:
    """Controller para operações com funções."""
    
    @staticmethod
    def create_role(db: Session, role_data: RoleCreate, request: Request, current_user_id: int) -> RoleResponse:
        """Cria uma nova função."""
        # Verifica se função já existe
        existing_role = db.query(Role).filter(Role.name == role_data.name).first()
        if existing_role:
            raise ConflictError("Função já existe")
        
        role = Role(
            name=role_data.name,
            description=role_data.description
        )
        
        db.add(role)
        db.commit()
        db.refresh(role)
        
        # Associa permissões ao role se fornecidas
        if role_data.permission_ids:
            for permission_id in role_data.permission_ids:
                permission = db.query(Permission).filter(Permission.id == permission_id).first()
                if permission:
                    role_permission = RolePermission(role_id=role.id, permission_id=permission_id)
                    db.add(role_permission)
            db.commit()
        
        # Log de auditoria
        create_audit_log(
            db=db,
            action="role_created",
            user_id=current_user_id,
            resource_type="role",
            resource_id=role.id,
            request=request
        )
        
        return RoleResponse.model_validate(role)
    
    @staticmethod
    def get_role(db: Session, role_id: int) -> RoleResponse:
        """Obtém uma função por ID."""
        role = db.query(Role).filter(Role.id == role_id).first()
        if not role:
            raise NotFoundError("Função não encontrada")
        
        # Retorna o role básico - as permissões serão buscadas separadamente se necessário
        return RoleResponse.model_validate(role)
    
    @staticmethod
    def get_roles(db: Session, skip: int = 0, limit: int = 10) -> RoleList:
        """Lista funções com paginação."""
        total = db.query(Role).count()
        roles = db.query(Role).offset(skip).limit(limit).all()
        
        return RoleList(
            items=[RoleResponse.model_validate(role) for role in roles],
            total=total,
            page=skip // limit + 1 if limit > 0 else 1,
            size=limit,
            pages=ceil(total / limit) if limit > 0 else 1
        )
    
    @staticmethod
    def update_role(
        db: Session,
        role_id: int,
        role_data: RoleUpdate,
        request: Request,
        current_user_id: int
    ) -> RoleResponse:
        """Atualiza uma função."""
        role = db.query(Role).filter(Role.id == role_id).first()
        if not role:
            raise NotFoundError("Função não encontrada")
        
        update_data = role_data.dict(exclude_unset=True)
        permission_ids = update_data.pop("permission_ids", None)
        
        if "name" in update_data:
            # Verifica se nome já existe
            existing_role = db.query(Role).filter(
                Role.name == update_data["name"],
                Role.id != role_id
            ).first()
            if existing_role:
                raise ConflictError("Nome de função já existe")
        
        for key, value in update_data.items():
            setattr(role, key, value)
        
        # Atualiza permissões se fornecidas
        if permission_ids is not None:
            # Remove permissões antigas
            db.query(RolePermission).filter(RolePermission.role_id == role_id).delete()
            # Adiciona novas permissões
            for permission_id in permission_ids:
                permission = db.query(Permission).filter(Permission.id == permission_id).first()
                if permission:
                    role_permission = RolePermission(role_id=role.id, permission_id=permission_id)
                    db.add(role_permission)
        
        db.commit()
        db.refresh(role)
        
        # Log de auditoria
        create_audit_log(
            db=db,
            action="role_updated",
            user_id=current_user_id,
            resource_type="role",
            resource_id=role.id,
            request=request,
            details=update_data
        )
        
        return RoleResponse.model_validate(role)
    
    @staticmethod
    def delete_role(db: Session, role_id: int, request: Request, current_user_id: int) -> dict:
        """Deleta uma função."""
        role = db.query(Role).filter(Role.id == role_id).first()
        if not role:
            raise NotFoundError("Função não encontrada")
        
        db.delete(role)
        db.commit()
        
        # Log de auditoria
        create_audit_log(
            db=db,
            action="role_deleted",
            user_id=current_user_id,
            resource_type="role",
            resource_id=role_id,
            request=request
        )
        
        return {"message": "Função deletada com sucesso"}

