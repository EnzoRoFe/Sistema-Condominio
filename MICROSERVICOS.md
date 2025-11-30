# Definição dos Microserviços

## 1. Login Service

### 1.1 Responsabilidades
- Autenticação de usuários (login/logout)
- Gerenciamento de sessões e tokens JWT
- Autorização baseada em grupos e permissões
- CRUD de usuários
- CRUD de grupos
- CRUD de funções (roles)
- CRUD de permissões
- Validação de permissões para outros serviços
- Logs de auditoria de autenticação

### 1.2 Modelos de Dados (auth_db)

#### users
- id (PK)
- username (unique)
- email (unique)
- password_hash
- full_name
- condo_id (FK para condo_db)
- unit_id (FK para unit_db, nullable)
- is_active
- created_at
- updated_at
- last_login

#### groups
- id (PK)
- name (unique)
- description
- condo_id (FK)
- created_at
- updated_at

#### roles
- id (PK)
- name (unique)
- description
- created_at
- updated_at

#### permissions
- id (PK)
- name (unique)
- resource (ex: 'condo', 'unit', 'meeting')
- action (ex: 'create', 'read', 'update', 'delete')
- description
- created_at

#### user_groups
- user_id (FK)
- group_id (FK)
- assigned_at

#### role_permissions
- role_id (FK)
- permission_id (FK)

#### group_roles
- group_id (FK)
- role_id (FK)

#### sessions
- id (PK)
- user_id (FK)
- token_hash
- expires_at
- created_at
- last_activity

#### audit_logs
- id (PK)
- user_id (FK, nullable)
- action (ex: 'login', 'logout', 'permission_denied')
- resource_type
- resource_id
- ip_address
- user_agent
- created_at

### 1.3 Endpoints Principais

```
POST   /api/auth/login
POST   /api/auth/logout
POST   /api/auth/refresh
GET    /api/auth/me
GET    /api/auth/validate-token

GET    /api/users
POST   /api/users
GET    /api/users/{id}
PUT    /api/users/{id}
DELETE /api/users/{id}

GET    /api/groups
POST   /api/groups
GET    /api/groups/{id}
PUT    /api/groups/{id}
DELETE /api/groups/{id}

GET    /api/roles
POST   /api/roles
GET    /api/roles/{id}
PUT    /api/roles/{id}
DELETE /api/roles/{id}

GET    /api/permissions
POST   /api/permissions
GET    /api/permissions/{id}
PUT    /api/permissions/{id}
DELETE /api/permissions/{id}

GET    /api/users/{id}/permissions
POST   /api/users/{id}/groups
DELETE /api/users/{id}/groups/{group_id}

GET    /api/audit-logs
```

### 1.4 Integrações
- Valida tokens JWT para outros serviços
- Fornece informações de permissões via API interna
- Consulta condo_db para validar condo_id
- Consulta unit_db para validar unit_id

---

## 2. Condo/Core Service

### 2.1 Responsabilidades
- Gerenciamento de condomínios
- Configuração de e-mail do condomínio
- CRUD de funcionários
- Controle de visitantes
- Cadastro de patrimônio
- Gestão de avisos e quadro de avisos
- Cadastro de eventos
- Gestão de reuniões (CRUD + histórico + emissão + envio por e-mail)
- Gestão de atas (CRUD + histórico + emissão + envio por e-mail)
- Cadastro de documentos
- Logs de auditoria de todas as ações

### 2.2 Modelos de Dados (condo_db)

#### condos
- id (PK)
- name
- cnpj (unique)
- address
- email
- email_password (encrypted)
- smtp_server
- smtp_port
- is_active
- created_at
- updated_at

#### employees
- id (PK)
- condo_id (FK)
- name
- cpf
- role (ex: 'porteiro', 'zelador', 'administrador')
- hire_date
- salary
- is_active
- created_at
- updated_at

#### employee_history
- id (PK)
- employee_id (FK)
- action (ex: 'hired', 'promoted', 'salary_change', 'terminated')
- details (JSON)
- changed_by (FK para users)
- created_at

#### visitors
- id (PK)
- condo_id (FK)
- unit_id (FK para unit_db)
- visitor_name
- visitor_document
- entry_time
- exit_time
- authorized_by (FK para users)
- status (ex: 'pending', 'authorized', 'inside', 'exited')
- created_at

#### patrimony
- id (PK)
- condo_id (FK)
- name
- description
- category (ex: 'equipment', 'furniture', 'vehicle')
- acquisition_date
- acquisition_value
- current_value
- location
- status (ex: 'active', 'maintenance', 'disposed')
- created_at
- updated_at

