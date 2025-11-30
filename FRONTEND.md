# Arquitetura do Frontend

## 1. Visão Geral

O frontend é uma **Single Page Application (SPA)** construída com React (ou Vue.js), TypeScript, seguindo o padrão **MVC** adaptado para aplicações frontend modernas.

## 2. Arquitetura MVC no Frontend

### 2.1 Adaptação do MVC para Frontend

```
┌─────────────────────────────────────────┐
│           VIEW (Components)             │
│  - Componentes React/Vue                │
│  - Páginas/Telas                        │
│  - Apresentação visual                  │
└──────────────┬──────────────────────────┘
               │
               │ Chama métodos
               │
┌──────────────▼──────────────────────────┐
│        CONTROLLER (Controllers)         │
│  - Lógica de negócio                    │
│  - Validações                           │
│  - Orquestração de chamadas             │
└──────────────┬──────────────────────────┘
               │
               │ Usa tipos/interfaces
               │
┌──────────────▼──────────────────────────┐
│         MODEL (Models/Types)            │
│  - Interfaces TypeScript                │
│  - Tipos de dados                       │
│  - Validações de schema                 │
└─────────────────────────────────────────┘
```

### 2.2 Camadas Adicionais

- **Services**: Camada de comunicação com APIs
- **Store**: Gerenciamento de estado global (Redux/Vuex)
- **Router**: Navegação e guards de autenticação

## 3. Estrutura de Componentes

### 3.1 Hierarquia de Componentes

```
App (Root)
├── Layout
│   ├── Header
│   │   ├── Logo
│   │   ├── Navigation
│   │   └── UserMenu
│   ├── Sidebar
│   │   └── MenuItems
│   ├── MainContent
│   │   └── Router Outlet
│   └── Footer
└── Routes
    ├── Login
    ├── Dashboard
    ├── Condominios
    │   ├── List
    │   ├── Create
    │   └── Edit
    └── ...
```

### 3.2 Tipos de Componentes

#### 3.2.1 Componentes de Apresentação (Dumb Components)
- Recebem props
- Não têm lógica de negócio
- Exemplos: Button, Input, Card, Table

#### 3.2.2 Componentes de Container (Smart Components)
- Gerenciam estado
- Fazem chamadas de API
- Contêm lógica de negócio
- Exemplos: CondominiosList, MeetingForm

## 4. Gerenciamento de Estado

### 4.1 Estado Local
- **useState** (React) ou **ref/reactive** (Vue.js)
- Para estado de componentes isolados
- Exemplo: estado de formulário, modal aberto/fechado

### 4.2 Estado Global
- **Redux Toolkit** (React) ou **Pinia** (Vue.js)
- Para estado compartilhado entre componentes
- Exemplos:
  - Estado de autenticação (usuário logado, token)
  - Dados do condomínio atual
  - Permissões do usuário
  - Cache de dados da API

### 4.3 Estrutura do Store (Redux)

```typescript
store/
├── slices/
│   ├── authSlice.ts      # Autenticação
│   ├── condoSlice.ts     # Dados do condomínio
│   ├── userSlice.ts      # Dados do usuário
│   └── uiSlice.ts        # Estado da UI (loading, modals)
└── store.ts              # Configuração do store
```

## 5. Comunicação com APIs

### 5.1 Cliente HTTP Configurado

```typescript
// services/api/client.ts
- Configuração base do Axios
- Interceptors para adicionar token
- Interceptors para tratamento de erros
- Base URL configurável por ambiente
```

### 5.2 Serviços de API

Cada microserviço tem seu próprio serviço:

```typescript
services/api/
├── authService.ts    # Login Service
├── condoService.ts   # Condo Service
└── unitService.ts    # Unit Service
```

### 5.3 Exemplo de Serviço

```typescript
// services/api/condoService.ts
export const condoService = {
  getCondos: () => apiClient.get('/api/condos'),
  getCondo: (id: number) => apiClient.get(`/api/condos/${id}`),
  createCondo: (data: CreateCondoDto) => apiClient.post('/api/condos', data),
  // ...
}
```

## 6. Roteamento

### 6.1 Estrutura de Rotas

```typescript
router/
├── index.ts           # Configuração do router
├── routes.ts          # Definição de rotas
└── guards.ts          # Guards de autenticação
```

### 6.2 Rotas Protegidas

- **Public Routes**: Login, Recuperação de Senha
- **Protected Routes**: Todas as outras (requerem autenticação)
- **Role-based Routes**: Acesso baseado em permissões

### 6.3 Guard de Autenticação

```typescript
// router/guards.ts
- Verifica se token existe
- Valida token no servidor (se necessário)
- Verifica permissões do usuário
- Redireciona para login se não autenticado
- Bloqueia acesso se sem permissão
```

## 7. Controllers (Lógica de Negócio)

### 7.1 Responsabilidades dos Controllers

- Orquestrar chamadas de API
- Validar dados antes de enviar
- Transformar dados recebidos
- Gerenciar estado local complexo
- Tratar erros

### 7.2 Exemplo de Controller

```typescript
// controllers/meetingController.ts
export const meetingController = {
  loadMeetings: async (filters) => {
    // Valida filtros
    // Chama API
    // Transforma dados
    // Atualiza store
    // Retorna dados ou erro
  },
  
  createMeeting: async (data) => {
    // Valida dados
    // Chama API
    // Atualiza store
    // Retorna sucesso ou erro
  }
}
```

## 8. Models (Tipos e Interfaces)

### 8.1 Definição de Tipos

