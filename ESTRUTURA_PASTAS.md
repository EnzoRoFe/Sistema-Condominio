# Estrutura de Pastas do Projeto

## 1. Estrutura Raiz

```
SistemaCondominio/
├── frontend/                    # Aplicação frontend (React/Vue.js)
├── backend/
│   ├── login-service/          # Microserviço de autenticação
│   ├── condo-service/          # Microserviço de condomínio/core
│   └── unit-service/           # Microserviço de unidades
├── docker/                      # Configurações Docker
├── docs/                        # Documentação adicional
├── scripts/                     # Scripts auxiliares
├── docker-compose.yml          # Orquestração de containers
├── .env.example                # Exemplo de variáveis de ambiente
└── README.md                   # Documentação principal
```

## 2. Frontend

```
frontend/
├── public/
│   ├── index.html
│   └── favicon.ico
├── src/
│   ├── assets/                 # Imagens, ícones, estilos globais
│   │   ├── images/
│   │   ├── icons/
│   │   └── styles/
│   │       └── global.css
│   ├── components/             # Componentes reutilizáveis
│   │   ├── common/
│   │   │   ├── Button/
│   │   │   ├── Input/
│   │   │   ├── Modal/
│   │   │   ├── Table/
│   │   │   └── Card/
│   │   ├── layout/
│   │   │   ├── Header/
│   │   │   ├── Sidebar/
│   │   │   ├── Footer/
│   │   │   └── Layout.tsx
│   │   └── forms/
│   │       ├── LoginForm/
│   │       └── ...
│   ├── views/                  # Páginas/Telas (MVC - Views)
│   │   ├── Login/
│   │   ├── Dashboard/
│   │   ├── Condominios/
│   │   │   ├── List/
│   │   │   ├── Create/
│   │   │   └── Edit/
│   │   ├── Unidades/
│   │   ├── Usuarios/
│   │   ├── Funcionarios/
│   │   ├── Visitantes/
│   │   ├── Reservas/
│   │   ├── Orcamentos/
│   │   │   ├── Compras/
│   │   │   └── Servicos/
│   │   ├── Reunioes/
│   │   ├── Atas/
│   │   ├── Avisos/
│   │   ├── Patrimonio/
│   │   ├── Documentos/
│   │   ├── Eventos/
│   │   └── Auditoria/
│   ├── controllers/            # Lógica de negócio (MVC - Controllers)
│   │   ├── authController.ts
│   │   ├── condoController.ts
│   │   ├── unitController.ts
│   │   └── ...
│   ├── models/                 # Modelos/Tipos (MVC - Models)
│   │   ├── User.ts
│   │   ├── Condo.ts
│   │   ├── Unit.ts
│   │   ├── Meeting.ts
│   │   └── ...
│   ├── services/               # Serviços de API
│   │   ├── api/
│   │   │   ├── client.ts       # Cliente HTTP configurado
│   │   │   ├── authService.ts
│   │   │   ├── condoService.ts
│   │   │   └── unitService.ts
│   │   └── storage/
│   │       └── tokenStorage.ts
│   ├── store/                  # Gerenciamento de estado (Redux/Vuex)
│   │   ├── slices/
│   │   │   ├── authSlice.ts
│   │   │   ├── condoSlice.ts
│   │   │   └── ...
│   │   └── store.ts
│   ├── router/                 # Configuração de rotas
│   │   ├── index.ts
│   │   ├── routes.ts
│   │   └── guards.ts           # Guards de autenticação
│   ├── utils/                  # Utilitários
│   │   ├── validators.ts
│   │   ├── formatters.ts
│   │   ├── constants.ts
│   │   └── helpers.ts
│   ├── hooks/                  # Custom hooks (React) ou composables (Vue)
│   │   ├── useAuth.ts
│   │   ├── useApi.ts
│   │   └── ...
│   ├── types/                  # Definições TypeScript
│   │   ├── api.types.ts
│   │   ├── common.types.ts
│   │   └── ...
│   ├── App.tsx                 # Componente raiz
│   └── main.tsx                # Entry point
├── package.json
├── tsconfig.json
├── vite.config.ts              # ou webpack.config.js
└── .env
```

## 3. Backend - Login Service

