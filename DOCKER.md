# Docker e Organização de Containers

## 1. Visão Geral

O sistema utiliza **Docker** e **Docker Compose** para containerização e orquestração de todos os serviços. Cada componente roda em seu próprio container, facilitando desenvolvimento, testes e deploy.

## 2. Arquitetura de Containers

```
┌─────────────────────────────────────────────────────────┐
│                    Docker Network                        │
│                                                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │   Frontend   │  │   Nginx      │  │   Redis      │ │
│  │   (Nginx)    │  │  (Gateway)   │  │   (Cache)    │ │
│  └──────┬───────┘  └──────┬───────┘  └──────────────┘ │
│         │                 │                            │
│         │                 │                            │
│  ┌──────▼─────────────────▼──────┐                    │
│  │                                │                    │
│  │  ┌──────────────┐             │                    │
│  │  │Login Service │             │                    │
│  │  │  (FastAPI)   │             │                    │
│  │  └──────┬───────┘             │                    │
│  │         │                      │                    │
│  │  ┌──────▼───────┐             │                    │
│  │  │  auth_db     │             │                    │
│  │  │ (PostgreSQL) │             │                    │
│  │  └──────────────┘             │                    │
│  │                                │                    │
│  │  ┌──────────────┐             │                    │
│  │  │Condo Service │             │                    │
│  │  │  (FastAPI)   │             │                    │
│  │  └──────┬───────┘             │                    │
│  │         │                      │                    │
│  │  ┌──────▼───────┐             │                    │
│  │  │  condo_db    │             │                    │
│  │  │ (PostgreSQL) │             │                    │
│  │  └──────────────┘             │                    │
│  │                                │                    │
│  │  ┌──────────────┐             │                    │
│  │  │Unit Service  │             │                    │
│  │  │  (FastAPI)   │             │                    │
│  │  └──────┬───────┘             │                    │
│  │         │                      │                    │
│  │  ┌──────▼───────┐             │                    │
│  │  │  unit_db     │             │                    │
│  │  │ (PostgreSQL) │             │                    │
│  │  └──────────────┘             │                    │
│  │                                │                    │
│  └────────────────────────────────┘                    │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

## 3. Estrutura de Arquivos Docker

```
SistemaCondominio/
├── docker-compose.yml              # Orquestração principal
├── docker-compose.prod.yml         # Configuração para produção
├── docker-compose.dev.yml          # Configuração para desenvolvimento
├── .env.example                    # Variáveis de ambiente
├── docker/
│   ├── nginx/
│   │   ├── nginx.conf
│   │   └── default.conf
│   └── postgres/
│       └── init-scripts/
│           ├── init-auth-db.sql
│           ├── init-condo-db.sql
│           └── init-unit-db.sql
├── frontend/
│   └── Dockerfile
├── backend/
│   ├── login-service/
│   │   └── Dockerfile
│   ├── condo-service/
│   │   └── Dockerfile
│   └── unit-service/
│       └── Dockerfile
```

## 4. Docker Compose - Configuração Principal

### 4.1 docker-compose.yml

```yaml
version: '3.8'

