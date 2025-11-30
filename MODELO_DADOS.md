# Modelo de Dados - PostgreSQL

## 1. Visão Geral

O modelo de dados está dividido em **3 bancos de dados**, um para cada microserviço:

- **auth_db**: Autenticação, autorização e usuários
- **condo_db**: Funcionalidades principais do condomínio
- **unit_db**: Unidades, reservas e orçamentos

## 2. Banco de Dados: auth_db (Login Service)

### 2.1 Tabela: users

Armazena informações de todos os usuários do sistema (administradores, síndicos, moradores).

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | Identificador único |
| username | VARCHAR(100) | UNIQUE, NOT NULL | Nome de usuário para login |
| email | VARCHAR(255) | UNIQUE, NOT NULL | E-mail do usuário |
| password_hash | VARCHAR(255) | NOT NULL | Hash da senha (bcrypt) |
| full_name | VARCHAR(255) | NOT NULL | Nome completo |
| condo_id | INTEGER | FK → condo_db.condos.id | Condomínio ao qual pertence |
| unit_id | INTEGER | FK → unit_db.units.id, NULLABLE | Unidade do morador (se aplicável) |
| is_active | BOOLEAN | NOT NULL, DEFAULT true | Usuário ativo/inativo |
| last_login | TIMESTAMP | NULLABLE | Último login |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de criação |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de atualização |

**Índices:**
- INDEX idx_users_username ON users(username)
- INDEX idx_users_email ON users(email)
- INDEX idx_users_condo_id ON users(condo_id)
- INDEX idx_users_unit_id ON users(unit_id)

### 2.2 Tabela: groups

Grupos de usuários (ex: Administradores, Síndicos, Moradores).

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | Identificador único |
| name | VARCHAR(100) | UNIQUE, NOT NULL | Nome do grupo |
| description | TEXT | NULLABLE | Descrição do grupo |
| condo_id | INTEGER | FK → condo_db.condos.id, NOT NULL | Condomínio ao qual pertence |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de criação |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de atualização |

**Índices:**
- INDEX idx_groups_name ON groups(name)
- INDEX idx_groups_condo_id ON groups(condo_id)
- UNIQUE INDEX idx_groups_name_condo ON groups(name, condo_id)

### 2.3 Tabela: roles

Funções/perfis do sistema (ex: Admin, Manager, Resident).

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | Identificador único |
| name | VARCHAR(100) | UNIQUE, NOT NULL | Nome da função |
| description | TEXT | NULLABLE | Descrição da função |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de criação |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de atualização |

**Índices:**
- INDEX idx_roles_name ON roles(name)

### 2.4 Tabela: permissions

Permissões do sistema (ex: condo:create, meeting:read).

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | Identificador único |
| name | VARCHAR(100) | UNIQUE, NOT NULL | Nome da permissão (ex: condo:create) |
| resource | VARCHAR(50) | NOT NULL | Recurso (ex: condo, meeting, unit) |
| action | VARCHAR(50) | NOT NULL | Ação (ex: create, read, update, delete) |
| description | TEXT | NULLABLE | Descrição da permissão |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de criação |

**Índices:**
- INDEX idx_permissions_name ON permissions(name)
- INDEX idx_permissions_resource ON permissions(resource)
- INDEX idx_permissions_action ON permissions(action)

### 2.5 Tabela: user_groups

Relacionamento muitos-para-muitos entre usuários e grupos.

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| user_id | INTEGER | FK → users.id, PRIMARY KEY | ID do usuário |
| group_id | INTEGER | FK → groups.id, PRIMARY KEY | ID do grupo |
| assigned_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de atribuição |

**Índices:**
- INDEX idx_user_groups_user_id ON user_groups(user_id)
- INDEX idx_user_groups_group_id ON user_groups(group_id)

### 2.6 Tabela: role_permissions

Relacionamento muitos-para-muitos entre funções e permissões.

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| role_id | INTEGER | FK → roles.id, PRIMARY KEY | ID da função |
| permission_id | INTEGER | FK → permissions.id, PRIMARY KEY | ID da permissão |

**Índices:**
- INDEX idx_role_permissions_role_id ON role_permissions(role_id)
- INDEX idx_role_permissions_permission_id ON role_permissions(permission_id)

### 2.7 Tabela: group_roles

Relacionamento muitos-para-muitos entre grupos e funções.

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| group_id | INTEGER | FK → groups.id, PRIMARY KEY | ID do grupo |
| role_id | INTEGER | FK → roles.id, PRIMARY KEY | ID da função |

**Índices:**
- INDEX idx_group_roles_group_id ON group_roles(group_id)
- INDEX idx_group_roles_role_id ON group_roles(role_id)

### 2.8 Tabela: sessions

Sessões ativas dos usuários (para controle de tokens).

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | Identificador único |
| user_id | INTEGER | FK → users.id, NOT NULL | ID do usuário |
| token_hash | VARCHAR(255) | NOT NULL | Hash do token JWT |
| refresh_token_hash | VARCHAR(255) | NULLABLE | Hash do refresh token |
| expires_at | TIMESTAMP | NOT NULL | Data de expiração |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de criação |
| last_activity | TIMESTAMP | NOT NULL, DEFAULT NOW() | Última atividade |

**Índices:**
- INDEX idx_sessions_user_id ON sessions(user_id)
- INDEX idx_sessions_token_hash ON sessions(token_hash)
- INDEX idx_sessions_expires_at ON sessions(expires_at)

