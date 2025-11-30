# Login Service

Microserviço de autenticação e autorização do sistema de administração de condomínio.

## Funcionalidades

- Autenticação de usuários (login/logout)
- Gerenciamento de tokens JWT
- CRUD de usuários
- CRUD de grupos
- CRUD de funções (roles)
- CRUD de permissões
- Sistema de autorização baseado em grupos, funções e permissões
- Logs de auditoria

## Tecnologias

- Python 3.11+
- FastAPI
- SQLAlchemy
- PostgreSQL
- JWT (PyJWT)
- bcrypt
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

## Endpoints

### Autenticação
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `POST /api/auth/refresh` - Renovar token
- `GET /api/auth/validate-token` - Validar token
- `GET /api/auth/me` - Usuário atual

### Usuários
- `GET /api/users` - Listar usuários
- `POST /api/users` - Criar usuário
- `GET /api/users/{id}` - Obter usuário
- `PUT /api/users/{id}` - Atualizar usuário
- `DELETE /api/users/{id}` - Deletar usuário
- `GET /api/users/{id}/permissions` - Obter permissões do usuário

### Grupos
- `GET /api/groups` - Listar grupos
- `POST /api/groups` - Criar grupo
- `GET /api/groups/{id}` - Obter grupo
- `PUT /api/groups/{id}` - Atualizar grupo
- `DELETE /api/groups/{id}` - Deletar grupo

### Funções
- `GET /api/roles` - Listar funções
- `POST /api/roles` - Criar função
- `GET /api/roles/{id}` - Obter função
- `PUT /api/roles/{id}` - Atualizar função
- `DELETE /api/roles/{id}` - Deletar função

### Permissões
- `GET /api/permissions` - Listar permissões
- `POST /api/permissions` - Criar permissão
- `GET /api/permissions/{id}` - Obter permissão
- `DELETE /api/permissions/{id}` - Deletar permissão

### Auditoria
- `GET /api/audit-logs` - Listar logs
- `GET /api/audit-logs/{id}` - Obter log

## Documentação

A documentação automática está disponível em:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Testes

Execute os testes:
```bash
pytest
```

Com cobertura:
```bash
pytest --cov=app --cov-report=html
```

## Docker

Construa a imagem:
```bash
docker build -t login-service .
```

Execute o container:
```bash
docker run -p 8000:8000 --env-file .env login-service
```

## Estrutura do Projeto

```
login-service/
├── app/
│   ├── __init__.py
│   ├── main.py
│   ├── config.py
│   ├── models/          # Models SQLAlchemy
│   ├── schemas/         # Schemas Pydantic
│   ├── controllers/     # Controllers (lógica de negócio)
│   ├── services/        # Services (JWT, password, auth)
│   ├── views/           # Rotas FastAPI
│   ├── middleware/      # Middleware de autenticação
│   ├── database/        # Configuração do banco
│   └── utils/           # Utilitários
├── migrations/          # Migrações Alembic
├── tests/               # Testes
├── requirements.txt
├── Dockerfile
└── README.md
```






