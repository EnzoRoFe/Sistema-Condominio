# Sistema de Administração de Condomínio

Sistema completo de administração de condomínio desenvolvido com arquitetura de microserviços.

## 🚀 Início Rápido

### Pré-requisitos

- Docker 20.10+
- Docker Compose 2.0+
- 8GB RAM mínimo recomendado

### Instalação e Execução

1. **Clone o repositório** (se aplicável)

2. **Configure as variáveis de ambiente** (opcional):
```bash
# O sistema funciona com valores padrão
# Veja os arquivos env.example em cada serviço para referência
```

3. **Inicie todos os serviços**:
```bash
docker compose up -d --build
```

4. **Aguarde alguns segundos** para os bancos de dados iniciarem

5. **Execute as migrações**:
```bash
# Login Service
docker exec -it login-service alembic upgrade head

# Condo Service
docker exec -it condo-service alembic upgrade head

# Unit Service
docker exec -it unit-service alembic upgrade head
```

6. **Crie o usuário administrador inicial**:
```bash
docker exec -it login-service python scripts/create_admin.py
```

7. **Crie dados iniciais (opcional, mas recomendado)**:
```bash
docker exec -it login-service python scripts/create_initial_data.py
```
Este script cria um exemplo de cada tipo de cadastro (condomínio, grupo, função, usuário, unidade, funcionário, visitante, evento, reunião, ata, patrimônio, etc.) para facilitar a criação de novos cadastros.

8. **Acesse o sistema**:
- **Frontend (via Gateway)**: http://localhost:8080
- **API Gateway**: http://localhost:8080/api
- **Swagger Docs** (acesso direto aos serviços): 
  - Login Service: http://localhost:8000/docs
  - Condo Service: http://localhost:8001/docs
  - Unit Service: http://localhost:8002/docs
- **PGAdmin**: http://localhost:5050
  - Email: `admin@admin.com`
  - Senha: `admin`

### 🔐 Credenciais de Acesso

Após executar o script de criação do usuário admin:

- **Usuário**: `admin`
- **Senha**: `admin123`

⚠️ **IMPORTANTE**: Altere a senha após o primeiro login!

## 📚 Documentação Completa

Consulte a documentação para informações detalhadas:
- **[Instruções de Execução](INSTRUCOES_EXECUCAO.md)**: Guia completo passo a passo
- **[Resumo das Correções](RESUMO_CORRECOES.md)**: Todas as correções realizadas
- **[Documentação Final](DOCUMENTACAO_FINAL.md)**: Arquitetura, APIs, fluxos e modelo de dados

## 🏗️ Arquitetura

O sistema é composto por:

- **3 Microserviços Backend** (Python/FastAPI):
  - Login Service (porta 8000) - Autenticação e autorização
  - Condo Service (porta 8001) - Gerenciamento de condomínio
  - Unit Service (porta 8002) - Gerenciamento de unidades e reservas

- **Frontend** (React/TypeScript):
  - Interface web completa com Material-UI
  - Acessível via Gateway na porta 8080

- **Infraestrutura**:
  - 3 bancos PostgreSQL (um por microserviço)
  - Nginx Gateway (porta 8080) - Roteamento de todas as requisições
  - PGAdmin para gerenciamento de bancos

### 🔄 Fluxo de Requisições

```
Cliente → http://localhost:8080 → Nginx Gateway
                                    ├─→ / → Frontend (SPA)
                                    └─→ /api/* → Backend Services
```

## 🛠️ Comandos Úteis

```bash
# Ver status de todos os containers
docker compose ps

# Ver logs de todos os serviços
docker compose logs -f

# Ver logs de um serviço específico
docker compose logs -f nginx-gateway

# Parar todos os serviços
docker compose down

# Parar e remover volumes (CUIDADO: apaga dados!)
docker compose down -v

# Reiniciar um serviço específico
docker compose restart login-service
```

## 📋 Funcionalidades

- ✅ Autenticação e autorização (JWT)
- ✅ Gerenciamento de usuários, grupos, funções e permissões
- ✅ Cadastro de condomínios e unidades
- ✅ Controle de visitantes
- ✅ Reservas de áreas comuns
- ✅ Orçamentos de compras e serviços
- ✅ Eventos e reuniões
- ✅ Geração de atas em PDF
- ✅ Quadro de avisos
- ✅ Gestão de patrimônio
- ✅ Documentos
- ✅ Logs de auditoria

## 🛠️ Tecnologias

- **Backend**: Python 3.11+, FastAPI, SQLAlchemy, Pydantic, JWT
- **Frontend**: React 18, TypeScript, Material-UI, Redux Toolkit
- **Banco de Dados**: PostgreSQL 15
- **Containerização**: Docker, Docker Compose
- **API Gateway**: Nginx

📖 **Para uma explicação detalhada de cada tecnologia e por que foi escolhida, consulte [TECNOLOGIAS.md](TECNOLOGIAS.md)**

## 📝 Licença

Este projeto é um sistema acadêmico.

---

Para mais informações, consulte a [Documentação Final](DOCUMENTACAO_FINAL.md).