### 2.9 Tabela: audit_logs

Logs de auditoria de ações de autenticação e autorização.

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | Identificador único |
| user_id | INTEGER | FK → users.id, NULLABLE | ID do usuário (pode ser NULL para ações do sistema) |
| action | VARCHAR(100) | NOT NULL | Ação realizada (ex: login, logout, permission_denied) |
| resource_type | VARCHAR(50) | NULLABLE | Tipo de recurso afetado |
| resource_id | INTEGER | NULLABLE | ID do recurso afetado |
| ip_address | VARCHAR(45) | NULLABLE | Endereço IP |
| user_agent | TEXT | NULLABLE | User agent do navegador |
| details | JSONB | NULLABLE | Detalhes adicionais em JSON |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data/hora da ação |

**Índices:**
- INDEX idx_audit_logs_user_id ON audit_logs(user_id)
- INDEX idx_audit_logs_action ON audit_logs(action)
- INDEX idx_audit_logs_resource ON audit_logs(resource_type, resource_id)
- INDEX idx_audit_logs_created_at ON audit_logs(created_at)

---

## 3. Banco de Dados: condo_db (Condo/Core Service)

### 3.1 Tabela: condos

Informações dos condomínios.

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | Identificador único |
| name | VARCHAR(255) | NOT NULL | Nome do condomínio |
| cnpj | VARCHAR(18) | UNIQUE, NULLABLE | CNPJ do condomínio |
| address | TEXT | NOT NULL | Endereço completo |
| city | VARCHAR(100) | NOT NULL | Cidade |
| state | VARCHAR(2) | NOT NULL | Estado (UF) |
| zip_code | VARCHAR(10) | NULLABLE | CEP |
| phone | VARCHAR(20) | NULLABLE | Telefone |
| email | VARCHAR(255) | NULLABLE | E-mail de contato |
| is_active | BOOLEAN | NOT NULL, DEFAULT true | Condomínio ativo/inativo |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de criação |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de atualização |

**Índices:**
- INDEX idx_condos_cnpj ON condos(cnpj)
- INDEX idx_condos_name ON condos(name)

### 3.2 Tabela: email_configs

Configurações de e-mail para cada condomínio.

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | Identificador único |
| condo_id | INTEGER | FK → condos.id, UNIQUE, NOT NULL | ID do condomínio |
| email | VARCHAR(255) | NOT NULL | E-mail do remetente |
| email_password | VARCHAR(255) | NOT NULL | Senha (criptografada) |
| smtp_server | VARCHAR(255) | NOT NULL | Servidor SMTP |
| smtp_port | INTEGER | NOT NULL, DEFAULT 587 | Porta SMTP |
| use_tls | BOOLEAN | NOT NULL, DEFAULT true | Usar TLS |
| from_name | VARCHAR(255) | NULLABLE | Nome do remetente |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de criação |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de atualização |

**Índices:**
- UNIQUE INDEX idx_email_configs_condo_id ON email_configs(condo_id)

### 3.3 Tabela: employees

Funcionários do condomínio.

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | Identificador único |
| condo_id | INTEGER | FK → condos.id, NOT NULL | ID do condomínio |
| name | VARCHAR(255) | NOT NULL | Nome completo |
| cpf | VARCHAR(14) | NULLABLE | CPF |
| rg | VARCHAR(20) | NULLABLE | RG |
| role | VARCHAR(100) | NOT NULL | Função (ex: porteiro, zelador, administrador) |
| phone | VARCHAR(20) | NULLABLE | Telefone |
| email | VARCHAR(255) | NULLABLE | E-mail |
| hire_date | DATE | NOT NULL | Data de contratação |
| salary | DECIMAL(10,2) | NULLABLE | Salário |
| is_active | BOOLEAN | NOT NULL, DEFAULT true | Funcionário ativo/inativo |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de criação |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de atualização |

**Índices:**
- INDEX idx_employees_condo_id ON employees(condo_id)
- INDEX idx_employees_cpf ON employees(cpf)
- INDEX idx_employees_role ON employees(role)

### 3.4 Tabela: employee_history

Histórico de alterações dos funcionários.

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | Identificador único |
| employee_id | INTEGER | FK → employees.id, NOT NULL | ID do funcionário |
| action | VARCHAR(50) | NOT NULL | Ação (ex: hired, promoted, salary_change, terminated) |
| details | JSONB | NULLABLE | Detalhes da alteração em JSON |
| changed_by | INTEGER | FK → auth_db.users.id, NULLABLE | ID do usuário que fez a alteração |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data/hora da alteração |

**Índices:**
- INDEX idx_employee_history_employee_id ON employee_history(employee_id)
- INDEX idx_employee_history_action ON employee_history(action)
- INDEX idx_employee_history_created_at ON employee_history(created_at)

### 3.5 Tabela: visitors

Controle de visitantes.

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | Identificador único |
| condo_id | INTEGER | FK → condos.id, NOT NULL | ID do condomínio |
| unit_id | INTEGER | FK → unit_db.units.id, NOT NULL | ID da unidade visitada |
| visitor_name | VARCHAR(255) | NOT NULL | Nome do visitante |
| visitor_document | VARCHAR(20) | NULLABLE | Documento do visitante |
| visitor_phone | VARCHAR(20) | NULLABLE | Telefone do visitante |
| entry_time | TIMESTAMP | NULLABLE | Horário de entrada |
| exit_time | TIMESTAMP | NULLABLE | Horário de saída |
| authorized_by | INTEGER | FK → auth_db.users.id, NULLABLE | ID do usuário que autorizou |
| status | VARCHAR(20) | NOT NULL, DEFAULT 'pending' | Status (pending, authorized, inside, exited, cancelled) |
| notes | TEXT | NULLABLE | Observações |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de criação |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de atualização |

