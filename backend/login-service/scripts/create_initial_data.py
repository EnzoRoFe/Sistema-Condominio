"""Script para criar dados iniciais em todas as tabelas."""
import sys
import os
from datetime import datetime, date, time, timedelta

# Adiciona o diretório raiz ao path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy.orm import Session
from sqlalchemy import create_engine
from app.database.connection import get_db
from app.models.user import User
from app.models.group import Group
from app.models.role import Role
from app.models.permission import Permission
from app.models.user_group import UserGroup
from app.models.group_role import GroupRole
from app.models.role_permission import RolePermission
from app.services.password_service import PasswordService
import httpx

# URLs de conexão dos bancos
CONDO_DB_URL = os.getenv("CONDO_DB_URL", "postgresql://postgres:postgres@postgres-condo:5432/condo_db")

def get_condo_db():
    """Cria conexão com o banco condo_db."""
    engine = create_engine(CONDO_DB_URL)
    return Session(engine)

def create_condo_direct(db_condo: Session):
    """Cria um condomínio diretamente no banco (bypassando API)."""
    try:
        # Importa o modelo Condo do condo-service
        # Como não temos acesso direto, vamos usar SQL direto ou criar via API sem permissão
        # Por enquanto, vamos tentar criar via API sem autenticação primeiro
        # Se não funcionar, vamos criar diretamente no banco
        from sqlalchemy import text
        
        # Verifica se já existe
        result = db_condo.execute(
            text("SELECT id, name FROM condos WHERE name = :name"),
            {"name": "Condomínio Residencial Primavera"}
        ).first()
        
        if result:
            condo_id = result[0]
            print(f"✅ Condomínio já existe: Condomínio Residencial Primavera (ID: {condo_id})")
            return {"id": condo_id, "name": result[1]}
        
        # Cria o condomínio diretamente
        db_condo.execute(
            text("""
                INSERT INTO condos (name, cnpj, address, address_number, city, state, zip_code, phone, email, is_active, created_at, updated_at)
                VALUES (:name, :cnpj, :address, :address_number, :city, :state, :zip_code, :phone, :email, :is_active, NOW(), NOW())
                RETURNING id
            """),
            {
                "name": "Condomínio Residencial Primavera",
                "cnpj": "12.345.678/0001-90",
                "address": "Rua das Flores, 123",
                "address_number": "123",
                "city": "São Paulo",
                "state": "SP",
                "zip_code": "01234-567",
                "phone": "(11) 3456-7890",
                "email": "contato@primavera.com.br",
                "is_active": True
            }
        )
        condo_id = db_condo.execute(text("SELECT id FROM condos WHERE name = :name"), {"name": "Condomínio Residencial Primavera"}).scalar()
        db_condo.commit()
        
        print(f"✅ Condomínio criado: Condomínio Residencial Primavera (ID: {condo_id})")
        return {"id": condo_id, "name": "Condomínio Residencial Primavera"}
    except Exception as e:
        print(f"❌ Erro ao criar condomínio diretamente: {e}")
        db_condo.rollback()
        import traceback
        traceback.print_exc()
        return None

def get_auth_token():
    """Obtém token de autenticação do admin."""
    try:
        with httpx.Client() as client:
            response = client.post(
                "http://login-service:8000/api/auth/login",
                json={"username": "admin", "password": "admin123"},
                timeout=10.0
            )
            if response.status_code == 200:
                return response.json()["token"]
    except Exception as e:
        print(f"⚠️  Erro ao obter token: {e}")
    return None

