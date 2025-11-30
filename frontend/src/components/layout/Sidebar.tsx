import { Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Divider } from '@mui/material'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  Dashboard,
  Business,
  Home,
  People,
  Group,
  Assignment,
  Person,
  DirectionsWalk,
  Event,
  MeetingRoom,
  Description,
  Announcement,
  Inventory,
  Folder,
  Assessment,
  CalendarToday,
  Receipt,
  Build,
} from '@mui/icons-material'
import { usePermissions } from '../../utils/permissions'
import { useAppSelector } from '../../store/hooks'

interface SidebarProps {
  open: boolean
}

const Sidebar: React.FC<SidebarProps> = ({ open }) => {
  const navigate = useNavigate()
  const location = useLocation()
  const { hasPermission, permissions } = usePermissions()
  const user = useAppSelector((state) => state.auth.user)

  const menuItems = [
    { text: 'Dashboard', icon: <Dashboard />, path: '/dashboard', permission: null },
    { text: 'Condomínios', icon: <Business />, path: '/condominios', permission: 'condo:read' },
    { text: 'Unidades', icon: <Home />, path: '/unidades', permission: 'unit:read' },
    { text: 'Usuários', icon: <People />, path: '/usuarios', permission: 'user:read' },
    { text: 'Grupos', icon: <Group />, path: '/grupos', permission: 'group:read' },
    { text: 'Funções', icon: <Assignment />, path: '/funcoes', permission: 'role:read' },
    { text: 'Permissões', icon: <Assignment />, path: '/permissoes', permission: 'permission:read' },
    { text: 'Funcionários', icon: <Person />, path: '/funcionarios', permission: 'employee:read' },
    { text: 'Visitantes', icon: <DirectionsWalk />, path: '/visitantes', permission: 'visitor:read' },
    { text: 'Reservas', icon: <CalendarToday />, path: '/reservas', permission: 'reservation:read' },
    { text: 'Prestadores', icon: <Build />, path: '/prestadores', permission: 'provider:read' },
    { text: 'Orçamentos Compras', icon: <Receipt />, path: '/orcamentos/compras', permission: 'purchase_budget:read' },
    { text: 'Orçamentos Serviços', icon: <Receipt />, path: '/orcamentos/servicos', permission: 'service_budget:read' },
    { text: 'Eventos', icon: <Event />, path: '/eventos', permission: 'event:read' },
    { text: 'Reuniões', icon: <MeetingRoom />, path: '/reunioes', permission: 'meeting:read' },
    { text: 'Atas', icon: <Description />, path: '/atas', permission: 'minutes:read' },
    { text: 'Avisos', icon: <Announcement />, path: '/avisos', permission: 'announcement:read' },
    { text: 'Quadro de Avisos', icon: <Announcement />, path: '/avisos/quadro', permission: 'announcement:read' },
    { text: 'Patrimônio', icon: <Inventory />, path: '/patrimonio', permission: 'patrimony:read' },
    { text: 'Documentos', icon: <Folder />, path: '/documentos', permission: 'document:read' },
    { text: 'Auditoria', icon: <Assessment />, path: '/auditoria', permission: null },
  ]

  // Se não houver permissões ou se for admin, mostra todos os itens
  const isAdmin = user?.username === 'admin'
  const showAllItems = permissions.length === 0 || isAdmin

  const filteredItems = menuItems.filter((item) => {
    if (!item.permission) return true
    if (showAllItems) return true
    return hasPermission(item.permission)
  })

  return (
    <Drawer
      variant="persistent"
      open={open}
      sx={{
        width: open ? 240 : 64,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: open ? 240 : 64,
          boxSizing: 'border-box',
          marginTop: '64px',
          transition: 'width 0.3s',
        },
      }}
    >
      <List>
        {filteredItems.map((item) => (
          <ListItem key={item.path} disablePadding>
            <ListItemButton
              selected={location.pathname === item.path}
              onClick={() => navigate(item.path)}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              {open && <ListItemText primary={item.text} />}
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Drawer>
  )
}

export default Sidebar