**Índices:**
- INDEX idx_visitors_condo_id ON visitors(condo_id)
- INDEX idx_visitors_unit_id ON visitors(unit_id)
- INDEX idx_visitors_status ON visitors(status)
- INDEX idx_visitors_entry_time ON visitors(entry_time)

### 3.6 Tabela: patrimony

Patrimônio do condomínio.

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | Identificador único |
| condo_id | INTEGER | FK → condos.id, NOT NULL | ID do condomínio |
| name | VARCHAR(255) | NOT NULL | Nome do item |
| description | TEXT | NULLABLE | Descrição |
| category | VARCHAR(50) | NOT NULL | Categoria (ex: equipment, furniture, vehicle) |
| brand | VARCHAR(100) | NULLABLE | Marca |
| model | VARCHAR(100) | NULLABLE | Modelo |
| serial_number | VARCHAR(100) | NULLABLE | Número de série |
| acquisition_date | DATE | NULLABLE | Data de aquisição |
| acquisition_value | DECIMAL(10,2) | NULLABLE | Valor de aquisição |
| current_value | DECIMAL(10,2) | NULLABLE | Valor atual |
| location | VARCHAR(255) | NULLABLE | Localização |
| status | VARCHAR(20) | NOT NULL, DEFAULT 'active' | Status (active, maintenance, disposed) |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de criação |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de atualização |

**Índices:**
- INDEX idx_patrimony_condo_id ON patrimony(condo_id)
- INDEX idx_patrimony_category ON patrimony(category)
- INDEX idx_patrimony_status ON patrimony(status)

### 3.7 Tabela: patrimony_history

Histórico de alterações do patrimônio.

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | Identificador único |
| patrimony_id | INTEGER | FK → patrimony.id, NOT NULL | ID do patrimônio |
| action | VARCHAR(50) | NOT NULL | Ação (ex: created, updated, maintenance, disposed) |
| details | JSONB | NULLABLE | Detalhes da alteração em JSON |
| changed_by | INTEGER | FK → auth_db.users.id, NULLABLE | ID do usuário que fez a alteração |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data/hora da alteração |

**Índices:**
- INDEX idx_patrimony_history_patrimony_id ON patrimony_history(patrimony_id)
- INDEX idx_patrimony_history_action ON patrimony_history(action)

### 3.8 Tabela: announcements

Avisos do condomínio.

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | Identificador único |
| condo_id | INTEGER | FK → condos.id, NOT NULL | ID do condomínio |
| title | VARCHAR(255) | NOT NULL | Título do aviso |
| content | TEXT | NOT NULL | Conteúdo do aviso |
| priority | VARCHAR(20) | NOT NULL, DEFAULT 'medium' | Prioridade (low, medium, high) |
| target_audience | VARCHAR(20) | NOT NULL, DEFAULT 'all' | Público-alvo (all, owners, residents) |
| publish_date | TIMESTAMP | NULLABLE | Data de publicação |
| expiry_date | TIMESTAMP | NULLABLE | Data de expiração |
| is_published | BOOLEAN | NOT NULL, DEFAULT false | Publicado ou não |
| created_by | INTEGER | FK → auth_db.users.id, NOT NULL | ID do usuário criador |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de criação |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de atualização |

**Índices:**
- INDEX idx_announcements_condo_id ON announcements(condo_id)
- INDEX idx_announcements_publish_date ON announcements(publish_date)
- INDEX idx_announcements_is_published ON announcements(is_published)
- INDEX idx_announcements_priority ON announcements(priority)

### 3.9 Tabela: announcement_history

Histórico de alterações dos avisos.

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | Identificador único |
| announcement_id | INTEGER | FK → announcements.id, NOT NULL | ID do aviso |
| action | VARCHAR(50) | NOT NULL | Ação (ex: created, updated, published, unpublished) |
| changed_by | INTEGER | FK → auth_db.users.id, NULLABLE | ID do usuário que fez a alteração |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data/hora da alteração |

**Índices:**
- INDEX idx_announcement_history_announcement_id ON announcement_history(announcement_id)

### 3.10 Tabela: announcement_board

Quadro de avisos (avisos publicados e visíveis).

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | Identificador único |
| announcement_id | INTEGER | FK → announcements.id, UNIQUE, NOT NULL | ID do aviso |
| display_order | INTEGER | NOT NULL, DEFAULT 0 | Ordem de exibição |
| views_count | INTEGER | NOT NULL, DEFAULT 0 | Contador de visualizações |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de adição ao quadro |

**Índices:**
- UNIQUE INDEX idx_announcement_board_announcement_id ON announcement_board(announcement_id)
- INDEX idx_announcement_board_display_order ON announcement_board(display_order)

### 3.11 Tabela: events