#### patrimony_history
- id (PK)
- patrimony_id (FK)
- action (ex: 'created', 'updated', 'maintenance', 'disposed')
- details (JSON)
- changed_by (FK para users)
- created_at

#### announcements
- id (PK)
- condo_id (FK)
- title
- content
- priority (ex: 'low', 'medium', 'high')
- target_audience (ex: 'all', 'owners', 'residents')
- publish_date
- expiry_date
- is_published
- created_by (FK para users)
- created_at
- updated_at

#### announcement_history
- id (PK)
- announcement_id (FK)
- action (ex: 'created', 'updated', 'published', 'unpublished')
- changed_by (FK para users)
- created_at

#### events
- id (PK)
- condo_id (FK)
- title
- description
- event_date
- event_time
- location
- max_participants
- is_active
- created_by (FK para users)
- created_at
- updated_at

#### meetings
- id (PK)
- condo_id (FK)
- title
- description
- meeting_date
- meeting_time
- location
- meeting_type (ex: 'ordinary', 'extraordinary')
- status (ex: 'scheduled', 'in_progress', 'finished', 'cancelled')
- created_by (FK para users)
- created_at
- updated_at

#### meeting_history
- id (PK)
- meeting_id (FK)
- action (ex: 'created', 'updated', 'started', 'finished', 'cancelled', 'email_sent')
- details (JSON)
- changed_by (FK para users)
- created_at

#### minutes
- id (PK)
- meeting_id (FK)
- content
- approved_by (FK para users)
- approval_date
- version
- is_final
- created_by (FK para users)
- created_at
- updated_at

#### minutes_history
- id (PK)
- minutes_id (FK)
- action (ex: 'created', 'updated', 'approved', 'email_sent')
- details (JSON)
- changed_by (FK para users)
- created_at

#### documents
- id (PK)
- condo_id (FK)
- title
- description
- file_path
- file_type
- category (ex: 'contract', 'regulation', 'manual')
- upload_date
- uploaded_by (FK para users)
- is_public
- created_at

#### audit_logs
- id (PK)
- user_id (FK, nullable)
- action
- resource_type
- resource_id
- ip_address
- user_agent
- details (JSON)
- created_at

### 2.3 Endpoints Principais

```
GET    /api/condos
POST   /api/condos
GET    /api/condos/{id}
PUT    /api/condos/{id}
DELETE /api/condos/{id}
PUT    /api/condos/{id}/email-config

GET    /api/employees
POST   /api/employees
GET    /api/employees/{id}
PUT    /api/employees/{id}
DELETE /api/employees/{id}
GET    /api/employees/{id}/history

GET    /api/visitors
POST   /api/visitors
GET    /api/visitors/{id}
PUT    /api/visitors/{id}
POST   /api/visitors/{id}/authorize
POST   /api/visitors/{id}/exit

GET    /api/patrimony
POST   /api/patrimony
GET    /api/patrimony/{id}
PUT    /api/patrimony/{id}
DELETE /api/patrimony/{id}
GET    /api/patrimony/{id}/history

GET    /api/announcements
POST   /api/announcements
GET    /api/announcements/{id}
PUT    /api/announcements/{id}
DELETE /api/announcements/{id}
GET    /api/announcements/{id}/history
GET    /api/announcements/board

GET    /api/events
POST   /api/events
GET    /api/events/{id}
PUT    /api/events/{id}
DELETE /api/events/{id}

GET    /api/meetings
POST   /api/meetings
GET    /api/meetings/{id}
PUT    /api/meetings/{id}
DELETE /api/meetings/{id}
GET    /api/meetings/{id}/history
POST   /api/meetings/{id}/send-email

GET    /api/minutes
POST   /api/minutes
GET    /api/minutes/{id}
PUT    /api/minutes/{id}
DELETE /api/minutes/{id}
GET    /api/minutes/{id}/history
POST   /api/minutes/{id}/generate-pdf
POST   /api/minutes/{id}/send-email

GET    /api/documents
POST   /api/documents
GET    /api/documents/{id}
PUT    /api/documents/{id}
DELETE /api/documents/{id}
GET    /api/documents/{id}/download

GET    /api/audit-logs
```

### 2.4 Integrações
- Valida usuário e permissões via Login Service
- Consulta unit_db para informações de unidades (visitantes)
- Envia e-mails usando configuração do condomínio
- Gera PDFs de reuniões e atas

---

## 3. Unit Service