services:
  # Frontend
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: condominio-frontend
    ports:
      - "3000:80"
    depends_on:
      - nginx-gateway
    environment:
      - REACT_APP_API_URL=http://nginx-gateway
    networks:
      - condominio-network

  # API Gateway
  nginx-gateway:
    image: nginx:alpine
    container_name: condominio-nginx
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./docker/nginx/nginx.conf:/etc/nginx/nginx.conf
      - ./docker/nginx/default.conf:/etc/nginx/conf.d/default.conf
    depends_on:
      - login-service
      - condo-service
      - unit-service
    networks:
      - condominio-network

  # Login Service
  login-service:
    build:
      context: ./backend/login-service
      dockerfile: Dockerfile
    container_name: condominio-login-service
    ports:
      - "8001:8000"
    environment:
      - DATABASE_URL=postgresql://postgres:postgres@auth-db:5432/auth_db
      - JWT_SECRET=${JWT_SECRET}
      - JWT_ALGORITHM=HS256
      - LOG_LEVEL=INFO
    depends_on:
      - auth-db
    networks:
      - condominio-network
    volumes:
      - ./backend/login-service:/app
      - /app/__pycache__

  # Condo Service
  condo-service:
    build:
      context: ./backend/condo-service
      dockerfile: Dockerfile
    container_name: condominio-condo-service
    ports:
      - "8002:8000"
    environment:
      - DATABASE_URL=postgresql://postgres:postgres@condo-db:5432/condo_db
      - LOGIN_SERVICE_URL=http://login-service:8000
      - UNIT_SERVICE_URL=http://unit-service:8000
      - JWT_SECRET=${JWT_SECRET}
      - LOG_LEVEL=INFO
    depends_on:
      - condo-db
      - login-service
    networks:
      - condominio-network
    volumes:
      - ./backend/condo-service:/app
      - /app/__pycache__

  # Unit Service
  unit-service:
    build:
      context: ./backend/unit-service
      dockerfile: Dockerfile
    container_name: condominio-unit-service
    ports:
      - "8003:8000"
    environment:
      - DATABASE_URL=postgresql://postgres:postgres@unit-db:5432/unit_db
      - LOGIN_SERVICE_URL=http://login-service:8000
      - CONDO_SERVICE_URL=http://condo-service:8000
      - JWT_SECRET=${JWT_SECRET}
      - LOG_LEVEL=INFO
    depends_on:
      - unit-db
      - login-service
    networks:
      - condominio-network
    volumes:
      - ./backend/unit-service:/app
      - /app/__pycache__

  # Banco de Dados - Auth
  auth-db:
    image: postgres:15-alpine
    container_name: condominio-auth-db
    environment:
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=postgres
      - POSTGRES_DB=auth_db
    ports:
      - "5432:5432"
    volumes:
      - auth-db-data:/var/lib/postgresql/data
      - ./docker/postgres/init-scripts/init-auth-db.sql:/docker-entrypoint-initdb.d/init.sql
    networks:
      - condominio-network
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5

  # Banco de Dados - Condo
  condo-db:
    image: postgres:15-alpine
    container_name: condominio-condo-db
    environment:
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=postgres
      - POSTGRES_DB=condo_db
    ports:
      - "5433:5432"
    volumes:
      - condo-db-data:/var/lib/postgresql/data
      - ./docker/postgres/init-scripts/init-condo-db.sql:/docker-entrypoint-initdb.d/init.sql
    networks:
      - condominio-network
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5

  # Banco de Dados - Unit
  unit-db:
    image: postgres:15-alpine
    container_name: condominio-unit-db
    environment:
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=postgres
      - POSTGRES_DB=unit_db
    ports:
      - "5434:5432"
    volumes:
      - unit-db-data:/var/lib/postgresql/data
      - ./docker/postgres/init-scripts/init-unit-db.sql:/docker-entrypoint-initdb.d/init.sql
    networks:
      - condominio-network
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5

  # Redis (Opcional - Cache)
  redis:
    image: redis:7-alpine
    container_name: condominio-redis
    ports:
      - "6379:6379"
    volumes:
      - redis-data:/data
    networks:
      - condominio-network
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

networks:
  condominio-network:
    driver: bridge

volumes:
  auth-db-data:
  condo-db-data:
  unit-db-data:
  redis-data:
```

## 5. Dockerfiles

### 5.1 Frontend Dockerfile

```dockerfile
# frontend/Dockerfile
# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copia arquivos de dependências
COPY package*.json ./

# Instala dependências
RUN npm ci

# Copia código fonte
COPY . .

# Build da aplicação
RUN npm run build

# Production stage
FROM nginx:alpine