Eventos do condomínio.

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | Identificador único |
| condo_id | INTEGER | FK → condos.id, NOT NULL | ID do condomínio |
| title | VARCHAR(255) | NOT NULL | Título do evento |
| description | TEXT | NULLABLE | Descrição |
| event_date | DATE | NOT NULL | Data do evento |
| event_time | TIME | NULLABLE | Horário do evento |
| location | VARCHAR(255) | NULLABLE | Local do evento |
| max_participants | INTEGER | NULLABLE | Número máximo de participantes |
| is_active | BOOLEAN | NOT NULL, DEFAULT true | Evento ativo/inativo |
| created_by | INTEGER | FK → auth_db.users.id, NOT NULL | ID do usuário criador |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de criação |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de atualização |

**Índices:**
- INDEX idx_events_condo_id ON events(condo_id)
- INDEX idx_events_event_date ON events(event_date)
- INDEX idx_events_is_active ON events(is_active)

### 3.12 Tabela: meetings

Reuniões do condomínio.

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | Identificador único |
| condo_id | INTEGER | FK → condos.id, NOT NULL | ID do condomínio |
| title | VARCHAR(255) | NOT NULL | Título da reunião |
| description | TEXT | NULLABLE | Descrição |
| meeting_date | DATE | NOT NULL | Data da reunião |
| meeting_time | TIME | NOT NULL | Horário da reunião |
| location | VARCHAR(255) | NULLABLE | Local da reunião |
| meeting_type | VARCHAR(50) | NOT NULL, DEFAULT 'ordinary' | Tipo (ordinary, extraordinary) |
| status | VARCHAR(20) | NOT NULL, DEFAULT 'scheduled' | Status (scheduled, in_progress, finished, cancelled) |
| created_by | INTEGER | FK → auth_db.users.id, NOT NULL | ID do usuário criador |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de criação |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de atualização |

**Índices:**
- INDEX idx_meetings_condo_id ON meetings(condo_id)
- INDEX idx_meetings_meeting_date ON meetings(meeting_date)
- INDEX idx_meetings_status ON meetings(status)

### 3.13 Tabela: meeting_history

Histórico de alterações das reuniões.

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | Identificador único |
| meeting_id | INTEGER | FK → meetings.id, NOT NULL | ID da reunião |
| action | VARCHAR(50) | NOT NULL | Ação (ex: created, updated, started, finished, cancelled, email_sent) |
| details | JSONB | NULLABLE | Detalhes da alteração em JSON |
| changed_by | INTEGER | FK → auth_db.users.id, NULLABLE | ID do usuário que fez a alteração |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data/hora da alteração |

**Índices:**
- INDEX idx_meeting_history_meeting_id ON meeting_history(meeting_id)
- INDEX idx_meeting_history_action ON meeting_history(action)

### 3.14 Tabela: minutes

Atas das reuniões.

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | Identificador único |
| meeting_id | INTEGER | FK → meetings.id, UNIQUE, NOT NULL | ID da reunião |
| content | TEXT | NOT NULL | Conteúdo da ata |
| approved_by | INTEGER | FK → auth_db.users.id, NULLABLE | ID do usuário que aprovou |
| approval_date | TIMESTAMP | NULLABLE | Data de aprovação |
| version | INTEGER | NOT NULL, DEFAULT 1 | Versão da ata |
| is_final | BOOLEAN | NOT NULL, DEFAULT false | Ata final ou rascunho |
| pdf_path | VARCHAR(500) | NULLABLE | Caminho do PDF gerado |
| created_by | INTEGER | FK → auth_db.users.id, NOT NULL | ID do usuário criador |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de criação |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de atualização |

**Índices:**
- UNIQUE INDEX idx_minutes_meeting_id ON minutes(meeting_id)
- INDEX idx_minutes_approved_by ON minutes(approved_by)

### 3.15 Tabela: minutes_history

Histórico de alterações das atas.

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | Identificador único |
| minutes_id | INTEGER | FK → minutes.id, NOT NULL | ID da ata |
| action | VARCHAR(50) | NOT NULL | Ação (ex: created, updated, approved, email_sent) |
| details | JSONB | NULLABLE | Detalhes da alteração em JSON |
| changed_by | INTEGER | FK → auth_db.users.id, NULLABLE | ID do usuário que fez a alteração |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data/hora da alteração |

**Índices:**
- INDEX idx_minutes_history_minutes_id ON minutes_history(minutes_id)
- INDEX idx_minutes_history_action ON minutes_history(action)

### 3.16 Tabela: documents

Documentos do condomínio.

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | Identificador único |
| condo_id | INTEGER | FK → condos.id, NOT NULL | ID do condomínio |
| title | VARCHAR(255) | NOT NULL | Título do documento |
| description | TEXT | NULLABLE | Descrição |
| file_path | VARCHAR(500) | NOT NULL | Caminho do arquivo |
| file_name | VARCHAR(255) | NOT NULL | Nome do arquivo |
| file_type | VARCHAR(50) | NULLABLE | Tipo do arquivo (MIME type) |
| file_size | BIGINT | NULLABLE | Tamanho do arquivo em bytes |
| category | VARCHAR(50) | NULLABLE | Categoria (ex: contract, regulation, manual) |
| is_public | BOOLEAN | NOT NULL, DEFAULT false | Documento público ou privado |
| upload_date | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de upload |
| uploaded_by | INTEGER | FK → auth_db.users.id, NOT NULL | ID do usuário que fez upload |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de criação |

**Índices:**
- INDEX idx_documents_condo_id ON documents(condo_id)
- INDEX idx_documents_category ON documents(category)
- INDEX idx_documents_is_public ON documents(is_public)

