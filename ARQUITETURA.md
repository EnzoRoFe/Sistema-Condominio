# Arquitetura do Sistema de Administração de Condomínio

## 1. Visão Geral

Sistema web para administração de condomínio baseado em **microserviços**, utilizando **Python**, **PostgreSQL** e arquitetura **MVC**. O sistema é projetado para ser escalável, modular e facilmente mantível.

### 1.1 Princípios Arquiteturais

- **Separação de Responsabilidades**: Cada microserviço tem uma responsabilidade bem definida
- **Comunicação Síncrona**: APIs REST para comunicação entre serviços
- **Banco de Dados por Serviço**: Cada microserviço possui seu próprio banco de dados
- **Autenticação Centralizada**: Login Service gerencia autenticação e autorização
- **Frontend Unificado**: Single Page Application (SPA) que consome todos os serviços

## 2. Arquitetura de Alto Nível

```
┌─────────────────────────────────────────────────────────────┐
│                      FRONTEND (SPA)                          │
│              React/Vue.js + TypeScript                       │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       │ HTTP/REST
                       │
        ┌──────────────┼──────────────┐
        │              │              │
        ▼              ▼              ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│ Login Service│ │ Condo Service│ │ Unit Service │
│   (Python)   │ │   (Python)   │ │   (Python)   │
└──────┬───────┘ └──────┬───────┘ └──────┬───────┘
       │                │                 │
       ▼                ▼                 ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│   PostgreSQL │ │   PostgreSQL │ │   PostgreSQL │
│   (auth_db)  │ │  (condo_db)  │ │  (unit_db)   │
└──────────────┘ └──────────────┘ └──────────────┘
```

## 3. Componentes Principais

### 3.1 Frontend
- **Tecnologia**: React ou Vue.js com TypeScript
- **Arquitetura**: Component-based, MVC pattern no gerenciamento de estado
- **Comunicação**: Axios/Fetch para chamadas REST
- **Autenticação**: JWT tokens armazenados no localStorage
- **Roteamento**: React Router ou Vue Router

### 3.2 Backend - Microserviços

#### 3.2.1 Login Service
- **Responsabilidade**: Autenticação, autorização e gerenciamento de usuários
- **Banco de Dados**: `auth_db` (PostgreSQL)
- **Endpoints Principais**:
  - `/api/auth/login`
  - `/api/auth/logout`
  - `/api/auth/refresh`
  - `/api/users/*`
  - `/api/groups/*`
  - `/api/permissions/*`
  - `/api/roles/*`

#### 3.2.2 Condo/Core Service
- **Responsabilidade**: Gerenciamento do condomínio e funcionalidades principais
- **Banco de Dados**: `condo_db` (PostgreSQL)
- **Endpoints Principais**:
  - `/api/condos/*`
  - `/api/employees/*`
  - `/api/visitors/*`
  - `/api/patrimony/*`
  - `/api/announcements/*`
  - `/api/events/*`
  - `/api/meetings/*`
  - `/api/minutes/*`
  - `/api/documents/*`
  - `/api/audit/*`

#### 3.2.3 Unit Service
- **Responsabilidade**: Gerenciamento de unidades, reservas, orçamentos
- **Banco de Dados**: `unit_db` (PostgreSQL)
- **Endpoints Principais**:
  - `/api/units/*`
  - `/api/reservations/*`
  - `/api/purchase-budgets/*`
  - `/api/service-budgets/*`
  - `/api/providers/*`

## 4. Padrão MVC nos Microserviços

Cada microserviço segue o padrão MVC:

```
microservice/
├── models/          # Modelos de dados (SQLAlchemy)
├── views/           # Controllers/Views (Flask/FastAPI routes)
├── controllers/     # Lógica de negócio
└── services/        # Serviços auxiliares
```

## 5. Banco de Dados

### 5.1 Estratégia de Dados
- **Database per Service**: Cada microserviço possui seu próprio banco PostgreSQL
- **Transações Distribuídas**: Evitadas; uso de padrão Saga quando necessário
- **Replicação**: Configurável para alta disponibilidade

### 5.2 Schemas Principais

#### auth_db
- users
- groups
- roles
- permissions
- user_groups
- role_permissions
- sessions
- audit_logs (autenticação)

#### condo_db
- condos
- employees
- visitors
- patrimony
- announcements
- events
- meetings
- minutes
- documents
- audit_logs (ações do condomínio)

#### unit_db
- units
- reservations
- purchase_budgets
- service_budgets
- providers
- audit_logs (ações de unidades)

## 6. Segurança

- **JWT Tokens**: Para autenticação stateless
- **HTTPS**: Comunicação criptografada
- **CORS**: Configurado adequadamente
- **Rate Limiting**: Proteção contra abuso
- **Validação de Input**: Em todas as camadas
- **Logs de Auditoria**: Todas as ações críticas são logadas

## 7. Comunicação Entre Serviços

- **Protocolo**: HTTP/REST (síncrono)
- **Formato**: JSON
- **Service Discovery**: Consul ou Eureka (opcional)
- **API Gateway**: Nginx ou Kong (opcional, para produção)
- **Circuit Breaker**: Implementado para resiliência

## 8. Escalabilidade

- **Horizontal Scaling**: Cada serviço pode ser escalado independentemente
- **Load Balancing**: Nginx ou HAProxy
- **Caching**: Redis para sessões e dados frequentes
- **Message Queue**: RabbitMQ ou Kafka (para operações assíncronas futuras)






