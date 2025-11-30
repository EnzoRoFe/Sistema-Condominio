import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Container, Typography, Box, Button, Paper, TablePagination, Tabs, Tab } from '@mui/material'
import { Add } from '@mui/icons-material'
import { Table } from '../../components/common/Table'
import { condoService } from '../../services/api/condoService'
import { loginService } from '../../services/api/loginService'
import { EventResponse, EventHistoryResponse } from '../../models/event'

const Eventos: React.FC = () => {
  const { id: selectedId } = useParams<{ id?: string }>()
  const navigate = useNavigate()
  const [events, setEvents] = useState<EventResponse[]>([])
  const [history, setHistory] = useState<EventHistoryResponse[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [tabValue, setTabValue] = useState(0)
  const [selectedEventId, setSelectedEventId] = useState<number | null>(
    selectedId ? parseInt(selectedId) : null
  )

  useEffect(() => {
    loadEvents()
    loadUsers()
  }, [page, size])

  useEffect(() => {
    if (selectedEventId) {
      loadHistory(selectedEventId)
    }
  }, [selectedEventId])

  const loadEvents = async () => {
    setLoading(true)
    try {
      const response = await condoService.getEvents({ page: page + 1, size })
      setEvents(response.items)
      setTotal(response.total)
    } catch (error) {
      console.error('Erro ao carregar eventos:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadUsers = async () => {
    try {
      const response = await loginService.getUsers({ page: 1, size: 1000 })
      setUsers(response.items)
    } catch (error) {
      console.error('Erro ao carregar usuários:', error)
    }
  }

  const loadHistory = async (eventId: number) => {
    try {
      const historyData = await condoService.getEventHistory(eventId)
      // Enriquecer com nomes de usuários
      const enrichedHistory = await Promise.all(
        historyData.map(async (item) => {
          if (item.changed_by && !item.changed_by_name) {
            try {
              const user = users.find((u) => u.id === item.changed_by) || await loginService.getUser(item.changed_by)
              return { ...item, changed_by_name: user?.full_name || null }
            } catch {
              return item
            }
          }
          return item
        })
      )
      setHistory(enrichedHistory)
    } catch (error) {
      console.error('Erro ao carregar histórico:', error)
      setHistory([])
    }
  }

  const handleRowClick = (row: { id: number }) => {
    setSelectedEventId(row.id)
    setTabValue(1) // Muda para a aba de histórico
    loadHistory(row.id)
  }

  const getStatusLabel = (isActive: boolean) => {
    return isActive ? 'Ativo' : 'Inativo'
  }

  const columns = [
    { id: 'id', label: 'ID', minWidth: 50 },
    { id: 'title', label: 'Nome', minWidth: 200 },
    { id: 'condo_name', label: 'Condomínio', minWidth: 150 },
    { id: 'event_date', label: 'Data', minWidth: 120 },
    { id: 'location', label: 'Local', minWidth: 200 },
    { id: 'status', label: 'Status', minWidth: 100 },
  ]

  const rows = events.map((event) => ({
    id: event.id,
    title: event.title,
    condo_name: event.condo_name || `ID: ${event.condo_id}`,
    event_date: new Date(event.event_date).toLocaleDateString('pt-BR'),
    location: event.location || '-',
    status: getStatusLabel(event.is_active),
  }))

  const historyColumns = [
    { id: 'action', label: 'Tipo de Ação', minWidth: 200 },
    { id: 'field_name', label: 'Campo Alterado', minWidth: 150 },
    { id: 'old_value', label: 'Valor Antigo', minWidth: 200 },
    { id: 'new_value', label: 'Valor Novo', minWidth: 200 },
    { id: 'changed_by_name', label: 'Responsável', minWidth: 200 },
    { id: 'created_at', label: 'Data', minWidth: 150 },
  ]

  const getActionLabel = (action: string) => {
    const actionMap: Record<string, string> = {
      'event_created': 'Evento criado',
      'event_updated': 'Evento atualizado',
    }
    return actionMap[action] || action
  }

  const historyRows = history.map((item: any) => ({
    id: item.id,
    action: getActionLabel(item.action),
    field_name: item.field_name || '-',
    old_value: item.old_value || '-',
    new_value: item.new_value || '-',
    changed_by_name: item.changed_by_name || `ID: ${item.changed_by || 'N/A'}`,
    created_at: new Date(item.created_at).toLocaleString('pt-BR'),
  }))

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" component="h1">
          Eventos
        </Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/eventos/criar')}>
          Novo Evento
        </Button>
      </Box>

      <Paper>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab label="Tabela Principal" />
          <Tab label="Histórico" disabled={!selectedEventId} />
        </Tabs>

        {tabValue === 0 && (
          <>
            <Table
              columns={columns}
              rows={rows}
              onRowClick={handleRowClick}
            />
            <TablePagination
              component="div"
              count={total}
              page={page}
              onPageChange={(_, newPage) => setPage(newPage)}
              rowsPerPage={size}
              onRowsPerPageChange={(e) => setSize(parseInt(e.target.value, 10))}
              rowsPerPageOptions={[10, 25, 50]}
            />
          </>
        )}

        {tabValue === 1 && selectedEventId && (
          <>
            <Box sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Histórico de Ações - Evento ID: {selectedEventId}
              </Typography>
            </Box>
            {history.length > 0 ? (
              <>
                <Table
                  columns={historyColumns}
                  rows={historyRows}
                />
              </>
            ) : (
              <Box sx={{ p: 3, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  Nenhum histórico encontrado para este evento.
                </Typography>
              </Box>
            )}
          </>
        )}
      </Paper>
    </Container>
  )
}

export default Eventos