### 3.17 Tabela: audit_logs

Logs de auditoria de todas as ações do condomínio.

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | Identificador único |
| user_id | INTEGER | FK → auth_db.users.id, NULLABLE | ID do usuário |
| action | VARCHAR(100) | NOT NULL | Ação realizada |
| resource_type | VARCHAR(50) | NOT NULL | Tipo de recurso (ex: meeting, employee, visitor) |
| resource_id | INTEGER | NULLABLE | ID do recurso afetado |
| ip_address | VARCHAR(45) | NULLABLE | Endereço IP |
| user_agent | TEXT | NULLABLE | User agent do navegador |
| details | JSONB | NULLABLE | Detalhes adicionais em JSON |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data/hora da ação |

**Índices:**
- INDEX idx_audit_logs_user_id ON audit_logs(user_id)
- INDEX idx_audit_logs_action ON audit_logs(action)
- INDEX idx_audit_logs_resource ON audit_logs(resource_type, resource_id)
- INDEX idx_audit_logs_created_at ON audit_logs(created_at)

---

## 4. Banco de Dados: unit_db (Unit Service)

### 4.1 Tabela: units

Unidades do condomínio (apartamentos, casas, etc.).

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | Identificador único |
| condo_id | INTEGER | FK → condo_db.condos.id, NOT NULL | ID do condomínio |
| block | VARCHAR(10) | NULLABLE | Bloco |
| number | VARCHAR(20) | NOT NULL | Número da unidade |
| type | VARCHAR(50) | NOT NULL, DEFAULT 'apartment' | Tipo (apartment, house, commercial) |
| area | DECIMAL(10,2) | NULLABLE | Área em m² |
| owner_name | VARCHAR(255) | NULLABLE | Nome do proprietário |
| owner_document | VARCHAR(20) | NULLABLE | Documento do proprietário |
| owner_phone | VARCHAR(20) | NULLABLE | Telefone do proprietário |
| owner_email | VARCHAR(255) | NULLABLE | E-mail do proprietário |
| is_occupied | BOOLEAN | NOT NULL, DEFAULT true | Unidade ocupada ou não |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de criação |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de atualização |

**Índices:**
- INDEX idx_units_condo_id ON units(condo_id)
- INDEX idx_units_block ON units(block)
- INDEX idx_units_number ON units(number)
- UNIQUE INDEX idx_units_condo_block_number ON units(condo_id, block, number)

### 4.2 Tabela: providers

Prestadores de serviços e fornecedores.

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | Identificador único |
| condo_id | INTEGER | FK → condo_db.condos.id, NOT NULL | ID do condomínio |
| name | VARCHAR(255) | NOT NULL | Nome/Razão social |
| cnpj_cpf | VARCHAR(18) | NULLABLE | CNPJ ou CPF |
| contact_name | VARCHAR(255) | NULLABLE | Nome do contato |
| phone | VARCHAR(20) | NULLABLE | Telefone |
| email | VARCHAR(255) | NULLABLE | E-mail |
| address | TEXT | NULLABLE | Endereço |
| service_type | VARCHAR(50) | NOT NULL | Tipo de serviço (ex: cleaning, maintenance, security, supplier) |
| is_active | BOOLEAN | NOT NULL, DEFAULT true | Prestador ativo/inativo |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de criação |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de atualização |

**Índices:**
- INDEX idx_providers_condo_id ON providers(condo_id)
- INDEX idx_providers_cnpj_cpf ON providers(cnpj_cpf)
- INDEX idx_providers_service_type ON providers(service_type)

### 4.3 Tabela: common_areas

Áreas comuns do condomínio.

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | Identificador único |
| condo_id | INTEGER | FK → condo_db.condos.id, NOT NULL | ID do condomínio |
| name | VARCHAR(255) | NOT NULL | Nome da área (ex: piscina, churrasqueira, salão_festa) |
| description | TEXT | NULLABLE | Descrição |
| capacity | INTEGER | NULLABLE | Capacidade máxima |
| has_equipment | BOOLEAN | NOT NULL, DEFAULT false | Possui equipamentos |
| equipment_description | TEXT | NULLABLE | Descrição dos equipamentos |
| is_active | BOOLEAN | NOT NULL, DEFAULT true | Área ativa/inativa |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de criação |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de atualização |

**Índices:**
- INDEX idx_common_areas_condo_id ON common_areas(condo_id)
- INDEX idx_common_areas_name ON common_areas(name)

### 4.4 Tabela: reservations

Reservas/agendamentos de áreas comuns.

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | Identificador único |
| common_area_id | INTEGER | FK → common_areas.id, NOT NULL | ID da área comum |
| unit_id | INTEGER | FK → units.id, NOT NULL | ID da unidade |
| reservation_date | DATE | NOT NULL | Data da reserva |
| start_time | TIME | NOT NULL | Horário de início |
| end_time | TIME | NOT NULL | Horário de término |
| status | VARCHAR(20) | NOT NULL, DEFAULT 'pending' | Status (pending, confirmed, cancelled, completed) |
| notes | TEXT | NULLABLE | Observações |
| created_by | INTEGER | FK → auth_db.users.id, NOT NULL | ID do usuário criador |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de criação |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de atualização |

