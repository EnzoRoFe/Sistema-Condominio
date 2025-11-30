# Unit Service

Microserviço de gerenciamento de unidades, reservas e orçamentos do sistema de administração de condomínio.

## Funcionalidades

- CRUD de unidades
- CRUD de prestadores
- CRUD de áreas comuns
- Agendamento/reserva de áreas comuns (com validação de conflitos)
- CRUD de orçamentos de compras com histórico
- CRUD de orçamentos de serviços com histórico
- Aprovação de orçamentos
- Envio de orçamentos por e-mail
- Logs de auditoria

## Tecnologias

- Python 3.11+
- FastAPI
- SQLAlchemy
- PostgreSQL
- aiosmtplib (E-mail)
- Alembic (migrações)

## Instalação

1. Clone o repositório
2. Crie um ambiente virtual:
```bash
python -m venv venv
source venv/bin/activate  # Linux/Mac
# ou
venv\Scripts\activate  # Windows
```

3. Instale as dependências:
```bash
pip install -r requirements.txt
```

4. Configure as variáveis de ambiente:
```bash
cp env.example .env
# Edite o .env com suas configurações
```

5. Execute as migrações:
```bash
alembic upgrade head
```

6. Execute o servidor:
```bash
uvicorn app.main:app --reload
```

## Endpoints Principais

### Unidades
- `GET /api/units` - Listar unidades
- `POST /api/units` - Criar unidade
- `GET /api/units/{id}` - Obter unidade
- `GET /api/units/by-condo/{condo_id}` - Listar unidades por condomínio

### Prestadores
- `GET /api/providers` - Listar prestadores
- `POST /api/providers` - Criar prestador

### Áreas Comuns
- `GET /api/common-areas` - Listar áreas comuns
- `POST /api/common-areas` - Criar área comum

### Reservas
- `GET /api/reservations` - Listar reservas
- `POST /api/reservations` - Criar reserva
- `GET /api/reservations/by-area/{area_id}` - Listar reservas por área
- `GET /api/reservations/by-date/{date}` - Listar reservas por data

### Orçamentos de Compra
- `GET /api/purchase-budgets` - Listar orçamentos
- `POST /api/purchase-budgets` - Criar orçamento
- `GET /api/purchase-budgets/{id}` - Obter orçamento
- `POST /api/purchase-budgets/{id}/approve` - Aprovar orçamento
- `GET /api/purchase-budgets/{id}/history` - Histórico do orçamento

### Orçamentos de Serviço
- `GET /api/service-budgets` - Listar orçamentos
- `POST /api/service-budgets` - Criar orçamento
- `GET /api/service-budgets/{id}` - Obter orçamento
- `POST /api/service-budgets/{id}/approve` - Aprovar orçamento
- `POST /api/service-budgets/{id}/send-email` - Enviar por e-mail
- `GET /api/service-budgets/{id}/history` - Histórico do orçamento

### Auditoria
- `GET /api/audit-logs` - Listar logs
- `GET /api/audit-logs/{id}` - Obter log

## Documentação

A documentação automática está disponível em:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Integração com Outros Serviços

- **Login Service**: Validação de tokens JWT e verificação de permissões
- **Condo Service**: Obtém configuração de e-mail para envio de orçamentos

## Testes

Execute os testes:
```bash
pytest
```

## Docker

Construa a imagem:
```bash
docker build -t unit-service .
```

Execute o container:
```bash
docker run -p 8000:8000 --env-file .env unit-service
```