```
backend/login-service/
├── app/
│   ├── __init__.py
│   ├── main.py                 # Entry point (FastAPI/Flask)
│   ├── config.py               # Configurações
│   ├── models/                 # Modelos SQLAlchemy (MVC - Models)
│   │   ├── __init__.py
│   │   ├── user.py
│   │   ├── group.py
│   │   ├── role.py
│   │   ├── permission.py
│   │   ├── session.py
│   │   └── audit_log.py
│   ├── views/                  # Controllers/Routes (MVC - Views)
│   │   ├── __init__.py
│   │   ├── auth.py
│   │   ├── users.py
│   │   ├── groups.py
│   │   ├── roles.py
│   │   ├── permissions.py
│   │   └── audit.py
│   ├── controllers/            # Lógica de negócio (MVC - Controllers)
│   │   ├── __init__.py
│   │   ├── auth_controller.py
│   │   ├── user_controller.py
│   │   ├── group_controller.py
│   │   ├── role_controller.py
│   │   └── permission_controller.py
│   ├── services/               # Serviços auxiliares
│   │   ├── __init__.py
│   │   ├── auth_service.py
│   │   ├── jwt_service.py
│   │   ├── password_service.py
│   │   └── permission_service.py
│   ├── middleware/             # Middlewares
│   │   ├── __init__.py
│   │   ├── auth_middleware.py
│   │   ├── error_handler.py
│   │   └── logging_middleware.py
│   ├── schemas/                # Schemas Pydantic (validação)
│   │   ├── __init__.py
│   │   ├── user_schemas.py
│   │   ├── auth_schemas.py
│   │   └── ...
│   ├── database/               # Configuração do banco
│   │   ├── __init__.py
│   │   ├── connection.py
│   │   └── base.py
│   └── utils/                  # Utilitários
│       ├── __init__.py
│       ├── exceptions.py
│       └── helpers.py
├── migrations/                 # Migrações do banco (Alembic)
│   ├── versions/
│   └── env.py
├── tests/                      # Testes
│   ├── __init__.py
│   ├── test_auth.py
│   ├── test_users.py
│   └── ...
├── requirements.txt
├── Dockerfile
└── .env
```

## 4. Backend - Condo Service

```
backend/condo-service/
├── app/
│   ├── __init__.py
│   ├── main.py
│   ├── config.py
│   ├── models/                 # Modelos SQLAlchemy
│   │   ├── __init__.py
│   │   ├── condo.py
│   │   ├── employee.py
│   │   ├── visitor.py
│   │   ├── patrimony.py
│   │   ├── announcement.py
│   │   ├── event.py
│   │   ├── meeting.py
│   │   ├── minutes.py
│   │   ├── document.py
│   │   └── audit_log.py
│   ├── views/                  # Controllers/Routes
│   │   ├── __init__.py
│   │   ├── condos.py
│   │   ├── employees.py
│   │   ├── visitors.py
│   │   ├── patrimony.py
│   │   ├── announcements.py
│   │   ├── events.py
│   │   ├── meetings.py
│   │   ├── minutes.py
│   │   ├── documents.py
│   │   └── audit.py
│   ├── controllers/            # Lógica de negócio
│   │   ├── __init__.py
│   │   ├── condo_controller.py
│   │   ├── employee_controller.py
│   │   ├── visitor_controller.py
│   │   ├── patrimony_controller.py
│   │   ├── announcement_controller.py
│   │   ├── event_controller.py
│   │   ├── meeting_controller.py
│   │   ├── minutes_controller.py
│   │   └── document_controller.py
│   ├── services/               # Serviços auxiliares
│   │   ├── __init__.py
│   │   ├── email_service.py
│   │   ├── pdf_service.py
│   │   ├── login_service_client.py  # Cliente para Login Service
│   │   └── unit_service_client.py   # Cliente para Unit Service
│   ├── middleware/
│   │   ├── __init__.py
│   │   ├── auth_middleware.py
│   │   ├── error_handler.py
│   │   └── logging_middleware.py
│   ├── schemas/
│   │   ├── __init__.py
│   │   ├── condo_schemas.py
│   │   ├── employee_schemas.py
│   │   └── ...
│   ├── database/
│   │   ├── __init__.py
│   │   ├── connection.py
│   │   └── base.py
│   └── utils/
│       ├── __init__.py
│       ├── exceptions.py
│       └── helpers.py
├── migrations/
├── tests/
├── requirements.txt
├── Dockerfile
└── .env
```