**Índices:**
- INDEX idx_reservations_common_area_id ON reservations(common_area_id)
- INDEX idx_reservations_unit_id ON reservations(unit_id)
- INDEX idx_reservations_reservation_date ON reservations(reservation_date)
- INDEX idx_reservations_status ON reservations(status)
- UNIQUE INDEX idx_reservations_area_date_time ON reservations(common_area_id, reservation_date, start_time, end_time)

### 4.5 Tabela: purchase_budgets

Orçamentos de compras.

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | Identificador único |
| condo_id | INTEGER | FK → condo_db.condos.id, NOT NULL | ID do condomínio |
| title | VARCHAR(255) | NOT NULL | Título do orçamento |
| description | TEXT | NULLABLE | Descrição |
| provider_id | INTEGER | FK → providers.id, NULLABLE | ID do prestador |
| total_amount | DECIMAL(10,2) | NOT NULL, DEFAULT 0.00 | Valor total |
| status | VARCHAR(20) | NOT NULL, DEFAULT 'draft' | Status (draft, pending_approval, approved, rejected, executed) |
| request_date | DATE | NOT NULL | Data da solicitação |
| approval_date | DATE | NULLABLE | Data de aprovação |
| executed_date | DATE | NULLABLE | Data de execução |
| requested_by | INTEGER | FK → auth_db.users.id, NOT NULL | ID do usuário solicitante |
| approved_by | INTEGER | FK → auth_db.users.id, NULLABLE | ID do usuário aprovador |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de criação |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de atualização |

**Índices:**
- INDEX idx_purchase_budgets_condo_id ON purchase_budgets(condo_id)
- INDEX idx_purchase_budgets_provider_id ON purchase_budgets(provider_id)
- INDEX idx_purchase_budgets_status ON purchase_budgets(status)
- INDEX idx_purchase_budgets_request_date ON purchase_budgets(request_date)

### 4.6 Tabela: purchase_budget_items

Itens dos orçamentos de compras.

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | Identificador único |
| purchase_budget_id | INTEGER | FK → purchase_budgets.id, NOT NULL | ID do orçamento |
| description | VARCHAR(255) | NOT NULL | Descrição do item |
| quantity | DECIMAL(10,2) | NOT NULL | Quantidade |
| unit_price | DECIMAL(10,2) | NOT NULL | Preço unitário |
| total_price | DECIMAL(10,2) | NOT NULL | Preço total (quantity * unit_price) |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de criação |

**Índices:**
- INDEX idx_purchase_budget_items_purchase_budget_id ON purchase_budget_items(purchase_budget_id)

### 4.7 Tabela: purchase_budget_history

Histórico de alterações dos orçamentos de compras.

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | Identificador único |
| purchase_budget_id | INTEGER | FK → purchase_budgets.id, NOT NULL | ID do orçamento |
| action | VARCHAR(50) | NOT NULL | Ação (ex: created, updated, approved, rejected, executed) |
| details | JSONB | NULLABLE | Detalhes da alteração em JSON |
| changed_by | INTEGER | FK → auth_db.users.id, NULLABLE | ID do usuário que fez a alteração |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data/hora da alteração |

**Índices:**
- INDEX idx_purchase_budget_history_purchase_budget_id ON purchase_budget_history(purchase_budget_id)
- INDEX idx_purchase_budget_history_action ON purchase_budget_history(action)

### 4.8 Tabela: service_budgets

Orçamentos de serviços.

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | Identificador único |
| condo_id | INTEGER | FK → condo_db.condos.id, NOT NULL | ID do condomínio |
| title | VARCHAR(255) | NOT NULL | Título do orçamento |
| description | TEXT | NULLABLE | Descrição |
| provider_id | INTEGER | FK → providers.id, NULLABLE | ID do prestador |
| total_amount | DECIMAL(10,2) | NOT NULL, DEFAULT 0.00 | Valor total |
| status | VARCHAR(20) | NOT NULL, DEFAULT 'draft' | Status (draft, pending_approval, approved, rejected, executed) |
| request_date | DATE | NOT NULL | Data da solicitação |
| approval_date | DATE | NULLABLE | Data de aprovação |
| executed_date | DATE | NULLABLE | Data de execução |
| service_start_date | DATE | NULLABLE | Data de início do serviço |
| service_end_date | DATE | NULLABLE | Data de término do serviço |
| requested_by | INTEGER | FK → auth_db.users.id, NOT NULL | ID do usuário solicitante |
| approved_by | INTEGER | FK → auth_db.users.id, NULLABLE | ID do usuário aprovador |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de criação |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de atualização |

**Índices:**
- INDEX idx_service_budgets_condo_id ON service_budgets(condo_id)
- INDEX idx_service_budgets_provider_id ON service_budgets(provider_id)
- INDEX idx_service_budgets_status ON service_budgets(status)
- INDEX idx_service_budgets_request_date ON service_budgets(request_date)

### 4.9 Tabela: service_budget_items

Itens dos orçamentos de serviços.

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | Identificador único |
| service_budget_id | INTEGER | FK → service_budgets.id, NOT NULL | ID do orçamento |
| description | VARCHAR(255) | NOT NULL | Descrição do item |
| quantity | DECIMAL(10,2) | NOT NULL | Quantidade |
| unit_price | DECIMAL(10,2) | NOT NULL | Preço unitário |
| total_price | DECIMAL(10,2) | NOT NULL | Preço total (quantity * unit_price) |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data de criação |