### 3.1 Responsabilidades
- Gerenciamento de unidades (blocos/aptos)
- CRUD de prestadores de serviços
- Agendamento/reserva de áreas comuns
- Gestão de orçamentos de compras (CRUD + histórico)
- Gestão de orçamentos de serviços (CRUD + histórico)
- Logs de auditoria de todas as ações

### 3.2 Modelos de Dados (unit_db)

#### units
- id (PK)
- condo_id (FK para condo_db)
- block
- number
- type (ex: 'apartment', 'house', 'commercial')
- owner_name
- owner_document
- owner_phone
- owner_email
- is_occupied
- created_at
- updated_at

#### providers
- id (PK)
- condo_id (FK para condo_db)
- name
- cnpj_cpf
- contact_name
- phone
- email
- service_type (ex: 'cleaning', 'maintenance', 'security', 'supplier')
- is_active
- created_at
- updated_at

#### common_areas
- id (PK)
- condo_id (FK para condo_db)
- name (ex: 'piscina', 'churrasqueira', 'salao_festa', 'quadra')
- description
- capacity
- has_equipment
- is_active
- created_at

#### reservations
- id (PK)
- common_area_id (FK)
- unit_id (FK)
- reservation_date
- start_time
- end_time
- status (ex: 'pending', 'confirmed', 'cancelled', 'completed')
- notes
- created_by (FK para users)
- created_at
- updated_at

#### purchase_budgets
- id (PK)
- condo_id (FK para condo_db)
- title
- description
- provider_id (FK)
- total_amount
- status (ex: 'draft', 'pending_approval', 'approved', 'rejected', 'executed')
- request_date
- approval_date
- executed_date
- requested_by (FK para users)
- approved_by (FK para users, nullable)
- created_at
- updated_at

#### purchase_budget_items
- id (PK)
- purchase_budget_id (FK)
- description
- quantity
- unit_price
- total_price
- created_at

#### purchase_budget_history
- id (PK)
- purchase_budget_id (FK)
- action (ex: 'created', 'updated', 'approved', 'rejected', 'executed')
- details (JSON)
- changed_by (FK para users)
- created_at

#### service_budgets
- id (PK)
- condo_id (FK para condo_db)
- title
- description
- provider_id (FK)
- total_amount
- status (ex: 'draft', 'pending_approval', 'approved', 'rejected', 'executed')
- request_date
- approval_date
- executed_date
- service_start_date
- service_end_date
- requested_by (FK para users)
- approved_by (FK para users, nullable)
- created_at
- updated_at

#### service_budget_items
- id (PK)
- service_budget_id (FK)
- description
- quantity
- unit_price
- total_price
- created_at

#### service_budget_history
- id (PK)
- service_budget_id (FK)
- action (ex: 'created', 'updated', 'approved', 'rejected', 'executed')
- details (JSON)
- changed_by (FK para users)
- created_at

#### audit_logs
- id (PK)
- user_id (FK, nullable)
- action
- resource_type
- resource_id
- ip_address
- user_agent
- details (JSON)
- created_at

### 3.3 Endpoints Principais

```
GET    /api/units
POST   /api/units
GET    /api/units/{id}
PUT    /api/units/{id}
DELETE /api/units/{id}
GET    /api/units/by-condo/{condo_id}

GET    /api/providers
POST   /api/providers
GET    /api/providers/{id}
PUT    /api/providers/{id}
DELETE /api/providers/{id}

GET    /api/common-areas
POST   /api/common-areas
GET    /api/common-areas/{id}
PUT    /api/common-areas/{id}
DELETE /api/common-areas/{id}

GET    /api/reservations
POST   /api/reservations
GET    /api/reservations/{id}
PUT    /api/reservations/{id}
DELETE /api/reservations/{id}
GET    /api/reservations/by-area/{area_id}
GET    /api/reservations/by-date/{date}

GET    /api/purchase-budgets
POST   /api/purchase-budgets
GET    /api/purchase-budgets/{id}
PUT    /api/purchase-budgets/{id}
DELETE /api/purchase-budgets/{id}
GET    /api/purchase-budgets/{id}/history
POST   /api/purchase-budgets/{id}/approve
POST   /api/purchase-budgets/{id}/reject

GET    /api/service-budgets
POST   /api/service-budgets
GET    /api/service-budgets/{id}
PUT    /api/service-budgets/{id}
DELETE /api/service-budgets/{id}
GET    /api/service-budgets/{id}/history
POST   /api/service-budgets/{id}/approve
POST   /api/service-budgets/{id}/reject

GET    /api/audit-logs
```

### 3.4 Integrações
- Valida usuário e permissões via Login Service
- Consulta condo_db para informações do condomínio
- Valida unidades ao criar reservas






