"""Rotas de funções/roles."""
from fastapi import APIRouter, Depends, Request, Query
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.schemas.role import RoleCreate, RoleUpdate, RoleResponse, RoleList
from app.controllers.role_controller import RoleController
from app.middleware.auth_middleware import get_current_active_user
from app.models import User

router = APIRouter(prefix="/api/roles", tags=["Funções"])


@router.post("", response_model=RoleResponse, status_code=201, summary="Criar Função")
async def create_role(
    role_data: RoleCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Cria uma nova função."""
    return RoleController.create_role(db, role_data, request, current_user.id)


@router.get("", response_model=RoleList, summary="Listar Funções")
async def get_roles(
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Lista funções com paginação."""
    from app.models.role_permission import RolePermission
    from app.schemas.permission import PermissionResponse
    
    skip = (page - 1) * size
    role_list = RoleController.get_roles(db, skip, size)
    
    # Adiciona permissões para cada role
    updated_items = []
    for role_item in role_list.items:
        role_permissions = db.query(RolePermission).filter(RolePermission.role_id == role_item.id).all()
        permission_ids = [rp.permission_id for rp in role_permissions]
        
        role_dict = role_item.model_dump()
        if permission_ids:
            from app.models import Permission
            permissions = db.query(Permission).filter(Permission.id.in_(permission_ids)).all()
            role_dict["permissions"] = [PermissionResponse.model_validate(perm).model_dump() for perm in permissions]
        else:
            role_dict["permissions"] = []
        
        updated_items.append(RoleResponse.model_validate(role_dict))
    
    role_list.items = updated_items
    return role_list


@router.get("/{role_id}", response_model=RoleResponse, summary="Obter Função")
async def get_role(
    role_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Obtém uma função por ID."""
    from app.models.role_permission import RolePermission
    from app.schemas.permission import PermissionResponse
    
    role = RoleController.get_role(db, role_id)
    
    # Busca permissões do role
    role_permissions = db.query(RolePermission).filter(RolePermission.role_id == role_id).all()
    permission_ids = [rp.permission_id for rp in role_permissions]
    
    if permission_ids:
        from app.models import Permission
        permissions = db.query(Permission).filter(Permission.id.in_(permission_ids)).all()
        # Adiciona permissões ao response
        role_dict = role.model_dump()
        role_dict["permissions"] = [PermissionResponse.model_validate(perm).model_dump() for perm in permissions]
        return role_dict
    
    return role


@router.put("/{role_id}", response_model=RoleResponse, summary="Atualizar Função")
async def update_role(
    role_id: int,
    role_data: RoleUpdate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Atualiza uma função."""
    return RoleController.update_role(db, role_id, role_data, request, current_user.id)


@router.delete("/{role_id}", summary="Deletar Função")
async def delete_role(
    role_id: int,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Deleta uma função."""
    return RoleController.delete_role(db, role_id, request, current_user.id)


@router.get("/{role_id}/history", summary="Histórico da Função")
async def get_role_history(
    role_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Obtém o histórico de alterações de uma função."""
    from app.utils.audit import get_audit_logs
    logs = get_audit_logs(db, resource_type="role", resource_id=role_id)
    return logs