**Índices:**
- INDEX idx_service_budget_items_service_budget_id ON service_budget_items(service_budget_id)

### 4.10 Tabela: service_budget_history

Histórico de alterações dos orçamentos de serviços.

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | Identificador único |
| service_budget_id | INTEGER | FK → service_budgets.id, NOT NULL | ID do orçamento |
| action | VARCHAR(50) | NOT NULL | Ação (ex: created, updated, approved, rejected, executed) |
| details | JSONB | NULLABLE | Detalhes da alteração em JSON |
| changed_by | INTEGER | FK → auth_db.users.id, NULLABLE | ID do usuário que fez a alteração |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data/hora da alteração |

**Índices:**
- INDEX idx_service_budget_history_service_budget_id ON service_budget_history(service_budget_id)
- INDEX idx_service_budget_history_action ON service_budget_history(action)

### 4.11 Tabela: audit_logs

Logs de auditoria de todas as ações relacionadas a unidades.

| Campo | Tipo | Restrições | Descrição |
|-------|------|------------|-----------|
| id | SERIAL | PRIMARY KEY | Identificador único |
| user_id | INTEGER | FK → auth_db.users.id, NULLABLE | ID do usuário |
| action | VARCHAR(100) | NOT NULL | Ação realizada |
| resource_type | VARCHAR(50) | NOT NULL | Tipo de recurso (ex: reservation, purchase_budget, service_budget) |
| resource_id | INTEGER | NULLABLE | ID do recurso afetado |
| ip_address | VARCHAR(45) | NULLABLE | Endereço IP |
| user_agent | TEXT | NULLABLE | User agent do navegador |
| details | JSONB | NULLABLE | Detalhes adicionais em JSON |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Data/hora da ação |

**Índices:**
- INDEX idx_audit_logs_user_id ON audit_logs(user_id)
- INDEX idx_audit_logs_action ON audit_logs(action)
- INDEX idx_audit_logs_resource ON audit_logs(resource_type, resource_id)
- INDEX idx_audit_logs_created_at ON audit_logs(created_at)

---

## 5. Relacionamentos Entre Bancos

### 5.1 Relacionamentos Cross-Database

Como os bancos estão em serviços diferentes, os relacionamentos são feitos via **integração de aplicação** (não via Foreign Keys diretas):

1. **users.condo_id** → **condo_db.condos.id** (validação via API)
2. **users.unit_id** → **unit_db.units.id** (validação via API)
3. **visitors.unit_id** → **unit_db.units.id** (validação via API)
4. **units.condo_id** → **condo_db.condos.id** (validação via API)
5. **reservations.unit_id** → **units.id** (mesmo banco)
6. **purchase_budgets.condo_id** → **condo_db.condos.id** (validação via API)
7. **service_budgets.condo_id** → **condo_db.condos.id** (validação via API)

### 5.2 Relacionamentos Internos (Mesmo Banco)

#### auth_db
- users → groups (via user_groups)
- groups → roles (via group_roles)
- roles → permissions (via role_permissions)
- users → sessions (1:N)
- users → audit_logs (1:N)

#### condo_db
- condos → email_configs (1:1)
- condos → employees (1:N)
- condos → visitors (1:N)
- condos → patrimony (1:N)
- condos → announcements (1:N)
- condos → events (1:N)
- condos → meetings (1:N)
- condos → documents (1:N)
- employees → employee_history (1:N)
- patrimony → patrimony_history (1:N)
- announcements → announcement_history (1:N)
- announcements → announcement_board (1:1)
- meetings → meeting_history (1:N)
- meetings → minutes (1:1)
- minutes → minutes_history (1:N)

#### unit_db
- condos (via API) → units (1:N)
- condos (via API) → providers (1:N)
- condos (via API) → common_areas (1:N)
- common_areas → reservations (1:N)
- units → reservations (1:N)
- providers → purchase_budgets (1:N)
- providers → service_budgets (1:N)
- purchase_budgets → purchase_budget_items (1:N)
- purchase_budgets → purchase_budget_history (1:N)
- service_budgets → service_budget_items (1:N)
- service_budgets → service_budget_history (1:N)

---

## 6. Diagrama ER (Mermaid)

```mermaid
erDiagram
    %% auth_db
    users ||--o{ user_groups : "tem"
    groups ||--o{ user_groups : "tem"
    groups ||--o{ group_roles : "tem"
    roles ||--o{ group_roles : "tem"
    roles ||--o{ role_permissions : "tem"
    permissions ||--o{ role_permissions : "tem"
    users ||--o{ sessions : "tem"
    users ||--o{ audit_logs : "gera"
    
    %% condo_db
    condos ||--|| email_configs : "tem"
    condos ||--o{ employees : "tem"
    condos ||--o{ visitors : "tem"
    condos ||--o{ patrimony : "tem"
    condos ||--o{ announcements : "tem"
    condos ||--o{ events : "tem"
    condos ||--o{ meetings : "tem"
    condos ||--o{ documents : "tem"
    employees ||--o{ employee_history : "tem"
    patrimony ||--o{ patrimony_history : "tem"
    announcements ||--o{ announcement_history : "tem"
    announcements ||--|| announcement_board : "tem"
    meetings ||--o{ meeting_history : "tem"
    meetings ||--|| minutes : "tem"
    minutes ||--o{ minutes_history : "tem"
    
    %% unit_db
    units ||--o{ reservations : "faz"
    common_areas ||--o{ reservations : "recebe"
    providers ||--o{ purchase_budgets : "fornece"
    providers ||--o{ service_budgets : "fornece"
    purchase_budgets ||--o{ purchase_budget_items : "tem"
    purchase_budgets ||--o{ purchase_budget_history : "tem"
    service_budgets ||--o{ service_budget_items : "tem"
    service_budgets ||--o{ service_budget_history : "tem"
    
    %% Relacionamentos cross-database (via API)
    users }o--|| condos : "pertence (via API)"
    users }o--o| units : "pertence (via API)"
    visitors }o--|| units : "visita (via API)"
    units }o--|| condos : "pertence (via API)"
    providers }o--|| condos : "atende (via API)"
    common_areas }o--|| condos : "pertence (via API)"
    purchase_budgets }o--|| condos : "pertence (via API)"
    service_budgets }o--|| condos : "pertence (via API)"
```

