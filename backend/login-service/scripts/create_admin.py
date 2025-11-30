"""Script para criar usuário administrador inicial."""
import sys
import os

# Adiciona o diretório raiz ao path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.models.user import User
from app.services.password_service import PasswordService
from app.models.group import Group
from app.models.role import Role
from app.models.permission import Permission
from app.models.user_group import UserGroup
from app.models.group_role import GroupRole
from app.models.role_permission import RolePermission


def create_admin_user():
    """Cria usuário administrador inicial."""
    db: Session = next(get_db())
    
    try:
        # Verifica se já existe um usuário admin
        existing_admin = db.query(User).filter(User.username == "admin").first()
        if existing_admin:
            print("❌ Usuário 'admin' já existe!")
            return
        
        # Cria o usuário admin
        password_hash = PasswordService.hash_password("admin123")
        
        admin_user = User(
            username="admin",
            email="admin@condominio.com",
            password_hash=password_hash,
            full_name="Administrador do Sistema",
            is_active=True,
            condo_id=None,  # Admin não precisa estar vinculado a um condomínio
            unit_id=None
        )
        
        db.add(admin_user)
        db.flush()  # Para obter o ID do usuário
        
        print(f"✅ Usuário 'admin' criado com sucesso! (ID: {admin_user.id})")
        
        # Cria função Admin (se não existir)
        admin_role = db.query(Role).filter(Role.name == "Admin").first()
        if not admin_role:
            admin_role = Role(
                name="Admin",
                description="Função de administrador com todas as permissões"
            )
            db.add(admin_role)
            db.flush()
            print(f"✅ Função 'Admin' criada! (ID: {admin_role.id})")
        
        # Cria permissões básicas (se não existirem)
        permissions_data = [
            {"name": "user:read", "resource": "user", "action": "read", "description": "Ler usuários"},
            {"name": "user:create", "resource": "user", "action": "create", "description": "Criar usuários"},
            {"name": "user:update", "resource": "user", "action": "update", "description": "Atualizar usuários"},
            {"name": "user:delete", "resource": "user", "action": "delete", "description": "Deletar usuários"},
            {"name": "group:read", "resource": "group", "action": "read", "description": "Ler grupos"},
            {"name": "group:create", "resource": "group", "action": "create", "description": "Criar grupos"},
            {"name": "group:update", "resource": "group", "action": "update", "description": "Atualizar grupos"},
            {"name": "group:delete", "resource": "group", "action": "delete", "description": "Deletar grupos"},
            {"name": "role:read", "resource": "role", "action": "read", "description": "Ler funções"},
            {"name": "role:create", "resource": "role", "action": "create", "description": "Criar funções"},
            {"name": "role:update", "resource": "role", "action": "update", "description": "Atualizar funções"},
            {"name": "role:delete", "resource": "role", "action": "delete", "description": "Deletar funções"},
            {"name": "permission:read", "resource": "permission", "action": "read", "description": "Ler permissões"},
            {"name": "permission:create", "resource": "permission", "action": "create", "description": "Criar permissões"},
            {"name": "condo:read", "resource": "condo", "action": "read", "description": "Ler condomínios"},
            {"name": "condo:create", "resource": "condo", "action": "create", "description": "Criar condomínios"},
            {"name": "condo:update", "resource": "condo", "action": "update", "description": "Atualizar condomínios"},
            {"name": "condo:delete", "resource": "condo", "action": "delete", "description": "Deletar condomínios"},
            {"name": "unit:read", "resource": "unit", "action": "read", "description": "Ler unidades"},
            {"name": "unit:create", "resource": "unit", "action": "create", "description": "Criar unidades"},
            {"name": "unit:update", "resource": "unit", "action": "update", "description": "Atualizar unidades"},
            {"name": "unit:delete", "resource": "unit", "action": "delete", "description": "Deletar unidades"},
            {"name": "employee:read", "resource": "employee", "action": "read", "description": "Ler funcionários"},
            {"name": "employee:create", "resource": "employee", "action": "create", "description": "Criar funcionários"},
            {"name": "visitor:read", "resource": "visitor", "action": "read", "description": "Ler visitantes"},
            {"name": "visitor:create", "resource": "visitor", "action": "create", "description": "Criar visitantes"},
            {"name": "reservation:read", "resource": "reservation", "action": "read", "description": "Ler reservas"},
            {"name": "reservation:create", "resource": "reservation", "action": "create", "description": "Criar reservas"},
            {"name": "purchase_budget:read", "resource": "purchase_budget", "action": "read", "description": "Ler orçamentos de compras"},
            {"name": "purchase_budget:create", "resource": "purchase_budget", "action": "create", "description": "Criar orçamentos de compras"},
            {"name": "service_budget:read", "resource": "service_budget", "action": "read", "description": "Ler orçamentos de serviços"},
            {"name": "service_budget:create", "resource": "service_budget", "action": "create", "description": "Criar orçamentos de serviços"},
            {"name": "event:read", "resource": "event", "action": "read", "description": "Ler eventos"},
            {"name": "event:create", "resource": "event", "action": "create", "description": "Criar eventos"},
            {"name": "meeting:read", "resource": "meeting", "action": "read", "description": "Ler reuniões"},
            {"name": "meeting:create", "resource": "meeting", "action": "create", "description": "Criar reuniões"},
            {"name": "minutes:read", "resource": "minutes", "action": "read", "description": "Ler atas"},
            {"name": "minutes:create", "resource": "minutes", "action": "create", "description": "Criar atas"},
            {"name": "announcement:read", "resource": "announcement", "action": "read", "description": "Ler avisos"},
            {"name": "announcement:create", "resource": "announcement", "action": "create", "description": "Criar avisos"},
            {"name": "patrimony:read", "resource": "patrimony", "action": "read", "description": "Ler patrimônio"},
            {"name": "patrimony:create", "resource": "patrimony", "action": "create", "description": "Criar patrimônio"},
            {"name": "document:read", "resource": "document", "action": "read", "description": "Ler documentos"},
            {"name": "document:create", "resource": "document", "action": "create", "description": "Criar documentos"},
            {"name": "audit:read", "resource": "audit", "action": "read", "description": "Ler logs de auditoria"},
        ]
        
        created_permissions = []
        for perm_data in permissions_data:
            perm = db.query(Permission).filter(Permission.name == perm_data["name"]).first()
            if not perm:
                perm = Permission(**perm_data)
                db.add(perm)
                db.flush()
                created_permissions.append(perm)
        
        if created_permissions:
            print(f"✅ {len(created_permissions)} permissões criadas!")
        
        # Associa função a todas as permissões
        all_permissions = db.query(Permission).all()
        existing_role_perms = db.query(RolePermission).filter(RolePermission.role_id == admin_role.id).all()
        existing_perm_ids = {rp.permission_id for rp in existing_role_perms}
        
        for perm in all_permissions:
            if perm.id not in existing_perm_ids:
                role_perm = RolePermission(
                    role_id=admin_role.id,
                    permission_id=perm.id
                )
                db.add(role_perm)
        
        # IMPORTANTE: Como grupos precisam de condo_id (NOT NULL), 
        # precisamos criar um condomínio primeiro ou usar um condo_id existente.
        # Por enquanto, vamos criar um grupo com condo_id=1 (assumindo que será criado depois)
        # OU criar via API do Condo Service primeiro.
        # 
        # Solução temporária: Criar grupo com condo_id=1 (será criado depois via API)
        # Se condo_id=1 não existir, o admin ainda poderá fazer login, mas sem permissões via grupo.
        # Para ter permissões, precisamos criar o grupo depois que o condomínio for criado.
        
        print("\n⚠️  NOTA: Para que o usuário admin tenha permissões completas,")
        print("   é necessário criar um condomínio primeiro e depois associar")
        print("   o usuário a um grupo com a role Admin.")
        print("   Por enquanto, o usuário pode fazer login, mas sem permissões.")
        
        db.commit()
        
        print("\n" + "="*50)
        print("✅ CONFIGURAÇÃO INICIAL CONCLUÍDA!")
        print("="*50)
        print("\n📋 Credenciais de acesso:")
        print("   Usuário: admin")
        print("   Senha: admin123")
        print("\n⚠️  IMPORTANTE:")
        print("   1. Altere a senha após o primeiro login!")
        print("   2. Crie um condomínio primeiro")
        print("   3. Crie um grupo 'Administradores' vinculado ao condomínio")
        print("   4. Associe o usuário admin ao grupo")
        print("="*50)
        
    except Exception as e:
        db.rollback()
        print(f"❌ Erro ao criar usuário admin: {e}")
        import traceback
        traceback.print_exc()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    create_admin_user()

