"""Rotas de permissões."""
from fastapi import APIRouter, Depends, Request, Query
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.schemas.permission import PermissionCreate, PermissionResponse, PermissionList
from app.controllers.permission_controller import PermissionController
from app.middleware.auth_middleware import get_current_active_user
from app.models import User

router = APIRouter(prefix="/api/permissions", tags=["Permissões"])


@router.post("", response_model=PermissionResponse, status_code=201, summary="Criar Permissão")
async def create_permission(
    permission_data: PermissionCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Cria uma nova permissão."""
    return PermissionController.create_permission(db, permission_data, request, current_user.id)


@router.get("", response_model=PermissionList, summary="Listar Permissões")
async def get_permissions(
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Lista permissões com paginação."""
    skip = (page - 1) * size
    return PermissionController.get_permissions(db, skip, size)


@router.get("/{permission_id}", response_model=PermissionResponse, summary="Obter Permissão")
async def get_permission(
    permission_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Obtém uma permissão por ID."""
    return PermissionController.get_permission(db, permission_id)


@router.delete("/{permission_id}", summary="Deletar Permissão")
async def delete_permission(
    permission_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Deleta uma permissão."""
    return PermissionController.delete_permission(db, permission_id, request, current_user.id)


@router.get("/group-role", summary="Listar Permissões por Grupo e Função")
async def get_permissions_by_group_role(
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Lista permissões agrupadas por grupo e função."""
    from app.models import Group, Role
    from app.models.group_role import GroupRole
    from app.models.role_permission import RolePermission
    from math import ceil
    
    # Busca todas as combinações de Group-Role
    group_roles = db.query(GroupRole).all()
    
    result = []
    for gr in group_roles:
        group = db.query(Group).filter(Group.id == gr.group_id).first()
        role = db.query(Role).filter(Role.id == gr.role_id).first()
        
        if not group or not role:
            continue
        
        # Busca permissões da role
        role_permissions = db.query(RolePermission).filter(RolePermission.role_id == role.id).all()
        permission_ids = [rp.permission_id for rp in role_permissions]
        
        if permission_ids:
            from app.models import Permission
            permissions = db.query(Permission).filter(Permission.id.in_(permission_ids)).all()
            
            # Verifica quais ações estão disponíveis
            can_read = any(p.action in ['read', 'view'] for p in permissions)
            can_create = any(p.action == 'create' for p in permissions)
            can_update = any(p.action == 'update' for p in permissions)
            can_delete = any(p.action == 'delete' for p in permissions)
            
            result.append({
                "id": len(result) + 1,  # ID sequencial para a visualização
                "group_id": group.id,
                "group_name": group.name,
                "role_id": role.id,
                "role_name": role.name,
                "can_read": can_read,
                "can_create": can_create,
                "can_update": can_update,
                "can_delete": can_delete,
            })
    
    # Paginação
    total = len(result)
    start = (page - 1) * size
    end = start + size
    paginated_result = result[start:end]
    
    return {
        "items": paginated_result,
        "total": total,
        "page": page,
        "size": size,
        "pages": ceil(total / size) if size > 0 else 1
    }


@router.get("/group-role/history", summary="Histórico de Permissões")
async def get_permissions_history(
    group_id: int = Query(None),
    role_id: int = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Obtém o histórico de alterações de permissões."""
    from app.utils.audit import get_audit_logs
    
    # Busca logs relacionados a grupos, roles e permissões
    logs = []
    
    if group_id:
        group_logs = get_audit_logs(db, resource_type="group", resource_id=group_id)
        logs.extend(group_logs)
    
    if role_id:
        role_logs = get_audit_logs(db, resource_type="role", resource_id=role_id)
        logs.extend(role_logs)
    
    # Filtra logs relacionados a permissões
    permission_logs = get_audit_logs(db, resource_type="permission")
    logs.extend(permission_logs)
    
    # Remove duplicatas e ordena por data
    seen = set()
    unique_logs = []
    for log in logs:
        log_id = log.get("id")
        if log_id and log_id not in seen:
            seen.add(log_id)
            unique_logs.append(log)
    
    unique_logs.sort(key=lambda x: x.get("created_at", ""), reverse=True)
    
    return unique_logs[:100]  # Limita a 100 registros