def create_condo(token):
    """Cria um condomínio."""
    try:
        with httpx.Client() as client:
            headers = {"Authorization": f"Bearer {token}"}
            data = {
                "name": "Condomínio Residencial Primavera",
                "cnpj": "12.345.678/0001-90",
                "address": "Rua das Flores, 123",
                "address_number": "123",
                "city": "São Paulo",
                "state": "SP",
                "zip_code": "01234-567",
                "phone": "(11) 3456-7890",
                "email": "contato@primavera.com.br"
            }
            response = client.post(
                "http://condo-service:8001/api/condos",
                json=data,
                headers=headers,
                timeout=10.0
            )
            if response.status_code in [200, 201]:
                condo = response.json()
                print(f"✅ Condomínio criado: {condo['name']} (ID: {condo['id']})")
                return condo
            elif response.status_code == 409:
                # Já existe, tenta buscar
                list_response = client.get(
                    "http://condo-service:8001/api/condos",
                    headers=headers,
                    params={"page": 1, "size": 100},
                    timeout=10.0
                )
                if list_response.status_code == 200:
                    condos = list_response.json().get("items", [])
                    existing = next((c for c in condos if c["name"] == data["name"]), None)
                    if existing:
                        print(f"✅ Condomínio já existe: {existing['name']} (ID: {existing['id']})")
                        return existing
            else:
                print(f"❌ Erro ao criar condomínio: Status {response.status_code}")
                print(f"   Resposta: {response.text}")
    except Exception as e:
        print(f"❌ Erro ao criar condomínio: {e}")
        import traceback
        traceback.print_exc()
    return None

def create_role(db: Session):
    """Cria uma função."""
    try:
        # Verifica se já existe
        existing = db.query(Role).filter(Role.name == "Síndico").first()
        if existing:
            print(f"✅ Função já existe: {existing.name} (ID: {existing.id})")
            return existing
        
        role = Role(
            name="Síndico",
            description="Função de síndico com permissões administrativas"
        )
        db.add(role)
        db.flush()
        
        # Associa todas as permissões à função
        all_permissions = db.query(Permission).all()
        for perm in all_permissions:
            role_perm = RolePermission(
                role_id=role.id,
                permission_id=perm.id
            )
            db.add(role_perm)
        
        db.commit()
        db.refresh(role)
        print(f"✅ Função criada: {role.name} (ID: {role.id}) com {len(all_permissions)} permissões")
        return role
    except Exception as e:
        print(f"❌ Erro ao criar função: {e}")
        db.rollback()
        return None

def create_group(db: Session, condo_id: int, role_id: int):
    """Cria um grupo."""
    try:
        # Verifica se já existe
        existing = db.query(Group).filter(Group.name == "Administradores", Group.condo_id == condo_id).first()
        if existing:
            print(f"✅ Grupo já existe: {existing.name} (ID: {existing.id})")
            # Associa função se não estiver associada
            existing_gr = db.query(GroupRole).filter(
                GroupRole.group_id == existing.id,
                GroupRole.role_id == role_id
            ).first()
            if not existing_gr:
                gr = GroupRole(group_id=existing.id, role_id=role_id)
                db.add(gr)
                db.commit()
            return existing
        
        group = Group(
            name="Administradores",
            description="Grupo de administradores do condomínio",
            condo_id=condo_id
        )
        db.add(group)
        db.flush()
        
        # Associa função ao grupo
        group_role = GroupRole(
            group_id=group.id,
            role_id=role_id
        )
        db.add(group_role)
        
        db.commit()
        db.refresh(group)
        print(f"✅ Grupo criado: {group.name} (ID: {group.id})")
        return group
    except Exception as e:
        print(f"❌ Erro ao criar grupo: {e}")
        db.rollback()
        return None

def create_user(db: Session, condo_id: int, group_id: int):
    """Cria um usuário."""
    try:
        # Verifica se já existe
        existing = db.query(User).filter(User.username == "sindico").first()
        if existing:
            print(f"✅ Usuário já existe: {existing.username} (ID: {existing.id})")
            return existing
        
        password_hash = PasswordService.hash_password("sindico123")
        user = User(
            username="sindico",
            email="sindico@primavera.com.br",
            password_hash=password_hash,
            full_name="João Silva",
            phone="(11) 98765-4321",
            condo_id=condo_id,
            unit_id=None,
            is_active=True
        )
        db.add(user)
        db.flush()
        
        # Associa usuário ao grupo
        user_group = UserGroup(
            user_id=user.id,
            group_id=group_id
        )
        db.add(user_group)
        
        db.commit()
        db.refresh(user)
        print(f"✅ Usuário criado: {user.username} (ID: {user.id})")
        return user
    except Exception as e:
        print(f"❌ Erro ao criar usuário: {e}")
        db.rollback()
        return None

