# Fluxos Principais do Sistema

## 1. Fluxo de Login

### 1.1 Diagrama de Sequência

```
Frontend → Login Service → auth_db
    ↓
1. POST /api/auth/login (username, password)
    ↓
2. Valida credenciais no banco
    ↓
3. Gera JWT token + refresh token
    ↓
4. Cria sessão no banco
    ↓
5. Registra log de auditoria (login)
    ↓
6. Retorna token + dados do usuário + permissões
    ↓
Frontend armazena token no localStorage
```

### 1.2 Detalhamento

1. **Usuário insere credenciais** no frontend
2. **Frontend envia** `POST /api/auth/login` com username e password
3. **Login Service**:
   - Busca usuário no `auth_db` por username
   - Valida senha (hash comparison)
   - Verifica se usuário está ativo
   - Busca grupos e permissões do usuário
4. **Gera tokens**:
   - JWT token (expira em 1 hora)
   - Refresh token (expira em 7 dias)
5. **Cria sessão** na tabela `sessions`
6. **Registra log** na tabela `audit_logs` (action: 'login')
7. **Retorna resposta**:
   ```json
   {
     "token": "eyJ...",
     "refresh_token": "eyJ...",
     "user": {
       "id": 1,
       "username": "admin",
       "condo_id": 1,
       "unit_id": null
     },
     "permissions": ["condo:create", "unit:read", ...]
   }
   ```
8. **Frontend**:
   - Armazena token no `localStorage`
   - Redireciona para tela principal
   - Armazena dados do usuário no estado da aplicação

---

## 2. Fluxo de Permissões

### 2.1 Verificação de Permissões

#### 2.1.1 No Frontend (Navegação)

```
Frontend (Router Guard)
    ↓
1. Verifica se token existe
    ↓
2. Decodifica token (sem validar no servidor)
    ↓
3. Verifica permissões no payload do token
    ↓
4. Permite ou bloqueia acesso à rota
```

#### 2.1.2 No Backend (Ações)

```
Request → Middleware de Autenticação
    ↓
1. Extrai token do header Authorization
    ↓
2. Valida token no Login Service
    ↓
3. Login Service retorna usuário + permissões
    ↓
4. Middleware verifica permissão necessária
    ↓
5. Se autorizado: passa para controller
   Se não autorizado: retorna 403 Forbidden
```

### 2.2 Hierarquia de Permissões

```
Grupo → Roles → Permissions
  ↓
Usuário → Grupos → Permissions (agregadas)
```

**Exemplo**:
- Grupo: "Administradores"
  - Role: "Admin"
    - Permissions: `condo:*`, `unit:*`, `meeting:*`
- Grupo: "Síndicos"
  - Role: "Manager"
    - Permissions: `meeting:create`, `meeting:read`, `announcement:*`
- Grupo: "Moradores"
  - Role: "Resident"
    - Permissions: `reservation:create`, `reservation:read`, `announcement:read`

---

## 3. Fluxo de Navegação

### 3.1 Inicialização da Aplicação

```
1. App carrega
    ↓
2. Verifica localStorage por token
    ↓
3. Se token existe:
   - Valida token no Login Service
   - Se válido: carrega dados do usuário
   - Se inválido: redireciona para login
    ↓
4. Se token não existe:
   - Redireciona para login
```

### 3.2 Navegação Entre Telas

```
Usuário clica em menu/rota
    ↓
Router Guard intercepta
    ↓
Verifica permissão necessária
    ↓
Se autorizado:
   - Carrega componente
   - Faz requisição para API correspondente
   - Renderiza dados
    ↓
Se não autorizado:
   - Mostra mensagem de acesso negado
   - Redireciona para tela principal
```

### 3.3 Estrutura de Rotas

```
/ (Tela Principal)
  ├── /login
  ├── /dashboard
  ├── /condominios
  │   ├── /cadastro
  │   └── /configuracao
  ├── /unidades
  │   ├── /lista
  │   └── /cadastro
  ├── /usuarios
  ├── /funcionarios
  ├── /visitantes
  ├── /reservas
  ├── /orçamentos
  │   ├── /compras
  │   └── /servicos
  ├── /reunioes
  ├── /atas
  ├── /avisos
  ├── /patrimonio
  ├── /documentos
  ├── /eventos
  └── /auditoria
```

---

## 4. Fluxo de Ações (CRUD)

### 4.1 Criar Recurso (Exemplo: Criar Reunião)

