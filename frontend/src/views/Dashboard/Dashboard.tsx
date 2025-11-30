import { useState, useEffect } from 'react'
import { Container, Typography, Grid, Paper, Box, CircularProgress, Chip, List, ListItem, ListItemText, Divider } from '@mui/material'
import { 
  Dashboard as DashboardIcon,
  Business as BusinessIcon,
  Home as HomeIcon,
  People as PeopleIcon,
  EventAvailable as EventAvailableIcon,
  Announcement as AnnouncementIcon,
  Event as EventIcon,
  History as HistoryIcon
} from '@mui/icons-material'
import { condoService } from '../../services/api/condoService'
import { unitService } from '../../services/api/unitService'
import { loginService } from '../../services/api/loginService'
import { auditService } from '../../services/api/auditService'
import { EventResponse } from '../../models/event'
import { AnnouncementResponse } from '../../models/announcement'
import { ReservationResponse } from '../../models/reservation'
import { AuditLogResponse } from '../../models/audit'

interface DashboardStats {
  totalCondos: number
  totalUnits: number
  totalUsers: number
  pendingReservations: number
  activeAnnouncements: number
  upcomingEvents: EventResponse[]
  recentAuditLogs: AuditLogResponse[]
}

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalCondos: 0,
    totalUnits: 0,
    totalUsers: 0,
    pendingReservations: 0,
    activeAnnouncements: 0,
    upcomingEvents: [],
    recentAuditLogs: []
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    setLoading(true)
    try {
      // Buscar totais
      const [condosRes, unitsRes, usersRes] = await Promise.all([
        condoService.getCondos({ page: 1, size: 1 }),
        unitService.getUnits({ page: 1, size: 1 }),
        loginService.getUsers({ page: 1, size: 1 })
      ])

      // Buscar reservas pendentes
      const reservationsRes = await unitService.getReservations({ page: 1, size: 100 })
      const pendingReservations = reservationsRes.items.filter(
        (r: ReservationResponse) => r.status === 'pending' || r.status === 'PENDING'
      ).length

      // Buscar avisos ativos
      const announcementsRes = await condoService.getAnnouncements({ page: 1, size: 100 })
      const activeAnnouncements = announcementsRes.items.filter(
        (a: AnnouncementResponse) => a.is_published === true
      ).length

      // Buscar próximos eventos (próximos 5 eventos)
      const eventsRes = await condoService.getEvents({ page: 1, size: 100 })
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      
      const upcomingEvents = eventsRes.items
        .filter((e: EventResponse) => {
          const eventDate = new Date(e.event_date)
          eventDate.setHours(0, 0, 0, 0)
          return eventDate >= today && e.is_active === true
        })
        .sort((a: EventResponse, b: EventResponse) => {
          return new Date(a.event_date).getTime() - new Date(b.event_date).getTime()
        })
        .slice(0, 5)

      // Buscar últimas ações de auditoria
      const auditRes = await auditService.getAuditLogs({ page: 1, size: 5 })

      setStats({
        totalCondos: condosRes.total,
        totalUnits: unitsRes.total,
        totalUsers: usersRes.total,
        pendingReservations,
        activeAnnouncements,
        upcomingEvents,
        recentAuditLogs: auditRes.items
      })
    } catch (error) {
      console.error('Erro ao carregar dados do dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    })
  }

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
          <CircularProgress />
        </Box>
      </Container>
    )
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          <DashboardIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
          Dashboard
        </Typography>
      </Box>
      
      {/* Cards de Estatísticas */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={4}>
          <Paper sx={{ p: 3, textAlign: 'center', height: '100%' }}>
            <BusinessIcon sx={{ fontSize: 48, color: 'primary.main', mb: 1 }} />
            <Typography variant="h3" component="div" gutterBottom>
              {stats.totalCondos}
            </Typography>
            <Typography variant="h6" color="text.secondary">
              Total de Condomínios
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <Paper sx={{ p: 3, textAlign: 'center', height: '100%' }}>
            <HomeIcon sx={{ fontSize: 48, color: 'success.main', mb: 1 }} />
            <Typography variant="h3" component="div" gutterBottom>
              {stats.totalUnits}
            </Typography>
            <Typography variant="h6" color="text.secondary">
              Total de Unidades
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <Paper sx={{ p: 3, textAlign: 'center', height: '100%' }}>
            <PeopleIcon sx={{ fontSize: 48, color: 'info.main', mb: 1 }} />
            <Typography variant="h3" component="div" gutterBottom>
              {stats.totalUsers}
            </Typography>
            <Typography variant="h6" color="text.secondary">
              Total de Usuários
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <Paper sx={{ p: 3, textAlign: 'center', height: '100%' }}>
            <EventAvailableIcon sx={{ fontSize: 48, color: 'warning.main', mb: 1 }} />
            <Typography variant="h3" component="div" gutterBottom>
              {stats.pendingReservations}
            </Typography>
            <Typography variant="h6" color="text.secondary">
              Reservas Pendentes
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <Paper sx={{ p: 3, textAlign: 'center', height: '100%' }}>
            <AnnouncementIcon sx={{ fontSize: 48, color: 'error.main', mb: 1 }} />
            <Typography variant="h3" component="div" gutterBottom>
              {stats.activeAnnouncements}
            </Typography>
            <Typography variant="h6" color="text.secondary">
              Avisos Ativos
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Próximos Eventos e Auditoria */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <EventIcon sx={{ mr: 1, color: 'primary.main' }} />
              <Typography variant="h6" component="h2">
                Próximos Eventos
              </Typography>
            </Box>
            {stats.upcomingEvents.length > 0 ? (
              <List>
                {stats.upcomingEvents.map((event, index) => (
                  <Box key={event.id}>
                    <ListItem>
                      <ListItemText
                        primary={event.title}
                        secondary={
                          <Box>
                            <Typography variant="body2" color="text.secondary">
                              {formatDate(event.event_date)}
                              {event.event_time && ` às ${event.event_time}`}
                            </Typography>
                            {event.location && (
                              <Typography variant="body2" color="text.secondary">
                                Local: {event.location}
                              </Typography>
                            )}
                          </Box>
                        }
                      />
                    </ListItem>
                    {index < stats.upcomingEvents.length - 1 && <Divider />}
                  </Box>
                ))}
              </List>
            ) : (
              <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
                Nenhum evento próximo
              </Typography>
            )}
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <HistoryIcon sx={{ mr: 1, color: 'primary.main' }} />
              <Typography variant="h6" component="h2">
                Últimas Ações do Sistema
              </Typography>
            </Box>
            {stats.recentAuditLogs.length > 0 ? (
              <List>
                {stats.recentAuditLogs.map((log, index) => (
                  <Box key={log.id}>
                    <ListItem>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Chip 
                              label={log.action} 
                              size="small" 
                              color={log.action.includes('create') ? 'success' : log.action.includes('update') ? 'info' : 'default'}
                            />
                            <Typography variant="body2" color="text.secondary">
                              {log.resource_type}
                            </Typography>
                          </Box>
                        }
                        secondary={
                          <Typography variant="body2" color="text.secondary">
                            {formatDateTime(log.created_at)}
                            {log.user_id && ` • Usuário: ${log.user_id}`}
                          </Typography>
                        }
                      />
                    </ListItem>
                    {index < stats.recentAuditLogs.length - 1 && <Divider />}
                  </Box>
                ))}
              </List>
            ) : (
              <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
                Nenhuma ação recente
              </Typography>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Container>
  )
}

export default Dashboard