def create_unit(token, condo_id: int, user_id: int):
    """Cria uma unidade."""
    try:
        with httpx.Client() as client:
            headers = {"Authorization": f"Bearer {token}"}
            data = {
                "condo_id": condo_id,
                "block": "A",
                "number": "101",
                "type": "apartment",
                "area": 85.50,
                "user_id": user_id,
                "status": "ocupada"
            }
            response = client.post(
                "http://unit-service:8002/api/units",
                json=data,
                headers=headers,
                timeout=10.0
            )
            if response.status_code in [200, 201]:
                unit = response.json()
                print(f"✅ Unidade criada: Bloco {unit.get('block', 'N/A')} - {unit['number']} (ID: {unit['id']})")
                return unit
            elif response.status_code == 409:
                # Já existe, tenta buscar
                list_response = client.get(
                    f"http://unit-service:8002/api/units/by-condo/{condo_id}",
                    headers=headers,
                    params={"page": 1, "size": 100},
                    timeout=10.0
                )
                if list_response.status_code == 200:
                    units = list_response.json().get("items", [])
                    existing = next((u for u in units if u.get("block") == "A" and u["number"] == "101"), None)
                    if existing:
                        print(f"✅ Unidade já existe: Bloco {existing.get('block', 'N/A')} - {existing['number']} (ID: {existing['id']})")
                        return existing
    except Exception as e:
        print(f"❌ Erro ao criar unidade: {e}")
    return None

def create_employee(token, condo_id: int):
    """Cria um funcionário."""
    try:
        with httpx.Client() as client:
            headers = {"Authorization": f"Bearer {token}"}
            data = {
                "condo_id": condo_id,
                "name": "Carlos Santos",
                "cpf": "123.456.789-00",
                "rg": "12.345.678-9",
                "role": "porteiro",
                "phone": "(11) 91234-5678",
                "email": "carlos@primavera.com.br",
                "hire_date": "2024-01-15",
                "salary": 2500.00
            }
            response = client.post(
                "http://condo-service:8001/api/employees",
                json=data,
                headers=headers,
                timeout=10.0
            )
            if response.status_code in [200, 201]:
                employee = response.json()
                print(f"✅ Funcionário criado: {employee['name']} (ID: {employee['id']})")
                return employee
    except Exception as e:
        print(f"❌ Erro ao criar funcionário: {e}")
    return None

def create_common_area(token, condo_id: int):
    """Cria uma área comum."""
    try:
        with httpx.Client() as client:
            headers = {"Authorization": f"Bearer {token}"}
            data = {
                "condo_id": condo_id,
                "name": "Salão de Festas",
                "description": "Salão de festas com capacidade para 100 pessoas",
                "capacity": 100,
                "is_active": True
            }
            response = client.post(
                "http://unit-service:8002/api/common-areas",
                json=data,
                headers=headers,
                timeout=10.0
            )
            if response.status_code in [200, 201]:
                area = response.json()
                print(f"✅ Área comum criada: {area['name']} (ID: {area['id']})")
                return area
    except Exception as e:
        print(f"❌ Erro ao criar área comum: {e}")
    return None

def create_visitor(token, condo_id: int, unit_id: int):
    """Cria um visitante."""
    try:
        with httpx.Client() as client:
            headers = {"Authorization": f"Bearer {token}"}
            data = {
                "condo_id": condo_id,
                "unit_id": unit_id,
                "visitor_name": "Maria Oliveira",
                "visitor_document": "987.654.321-00",
                "visitor_phone": "(11) 99876-5432",
                "notes": "Visita agendada"
            }
            response = client.post(
                "http://condo-service:8001/api/visitors",
                json=data,
                headers=headers,
                timeout=10.0
            )
            if response.status_code in [200, 201]:
                visitor = response.json()
                print(f"✅ Visitante criado: {visitor['visitor_name']} (ID: {visitor['id']})")
                return visitor
    except Exception as e:
        print(f"❌ Erro ao criar visitante: {e}")
    return None