```
Frontend (Formulário)
    ↓
1. Usuário preenche dados
    ↓
2. Submete formulário
    ↓
3. Frontend valida dados localmente
    ↓
4. POST /api/meetings
   Headers: { "Authorization": "Bearer <token>" }
   Body: { "title": "...", "meeting_date": "...", ... }
    ↓
5. Condo Service (Middleware)
   - Valida token no Login Service
   - Verifica permissão "meeting:create"
    ↓
6. Condo Service (Controller)
   - Valida dados de entrada
   - Adiciona condo_id do usuário
   - Adiciona created_by (user_id)
    ↓
7. Condo Service (Service Layer)
   - Cria registro no banco (condo_db.meetings)
   - Cria histórico (condo_db.meeting_history)
   - Cria log de auditoria (condo_db.audit_logs)
    ↓
8. Retorna 201 Created + dados do recurso
    ↓
9. Frontend
   - Mostra mensagem de sucesso
   - Atualiza lista ou redireciona
```

### 4.2 Atualizar Recurso (Exemplo: Atualizar Reunião)

```
Frontend
    ↓
1. PUT /api/meetings/{id}
   Headers: { "Authorization": "Bearer <token>" }
   Body: { "title": "...", ... }
    ↓
2. Condo Service (Middleware)
   - Valida token
   - Verifica permissão "meeting:update"
    ↓
3. Condo Service (Controller)
   - Busca reunião no banco
   - Verifica se usuário tem permissão (owner ou admin)
   - Valida dados
    ↓
4. Condo Service (Service Layer)
   - Atualiza registro
   - Cria entrada no histórico
   - Cria log de auditoria
    ↓
5. Retorna 200 OK + dados atualizados
```

### 4.3 Deletar Recurso (Exemplo: Deletar Reunião)

```
Frontend
    ↓
1. DELETE /api/meetings/{id}
   Headers: { "Authorization": "Bearer <token>" }
    ↓
2. Condo Service (Middleware)
   - Valida token
   - Verifica permissão "meeting:delete"
    ↓
3. Condo Service (Controller)
   - Busca reunião
   - Verifica permissão
   - Verifica se pode deletar (ex: não pode deletar reunião finalizada)
    ↓
4. Condo Service (Service Layer)
   - Soft delete ou hard delete (dependendo da regra)
   - Cria entrada no histórico
   - Cria log de auditoria
    ↓
5. Retorna 200 OK
```

---

## 5. Fluxo de Envio de E-mail (Reuniões/Atas)

### 5.1 Enviar Reunião por E-mail

```
Frontend
    ↓
1. POST /api/meetings/{id}/send-email
   Headers: { "Authorization": "Bearer <token>" }
    ↓
2. Condo Service (Middleware)
   - Valida token
   - Verifica permissão "meeting:send_email"
    ↓
3. Condo Service (Controller)
   - Busca reunião no banco
   - Busca configuração de e-mail do condomínio
   - Busca lista de destinatários (usuários do condomínio)
    ↓
4. Condo Service (Email Service)
   - Gera template HTML do e-mail
   - Conecta ao SMTP do condomínio
   - Envia e-mail para cada destinatário
    ↓
5. Condo Service (Service Layer)
   - Atualiza status da reunião
   - Cria entrada no histórico (action: 'email_sent')
   - Cria log de auditoria
    ↓
6. Retorna 200 OK
```

### 5.2 Enviar Ata por E-mail

Fluxo similar ao de reunião, mas:
- Gera PDF da ata antes de enviar
- Inclui PDF como anexo no e-mail

---

## 6. Fluxo de Auditoria

### 6.1 Registro de Logs

Toda ação crítica registra log automaticamente:

```
Ação do Usuário
    ↓
Service Layer executa ação
    ↓
Antes de retornar resposta:
    ↓
1. Cria registro em audit_logs:
   - user_id
   - action (ex: 'meeting_created')
   - resource_type (ex: 'meeting')
   - resource_id
   - ip_address
   - user_agent
   - details (JSON com dados relevantes)
   - created_at
```

### 6.2 Visualização de Logs

```
Frontend (Tela de Auditoria)
    ↓
1. GET /api/audit-logs
   Query params: ?user_id=1&resource_type=meeting&date_from=...
   Headers: { "Authorization": "Bearer <token>" }
    ↓
2. Condo Service (Middleware)
   - Valida token
   - Verifica permissão "audit:read"
    ↓
3. Condo Service (Controller)
   - Busca logs no banco (com filtros)
   - Agrega logs de todos os serviços (se necessário)
    ↓
4. Retorna lista de logs
    ↓
5. Frontend
   - Renderiza tabela de logs
   - Permite filtros e busca
```

---

