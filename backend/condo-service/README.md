# Condo Service

Microserviço de gerenciamento de condomínio do sistema de administração de condomínio.

## Funcionalidades

- CRUD de condomínios
- Configuração de e-mail
- CRUD de funcionários com histórico
- Controle de visitantes
- CRUD de patrimônio com histórico
- CRUD de avisos com histórico e quadro de avisos
- CRUD de eventos
- CRUD de reuniões com histórico
- CRUD de atas com geração de PDF e envio por e-mail
- CRUD de documentos
- Logs de auditoria

## Tecnologias

- Python 3.11+
- FastAPI
- SQLAlchemy
- PostgreSQL
- WeasyPrint (PDF)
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

### Condomínios
- `GET /api/condos` - Listar condomínios
- `POST /api/condos` - Criar condomínio
- `GET /api/condos/{id}` - Obter condomínio
- `PUT /api/condos/{id}` - Atualizar condomínio
- `DELETE /api/condos/{id}` - Deletar condomínio

### Reuniões
- `GET /api/meetings` - Listar reuniões
- `POST /api/meetings` - Criar reunião
- `GET /api/meetings/{id}/history` - Histórico da reunião

### Atas
- `POST /api/minutes` - Criar ata
- `POST /api/minutes/{id}/generate-pdf` - Gerar PDF
- `POST /api/minutes/{id}/send-email` - Enviar por e-mail

### Auditoria
- `GET /api/audit-logs` - Listar logs
- `GET /api/audit-logs/{id}` - Obter log

## Documentação

A documentação automática está disponível em:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Integração com Login Service

O serviço valida tokens JWT através do Login Service e verifica permissões antes de executar ações.

## Testes

Execute os testes:
```bash
pytest
```

## Docker

Construa a imagem:
```bash
docker build -t condo-service .
```

Execute o container:
```bash
docker run -p 8000:8000 --env-file .env condo-service
```






