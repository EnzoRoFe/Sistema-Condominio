"""Controller de usuários."""
from sqlalchemy.orm import Session
from typing import List, Optional
from fastapi import Request
from app.models import User, Group
from app.models.user_group import UserGroup
from app.schemas.user import UserCreate, UserUpdate, UserResponse, UserList
from app.services.password_service import PasswordService
from app.utils.exceptions import NotFoundError, ConflictError
from app.utils.audit import create_audit_log
from math import ceil


class UserController:
    """Controller para operações com usuários."""
    
    @staticmethod
    def create_user(db: Session, user_data: UserCreate, request: Request, current_user_id: int) -> UserResponse:
        """Cria um novo usuário."""
        # Verifica se username já existe
        existing_user = db.query(User).filter(User.username == user_data.username).first()
        if existing_user:
            raise ConflictError("Username já existe")
        
        # Verifica se email já existe
        existing_email = db.query(User).filter(User.email == user_data.email).first()
        if existing_email:
            raise ConflictError("Email já existe")
        
        # Cria hash da senha
        password_hash = PasswordService.hash_password(user_data.password)
        
        # Cria usuário
        user = User(
            username=user_data.username,
            email=user_data.email,
            password_hash=password_hash,
            full_name=user_data.full_name,
            phone=user_data.phone,
            condo_id=user_data.condo_id,
            unit_id=user_data.unit_id,
            is_active=user_data.is_active
        )
        
        db.add(user)
        db.commit()
        db.refresh(user)
        
        # Associa usuário a grupo se fornecido
        if user_data.group_id:
            # Verifica se o grupo existe
            group = db.query(Group).filter(Group.id == user_data.group_id).first()
            if group:
                user_group = UserGroup(user_id=user.id, group_id=user_data.group_id)
                db.add(user_group)
                db.commit()
        
        # Log de auditoria
        create_audit_log(
            db=db,
            action="user_created",
            user_id=current_user_id,
            resource_type="user",
            resource_id=user.id,
            request=request
        )
        
        return UserResponse.model_validate(user)
    
    @staticmethod
    def get_user(db: Session, user_id: int) -> UserResponse:
        """Obtém um usuário por ID."""
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            raise NotFoundError("Usuário não encontrado")
        return UserResponse.model_validate(user)
    
    @staticmethod
    def get_users(
        db: Session,
        skip: int = 0,
        limit: int = 10,
        condo_id: Optional[int] = None,
        is_active: Optional[bool] = None
    ) -> UserList:
        """Lista usuários com paginação."""
        query = db.query(User)
        
        if condo_id is not None:
            query = query.filter(User.condo_id == condo_id)
        
        if is_active is not None:
            query = query.filter(User.is_active == is_active)
        
        total = query.count()
        users = query.offset(skip).limit(limit).all()
        
        return UserList(
            items=[UserResponse.model_validate(user) for user in users],
            total=total,
            page=skip // limit + 1 if limit > 0 else 1,
            size=limit,
            pages=ceil(total / limit) if limit > 0 else 1
        )
    
    @staticmethod
    def update_user(
        db: Session,
        user_id: int,
        user_data: UserUpdate,
        request: Request,
        current_user_id: int
    ) -> UserResponse:
        """Atualiza um usuário."""
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            raise NotFoundError("Usuário não encontrado")
        
        # Atualiza campos
        update_data = user_data.dict(exclude_unset=True)
        
        if "password" in update_data:
            update_data["password_hash"] = PasswordService.hash_password(update_data.pop("password"))
        
        if "email" in update_data:
            # Verifica se email já existe em outro usuário
            existing_email = db.query(User).filter(
                User.email == update_data["email"],
                User.id != user_id
            ).first()
            if existing_email:
                raise ConflictError("Email já existe")
        
        for key, value in update_data.items():
            setattr(user, key, value)
        
        db.commit()
        db.refresh(user)
        
        # Log de auditoria
        create_audit_log(
            db=db,
            action="user_updated",
            user_id=current_user_id,
            resource_type="user",
            resource_id=user.id,
            request=request,
            details=update_data
        )
        
        return UserResponse.model_validate(user)
    
    @staticmethod
    def delete_user(db: Session, user_id: int, request: Request, current_user_id: int) -> dict:
        """Deleta um usuário."""
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            raise NotFoundError("Usuário não encontrado")
        
        db.delete(user)
        db.commit()
        
        # Log de auditoria
        create_audit_log(
            db=db,
            action="user_deleted",
            user_id=current_user_id,
            resource_type="user",
            resource_id=user_id,
            request=request
        )
        
        return {"message": "Usuário deletado com sucesso"}
    
    @staticmethod
    def get_user_permissions(db: Session, user_id: int) -> List[str]:
        """Obtém permissões de um usuário."""
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            raise NotFoundError("Usuário não encontrado")
        
        from app.services.permission_service import PermissionService
        return PermissionService.get_user_permissions(db, user_id)

