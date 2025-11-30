# Documentação Final - Sistema de Administração de Condomínio

## Índice

1. [Visão Geral](#visão-geral)
2. [Arquitetura](#arquitetura)
3. [APIs](#apis)
4. [Fluxos Principais](#fluxos-principais)
5. [Modelo de Dados](#modelo-de-dados)
6. [Execução no Docker](#execução-no-docker)
7. [Como Iniciar o Banco](#como-iniciar-o-banco)
8. [Como Subir o Sistema](#como-subir-o-sistema)

---

## Visão Geral

Sistema completo de administração de condomínio desenvolvido com arquitetura de microserviços, utilizando Python (FastAPI), PostgreSQL, React (TypeScript) e Docker.

### Tecnologias Principais

- **Backend**: Python 3.11+, FastAPI, SQLAlchemy, Pydantic, JWT
- **Frontend**: React 18, TypeScript, Material-UI, Redux Toolkit
- **Banco de Dados**: PostgreSQL 15
- **Containerização**: Docker, Docker Compose
- **API Gateway**: Nginx
- **Autenticação**: JWT (JSON Web Tokens)

---

## Arquitetura

### Microserviços

O sistema é dividido em 3 microserviços principais:

#### 1. Login Service (Porta 8000)
- **Responsabilidades**:
  - Autenticação e autorização
  - Gerenciamento de usuários
  - Grupos, funções (roles) e permissões
  - Validação de tokens JWT
  - Sessões e refresh tokens

- **Banco de Dados**: `auth_db`
- **Endpoints Base**: `/api/auth/`, `/api/users/`, `/api/groups/`, `/api/roles/`, `/api/permissions/`

#### 2. Condo/Core Service (Porta 8001)
- **Responsabilidades**:
  - Gerenciamento de condomínios
  - Funcionários e histórico
  - Visitantes
  - Patrimônio e histórico
  - Avisos e quadro de avisos
  - Eventos
  - Reuniões e atas
  - Documentos
  - Logs de auditoria centralizados

- **Banco de Dados**: `condo_db`
- **Endpoints Base**: `/api/condos/`, `/api/employees/`, `/api/visitors/`, `/api/patrimony/`, `/api/announcements/`, `/api/events/`, `/api/meetings/`, `/api/minutes/`, `/api/documents/`, `/api/audit-logs/`

#### 3. Unit Service (Porta 8002)
- **Responsabilidades**:
  - Gerenciamento de unidades
  - Prestadores de serviços
  - Áreas comuns
  - Reservas/agendamentos
  - Orçamentos de compras e histórico
  - Orçamentos de serviços e histórico

- **Banco de Dados**: `unit_db`
- **Endpoints Base**: `/api/units/`, `/api/providers/`, `/api/common-areas/`, `/api/reservations/`, `/api/purchase-budgets/`, `/api/service-budgets/`

### Comunicação entre Microserviços

- **Padrão**: HTTP/REST síncrono
- **Autenticação**: JWT Bearer Token
- **API Gateway**: Nginx (porta 80) roteia requisições para os serviços apropriados

### Frontend

- **Framework**: React 18 com TypeScript
- **UI**: Material-UI (MUI)
- **Estado**: Redux Toolkit
- **Roteamento**: React Router
- **HTTP Client**: Axios
- **Porta**: 3000 (desenvolvimento) / 80 (produção via Nginx)

---

## APIs

### Documentação Swagger

Cada microserviço expõe documentação Swagger automática:

- **Login Service**: http://localhost:8000/docs
- **Condo Service**: http://localhost:8001/docs
- **Unit Service**: http://localhost:8002/docs

### Endpoints Principais

#### Autenticação (Login Service)

```
POST   /api/auth/login              - Login
POST   /api/auth/logout             - Logout
POST   /api/auth/refresh            - Refresh token
GET    /api/auth/validate-token     - Validar token
GET    /api/auth/me                 - Informações do usuário logado
```

#### Usuários (Login Service)

```
GET    /api/users                   - Listar usuários
POST   /api/users                   - Criar usuário
GET    /api/users/{id}              - Obter usuário
PUT    /api/users/{id}              - Atualizar usuário
DELETE /api/users/{id}              - Deletar usuário
GET    /api/users/{id}/permissions  - Permissões do usuário
```

#### Condomínios (Condo Service)

```
GET    /api/condos                  - Listar condomínios
POST   /api/condos                  - Criar condomínio
GET    /api/condos/{id}             - Obter condomínio
PUT    /api/condos/{id}             - Atualizar condomínio
```

#### Unidades (Unit Service)

```
GET    /api/units                   - Listar unidades
POST   /api/units                   - Criar unidade
GET    /api/units/{id}              - Obter unidade
GET    /api/units/by-condo/{id}     - Unidades por condomínio
```

#### Reservas (Unit Service)

```
GET    /api/reservations            - Listar reservas
POST   /api/reservations            - Criar reserva
GET    /api/reservations/by-area/{id} - Reservas por área
GET    /api/reservations/by-date/{date} - Reservas por data
```

#### Auditoria (Condo Service - Centralizado)

```
GET    /api/audit-logs              - Listar logs
GET    /api/audit-logs/{id}         - Obter log
```

---

## Fluxos Principais

### 1. Fluxo de Login

```
1. Usuário acessa /login
2. Frontend envia credenciais para POST /api/auth/login
3. Login Service valida credenciais
4. Login Service retorna JWT token + refresh token
5. Frontend armazena token no localStorage
6. Frontend redireciona para /dashboard
7. Todas as requisições subsequentes incluem token no header Authorization
```

### 2. Fluxo de Autorização

```
1. Frontend faz requisição para qualquer endpoint protegido
2. Nginx roteia para o microserviço apropriado
3. Middleware do microserviço valida token JWT
4. Se necessário, microserviço consulta Login Service para verificar permissões
5. Se autorizado, requisição é processada
6. Se não autorizado, retorna 401/403
```

### 3. Fluxo de Criação de Reserva

```
1. Usuário acessa /reservas/criar
2. Frontend carrega áreas comuns disponíveis (Unit Service)
3. Usuário preenche formulário
4. Frontend envia POST /api/reservations (Unit Service)
5. Unit Service valida token com Login Service
6. Unit Service verifica disponibilidade
7. Unit Service cria reserva
8. Unit Service registra log de auditoria (Condo Service)
9. Frontend exibe sucesso e redireciona
```

### 4. Fluxo de Geração de Ata

```
1. Usuário acessa /atas/criar
2. Frontend carrega reuniões disponíveis (Condo Service)
3. Usuário preenche conteúdo da ata
4. Frontend envia POST /api/minutes (Condo Service)
5. Condo Service valida token e permissões
6. Condo Service cria ata
7. Usuário solicita geração de PDF: POST /api/minutes/{id}/generate-pdf
8. Condo Service gera PDF usando WeasyPrint
9. Usuário solicita envio por email: POST /api/minutes/{id}/send-email
10. Condo Service envia email usando configuração do condomínio
```

---

## Modelo de Dados

### Banco: auth_db (Login Service)

**Tabelas Principais**:
- `users` - Usuários do sistema
- `groups` - Grupos de usuários
- `roles` - Funções/perfis
- `permissions` - Permissões
- `user_groups` - Associação usuário-grupo
- `group_roles` - Associação grupo-função
- `role_permissions` - Associação função-permissão
- `sessions` - Sessões e refresh tokens
- `audit_logs` - Logs de ações

### Banco: condo_db (Condo Service)

**Tabelas Principais**:
- `condos` - Condomínios
- `email_configs` - Configurações de email
- `employees` - Funcionários
- `employee_history` - Histórico de funcionários
- `visitors` - Visitantes
- `patrimony` - Patrimônio
- `patrimony_history` - Histórico de patrimônio
- `announcements` - Avisos
- `announcement_history` - Histórico de avisos
- `announcement_boards` - Quadro de avisos
- `events` - Eventos
- `meetings` - Reuniões
- `meeting_history` - Histórico de reuniões
- `minutes` - Atas
- `minutes_history` - Histórico de atas
- `documents` - Documentos
- `audit_logs` - Logs centralizados

### Banco: unit_db (Unit Service)

**Tabelas Principais**:
- `units` - Unidades
- `providers` - Prestadores
- `common_areas` - Áreas comuns
- `reservations` - Reservas
- `purchase_budgets` - Orçamentos de compras
- `purchase_budget_items` - Itens de orçamento de compras
- `purchase_budget_history` - Histórico de orçamentos de compras
- `service_budgets` - Orçamentos de serviços
- `service_budget_items` - Itens de orçamento de serviços
- `service_budget_history` - Histórico de orçamentos de serviços

### Diagrama ER

Consulte o arquivo `MODELO_DADOS.md` para o diagrama ER completo em Mermaid.

---

## Execução no Docker

### Pré-requisitos

- Docker 20.10+
- Docker Compose 2.0+
- 8GB RAM mínimo recomendado
- Portas disponíveis: 80, 3000, 5050, 5432, 5433, 5434, 8000, 8001, 8002

### Estrutura de Arquivos

```
SistemaCondominio/
├── backend/
│   ├── login-service/
│   ├── condo-service/
│   └── unit-service/
├── frontend/
├── nginx/
│   └── nginx.conf
├── docker-compose.yml
├── .env
└── DOCUMENTACAO_FINAL.md
```

---

## Como Iniciar o Banco

### Opção 1: Via Docker Compose (Recomendado)

```bash
# Iniciar apenas os bancos de dados
docker-compose up -d postgres-auth postgres-condo postgres-unit

# Verificar status
docker-compose ps

# Ver logs
docker-compose logs -f postgres-auth
```

### Opção 2: Acesso Direto aos Containers

```bash
# Conectar ao banco auth_db
docker exec -it postgres-auth psql -U postgres -d auth_db

# Conectar ao banco condo_db
docker exec -it postgres-condo psql -U postgres -d condo_db

# Conectar ao banco unit_db
docker exec -it postgres-unit psql -U postgres -d unit_db
```

### Migrações

Após iniciar os bancos, execute as migrações Alembic em cada serviço:

```bash
# Login Service
docker exec -it login-service alembic upgrade head

# Condo Service
docker exec -it condo-service alembic upgrade head

# Unit Service
docker exec -it unit-service alembic upgrade head
```

### PGAdmin

Acesse PGAdmin em: http://localhost:5050

- **Email**: admin@admin.com (padrão)
- **Senha**: admin (padrão)

Para adicionar servidores:
1. Clique com botão direito em "Servers" > "Register" > "Server"
2. **Name**: Auth DB / Condo DB / Unit DB
3. **Host**: postgres-auth / postgres-condo / postgres-unit
4. **Port**: 5432
5. **Database**: auth_db / condo_db / unit_db
6. **Username**: postgres
7. **Password**: postgres

---

## Como Subir o Sistema

### 1. Configurar Variáveis de Ambiente

```bash
# Copiar arquivo de exemplo
cp .env.example .env

# Editar .env com suas configurações
nano .env
```

**Importante**: Altere as senhas padrão e secrets em produção!

### 2. Construir e Iniciar Todos os Serviços

```bash
# Construir imagens e iniciar todos os serviços
docker-compose up -d --build

# Verificar status
docker-compose ps

# Ver logs de todos os serviços
docker-compose logs -f

# Ver logs de um serviço específico
docker-compose logs -f login-service
```

### 3. Executar Migrações

```bash
# Login Service
docker exec -it login-service alembic upgrade head

# Condo Service
docker exec -it condo-service alembic upgrade head

# Unit Service
docker exec -it unit-service alembic upgrade head
```

### 4. Criar Usuário Administrador Inicial

Após executar as migrações, crie o primeiro usuário administrador:

```bash
docker exec -it login-service python scripts/create_admin.py
```

**Credenciais padrão criadas:**
- **Usuário**: `admin`
- **Senha**: `admin123`

⚠️ **IMPORTANTE**: Altere a senha após o primeiro login por segurança!

### 5. Acessar o Sistema

- **Frontend**: http://localhost:3000
- **API Gateway**: http://localhost
- **Swagger Login Service**: http://localhost:8000/docs
- **Swagger Condo Service**: http://localhost:8001/docs
- **Swagger Unit Service**: http://localhost:8002/docs
- **PGAdmin**: http://localhost:5050

### 5. Comandos Úteis

```bash
# Parar todos os serviços
docker-compose down

# Parar e remover volumes (CUIDADO: apaga dados!)
docker-compose down -v

# Reiniciar um serviço específico
docker-compose restart login-service

# Reconstruir um serviço específico
docker-compose up -d --build login-service

# Ver logs em tempo real
docker-compose logs -f

# Executar comando em um container
docker exec -it login-service bash

# Limpar tudo (containers, volumes, imagens)
docker-compose down -v --rmi all
```

### 6. Desenvolvimento

Para desenvolvimento com hot-reload:

```bash
# Os serviços já estão configurados com --reload
# Edite os arquivos e as mudanças serão refletidas automaticamente

# Para frontend, monte o volume em modo desenvolvimento
# (já configurado no docker-compose.yml)
```

### 7. Produção

Para produção, ajuste:

1. **Variáveis de ambiente**: Use secrets seguros
2. **SSL/TLS**: Configure certificados no Nginx
3. **Backup**: Configure backups automáticos dos volumes PostgreSQL
4. **Monitoramento**: Adicione ferramentas de monitoramento
5. **Logs**: Configure rotação de logs
6. **Recursos**: Ajuste limites de CPU/RAM no docker-compose.yml

---

## Troubleshooting

### Erro: Porta já em uso

```bash
# Verificar qual processo está usando a porta
netstat -ano | findstr :8000  # Windows
lsof -i :8000                 # Linux/Mac

# Alterar porta no docker-compose.yml
```

### Erro: Banco não conecta

```bash
# Verificar se o banco está rodando
docker-compose ps postgres-auth

# Verificar logs
docker-compose logs postgres-auth

# Verificar variáveis de ambiente
docker exec -it login-service env | grep DATABASE
```

### Erro: Migrações falham

```bash
# Verificar se o banco existe
docker exec -it postgres-auth psql -U postgres -l

# Recriar banco se necessário
docker exec -it postgres-auth psql -U postgres -c "CREATE DATABASE auth_db;"

# Executar migrações novamente
docker exec -it login-service alembic upgrade head
```

### Erro: Frontend não carrega

```bash
# Verificar se o frontend está rodando
docker-compose ps frontend

# Verificar logs
docker-compose logs frontend

# Verificar se a API está acessível
curl http://localhost/api/auth/validate-token
```

---

## Próximos Passos

1. **Configurar SSL/TLS** para produção
2. **Implementar testes automatizados** (CI/CD)
3. **Configurar monitoramento** (Prometheus, Grafana)
4. **Implementar cache** (Redis)
5. **Configurar filas** para processamento assíncrono (Celery, RabbitMQ)
6. **Adicionar documentação de API** mais detalhada
7. **Implementar rate limiting**
8. **Configurar backups automáticos**

---

## Suporte

Para dúvidas ou problemas, consulte:
- Documentação do FastAPI: https://fastapi.tiangolo.com
- Documentação do React: https://react.dev
- Documentação do Docker: https://docs.docker.com

---

**Versão**: 1.0.0  
**Última Atualização**: 2024