def create_reservation(token, common_area_id: int, unit_id: int):
    """Cria uma reserva."""
    try:
        with httpx.Client() as client:
            headers = {"Authorization": f"Bearer {token}"}
            tomorrow = (date.today() + timedelta(days=1)).isoformat()
            data = {
                "common_area_id": common_area_id,
                "unit_id": unit_id,
                "reservation_date": tomorrow,
                "start_time": "14:00:00",
                "end_time": "18:00:00",
                "notes": "Festa de aniversário"
            }
            response = client.post(
                "http://unit-service:8002/api/reservations",
                json=data,
                headers=headers,
                timeout=10.0
            )
            if response.status_code in [200, 201]:
                reservation = response.json()
                print(f"✅ Reserva criada: ID {reservation['id']}")
                return reservation
    except Exception as e:
        print(f"❌ Erro ao criar reserva: {e}")
    return None

def create_provider(token, condo_id: int):
    """Cria um prestador."""
    try:
        with httpx.Client() as client:
            headers = {"Authorization": f"Bearer {token}"}
            data = {
                "condo_id": condo_id,
                "name": "Limpeza Express Ltda",
                "cnpj_cpf": "98.765.432/0001-10",
                "contact_name": "Roberto Lima",
                "phone": "(11) 3456-7890",
                "email": "contato@limpezaxpress.com.br",
                "address": "Av. Principal, 456",
                "service_type": "limpeza"
            }
            response = client.post(
                "http://unit-service:8002/api/providers",
                json=data,
                headers=headers,
                timeout=10.0
            )
            if response.status_code in [200, 201]:
                provider = response.json()
                print(f"✅ Prestador criado: {provider['name']} (ID: {provider['id']})")
                return provider
    except Exception as e:
        print(f"❌ Erro ao criar prestador: {e}")
    return None

def create_purchase_budget(token, condo_id: int, provider_id: int):
    """Cria um orçamento de compra."""
    try:
        with httpx.Client() as client:
            headers = {"Authorization": f"Bearer {token}"}
            data = {
                "condo_id": condo_id,
                "title": "Material de Limpeza - Janeiro 2025",
                "description": "Orçamento para compra de material de limpeza",
                "provider_id": provider_id,
                "request_date": date.today().isoformat(),
                "items": [
                    {
                        "description": "Detergente",
                        "quantity": 20,
                        "unit_price": 5.50
                    },
                    {
                        "description": "Desinfetante",
                        "quantity": 15,
                        "unit_price": 8.90
                    }
                ]
            }
            response = client.post(
                "http://unit-service:8002/api/purchase-budgets",
                json=data,
                headers=headers,
                timeout=10.0
            )
            if response.status_code in [200, 201]:
                budget = response.json()
                print(f"✅ Orçamento de compra criado: {budget['title']} (ID: {budget['id']})")
                return budget
    except Exception as e:
        print(f"❌ Erro ao criar orçamento de compra: {e}")
    return None

def create_service_budget(token, condo_id: int, provider_id: int):
    """Cria um orçamento de serviço."""
    try:
        with httpx.Client() as client:
            headers = {"Authorization": f"Bearer {token}"}
            data = {
                "condo_id": condo_id,
                "title": "Limpeza Mensal - Janeiro 2025",
                "description": "Orçamento para serviço de limpeza mensal",
                "provider_id": provider_id,
                "request_date": date.today().isoformat(),
                "service_start_date": "2025-01-01",
                "service_end_date": "2025-01-31",
                "items": [
                    {
                        "description": "Limpeza geral",
                        "quantity": 1,
                        "unit_price": 1500.00
                    }
                ]
            }
            response = client.post(
                "http://unit-service:8002/api/service-budgets",
                json=data,
                headers=headers,
                timeout=10.0
            )
            if response.status_code in [200, 201]:
                budget = response.json()
                print(f"✅ Orçamento de serviço criado: {budget['title']} (ID: {budget['id']})")
                return budget
    except Exception as e:
        print(f"❌ Erro ao criar orçamento de serviço: {e}")
    return None

def create_event(token, condo_id: int):
    """Cria um evento."""
    try:
        with httpx.Client() as client:
            headers = {"Authorization": f"Bearer {token}"}
            next_week = (date.today() + timedelta(days=7)).isoformat()
            data = {
                "condo_id": condo_id,
                "title": "Festa de Confraternização",
                "description": "Festa de confraternização de fim de ano",
                "event_date": next_week,
                "event_time": "19:00:00",
                "location": "Salão de Festas",
                "max_participants": 100
            }
            response = client.post(
                "http://condo-service:8001/api/events",
                json=data,
                headers=headers,
                timeout=10.0
            )
            if response.status_code in [200, 201]:
                event = response.json()
                print(f"✅ Evento criado: {event['title']} (ID: {event['id']})")
                return event
    except Exception as e:
        print(f"❌ Erro ao criar evento: {e}")
    return None

