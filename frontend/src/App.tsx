import { Routes, Route, Navigate } from 'react-router-dom'
import { useAppSelector } from './store/hooks'
import Login from './views/Login/Login'
import Layout from './components/layout/Layout'
import Dashboard from './views/Dashboard/Dashboard'
import Condominios from './views/Condominios/List'
import CondominioCreate from './views/Condominios/Create'
import CondominioEdit from './views/Condominios/Edit'
import Unidades from './views/Unidades/List'
import UnidadeCreate from './views/Unidades/Create'
import Usuarios from './views/Usuarios/List'
import UsuarioCreate from './views/Usuarios/Create'
import Grupos from './views/Grupos/List'
import GrupoCreate from './views/Grupos/Create'
import GrupoEdit from './views/Grupos/Edit'
import Funcoes from './views/Funcoes/List'
import FuncaoEdit from './views/Funcoes/Edit'
import FuncaoCreate from './views/Funcoes/Create'
import Permissoes from './views/Permissoes/List'
import PermissaoCreate from './views/Permissoes/Create'
import PermissaoEdit from './views/Permissoes/Edit'
import Funcionarios from './views/Funcionarios/List'
import FuncionarioCreate from './views/Funcionarios/Create'
import FuncionarioEdit from './views/Funcionarios/Edit'
import Visitantes from './views/Visitantes/List'
import VisitanteCreate from './views/Visitantes/Create'
import Reservas from './views/Reservas/List'
import ReservaCreate from './views/Reservas/Create'
import Prestadores from './views/Prestadores/List'
import PrestadorCreate from './views/Prestadores/Create'
import OrcamentosCompras from './views/Orcamentos/Compras/List'
import OrcamentoCompraCreate from './views/Orcamentos/Compras/Create'
import OrcamentosServicos from './views/Orcamentos/Servicos/List'
import OrcamentoServicoCreate from './views/Orcamentos/Servicos/Create'
import Eventos from './views/Eventos/List'
import EventoCreate from './views/Eventos/Create'
import Reunioes from './views/Reunioes/List'
import ReuniaoCreate from './views/Reunioes/Create'
import Atas from './views/Atas/List'
import AtaCreate from './views/Atas/Create'
import Avisos from './views/Avisos/List'
import AvisoCreate from './views/Avisos/Create'
import QuadroAvisos from './views/QuadroAvisos/QuadroAvisos'
import Patrimonio from './views/Patrimonio/List'
import PatrimonioCreate from './views/Patrimonio/Create'
import Documentos from './views/Documentos/List'
import DocumentoUpload from './views/Documentos/Upload'
import Auditoria from './views/Auditoria/Auditoria'
import ProtectedRoute from './router/ProtectedRoute'

function App() {
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated)

  return (
    <Routes>
      <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/dashboard" />} />
      
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<Dashboard />} />
        
        {/* Condomínios */}
        <Route path="/condominios" element={<Condominios />} />
        <Route path="/condominios/criar" element={<CondominioCreate />} />
        <Route path="/condominios/editar/:id" element={<CondominioEdit />} />
        
        {/* Unidades */}
        <Route path="/unidades" element={<Unidades />} />
        <Route path="/unidades/criar" element={<UnidadeCreate />} />
        
        {/* Usuários */}
        <Route path="/usuarios" element={<Usuarios />} />
        <Route path="/usuarios/criar" element={<UsuarioCreate />} />
        
        {/* Grupos */}
        <Route path="/grupos" element={<Grupos />} />
        <Route path="/grupos/criar" element={<GrupoCreate />} />
        <Route path="/grupos/editar/:id" element={<GrupoEdit />} />
        
        {/* Funções */}
        <Route path="/funcoes" element={<Funcoes />} />
        <Route path="/funcoes/criar" element={<FuncaoCreate />} />
        <Route path="/funcoes/editar/:id" element={<FuncaoEdit />} />
        
        {/* Permissões */}
        <Route path="/permissoes" element={<Permissoes />} />
        <Route path="/permissoes/criar" element={<PermissaoCreate />} />
        <Route path="/permissoes/editar/:groupId/:roleId" element={<PermissaoEdit />} />
        
        {/* Funcionários */}
        <Route path="/funcionarios" element={<Funcionarios />} />
        <Route path="/funcionarios/criar" element={<FuncionarioCreate />} />
        <Route path="/funcionarios/editar/:id" element={<FuncionarioEdit />} />
        
        {/* Visitantes */}
        <Route path="/visitantes" element={<Visitantes />} />
        <Route path="/visitantes/criar" element={<VisitanteCreate />} />
        
        {/* Reservas */}
        <Route path="/reservas" element={<Reservas />} />
        <Route path="/reservas/criar" element={<ReservaCreate />} />
        
        {/* Prestadores */}
        <Route path="/prestadores" element={<Prestadores />} />
        <Route path="/prestadores/criar" element={<PrestadorCreate />} />
        
        {/* Orçamentos */}
        <Route path="/orcamentos/compras" element={<OrcamentosCompras />} />
        <Route path="/orcamentos/compras/criar" element={<OrcamentoCompraCreate />} />
        <Route path="/orcamentos/servicos" element={<OrcamentosServicos />} />
        <Route path="/orcamentos/servicos/criar" element={<OrcamentoServicoCreate />} />
        
        {/* Eventos */}
        <Route path="/eventos" element={<Eventos />} />
        <Route path="/eventos/criar" element={<EventoCreate />} />
        
        {/* Reuniões */}
        <Route path="/reunioes" element={<Reunioes />} />
        <Route path="/reunioes/criar" element={<ReuniaoCreate />} />
        
        {/* Atas */}
        <Route path="/atas" element={<Atas />} />
        <Route path="/atas/criar" element={<AtaCreate />} />
        
        {/* Avisos */}
        <Route path="/avisos" element={<Avisos />} />
        <Route path="/avisos/criar" element={<AvisoCreate />} />
        <Route path="/avisos/quadro" element={<QuadroAvisos />} />
        
        {/* Patrimônio */}
        <Route path="/patrimonio" element={<Patrimonio />} />
        <Route path="/patrimonio/criar" element={<PatrimonioCreate />} />
        
        {/* Documentos */}
        <Route path="/documentos" element={<Documentos />} />
        <Route path="/documentos/upload" element={<DocumentoUpload />} />
        
        {/* Auditoria */}
        <Route path="/auditoria" element={<Auditoria />} />
      </Route>
      
      <Route path="/" element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} />} />
    </Routes>
  )
}

export default App




