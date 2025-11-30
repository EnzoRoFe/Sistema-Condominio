# Padrões de Comunicação Síncrona Entre Microserviços

## 1. Visão Geral

O sistema utiliza comunicação **síncrona HTTP/REST** entre microserviços. Todos os serviços se comunicam através de APIs REST padronizadas, utilizando JSON como formato de dados.

## 2. Padrão de Comunicação

### 2.1 Protocolo e Formato
- **Protocolo**: HTTP/HTTPS
- **Formato de Dados**: JSON
- **Método**: RESTful APIs
- **Autenticação**: JWT Bearer Token

### 2.2 Headers Padrão

Todas as requisições entre serviços devem incluir:

```
Authorization: Bearer <jwt_token>
Content-Type: application/json
X-Service-Name: <nome_do_servico_origem>
X-Request-ID: <uuid_para_rastreamento>
```

## 3. Comunicações Entre Serviços

### 3.1 Frontend → Login Service

#### Autenticação
```
POST /api/auth/login
Body: { "username": "...", "password": "..." }
Response: { "token": "...", "refresh_token": "...", "user": {...} }
```

#### Validação de Token
```
GET /api/auth/validate-token
Headers: { "Authorization": "Bearer <token>" }
Response: { "valid": true, "user": {...}, "permissions": [...] }
```

#### Obter Permissões do Usuário
```
GET /api/users/{user_id}/permissions
Headers: { "Authorization": "Bearer <token>" }
Response: { "permissions": [...] }
```

### 3.2 Frontend → Condo Service

Todas as requisições incluem validação de token via Login Service (middleware interno).

#### Exemplo: Criar Reunião
```
POST /api/meetings
Headers: { "Authorization": "Bearer <token>" }
Body: { "title": "...", "meeting_date": "...", ... }
```

### 3.3 Frontend → Unit Service

Todas as requisições incluem validação de token via Login Service (middleware interno).

#### Exemplo: Criar Reserva
```
POST /api/reservations
Headers: { "Authorization": "Bearer <token>" }
Body: { "common_area_id": 1, "unit_id": 1, ... }
```

### 3.4 Condo Service → Login Service

#### Validar Token e Obter Usuário
```
GET /api/auth/validate-token
Headers: { "Authorization": "Bearer <token>" }
Response: { "valid": true, "user": {...}, "permissions": [...] }
```

#### Verificar Permissão
```
POST /api/auth/check-permission
Headers: { "Authorization": "Bearer <token>" }
Body: { "user_id": 1, "resource": "meeting", "action": "create" }
Response: { "allowed": true }
```

#### Obter Informações do Usuário
```
GET /api/users/{user_id}
Headers: { "Authorization": "Bearer <token>" }
Response: { "id": 1, "username": "...", "condo_id": 1, ... }
```

### 3.5 Unit Service → Login Service

Mesmas chamadas que Condo Service → Login Service.

#### Validar Token
```
GET /api/auth/validate-token
Headers: { "Authorization": "Bearer <token>" }
```

#### Verificar Permissão
```
POST /api/auth/check-permission
Headers: { "Authorization": "Bearer <token>" }
Body: { "user_id": 1, "resource": "reservation", "action": "create" }
```

### 3.6 Condo Service → Unit Service

#### Obter Unidade por ID
```
GET /api/units/{unit_id}
Headers: { "Authorization": "Bearer <token>" }
Response: { "id": 1, "block": "A", "number": "101", ... }
```

#### Listar Unidades do Condomínio
```
GET /api/units/by-condo/{condo_id}
Headers: { "Authorization": "Bearer <token>" }
Response: { "units": [...] }
```

### 3.7 Unit Service → Condo Service

#### Obter Informações do Condomínio
```
GET /api/condos/{condo_id}
Headers: { "Authorization": "Bearer <token>" }
Response: { "id": 1, "name": "...", "email": "...", ... }
```

#### Validar Existência do Condomínio
```
HEAD /api/condos/{condo_id}
Headers: { "Authorization": "Bearer <token>" }
Response: 200 OK ou 404 Not Found
```