def create_meeting(token, condo_id: int, user_id: int):
    """Cria uma reunião."""
    try:
        with httpx.Client() as client:
            headers = {"Authorization": f"Bearer {token}"}
            next_month = (date.today() + timedelta(days=30)).isoformat()
            data = {
                "condo_id": condo_id,
                "title": "Assembleia Geral Ordinária",
                "description": "Reunião para discussão de assuntos gerais",
                "agenda": "1. Prestação de contas\n2. Obras e melhorias\n3. Assuntos gerais",
                "meeting_date": next_month,
                "meeting_time": "19:30:00",
                "location": "Salão de Festas",
                "meeting_type": "ordinary",
                "participants": [user_id] if user_id else []
            }
            response = client.post(
                "http://condo-service:8001/api/meetings",
                json=data,
                headers=headers,
                timeout=10.0
            )
            if response.status_code in [200, 201]:
                meeting = response.json()
                print(f"✅ Reunião criada: {meeting['title']} (ID: {meeting['id']})")
                return meeting
    except Exception as e:
        print(f"❌ Erro ao criar reunião: {e}")
    return None

def create_minutes(token, meeting_id: int):
    """Cria uma ata."""
    try:
        with httpx.Client() as client:
            headers = {"Authorization": f"Bearer {token}"}
            data = {
                "meeting_id": meeting_id,
                "title": "Ata da Assembleia Geral Ordinária",
                "content": "ATA DA ASSEMBLEIA GERAL ORDINÁRIA\n\nRealizada em [data], às [hora], no [local].\n\nPRESENTES:\n- Lista de presentes\n\nPAUTA:\n1. Prestação de contas\n2. Obras e melhorias\n3. Assuntos gerais\n\nDELIBERAÇÕES:\n[texto das deliberações]\n\n[Assinaturas]",
                "status": "draft"
            }
            response = client.post(
                "http://condo-service:8001/api/minutes",
                json=data,
                headers=headers,
                timeout=10.0
            )
            if response.status_code in [200, 201]:
                minutes = response.json()
                print(f"✅ Ata criada: ID {minutes['id']}")
                return minutes
    except Exception as e:
        print(f"❌ Erro ao criar ata: {e}")
    return None

def create_announcement(token, condo_id: int):
    """Cria um aviso."""
    try:
        with httpx.Client() as client:
            headers = {"Authorization": f"Bearer {token}"}
            data = {
                "condo_id": condo_id,
                "title": "Manutenção do Elevador",
                "content": "Informamos que o elevador social passará por manutenção preventiva no dia 15/01/2025, das 8h às 12h. Pedimos a compreensão de todos.",
                "priority": "high",
                "target_audience": "all",
                "expiry_date": (date.today() + timedelta(days=15)).isoformat()
            }
            response = client.post(
                "http://condo-service:8001/api/announcements",
                json=data,
                headers=headers,
                timeout=10.0
            )
            if response.status_code in [200, 201]:
                announcement = response.json()
                print(f"✅ Aviso criado: {announcement['title']} (ID: {announcement['id']})")
                return announcement
    except Exception as e:
        print(f"❌ Erro ao criar aviso: {e}")
    return None

def create_patrimony(token, condo_id: int):
    """Cria um item de patrimônio."""
    try:
        with httpx.Client() as client:
            headers = {"Authorization": f"Bearer {token}"}
            data = {
                "condo_id": condo_id,
                "name": "Aspirador de Pó Industrial",
                "description": "Aspirador de pó para limpeza das áreas comuns",
                "category": "equipamento",
                "brand": "Karcher",
                "model": "WD 3",
                "serial_number": "SN123456789",
                "acquisition_date": "2023-06-15",
                "acquisition_value": 2500.00,
                "location": "Depósito de Limpeza",
                "status": "active"
            }
            response = client.post(
                "http://condo-service:8001/api/patrimony",
                json=data,
                headers=headers,
                timeout=10.0
            )
            if response.status_code in [200, 201]:
                patrimony = response.json()
                print(f"✅ Item de patrimônio criado: {patrimony['name']} (ID: {patrimony['id']})")
                return patrimony
    except Exception as e:
        print(f"❌ Erro ao criar item de patrimônio: {e}")
    return None