---

## 7. Explicação das Entidades Principais

### 7.1 auth_db

#### users
Armazena todos os usuários do sistema. Cada usuário pode pertencer a um condomínio e, opcionalmente, a uma unidade (se for morador). O campo `password_hash` armazena a senha criptografada usando bcrypt.

#### groups
Grupos de usuários específicos de cada condomínio. Permite organizar usuários por função (ex: Administradores do Condomínio X, Síndicos do Condomínio Y).

#### roles
Funções/perfis globais do sistema (ex: Admin, Manager, Resident). Independentes de condomínio.

#### permissions
Permissões granulares do sistema no formato `recurso:ação` (ex: `meeting:create`, `unit:read`).

#### Sistema de Autorização
A autorização funciona em cascata:
1. Usuário pertence a Grupos
2. Grupos têm Roles
3. Roles têm Permissions
4. Usuário herda todas as permissões dos grupos aos quais pertence

### 7.2 condo_db

#### condos
Entidade central do sistema. Representa um condomínio físico.

#### email_configs
Configurações de e-mail SMTP para cada condomínio, permitindo envio de e-mails personalizados (reuniões, atas, avisos).

#### employees
Funcionários do condomínio (porteiros, zeladores, administradores). O histórico (`employee_history`) registra todas as alterações (contratação, promoção, mudança de salário, demissão).

#### visitors
Controle de entrada e saída de visitantes. O fluxo típico é: `pending` → `authorized` → `inside` → `exited`.

#### patrimony
Patrimônio do condomínio com controle de valor, localização e status. O histórico registra manutenções e baixas.

#### announcements
Avisos do condomínio com controle de publicação, prioridade e público-alvo. A tabela `announcement_board` gerencia quais avisos aparecem no quadro de avisos.

#### events
Eventos do condomínio (festas, comemorações, etc.).

#### meetings
Reuniões do condomínio com controle de status. O histórico registra todas as alterações, incluindo envio de e-mails.

#### minutes
Atas das reuniões. Pode ter múltiplas versões (campo `version`). O histórico registra alterações e envios por e-mail.

#### documents
Documentos do condomínio (contratos, regulamentos, manuais). Armazena metadados e caminho do arquivo.

### 7.3 unit_db

#### units
Unidades do condomínio (apartamentos, casas, lojas). Identificadas por bloco e número. Armazena informações do proprietário.

#### providers
Prestadores de serviços e fornecedores do condomínio. Podem ser de diferentes tipos (limpeza, manutenção, segurança, fornecedor).

#### common_areas
Áreas comuns disponíveis para reserva (piscina, churrasqueira, salão de festas, quadra).

#### reservations
Reservas de áreas comuns. Validação de conflitos de horário é feita na aplicação (índice único garante que não haja sobreposição).

#### purchase_budgets
Orçamentos de compras de materiais/serviços. Possui itens (`purchase_budget_items`) e histórico completo (`purchase_budget_history`).

#### service_budgets
Orçamentos de serviços prestados. Similar a `purchase_budgets`, mas com campos adicionais para datas de início e término do serviço.

---

## 8. Considerações de Design

### 8.1 Separação de Bancos
- Cada microserviço possui seu próprio banco, garantindo independência
- Relacionamentos cross-database são validados via APIs, não via Foreign Keys

### 8.2 Históricos
- Tabelas de histórico (`*_history`) registram todas as alterações importantes
- Campo `details` (JSONB) permite armazenar informações flexíveis
- Campo `changed_by` registra quem fez a alteração

### 8.3 Auditoria
- Tabelas `audit_logs` em cada banco registram todas as ações
- Permite rastreabilidade completa do sistema

### 8.4 Soft Delete
- Campos `is_active` permitem desativar registros sem deletá-los
- Mantém integridade referencial e histórico

### 8.5 Timestamps
- `created_at` e `updated_at` em todas as tabelas principais
- Facilita auditoria e debugging

### 8.6 Índices
- Índices em Foreign Keys para performance
- Índices em campos frequentemente consultados (status, datas)
- Índices compostos para consultas complexas

### 8.7 JSONB
- Uso de JSONB para campos flexíveis (`details` em históricos)
- Permite consultas eficientes e estrutura flexível

---

## 9. Próximos Passos

1. Criar scripts de migração (Alembic) para cada banco
2. Implementar validações de integridade cross-database via APIs
3. Criar triggers para atualização automática de `updated_at`
4. Implementar soft delete onde necessário
5. Criar views materializadas para relatórios complexos (opcional)






