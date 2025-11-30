"""Service para gerenciamento de permissões."""
from sqlalchemy.orm import Session
from typing import List
from app.models import User, Group, Role, Permission, UserGroup, GroupRole, RolePermission


class PermissionService:
    """Service para operações com permissões."""
    
    @staticmethod
    def get_user_permissions(db: Session, user_id: int) -> List[str]:
        """Obtém todas as permissões de um usuário."""
        # Busca grupos do usuário
        user_groups = db.query(UserGroup).filter(UserGroup.user_id == user_id).all()
        group_ids = [ug.group_id for ug in user_groups]
        
        if not group_ids:
            return []
        
        # Busca roles dos grupos
        group_roles = db.query(GroupRole).filter(GroupRole.group_id.in_(group_ids)).all()
        role_ids = [gr.role_id for gr in group_roles]
        
        if not role_ids:
            return []
        
        # Busca permissões das roles
        role_permissions = db.query(RolePermission).filter(
            RolePermission.role_id.in_(role_ids)
        ).all()
        permission_ids = [rp.permission_id for rp in role_permissions]
        
        if not permission_ids:
            return []
        
        # Busca nomes das permissões
        permissions = db.query(Permission).filter(Permission.id.in_(permission_ids)).all()
        return [p.name for p in permissions]
    
    @staticmethod
    def check_permission(db: Session, user_id: int, permission: str) -> bool:
        """Verifica se o usuário tem uma permissão específica."""
        user_permissions = PermissionService.get_user_permissions(db, user_id)
        return permission in user_permissions
    
    @staticmethod
    def check_any_permission(db: Session, user_id: int, permissions: List[str]) -> bool:
        """Verifica se o usuário tem pelo menos uma das permissões."""
        user_permissions = PermissionService.get_user_permissions(db, user_id)
        return any(perm in user_permissions for perm in permissions)
    
    @staticmethod
    def check_all_permissions(db: Session, user_id: int, permissions: List[str]) -> bool:
        """Verifica se o usuário tem todas as permissões."""
        user_permissions = PermissionService.get_user_permissions(db, user_id)
        return all(perm in user_permissions for perm in permissions)






