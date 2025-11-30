# Instruções de Execução - Sistema de Condomínio

## 📋 Pré-requisitos

- Docker 20.10+
- Docker Compose 2.0+
- 8GB RAM mínimo recomendado

## 🚀 Execução Completa

### 1. Configurar Variáveis de Ambiente (Opcional)

O sistema funciona com valores padrão, mas você pode criar um arquivo `.env` na raiz do projeto:

```bash
# Exemplo .env (opcional)
SECRET_KEY=your-secret-key-change-in-production
JWT_SECRET=your-jwt-secret-change-in-production
AUTH_DB_PASSWORD=postgres
CONDO_DB_PASSWORD=postgres
UNIT_DB_PASSWORD=postgres
```

### 2. Construir e Iniciar Todos os Serviços

```bash
docker compose up -d --build
```

Este comando irá:
- Construir todas as imagens Docker
- Criar os containers
- Configurar as redes
- Iniciar todos os serviços

### 3. Aguardar Inicialização dos Bancos

Aguarde alguns segundos para os bancos de dados ficarem prontos (healthcheck).

### 4. Executar Migrações

Execute as migrações do Alembic em cada serviço:

```bash
# Login Service
docker exec -it login-service alembic upgrade head

# Condo Service
docker exec -it condo-service alembic upgrade head

# Unit Service
docker exec -it unit-service alembic upgrade head
```

### 5. Criar Usuário Administrador Inicial

```bash
docker exec -it login-service python scripts/create_admin.py
```

**Credenciais padrão:**
- **Usuário**: `admin`
- **Senha**: `admin123`

⚠️ **IMPORTANTE**: Altere a senha após o primeiro login!

### 6. Acessar o Sistema

- **Frontend (via Gateway)**: http://localhost:8080
- **API Gateway**: http://localhost:8080/api
- **Swagger Docs**:
  - Login Service: http://localhost:8000/docs
  - Condo Service: http://localhost:8001/docs
  - Unit Service: http://localhost:8002/docs
- **PGAdmin**: http://localhost:5050
  - Email: admin@admin.com
  - Senha: admin

## 🔍 Verificar Status dos Serviços

```bash
# Ver status de todos os containers
docker compose ps

# Ver logs de todos os serviços
docker compose logs -f

# Ver logs de um serviço específico
docker compose logs -f login-service
docker compose logs -f nginx-gateway
```

## 🛠️ Comandos Úteis

### Parar Todos os Serviços
```bash
docker compose down
```

### Parar e Remover Volumes (CUIDADO: apaga dados!)
```bash
docker compose down -v
```

### Reiniciar um Serviço Específico
```bash
docker compose restart login-service
```

### Reconstruir um Serviço Específico
```bash
docker compose up -d --build login-service
```

### Executar Comando em um Container
```bash
docker exec -it login-service bash
docker exec -it condo-service bash
docker exec -it unit-service bash
```

### Verificar Health Checks
```bash
# Verificar se os serviços estão saudáveis
docker compose ps
# Todos devem mostrar "healthy" ou "running"
```

## 📝 Estrutura de Portas

- **8080**: Nginx Gateway (entrada principal - frontend + APIs)
- **8000**: Login Service (direto)
- **8001**: Condo Service (direto)
- **8002**: Unit Service (direto)
- **5432**: PostgreSQL Auth DB
- **5433**: PostgreSQL Condo DB
- **5434**: PostgreSQL Unit DB
- **5050**: PGAdmin

## 🔧 Troubleshooting

### Erro 404 no Nginx

1. Verifique se o nginx-gateway está rodando:
   ```bash
   docker compose ps nginx-gateway
   ```

2. Verifique os logs:
   ```bash
   docker compose logs nginx-gateway
   ```

3. Verifique se o frontend está rodando:
   ```bash
   docker compose ps frontend
   ```

### Erro de Conexão com Banco de Dados

1. Verifique se os bancos estão saudáveis:
   ```bash
   docker compose ps | grep postgres
   ```

2. Aguarde alguns segundos e tente novamente (healthcheck pode estar em progresso)

### Erro de Migração Alembic

1. Verifique se o banco está acessível:
   ```bash
   docker exec -it login-service ping postgres-auth
   ```

2. Verifique as variáveis de ambiente:
   ```bash
   docker exec -it login-service env | grep DATABASE_URL
   ```

### Frontend não carrega

1. Verifique se o build do frontend foi bem-sucedido:
   ```bash
   docker compose logs frontend
   ```

2. Verifique se o nginx do frontend está servindo os arquivos:
   ```bash
   docker exec -it frontend ls -la /usr/share/nginx/html
   ```

## 📚 Arquitetura

### Fluxo de Requisições

1. **Frontend** → Nginx Gateway (porta 8080)
2. **Nginx Gateway** → Roteia:
   - `/` → Frontend container
   - `/api/*` → Serviços backend apropriados

### Serviços Backend

- **login-service**: Autenticação, autorização, usuários, grupos, funções, permissões
- **condo-service**: Condomínios, funcionários, visitantes, patrimônio, avisos, eventos, reuniões, atas, documentos
- **unit-service**: Unidades, prestadores, áreas comuns, reservas, orçamentos

### Bancos de Dados

- **auth_db**: Dados do login-service
- **condo_db**: Dados do condo-service
- **unit_db**: Dados do unit-service

## 🔐 Segurança

⚠️ **IMPORTANTE PARA PRODUÇÃO:**

1. Altere todas as senhas padrão
2. Use secrets seguros para JWT_SECRET e SECRET_KEY
3. Configure CORS adequadamente
4. Use HTTPS em produção
5. Configure firewall adequadamente
6. Faça backup regular dos volumes

## 📞 Suporte

Em caso de problemas:

1. Verifique os logs: `docker compose logs -f`
2. Verifique o status: `docker compose ps`
3. Verifique os health checks
4. Consulte a documentação em `DOCUMENTACAO_FINAL.md`