## 4. Middleware de Autenticação

Cada serviço (Condo e Unit) implementa um middleware que:

1. Extrai o token JWT do header `Authorization`
2. Valida o token chamando Login Service `/api/auth/validate-token`
3. Armazena informações do usuário no contexto da requisição
4. Rejeita requisições com token inválido (401 Unauthorized)

### 4.1 Fluxo de Validação

```
Request → Middleware → Login Service (validate-token) → Response
         ↓ (se válido)
    Controller → Business Logic → Response
```

## 5. Tratamento de Erros

### 5.1 Códigos HTTP Padronizados

- **200 OK**: Sucesso
- **201 Created**: Recurso criado com sucesso
- **400 Bad Request**: Dados inválidos
- **401 Unauthorized**: Token inválido ou ausente
- **403 Forbidden**: Sem permissão
- **404 Not Found**: Recurso não encontrado
- **409 Conflict**: Conflito (ex: recurso duplicado)
- **500 Internal Server Error**: Erro interno do servidor
- **503 Service Unavailable**: Serviço temporariamente indisponível

### 5.2 Formato de Erro Padrão

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Mensagem de erro legível",
    "details": {}
  }
}
```

## 6. Service Discovery (Opcional para Produção)

Para ambientes de produção, pode-se implementar:

- **Consul**: Service discovery e health checks
- **Eureka**: Service registry
- **Kubernetes**: Service discovery nativo

### 6.1 Health Checks

Cada serviço expõe endpoint de health:

```
GET /health
Response: { "status": "healthy", "service": "login-service", "version": "1.0.0" }
```

## 7. Circuit Breaker Pattern

Para resiliência, implementar circuit breaker nas chamadas entre serviços:

- **Estado Fechado**: Requisições passam normalmente
- **Estado Aberto**: Requisições falham imediatamente (serviço indisponível)
- **Estado Half-Open**: Testa se serviço voltou a funcionar

### 7.1 Implementação Sugerida

- **Biblioteca**: `pybreaker` (Python)
- **Threshold**: 5 falhas consecutivas
- **Timeout**: 60 segundos antes de tentar novamente

## 8. Timeout e Retry

### 8.1 Timeouts
- **Timeout de Conexão**: 5 segundos
- **Timeout de Leitura**: 30 segundos
- **Timeout Total**: 60 segundos

### 8.2 Retry Policy
- **Máximo de Tentativas**: 3
- **Backoff Exponencial**: 1s, 2s, 4s
- **Retry apenas para**: 5xx errors, timeouts, connection errors

## 9. Logging e Rastreamento

### 9.1 Request ID

Cada requisição recebe um `X-Request-ID` único que é propagado entre serviços:

```
Frontend → Login Service (X-Request-ID: abc123)
Frontend → Condo Service (X-Request-ID: def456)
Condo Service → Login Service (X-Request-ID: def456) [propagado]
```

### 9.2 Logging

Todos os serviços devem logar:
- Request ID
- Timestamp
- Service name
- Endpoint
- User ID (se autenticado)
- Response status
- Tempo de processamento

## 10. Exemplo de Fluxo Completo

### Cenário: Criar Reserva de Área Comum

```
1. Frontend → Unit Service
   POST /api/reservations
   Headers: { "Authorization": "Bearer <token>" }

2. Unit Service (Middleware) → Login Service
   GET /api/auth/validate-token
   Headers: { "Authorization": "Bearer <token>" }
   Response: { "valid": true, "user": {...}, "permissions": [...] }

3. Unit Service (Middleware) → Login Service
   POST /api/auth/check-permission
   Body: { "user_id": 1, "resource": "reservation", "action": "create" }
   Response: { "allowed": true }

4. Unit Service (Controller) → Condo Service
   GET /api/condos/{condo_id}
   Headers: { "Authorization": "Bearer <token>" }
   Response: { "id": 1, "name": "..." }

5. Unit Service (Controller) → Business Logic
   Valida dados, cria reserva no banco

6. Unit Service → Frontend
   Response: 201 Created { "id": 1, ... }
```