# Copia arquivos buildados
COPY --from=builder /app/dist /usr/share/nginx/html

# Copia configuração do Nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

### 5.2 Backend Dockerfile (Login Service)

```dockerfile
# backend/login-service/Dockerfile
FROM python:3.11-slim

WORKDIR /app

# Instala dependências do sistema
RUN apt-get update && apt-get install -y \
    gcc \
    postgresql-client \
    && rm -rf /var/lib/apt/lists/*

# Copia arquivos de dependências
COPY requirements.txt .

# Instala dependências Python
RUN pip install --no-cache-dir -r requirements.txt

# Copia código fonte
COPY . .

# Expõe porta
EXPOSE 8000

# Comando para rodar a aplicação
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### 5.3 Backend Dockerfile (Condo Service e Unit Service)

Mesma estrutura do Login Service, apenas mudando o contexto de build.

## 6. Nginx Configuration

### 6.1 nginx.conf

```nginx
# docker/nginx/nginx.conf
user nginx;
worker_processes auto;
error_log /var/log/nginx/error.log warn;
pid /var/run/nginx.pid;

events {
    worker_connections 1024;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    log_format main '$remote_addr - $remote_user [$time_local] "$request" '
                    '$status $body_bytes_sent "$http_referer" '
                    '"$http_user_agent" "$http_x_forwarded_for"';

    access_log /var/log/nginx/access.log main;

    sendfile on;
    tcp_nopush on;
    tcp_nodelay on;
    keepalive_timeout 65;
    types_hash_max_size 2048;

    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types text/plain text/css text/xml text/javascript 
               application/json application/javascript application/xml+rss;

    include /etc/nginx/conf.d/*.conf;
}
```

### 6.2 default.conf (API Gateway)

```nginx
# docker/nginx/default.conf
upstream login-service {
    server login-service:8000;
}

upstream condo-service {
    server condo-service:8000;
}

upstream unit-service {
    server unit-service:8000;
}

upstream frontend {
    server frontend:80;
}

server {
    listen 80;
    server_name localhost;

    client_max_body_size 10M;

    # Frontend
    location / {
        proxy_pass http://frontend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Login Service
    location /api/auth/ {
        proxy_pass http://login-service;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /api/users/ {
        proxy_pass http://login-service;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /api/groups/ {
        proxy_pass http://login-service;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /api/roles/ {
        proxy_pass http://login-service;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /api/permissions/ {
        proxy_pass http://login-service;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Condo Service
    location /api/condos/ {
        proxy_pass http://condo-service;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /api/employees/ {
        proxy_pass http://condo-service;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /api/visitors/ {
        proxy_pass http://condo-service;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /api/meetings/ {
        proxy_pass http://condo-service;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /api/minutes/ {
        proxy_pass http://condo-service;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /api/announcements/ {
        proxy_pass http://condo-service;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /api/patrimony/ {
        proxy_pass http://condo-service;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /api/events/ {
        proxy_pass http://condo-service;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /api/documents/ {
        proxy_pass http://condo-service;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /api/audit-logs/ {
        proxy_pass http://condo-service;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Unit Service
    location /api/units/ {
        proxy_pass http://unit-service;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /api/reservations/ {
        proxy_pass http://unit-service;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /api/purchase-budgets/ {
        proxy_pass http://unit-service;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /api/service-budgets/ {
        proxy_pass http://unit-service;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /api/providers/ {
        proxy_pass http://unit-service;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /api/common-areas/ {
        proxy_pass http://unit-service;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## 7. Scripts de Inicialização do Banco

### 7.1 init-auth-db.sql

```sql
-- docker/postgres/init-scripts/init-auth-db.sql
-- Scripts de inicialização do banco auth_db
-- (Criar extensões, configurações iniciais, etc.)

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
```

### 7.2 init-condo-db.sql e init-unit-db.sql

Estrutura similar, adaptada para cada banco.

## 8. Variáveis de Ambiente

### 8.1 .env.example

```env
# JWT
JWT_SECRET=your-secret-key-change-in-production
JWT_ALGORITHM=HS256
JWT_EXPIRATION_HOURS=1
JWT_REFRESH_EXPIRATION_DAYS=7

# Database
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres

# Services URLs (para comunicação interna)
LOGIN_SERVICE_URL=http://login-service:8000
CONDO_SERVICE_URL=http://condo-service:8000
UNIT_SERVICE_URL=http://unit-service:8000

# Frontend
REACT_APP_API_URL=http://localhost

# Redis (opcional)
REDIS_URL=redis://redis:6379

# Logging
LOG_LEVEL=INFO
```

## 9. Comandos Docker

### 9.1 Desenvolvimento

```bash
# Build e start de todos os serviços
docker-compose up --build

# Start em background
docker-compose up -d

# Ver logs
docker-compose logs -f

# Ver logs de um serviço específico
docker-compose logs -f login-service

# Parar todos os serviços
docker-compose down

# Parar e remover volumes
docker-compose down -v

# Rebuild de um serviço específico
docker-compose build login-service
docker-compose up -d login-service
```

### 9.2 Executar Comandos nos Containers

```bash
# Executar migrações
docker-compose exec login-service alembic upgrade head
docker-compose exec condo-service alembic upgrade head
docker-compose exec unit-service alembic upgrade head

# Acessar shell do container
docker-compose exec login-service bash

# Acessar banco de dados
docker-compose exec auth-db psql -U postgres -d auth_db
```

## 10. Health Checks

### 10.1 Health Check Endpoints

Cada serviço expõe um endpoint de health:

```python
# backend/*/app/main.py
@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "login-service",
        "version": "1.0.0"
    }