## 5. Backend - Unit Service

```
backend/unit-service/
├── app/
│   ├── __init__.py
│   ├── main.py
│   ├── config.py
│   ├── models/                 # Modelos SQLAlchemy
│   │   ├── __init__.py
│   │   ├── unit.py
│   │   ├── provider.py
│   │   ├── common_area.py
│   │   ├── reservation.py
│   │   ├── purchase_budget.py
│   │   ├── service_budget.py
│   │   └── audit_log.py
│   ├── views/                  # Controllers/Routes
│   │   ├── __init__.py
│   │   ├── units.py
│   │   ├── providers.py
│   │   ├── common_areas.py
│   │   ├── reservations.py
│   │   ├── purchase_budgets.py
│   │   └── service_budgets.py
│   ├── controllers/            # Lógica de negócio
│   │   ├── __init__.py
│   │   ├── unit_controller.py
│   │   ├── provider_controller.py
│   │   ├── common_area_controller.py
│   │   ├── reservation_controller.py
│   │   ├── purchase_budget_controller.py
│   │   └── service_budget_controller.py
│   ├── services/               # Serviços auxiliares
│   │   ├── __init__.py
│   │   ├── login_service_client.py  # Cliente para Login Service
│   │   └── condo_service_client.py  # Cliente para Condo Service
│   ├── middleware/
│   │   ├── __init__.py
│   │   ├── auth_middleware.py
│   │   ├── error_handler.py
│   │   └── logging_middleware.py
│   ├── schemas/
│   │   ├── __init__.py
│   │   ├── unit_schemas.py
│   │   ├── reservation_schemas.py
│   │   └── ...
│   ├── database/
│   │   ├── __init__.py
│   │   ├── connection.py
│   │   └── base.py
│   └── utils/
│       ├── __init__.py
│       ├── exceptions.py
│       └── helpers.py
├── migrations/
├── tests/
├── requirements.txt
├── Dockerfile
└── .env
```

## 6. Docker

```
docker/
├── nginx/
│   ├── nginx.conf              # Configuração do Nginx (API Gateway)
│   └── default.conf
├── postgres/
│   ├── init-scripts/
│   │   ├── init-auth-db.sql
│   │   ├── init-condo-db.sql
│   │   └── init-unit-db.sql
│   └── Dockerfile
└── redis/
    └── redis.conf
```

## 7. Scripts

```
scripts/
├── setup.sh                    # Script de setup inicial
├── migrate.sh                  # Script para rodar migrações
├── seed.sh                     # Script para popular banco com dados iniciais
└── deploy.sh                   # Script de deploy
```

## 8. Documentação

```
docs/
├── ARQUITETURA.md
├── MICROSERVICOS.md
├── COMUNICACAO_MICROSERVICOS.md
├── FLUXOS_PRINCIPAIS.md
├── ESTRUTURA_PASTAS.md
├── TECNOLOGIAS.md
├── FRONTEND.md
├── DOCKER.md
└── API.md                      # Documentação da API (Swagger/OpenAPI)
```

## 9. Arquivos de Configuração Raiz

```
SistemaCondominio/
├── .gitignore
├── .env.example
├── docker-compose.yml
├── docker-compose.prod.yml     # Para produção
├── README.md
└── LICENSE
```

## 10. Observações Importantes

### 10.1 Separação MVC

- **Models**: Definições de dados (SQLAlchemy models, TypeScript interfaces)
- **Views**: Camada de apresentação (React components, FastAPI routes)
- **Controllers**: Lógica de negócio (Python controllers, TypeScript controllers)

### 10.2 Convenções de Nomenclatura

- **Python**: snake_case (arquivos, funções, variáveis), PascalCase (classes)
- **TypeScript/JavaScript**: camelCase (variáveis, funções), PascalCase (componentes, classes)
- **Banco de Dados**: snake_case (tabelas, colunas)

### 10.3 Organização de Código

- Cada microserviço é independente e pode ser desenvolvido/deployado separadamente
- Frontend consome APIs de todos os serviços
- Serviços se comunicam apenas quando necessário (validação de token, verificação de dados)






