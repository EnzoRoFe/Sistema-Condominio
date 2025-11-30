"""Controller de grupos."""
from sqlalchemy.orm import Session
from typing import Optional
from fastapi import Request
from app.models import Group, Role
from app.models.group_role import GroupRole
from app.schemas.group import GroupCreate, GroupUpdate, GroupResponse, GroupList
from app.utils.exceptions import NotFoundError, ConflictError
from app.utils.audit import create_audit_log
from math import ceil


class GroupController:
    """Controller para operações com grupos."""
    
    @staticmethod
    def create_group(db: Session, group_data: GroupCreate, request: Request, current_user_id: int) -> GroupResponse:
        """Cria um novo grupo."""
        # Verifica se grupo já existe no condomínio
        existing_group = db.query(Group).filter(
            Group.name == group_data.name,
            Group.condo_id == group_data.condo_id
        ).first()
        if existing_group:
            raise ConflictError("Grupo já existe neste condomínio")
        
        group = Group(
            name=group_data.name,
            description=group_data.description,
            condo_id=group_data.condo_id
        )
        
        db.add(group)
        db.commit()
        db.refresh(group)
        
        # Associa roles ao grupo se fornecidas
        if group_data.role_ids:
            for role_id in group_data.role_ids:
                # Verifica se a role existe
                role = db.query(Role).filter(Role.id == role_id).first()
                if role:
                    group_role = GroupRole(group_id=group.id, role_id=role_id)
                    db.add(group_role)
            db.commit()
        
        # Log de auditoria
        create_audit_log(
            db=db,
            action="group_created",
            user_id=current_user_id,
            resource_type="group",
            resource_id=group.id,
            request=request
        )
        
        return GroupResponse.model_validate(group)
    
    @staticmethod
    def get_group(db: Session, group_id: int) -> GroupResponse:
        """Obtém um grupo por ID."""
        group = db.query(Group).filter(Group.id == group_id).first()
        if not group:
            raise NotFoundError("Grupo não encontrado")
        return GroupResponse.model_validate(group)
    
    @staticmethod
    def get_groups(
        db: Session,
        skip: int = 0,
        limit: int = 10,
        condo_id: Optional[int] = None
    ) -> GroupList:
        """Lista grupos com paginação."""
        query = db.query(Group)
        
        if condo_id is not None:
            query = query.filter(Group.condo_id == condo_id)
        
        total = query.count()
        groups = query.offset(skip).limit(limit).all()
        
        return GroupList(
            items=[GroupResponse.model_validate(group) for group in groups],
            total=total,
            page=skip // limit + 1 if limit > 0 else 1,
            size=limit,
            pages=ceil(total / limit) if limit > 0 else 1
        )
    
    @staticmethod
    def update_group(
        db: Session,
        group_id: int,
        group_data: GroupUpdate,
        request: Request,
        current_user_id: int
    ) -> GroupResponse:
        """Atualiza um grupo."""
        group = db.query(Group).filter(Group.id == group_id).first()
        if not group:
            raise NotFoundError("Grupo não encontrado")
        
        update_data = group_data.dict(exclude_unset=True)
        role_ids = update_data.pop("role_ids", None)
        
        if "name" in update_data:
            # Verifica se nome já existe no condomínio
            existing_group = db.query(Group).filter(
                Group.name == update_data["name"],
                Group.condo_id == group.condo_id,
                Group.id != group_id
            ).first()
            if existing_group:
                raise ConflictError("Nome de grupo já existe neste condomínio")
        
        for key, value in update_data.items():
            setattr(group, key, value)
        
        # Atualiza roles se fornecidas
        if role_ids is not None:
            # Remove roles antigas
            db.query(GroupRole).filter(GroupRole.group_id == group_id).delete()
            # Adiciona novas roles
            for role_id in role_ids:
                role = db.query(Role).filter(Role.id == role_id).first()
                if role:
                    group_role = GroupRole(group_id=group.id, role_id=role_id)
                    db.add(group_role)
        
        db.commit()
        db.refresh(group)
        
        # Log de auditoria
        create_audit_log(
            db=db,
            action="group_updated",
            user_id=current_user_id,
            resource_type="group",
            resource_id=group.id,
            request=request,
            details=update_data
        )
        
        return GroupResponse.model_validate(group)
    
    @staticmethod
    def delete_group(db: Session, group_id: int, request: Request, current_user_id: int) -> dict:
        """Deleta um grupo."""
        group = db.query(Group).filter(Group.id == group_id).first()
        if not group:
            raise NotFoundError("Grupo não encontrado")
        
        db.delete(group)
        db.commit()
        
        # Log de auditoria
        create_audit_log(
            db=db,
            action="group_deleted",
            user_id=current_user_id,
            resource_type="group",
            resource_id=group_id,
            request=request
        )
        
        return {"message": "Grupo deletado com sucesso"}