## 7. Fluxo de Reserva de Área Comum

```
Frontend (Formulário de Reserva)
    ↓
1. Usuário seleciona área comum e data/hora
    ↓
2. Frontend valida disponibilidade (opcional - pode verificar no backend)
    ↓
3. POST /api/reservations
   Body: {
     "common_area_id": 1,
     "unit_id": 1,
     "reservation_date": "2024-01-15",
     "start_time": "14:00",
     "end_time": "16:00"
   }
    ↓
4. Unit Service (Middleware)
   - Valida token
   - Verifica permissão "reservation:create"
    ↓
5. Unit Service (Controller)
   - Valida dados
   - Verifica se área comum existe e está ativa
   - Verifica se unidade existe e pertence ao condomínio
   - Verifica conflitos de horário (outras reservas)
    ↓
6. Unit Service (Service Layer)
   - Cria reserva no banco
   - Status inicial: "pending" ou "confirmed" (dependendo da regra)
   - Cria log de auditoria
    ↓
7. Retorna 201 Created + dados da reserva
    ↓
8. Frontend
   - Mostra confirmação
   - Atualiza calendário de reservas
```

---

## 8. Fluxo de Orçamento (Compras/Serviços)

### 8.1 Criar Orçamento de Compra

```
Frontend
    ↓
1. POST /api/purchase-budgets
   Body: {
     "title": "Compra de material de limpeza",
     "provider_id": 1,
     "items": [
       { "description": "...", "quantity": 10, "unit_price": 50.00 }
     ]
   }
    ↓
2. Unit Service (Middleware)
   - Valida token
   - Verifica permissão "budget:create"
    ↓
3. Unit Service (Controller)
   - Valida dados
   - Calcula total_amount
   - Status inicial: "draft"
    ↓
4. Unit Service (Service Layer)
   - Cria orçamento no banco
   - Cria itens do orçamento
   - Cria entrada no histórico
   - Cria log de auditoria
    ↓
5. Retorna 201 Created
```

### 8.2 Aprovar Orçamento

```
Frontend (Ação de Aprovação)
    ↓
1. POST /api/purchase-budgets/{id}/approve
   Headers: { "Authorization": "Bearer <token>" }
    ↓
2. Unit Service (Middleware)
   - Valida token
   - Verifica permissão "budget:approve"
    ↓
3. Unit Service (Controller)
   - Busca orçamento
   - Verifica se status é "pending_approval"
   - Verifica se usuário tem permissão para aprovar
    ↓
4. Unit Service (Service Layer)
   - Atualiza status para "approved"
   - Define approved_by e approval_date
   - Cria entrada no histórico
   - Cria log de auditoria
    ↓
5. Retorna 200 OK
```

---

## 9. Fluxo de Controle de Visitantes

```
Frontend (Portaria)
    ↓
1. POST /api/visitors
   Body: {
     "visitor_name": "João Silva",
     "visitor_document": "12345678900",
     "unit_id": 1
   }
    ↓
2. Condo Service (Middleware)
   - Valida token
   - Verifica permissão "visitor:create"
    ↓
3. Condo Service (Controller)
   - Valida dados
   - Verifica se unidade existe
   - Status inicial: "pending"
    ↓
4. Condo Service (Service Layer)
   - Cria registro de visitante
   - Cria log de auditoria
    ↓
5. Retorna 201 Created
    ↓
6. Frontend (Morador aprova)
   POST /api/visitors/{id}/authorize
    ↓
7. Condo Service
   - Atualiza status para "authorized"
   - Define entry_time
   - Cria log de auditoria
    ↓
8. Frontend (Portaria registra saída)
   POST /api/visitors/{id}/exit
    ↓
9. Condo Service
   - Atualiza status para "exited"
   - Define exit_time
   - Cria log de auditoria
```

---

## 10. Fluxo de Geração de PDF (Reuniões/Atas)

```
Frontend
    ↓
1. POST /api/minutes/{id}/generate-pdf
   Headers: { "Authorization": "Bearer <token>" }
    ↓
2. Condo Service (Middleware)
   - Valida token
   - Verifica permissão "minutes:read"
    ↓
3. Condo Service (Controller)
   - Busca ata no banco
   - Busca dados da reunião associada
    ↓
4. Condo Service (PDF Service)
   - Gera PDF usando template
   - Inclui cabeçalho do condomínio
   - Inclui conteúdo da ata formatado
   - Inclui assinaturas (se houver)
    ↓
5. Retorna PDF como resposta (Content-Type: application/pdf)
    ↓
6. Frontend
   - Abre PDF em nova aba ou faz download
```