```typescript
// models/Meeting.ts
export interface Meeting {
  id: number;
  title: string;
  meeting_date: string;
  status: 'scheduled' | 'in_progress' | 'finished';
  // ...
}

export interface CreateMeetingDto {
  title: string;
  meeting_date: string;
  // ...
}
```

### 8.2 Validação de Schemas

```typescript
// models/Meeting.ts
import * as yup from 'yup';

export const createMeetingSchema = yup.object({
  title: yup.string().required(),
  meeting_date: yup.date().required(),
  // ...
});
```

## 9. Views (Componentes de Página)

### 9.1 Estrutura de uma View

```typescript
// views/Meetings/List.tsx
export const MeetingsList = () => {
  // Hooks
  const dispatch = useAppDispatch();
  const meetings = useAppSelector(state => state.meetings.items);
  const loading = useAppSelector(state => state.meetings.loading);
  
  // Effects
  useEffect(() => {
    dispatch(loadMeetings());
  }, []);
  
  // Handlers
  const handleCreate = () => {
    navigate('/meetings/create');
  };
  
  // Render
  return (
    <Container>
      <Header>
        <Title>Reuniões</Title>
        <Button onClick={handleCreate}>Nova Reunião</Button>
      </Header>
      {loading ? <Spinner /> : <MeetingsTable data={meetings} />}
    </Container>
  );
};
```

## 10. Formulários

### 10.1 Gerenciamento de Formulários

- **React Hook Form** (React) ou **VeeValidate** (Vue.js)
- Validação com **Yup** ou **Zod**
- Feedback visual de erros

### 10.2 Estrutura de Formulário

```typescript
// views/Meetings/Create.tsx
export const CreateMeeting = () => {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(createMeetingSchema)
  });
  
  const onSubmit = async (data) => {
    await meetingController.createMeeting(data);
  };
  
  return (
    <Form onSubmit={handleSubmit(onSubmit)}>
      <Input {...register('title')} error={errors.title} />
      <DatePicker {...register('meeting_date')} />
      <Button type="submit">Criar</Button>
    </Form>
  );
};
```

## 11. Tratamento de Erros

### 11.1 Interceptor de Erros

```typescript
// services/api/client.ts
apiClient.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      // Token expirado - redireciona para login
      store.dispatch(logout());
      navigate('/login');
    }
    // Outros erros
    return Promise.reject(error);
  }
);
```

### 11.2 Exibição de Erros

- **Toast/Snackbar**: Para erros de API
- **Validação de Formulário**: Erros inline nos campos
- **Páginas de Erro**: 404, 500, etc.

## 12. Autenticação

### 12.1 Fluxo de Autenticação

1. Usuário faz login
2. Token é armazenado no `localStorage`
3. Token é adicionado em todas as requisições (interceptor)
4. Token é validado em rotas protegidas
5. Token expirado → redireciona para login

### 12.2 Armazenamento

```typescript
// services/storage/tokenStorage.ts
export const tokenStorage = {
  setToken: (token: string) => localStorage.setItem('token', token),
  getToken: () => localStorage.getItem('token'),
  removeToken: () => localStorage.removeItem('token'),
};
```

## 13. Permissões no Frontend

### 13.1 Verificação de Permissões

```typescript
// utils/permissions.ts
export const hasPermission = (permission: string) => {
  const userPermissions = store.getState().auth.permissions;
  return userPermissions.includes(permission);
};

// Componente protegido
{hasPermission('meeting:create') && (
  <Button onClick={handleCreate}>Criar Reunião</Button>
)}
```

### 13.2 Guards de Rota com Permissões

```typescript
// router/guards.ts
const PermissionGuard = ({ permission, children }) => {
  if (!hasPermission(permission)) {
    return <Navigate to="/unauthorized" />;
  }
  return children;
};
```

## 14. Performance

### 14.1 Code Splitting

```typescript
// Lazy loading de rotas
const Meetings = lazy(() => import('./views/Meetings'));
const Condominios = lazy(() => import('./views/Condominios'));
```

### 14.2 Memoização

```typescript
// Memoizar componentes pesados
const ExpensiveComponent = memo(({ data }) => {
  // ...
});
```

### 14.3 Virtual Scrolling

- Para listas grandes (ex: tabela de logs de auditoria)
- Biblioteca: `react-window` ou `react-virtualized`

## 15. Responsividade

### 15.1 Breakpoints

- Mobile: < 600px
- Tablet: 600px - 960px
- Desktop: > 960px

### 15.2 Layout Adaptativo

- Sidebar colapsável em mobile
- Tabelas com scroll horizontal em mobile
- Formulários em coluna única em mobile

## 16. Internacionalização (i18n) - Opcional

- **react-i18next** (React) ou **vue-i18n** (Vue.js)
- Suporte a múltiplos idiomas
- Tradução de labels e mensagens

## 17. Testes

### 17.1 Testes Unitários

- **Jest** ou **Vitest**
- Testes de componentes isolados
- Testes de funções utilitárias

### 17.2 Testes de Integração

- Testes de fluxos completos
- Testes de formulários
- Testes de navegação

### 17.3 Testes E2E (Opcional)

- **Cypress** ou **Playwright**
- Testes de fluxos críticos do usuário

## 18. Build e Deploy

### 18.1 Build de Produção

```bash
npm run build
# Gera pasta dist/ com arquivos otimizados
```

### 18.2 Otimizações

- Minificação de código
- Tree shaking
- Compressão de assets
- Lazy loading de rotas

### 18.3 Deploy

- **Nginx**: Servir arquivos estáticos
- **CDN**: Para assets estáticos (opcional)
- **Docker**: Container com Nginx + arquivos buildados