def create_initial_data():
    """Cria dados iniciais em todas as tabelas."""
    print("="*60)
    print("🚀 CRIANDO DADOS INICIAIS NO SISTEMA")
    print("="*60)
    print()
    
    # Obtém token de autenticação
    print("📝 Obtendo token de autenticação...")
    token = get_auth_token()
    if not token:
        print("❌ Não foi possível obter token de autenticação!")
        print("   Certifique-se de que o usuário 'admin' existe e a senha é 'admin123'")
        return
    
    print("✅ Token obtido com sucesso!")
    print()
    
    db = next(get_db())
    db_condo = get_condo_db()
    
    try:
        # 1. Cria condomínio diretamente no banco (bypassando API)
        print("1️⃣  Criando condomínio...")
        condo = create_condo_direct(db_condo)
        if not condo:
            print("❌ Não foi possível criar condomínio. Abortando...")
            return
        condo_id = condo["id"]
        print()
        
        # 1.5. Associa admin a um grupo com permissões
        print("1️⃣.5️⃣ Associando admin a grupo com permissões...")
        # Busca usuário admin
        admin_user = db.query(User).filter(User.username == "admin").first()
        if admin_user:
            # Busca ou cria grupo Admin
            admin_group = db.query(Group).filter(Group.name == "Admin", Group.condo_id == condo_id).first()
            if not admin_group:
                admin_group = Group(
                    name="Admin",
                    description="Grupo de administradores do sistema",
                    condo_id=condo_id
                )
                db.add(admin_group)
                db.flush()
            
            # Busca role Admin
            admin_role = db.query(Role).filter(Role.name == "Admin").first()
            if admin_role:
                # Associa role ao grupo
                group_role = db.query(GroupRole).filter(
                    GroupRole.group_id == admin_group.id,
                    GroupRole.role_id == admin_role.id
                ).first()
                if not group_role:
                    group_role = GroupRole(group_id=admin_group.id, role_id=admin_role.id)
                    db.add(group_role)
                
                # Associa usuário ao grupo
                user_group = db.query(UserGroup).filter(
                    UserGroup.user_id == admin_user.id,
                    UserGroup.group_id == admin_group.id
                ).first()
                if not user_group:
                    user_group = UserGroup(user_id=admin_user.id, group_id=admin_group.id)
                    db.add(user_group)
                
                db.commit()
                print(f"✅ Admin associado ao grupo Admin (ID: {admin_group.id})")
        
        # Obtém novo token com permissões
        print("📝 Obtendo novo token com permissões...")
        token = get_auth_token()
        if not token:
            print("⚠️  Não foi possível obter novo token, continuando...")
        print()
        
        # 2. Cria função
        print("2️⃣  Criando função...")
        role = create_role(db)
        if not role:
            print("❌ Não foi possível criar função. Abortando...")
            return
        role_id = role.id
        print()
        
        # 3. Cria grupo
        print("3️⃣  Criando grupo...")
        group = create_group(db, condo_id, role_id)
        if not group:
            print("❌ Não foi possível criar grupo. Abortando...")
            return
        group_id = group.id
        print()
        
        # 4. Cria usuário
        print("4️⃣  Criando usuário...")
        user = create_user(db, condo_id, group_id)
        if not user:
            print("❌ Não foi possível criar usuário. Continuando...")
            user_id = None
        else:
            user_id = user.id
        print()
        
        # 5. Cria unidade
        print("5️⃣  Criando unidade...")
        unit = create_unit(token, condo_id, user_id) if user_id else None
        unit_id = unit["id"] if unit else None
        print()
        
        # 6. Cria funcionário
        print("6️⃣  Criando funcionário...")
        employee = create_employee(token, condo_id)
        print()
        
        # 7. Cria área comum
        print("7️⃣  Criando área comum...")
        common_area = create_common_area(token, condo_id)
        common_area_id = common_area["id"] if common_area else None
        print()
        
        # 8. Cria visitante
        print("8️⃣  Criando visitante...")
        visitor = create_visitor(token, condo_id, unit_id) if unit_id else None
        print()
        
        # 9. Cria reserva
        print("9️⃣  Criando reserva...")
        reservation = create_reservation(token, common_area_id, unit_id) if common_area_id and unit_id else None
        print()
        
        # 10. Cria prestador
        print("🔟 Criando prestador...")
        provider = create_provider(token, condo_id)
        provider_id = provider["id"] if provider else None
        print()
        
        # 11. Cria orçamento de compra
        print("1️⃣1️⃣ Criando orçamento de compra...")
        purchase_budget = create_purchase_budget(token, condo_id, provider_id) if provider_id else None
        print()
        
        # 12. Cria orçamento de serviço
        print("1️⃣2️⃣ Criando orçamento de serviço...")
        service_budget = create_service_budget(token, condo_id, provider_id) if provider_id else None
        print()
        
        # 13. Cria evento
        print("1️⃣3️⃣ Criando evento...")
        event = create_event(token, condo_id)
        print()
        
        # 14. Cria reunião
        print("1️⃣4️⃣ Criando reunião...")
        meeting = create_meeting(token, condo_id, user_id) if user_id else None
        meeting_id = meeting["id"] if meeting else None
        print()
        
        # 15. Cria ata
        print("1️⃣5️⃣ Criando ata...")
        minutes = create_minutes(token, meeting_id) if meeting_id else None
        print()
        
        # 16. Cria aviso
        print("1️⃣6️⃣ Criando aviso...")
        announcement = create_announcement(token, condo_id)
        print()
        
        # 17. Cria patrimônio
        print("1️⃣7️⃣ Criando item de patrimônio...")
        patrimony = create_patrimony(token, condo_id)
        print()
        
        print()
        print("="*60)
        print("✅ DADOS INICIAIS CRIADOS COM SUCESSO!")
        print("="*60)
        print()
        print("📋 Resumo dos dados criados:")
        print(f"   • Condomínio: {condo['name']} (ID: {condo_id})")
        print(f"   • Função: {role.name} (ID: {role_id})")
        print(f"   • Grupo: {group.name} (ID: {group_id})")
        if user:
            print(f"   • Usuário: {user.username} (ID: {user_id}) - Senha: sindico123")
        if unit:
            print(f"   • Unidade: Bloco {unit.get('block', 'N/A')} - {unit['number']} (ID: {unit_id})")
        if employee:
            print(f"   • Funcionário: {employee['name']} (ID: {employee['id']})")
        if common_area:
            print(f"   • Área Comum: {common_area['name']} (ID: {common_area_id})")
        if visitor:
            print(f"   • Visitante: {visitor['visitor_name']} (ID: {visitor['id']})")
        if reservation:
            print(f"   • Reserva: ID {reservation['id']}")
        if provider:
            print(f"   • Prestador: {provider['name']} (ID: {provider_id})")
        if purchase_budget:
            print(f"   • Orçamento de Compra: {purchase_budget['title']} (ID: {purchase_budget['id']})")
        if service_budget:
            print(f"   • Orçamento de Serviço: {service_budget['title']} (ID: {service_budget['id']})")
        if event:
            print(f"   • Evento: {event['title']} (ID: {event['id']})")
        if meeting:
            print(f"   • Reunião: {meeting['title']} (ID: {meeting_id})")
        if minutes:
            print(f"   • Ata: ID {minutes['id']}")
        if announcement:
            print(f"   • Aviso: {announcement['title']} (ID: {announcement['id']})")
        if patrimony:
            print(f"   • Patrimônio: {patrimony['name']} (ID: {patrimony['id']})")
        print()
        print("🎉 Agora você pode criar novos cadastros usando esses dados como referência!")
        print("="*60)
        
    except Exception as e:
        print(f"❌ Erro geral: {e}")
        import traceback
        traceback.print_exc()
    finally:
        db.close()
        db_condo.close()


if __name__ == "__main__":
    create_initial_data()