```

### 10.2 Docker Health Checks

Já configurados no docker-compose.yml para os bancos de dados.

## 11. Volumes e Persistência

### 11.1 Volumes Nomeados

- `auth-db-data`: Dados do banco auth_db
- `condo-db-data`: Dados do banco condo_db
- `unit-db-data`: Dados do banco unit_db
- `redis-data`: Dados do Redis

### 11.2 Volumes de Desenvolvimento

Em desenvolvimento, código fonte é montado como volume para hot-reload:

```yaml
volumes:
  - ./backend/login-service:/app
  - /app/__pycache__  # Exclui cache do Python
```

## 12. Produção

### 12.1 docker-compose.prod.yml

```yaml
version: '3.8'

services:
  # Override para produção
  login-service:
    build:
      context: ./backend/login-service
      dockerfile: Dockerfile.prod
    environment:
      - LOG_LEVEL=WARNING
    # Sem volumes de desenvolvimento
    # Usar secrets do Docker
```

### 12.2 Considerações de Produção

- Usar secrets do Docker para senhas
- Configurar SSL/TLS no Nginx
- Usar imagens otimizadas (multi-stage builds)
- Configurar backups automáticos dos volumes
- Usar orquestrador (Kubernetes) para alta disponibilidade
- Configurar monitoramento e alertas

## 13. Troubleshooting

### 13.1 Problemas Comuns

**Container não inicia:**
```bash
docker-compose logs <service-name>
```

**Banco de dados não conecta:**
- Verificar variáveis de ambiente
- Verificar se o banco está healthy: `docker-compose ps`

**Porta já em uso:**
- Alterar porta no docker-compose.yml
- Verificar processos usando a porta: `netstat -ano | findstr :8000`

**Volumes corrompidos:**
```bash
docker-compose down -v
docker-compose up --build
```

## 14. Desenvolvimento com Hot Reload

### 14.1 Backend (FastAPI)

```yaml
# docker-compose.dev.yml
services:
  login-service:
    command: uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
    volumes:
      - ./backend/login-service:/app
```

### 14.2 Frontend (React)

Usar Vite dev server em desenvolvimento local, não em container.






