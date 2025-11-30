# 🛠️ Tecnologias e Frameworks Utilizados

Este documento detalha todas as tecnologias, frameworks e bibliotecas utilizadas no projeto, explicando o motivo da escolha de cada uma.

---

## 📋 Índice

- [Backend](#backend)
- [Frontend](#frontend)
- [Banco de Dados](#banco-de-dados)
- [Infraestrutura e DevOps](#infraestrutura-e-devops)
- [Ferramentas de Desenvolvimento](#ferramentas-de-desenvolvimento)

---

## 🔧 Backend

### Python 3.11+

**O que é:** Linguagem de programação de alto nível, interpretada e orientada a objetos.

**Por que foi escolhida:**
- **Simplicidade e legibilidade:** Código mais limpo e fácil de manter
- **Ecossistema robusto:** Grande quantidade de bibliotecas para desenvolvimento web
- **Performance:** Suficiente para aplicações de médio porte como sistemas de condomínio
- **Comunidade ativa:** Muitos recursos, tutoriais e suporte disponível
- **Tipagem opcional:** Permite desenvolvimento rápido com TypeScript-like hints

---

### FastAPI 0.104.1

**O que é:** Framework web moderno e de alto desempenho para construção de APIs REST com Python.

**Por que foi escolhido:**
- **Performance:** Um dos frameworks Python mais rápidos, comparável a Node.js e Go
- **Documentação automática:** Gera documentação interativa (Swagger/OpenAPI) automaticamente
- **Validação de dados:** Integração nativa com Pydantic para validação automática
- **Type hints:** Suporte completo a type hints do Python, melhorando a experiência de desenvolvimento
- **Assíncrono:** Suporte nativo a operações assíncronas (async/await)
- **Fácil de aprender:** API simples e intuitiva, similar ao Flask mas mais moderno
- **Padrões modernos:** Baseado em padrões OpenAPI e JSON Schema

**Exemplo de uso no projeto:**
```python
@router.post("/api/users", response_model=UserResponse)
async def create_user(user_data: UserCreate, db: Session = Depends(get_db)):
    return UserController.create_user(db, user_data)
```

---

### SQLAlchemy 2.0.23

**O que é:** ORM (Object-Relational Mapping) para Python, que abstrai o acesso ao banco de dados.

**Por que foi escolhido:**
- **Abstração de banco:** Permite trabalhar com objetos Python ao invés de SQL direto
- **Multi-banco:** Suporta PostgreSQL, MySQL, SQLite, Oracle, etc.
- **Type safety:** Integração com type hints do Python
- **Migrations:** Integração com Alembic para controle de versão do banco
- **Relacionamentos:** Facilita definição de relacionamentos entre tabelas
- **Query builder:** API poderosa para construção de queries complexas
- **Performance:** Lazy loading, eager loading e otimizações de queries

**Exemplo de uso no projeto:**
```python
class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True)
    username = Column(String(50), unique=True, nullable=False)
    groups = relationship("Group", secondary=user_groups, back_populates="users")
```

---

### Alembic 1.12.1

**O que é:** Ferramenta de migração de banco de dados para SQLAlchemy.

**Por que foi escolhido:**
- **Controle de versão:** Versiona mudanças no schema do banco de dados
- **Migrações automáticas:** Gera scripts de migração automaticamente
- **Rollback:** Permite reverter migrações se necessário
- **Colaboração:** Facilita trabalho em equipe com histórico de mudanças
- **Integração:** Funciona perfeitamente com SQLAlchemy
- **Ambientes:** Suporta diferentes ambientes (dev, staging, produção)

**Exemplo de uso no projeto:**
```bash
# Criar nova migração
alembic revision -m "add phone to users"

# Aplicar migrações
alembic upgrade head
```

---

### Pydantic 2.5.0

**O que é:** Biblioteca de validação de dados usando type hints do Python.

**Por que foi escolhido:**
- **Validação automática:** Valida dados automaticamente baseado em type hints
- **Type safety:** Garante que os dados estão no formato correto
- **Documentação:** Gera documentação automática para APIs
- **Performance:** Validação rápida e eficiente
- **Integração:** Funciona perfeitamente com FastAPI
- **Serialização:** Converte objetos Python para JSON automaticamente
- **Settings:** Gerenciamento de configurações com validação

**Exemplo de uso no projeto:**
```python
class UserCreate(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(..., min_length=6)
    
    model_config = {"from_attributes": True}
```

---

### Pydantic Settings 2.1.0

**O que é:** Extensão do Pydantic para gerenciamento de configurações e variáveis de ambiente.

**Por que foi escolhido:**
- **Validação:** Valida variáveis de ambiente automaticamente
- **Type safety:** Type hints para configurações
- **Documentação:** Documenta automaticamente as configurações necessárias
- **Flexibilidade:** Suporta arquivos .env, variáveis de ambiente, etc.
- **Segurança:** Valida tipos e valores antes de usar

**Exemplo de uso no projeto:**
```python
class Settings(BaseSettings):
    DATABASE_URL: str
    JWT_SECRET: str
    DEBUG: bool = False
    
    model_config = {"env_file": ".env"}
```

---

### PyJWT 2.8.0

**O que é:** Biblioteca para criação e validação de tokens JWT (JSON Web Tokens).

**Por que foi escolhido:**
- **Autenticação:** Padrão moderno para autenticação stateless
- **Segurança:** Tokens assinados e criptografados
- **Stateless:** Não requer armazenamento de sessão no servidor
- **Escalabilidade:** Facilita escalabilidade horizontal
- **Padrão da indústria:** JWT é amplamente adotado
- **Flexibilidade:** Suporta diferentes algoritmos de assinatura

**Exemplo de uso no projeto:**
```python
def create_access_token(data: dict) -> str:
    payload = {**data, "exp": datetime.utcnow() + timedelta(hours=1)}
    return jwt.encode(payload, settings.JWT_SECRET, algorithm="HS256")
```

---

### BCrypt 4.1.1

**O que é:** Biblioteca para hash de senhas usando o algoritmo bcrypt.

**Por que foi escolhido:**
- **Segurança:** Algoritmo de hash seguro e amplamente testado
- **Salt automático:** Gera salt automaticamente para cada senha
- **Custo ajustável:** Permite aumentar o custo computacional conforme necessário
- **Padrão da indústria:** Amplamente utilizado e recomendado
- **Proteção:** Protege contra ataques de força bruta

**Exemplo de uso no projeto:**
```python
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()
```

---

### HTTPX 0.25.2

**O que é:** Cliente HTTP assíncrono para Python, similar ao requests mas com suporte a async/await.

**Por que foi escolhido:**
- **Assíncrono:** Suporte completo a operações assíncronas
- **Performance:** Mais rápido que requests para múltiplas requisições
- **HTTP/2:** Suporte a HTTP/2
- **Type hints:** Suporte completo a type hints
- **Comunicação entre serviços:** Essencial para comunicação entre microserviços
- **Compatibilidade:** API similar ao requests, fácil migração

**Exemplo de uso no projeto:**
```python
async with httpx.AsyncClient() as client:
    response = await client.get(f"{LOGIN_SERVICE_URL}/api/users/{user_id}")
    return response.json()
```

---

### Aiosmtplib 3.0.1

**O que é:** Cliente SMTP assíncrono para envio de emails.

**Por que foi escolhido:**
- **Assíncrono:** Não bloqueia o servidor durante envio de emails
- **Performance:** Permite envio de múltiplos emails simultaneamente
- **SMTP:** Suporte completo a protocolo SMTP
- **SSL/TLS:** Suporte a conexões seguras
- **Necessário para:** Envio de emails de reuniões, atas, notificações

**Exemplo de uso no projeto:**
```python
async def send_email(to: str, subject: str, body: str):
    async with aiosmtplib.SMTP(hostname=host, port=port) as smtp:
        await smtp.send_message(message)
```

---

### Jinja2 3.1.2

**O que é:** Motor de templates para Python.

**Por que foi escolhido:**
- **Templates:** Permite criar templates HTML para emails
- **Flexibilidade:** Sistema de templates poderoso e flexível
- **Herança:** Suporte a herança de templates
- **Filtros:** Sistema de filtros para formatação de dados
- **Necessário para:** Geração de emails HTML formatados

**Exemplo de uso no projeto:**
```python
template = env.get_template("meeting_invitation.html")
html = template.render(meeting=meeting, user=user)
```

---

### WeasyPrint 60.1

**O que é:** Biblioteca para geração de PDFs a partir de HTML/CSS.

**Por que foi escolhido:**
- **PDF de HTML:** Gera PDFs a partir de HTML/CSS
- **Qualidade:** Produz PDFs de alta qualidade
- **CSS:** Suporte completo a CSS para formatação
- **Necessário para:** Geração de atas de reunião em PDF
- **Alternativa:** Mais simples que LaTeX para documentos simples

**Exemplo de uso no projeto:**
```python
from weasyprint import HTML
pdf = HTML(string=html_content).write_pdf()
```

---

### Cryptography 41.0.7

**O que é:** Biblioteca criptográfica para Python.

**Por que foi escolhido:**
- **Segurança:** Operações criptográficas seguras
- **Dependência:** Necessário para WeasyPrint e outras bibliotecas
- **SSL/TLS:** Suporte a conexões seguras
- **Padrões:** Implementa padrões criptográficos modernos

---

### Email Validator 2.1.0

**O que é:** Biblioteca para validação de endereços de email.

**Por que foi escolhido:**
- **Validação:** Valida formato de email corretamente
- **Integração:** Funciona com Pydantic EmailStr
- **DNS:** Pode validar existência do domínio (opcional)
- **Padrões:** Segue padrões RFC de email

---

### Python Multipart 0.0.6

**O que é:** Biblioteca para parsing de dados multipart (uploads de arquivos).

**Por que foi escolhido:**
- **Uploads:** Necessário para upload de arquivos no FastAPI
- **Formulários:** Parsing de formulários multipart
- **Integração:** Integração nativa com FastAPI

---

### Psycopg2 Binary 2.9.9

**O que é:** Adaptador PostgreSQL para Python.

**Por que foi escolhido:**
- **PostgreSQL:** Driver oficial para PostgreSQL
- **Performance:** Alto desempenho
- **SQLAlchemy:** Usado pelo SQLAlchemy para conectar ao PostgreSQL
- **Binary:** Versão pré-compilada, não requer compilação

---

### Pytest 7.4.3

**O que é:** Framework de testes para Python.

**Por que foi escolhido:**
- **Simplicidade:** API simples e intuitiva
- **Fixtures:** Sistema poderoso de fixtures
- **Plugins:** Grande ecossistema de plugins
- **Integração:** Funciona bem com FastAPI e SQLAlchemy
- **Cobertura:** Suporte a relatórios de cobertura

---

### Pytest Asyncio 0.21.1

**O que é:** Plugin do pytest para testes assíncronos.

**Por que foi escolhido:**
- **Async:** Permite testar funções assíncronas
- **FastAPI:** Essencial para testar endpoints assíncronos do FastAPI
- **Integração:** Funciona perfeitamente com pytest

---

### Pytest Cov 4.1.0

**O que é:** Plugin do pytest para medir cobertura de código.

**Por que foi escolhido:**
- **Cobertura:** Mede porcentagem de código testado
- **Qualidade:** Ajuda a garantir qualidade do código
- **Relatórios:** Gera relatórios de cobertura

---

## 🎨 Frontend

### React 18.2.0

**O que é:** Biblioteca JavaScript para construção de interfaces de usuário.

**Por que foi escolhido:**
- **Componentização:** Permite criar componentes reutilizáveis
- **Virtual DOM:** Performance otimizada com Virtual DOM
- **Ecossistema:** Grande ecossistema de bibliotecas e ferramentas
- **Comunidade:** Uma das bibliotecas mais populares do mundo
- **Hooks:** Sistema moderno de hooks para gerenciamento de estado
- **Flexibilidade:** Permite escolher outras bibliotecas conforme necessário

**Exemplo de uso no projeto:**
```tsx
const UserList: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  
  useEffect(() => {
    fetchUsers().then(setUsers);
  }, []);
  
  return <Table data={users} />;
};
```

---

### TypeScript 5.2.2

**O que é:** Superset do JavaScript com tipagem estática.

**Por que foi escolhido:**
- **Type safety:** Detecta erros em tempo de desenvolvimento
- **IntelliSense:** Melhor autocompletar e sugestões no IDE
- **Refatoração:** Facilita refatoração de código
- **Documentação:** Tipos servem como documentação
- **Manutenibilidade:** Código mais fácil de manter em projetos grandes
- **Padrão da indústria:** Amplamente adotado em projetos modernos

**Exemplo de uso no projeto:**
```typescript
interface User {
  id: number;
  username: string;
  email: string;
}

function createUser(user: User): Promise<UserResponse> {
  return api.post('/api/users', user);
}
```

---

### Vite 5.0.0

**O que é:** Build tool e dev server extremamente rápido para frontend.

**Por que foi escolhido:**
- **Performance:** Dev server muito mais rápido que Create React App
- **HMR:** Hot Module Replacement instantâneo
- **Build:** Build de produção otimizado
- **ESM:** Suporte nativo a ES Modules
- **Simplicidade:** Configuração simples e direta
- **Moderno:** Ferramenta moderna e mantida ativamente

---

### React Router DOM 6.20.0

**O que é:** Biblioteca de roteamento para aplicações React.

**Por que foi escolhido:**
- **SPA:** Necessário para Single Page Applications
- **Navegação:** Gerencia navegação entre páginas
- **Proteção:** Permite proteger rotas (autenticação)
- **URLs:** Mantém URLs amigáveis
- **Padrão:** Biblioteca padrão para roteamento em React

**Exemplo de uso no projeto:**
```tsx
<Routes>
  <Route path="/login" element={<Login />} />
  <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
</Routes>
```

---

### Redux Toolkit 2.0.0

**O que é:** Biblioteca oficial para gerenciamento de estado global em React.

**Por que foi escolhido:**
- **Estado global:** Gerencia estado compartilhado entre componentes
- **Autenticação:** Ideal para armazenar dados de autenticação
- **DevTools:** Ferramentas de desenvolvimento excelentes
- **Padrões:** Segue melhores práticas e padrões
- **Simplicidade:** API simplificada comparada ao Redux tradicional
- **Performance:** Otimizações automáticas de re-render

**Exemplo de uso no projeto:**
```typescript
const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, token: null },
  reducers: {
    setAuth: (state, action) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
    }
  }
});
```

---

### React Redux 9.0.0

**O que é:** Bindings oficiais do Redux para React.

**Por que foi escolhido:**
- **Integração:** Conecta React com Redux
- **Hooks:** Fornece hooks modernos (useSelector, useDispatch)
- **Performance:** Otimizações automáticas de re-render
- **Necessário:** Essencial para usar Redux Toolkit com React

---

### Material-UI (MUI) 5.14.0

**O que é:** Biblioteca de componentes React baseada no Material Design do Google.

**Por que foi escolhido:**
- **Componentes prontos:** Grande quantidade de componentes prontos para uso
- **Design system:** Design consistente e profissional
- **Customização:** Altamente customizável com tema
- **Acessibilidade:** Componentes acessíveis por padrão
- **Documentação:** Documentação excelente
- **Produtividade:** Acelera desenvolvimento de UI

**Exemplo de uso no projeto:**
```tsx
<Button variant="contained" color="primary" onClick={handleSubmit}>
  Salvar
</Button>
<TextField label="Nome" value={name} onChange={handleChange} />
```

---

### React Hook Form 7.48.0

**O que é:** Biblioteca para gerenciamento de formulários em React.

**Por que foi escolhido:**
- **Performance:** Menos re-renders comparado a outras soluções
- **Validação:** Sistema de validação integrado
- **Simplicidade:** API simples e intuitiva
- **TypeScript:** Suporte completo a TypeScript
- **Integração:** Funciona bem com Yup e Material-UI

**Exemplo de uso no projeto:**
```tsx
const { register, handleSubmit, formState: { errors } } = useForm<UserForm>();

<TextField {...register('username', { required: true })} />
```

---

### Yup 1.3.0

**O que é:** Biblioteca de validação de schemas JavaScript/TypeScript.

**Por que foi escolhido:**
- **Validação:** Sistema de validação poderoso e declarativo
- **Integração:** Funciona perfeitamente com React Hook Form
- **Mensagens:** Mensagens de erro customizáveis
- **TypeScript:** Suporte a TypeScript
- **Async:** Suporte a validação assíncrona

**Exemplo de uso no projeto:**
```typescript
const schema = yup.object({
  username: yup.string().required('Usuário é obrigatório'),
  email: yup.string().email('Email inválido').required(),
  password: yup.string().min(6, 'Mínimo 6 caracteres').required()
});
```

---

### Axios 1.6.0

**O que é:** Cliente HTTP para fazer requisições a APIs.

**Por que foi escolhido:**
- **Simplicidade:** API simples e intuitiva
- **Interceptors:** Permite interceptar requisições/respostas
- **TypeScript:** Suporte a TypeScript
- **Cancelamento:** Suporte a cancelamento de requisições
- **Padrão:** Amplamente utilizado na comunidade React

**Exemplo de uso no projeto:**
```typescript
const apiClient = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: { 'Authorization': `Bearer ${token}` }
});
```

---

### Date-fns 2.30.0

**O que é:** Biblioteca utilitária para manipulação de datas em JavaScript.

**Por que foi escolhido:**
- **Leve:** Mais leve que Moment.js
- **Modular:** Importa apenas o que precisa
- **Imutável:** Não modifica datas originais
- **TypeScript:** Suporte completo a TypeScript
- **Formatos:** Muitas funções de formatação

**Exemplo de uso no projeto:**
```typescript
import { format } from 'date-fns';
format(new Date(), 'dd/MM/yyyy');
```

---

### React Query 3.39.3

**O que é:** Biblioteca para gerenciamento de estado de servidor e cache.

**Por que foi escolhido:**
- **Cache:** Cache automático de dados do servidor
- **Refetch:** Atualização automática de dados
- **Loading states:** Gerencia estados de loading e error
- **Otimização:** Reduz requisições desnecessárias
- **DevTools:** Ferramentas de desenvolvimento

---

## 🗄️ Banco de Dados

### PostgreSQL 15

**O que é:** Sistema de gerenciamento de banco de dados relacional open-source.

**Por que foi escolhido:**
- **Confiabilidade:** Um dos bancos mais confiáveis e robustos
- **Recursos avançados:** Suporta JSON, arrays, full-text search, etc.
- **ACID:** Garante transações ACID
- **Performance:** Alto desempenho mesmo com grandes volumes
- **Open-source:** Gratuito e open-source
- **Padrão SQL:** Suporta padrão SQL completo
- **Extensibilidade:** Sistema de extensões poderoso
- **Microserviços:** Ideal para arquitetura de microserviços (um banco por serviço)

**Uso no projeto:**
- **auth_db:** Banco para login-service (usuários, grupos, permissões)
- **condo_db:** Banco para condo-service (condomínios, eventos, reuniões)
- **unit_db:** Banco para unit-service (unidades, reservas, orçamentos)

---

## 🐳 Infraestrutura e DevOps

### Docker

**O que é:** Plataforma de containerização que permite empacotar aplicações e suas dependências.

**Por que foi escolhido:**
- **Isolamento:** Cada serviço roda em seu próprio container
- **Portabilidade:** "Funciona na minha máquina" não é mais problema
- **Consistência:** Ambiente idêntico em dev, staging e produção
- **Facilidade:** Fácil de configurar e executar
- **Microserviços:** Ideal para arquitetura de microserviços
- **Escalabilidade:** Fácil escalar serviços individualmente

---

### Docker Compose

**O que é:** Ferramenta para definir e executar aplicações Docker multi-container.

**Por que foi escolhido:**
- **Orquestração:** Gerencia múltiplos containers facilmente
- **Networking:** Configura rede entre containers automaticamente
- **Volumes:** Gerencia volumes e persistência de dados
- **Dependências:** Define dependências entre serviços
- **Simplicidade:** Um arquivo YAML para toda a infraestrutura

**Exemplo de uso no projeto:**
```yaml
services:
  login-service:
    build: ./backend/login-service
    depends_on:
      postgres-auth:
        condition: service_healthy
```

---

### Nginx

**O que é:** Servidor web e reverse proxy de alto desempenho.

**Por que foi escolhido:**
- **API Gateway:** Atua como gateway único para todos os serviços
- **Performance:** Alto desempenho e baixo uso de recursos
- **Load balancing:** Pode distribuir carga entre instâncias
- **SSL/TLS:** Suporte a HTTPS
- **SPA:** Configuração para Single Page Applications
- **Reverse proxy:** Roteia requisições para serviços corretos

**Configuração no projeto:**
- Roteia `/api/auth/*` → login-service
- Roteia `/api/condos/*` → condo-service
- Roteia `/api/units/*` → unit-service
- Serve frontend em `/`

---

### PGAdmin

**O que é:** Interface web para gerenciamento de bancos PostgreSQL.

**Por que foi escolhido:**
- **Interface gráfica:** Facilita visualização e manipulação de dados
- **Desenvolvimento:** Útil durante desenvolvimento e debug
- **Queries:** Permite executar queries SQL facilmente
- **Backup/restore:** Facilita backup e restore de bancos

---

## 🧪 Ferramentas de Desenvolvimento

### ESLint

**O que é:** Ferramenta de linting para JavaScript/TypeScript.

**Por que foi escolhido:**
- **Qualidade:** Mantém qualidade e consistência do código
- **Erros:** Detecta erros antes da execução
- **Padrões:** Enforce padrões de código
- **Integração:** Integra com IDEs

---

### TypeScript ESLint

**O que é:** Plugin do ESLint para TypeScript.

**Por que foi escolhido:**
- **TypeScript:** Regras específicas para TypeScript
- **Type checking:** Detecta problemas de tipos
- **Padrões:** Enforce melhores práticas do TypeScript

---

## 📊 Resumo das Escolhas

### Por que Microserviços?

- **Escalabilidade:** Cada serviço pode escalar independentemente
- **Manutenibilidade:** Código mais organizado e fácil de manter
- **Tecnologias:** Permite usar diferentes tecnologias se necessário
- **Falhas:** Isolamento de falhas (se um serviço cai, outros continuam)
- **Equipes:** Diferentes equipes podem trabalhar em serviços diferentes

### Por que FastAPI?

- **Performance:** Um dos frameworks Python mais rápidos
- **Moderno:** API moderna e intuitiva
- **Documentação:** Documentação automática
- **Type safety:** Validação automática com Pydantic

### Por que React?

- **Componentização:** Facilita criação de componentes reutilizáveis
- **Ecossistema:** Grande ecossistema de bibliotecas
- **Comunidade:** Grande comunidade e recursos disponíveis
- **Flexibilidade:** Permite escolher outras bibliotecas conforme necessário

### Por que PostgreSQL?

- **Confiabilidade:** Banco robusto e confiável
- **Recursos:** Recursos avançados (JSON, arrays, etc.)
- **Performance:** Alto desempenho
- **Open-source:** Gratuito e open-source

### Por que Docker?

- **Isolamento:** Cada serviço isolado
- **Portabilidade:** Funciona em qualquer ambiente
- **Facilidade:** Fácil de configurar e executar
- **Microserviços:** Ideal para arquitetura de microserviços

---

## 🔄 Fluxo de Tecnologias

```
Frontend (React/TypeScript)
    ↓ HTTP/HTTPS
Nginx Gateway
    ↓ HTTP
Backend Services (FastAPI/Python)
    ↓ SQLAlchemy
PostgreSQL Databases
```

---

## 📚 Recursos Adicionais

- [Documentação do FastAPI](https://fastapi.tiangolo.com/)
- [Documentação do React](https://react.dev/)
- [Documentação do PostgreSQL](https://www.postgresql.org/docs/)
- [Documentação do Docker](https://docs.docker.com/)
- [Documentação do Material-UI](https://mui.com/)

---

**Última atualização:** Novembro 2024
