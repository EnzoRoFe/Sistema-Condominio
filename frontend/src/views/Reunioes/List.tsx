import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Container, Typography, Box, Button, Paper, TablePagination, Tabs, Tab, Chip, IconButton, Snackbar, Alert } from '@mui/material'
import { Add, History, Email, PictureAsPdf } from '@mui/icons-material'
import { Table } from '../../components/common/Table'
import { condoService } from '../../services/api/condoService'
import { loginService } from '../../services/api/loginService'
import { MeetingResponse, MeetingHistoryResponse } from '../../models/meeting'

const Reunioes: React.FC = () => {
  const navigate = useNavigate()
  const [meetings, setMeetings] = useState<MeetingResponse[]>([])
  const [history, setHistory] = useState<MeetingHistoryResponse[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [tabValue, setTabValue] = useState(0)
  const [selectedMeetingId, setSelectedMeetingId] = useState<number | null>(null)
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({ open: false, message: '', severity: 'success' })

  useEffect(() => {
    loadMeetings()
    loadUsers()
  }, [page, size])

  useEffect(() => {
    if (selectedMeetingId) {
      loadHistory(selectedMeetingId)
    }
  }, [selectedMeetingId])

  const loadMeetings = async () => {
    setLoading(true)
    try {
      const response = await condoService.getMeetings({ page: page + 1, size })
      setMeetings(response.items)
      setTotal(response.total)
    } catch (error) {
      console.error('Erro ao carregar reuniões:', error)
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

  const loadHistory = async (meetingId: number) => {
    try {
      const historyData = await condoService.getMeetingHistory(meetingId)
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
    setSelectedMeetingId(row.id)
    setTabValue(1) // Muda para a aba de histórico
    loadHistory(row.id)
  }

  const handleSendEmail = async (meetingId: number, e: React.MouseEvent) => {
    e.stopPropagation()
    try {
      const result = await condoService.sendMeetingEmail(meetingId)
      if (result.success) {
        setSnackbar({ open: true, message: 'E-mail enviado com sucesso!', severity: 'success' })
        loadMeetings()
      } else {
        setSnackbar({ open: true, message: result.message || 'Erro ao enviar e-mail', severity: 'error' })
      }
    } catch (error: any) {
      setSnackbar({ open: true, message: error?.response?.data?.message || 'Erro ao enviar e-mail', severity: 'error' })
    }
  }

  const handleGeneratePdf = async (meetingId: number, e: React.MouseEvent) => {
    e.stopPropagation()
    try {
      const result = await condoService.generateMeetingPdf(meetingId)
      if (result.success) {
        setSnackbar({ open: true, message: 'PDF gerado com sucesso!', severity: 'success' })
        loadMeetings()
      } else {
        setSnackbar({ open: true, message: 'Erro ao gerar PDF', severity: 'error' })
      }
    } catch (error: any) {
      setSnackbar({ open: true, message: error?.response?.data?.message || 'Erro ao gerar PDF', severity: 'error' })
    }
  }

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'scheduled':
        return 'info'
      case 'completed':
        return 'success'
      case 'cancelled':
        return 'error'
      default:
        return 'default'
    }
  }

  const getStatusLabel = (status: string) => {
    const statusMap: Record<string, string> = {
      'scheduled': 'Agendada',
      'completed': 'Concluída',
      'cancelled': 'Cancelada',
    }
    return statusMap[status?.toLowerCase()] || status
  }

  const columns = [
    { id: 'id', label: 'ID', minWidth: 50 },
    { id: 'title', label: 'Título', minWidth: 200 },
    { id: 'meeting_date', label: 'Data', minWidth: 120 },
    { id: 'location', label: 'Local', minWidth: 200 },
    { id: 'status', label: 'Status', minWidth: 120 },
    { id: 'has_minutes', label: 'Tem ata?', minWidth: 100 },
    { id: 'actions', label: 'Ações', minWidth: 200 },
  ]

  const rows = meetings.map((meeting) => ({
    id: meeting.id,
    title: meeting.title,
    meeting_date: new Date(meeting.meeting_date).toLocaleDateString('pt-BR'),
    location: meeting.location || '-',
    status: getStatusLabel(meeting.status),
    has_minutes: meeting.has_minutes ? 'Sim' : 'Não',
    actions: meeting.id, // Para renderizar botões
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
      'created': 'Reunião criada',
      'updated': 'Reunião atualizada',
      'participants_changed': 'Participantes alterados',
      'email_sent': 'E-mail enviado',
      'pdf_generated': 'PDF gerado',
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
          Reuniões
        </Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/reunioes/criar')}>
          Nova Reunião
        </Button>
      </Box>

      <Paper>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab label="Tabela Principal" />
          <Tab label="Histórico" disabled={!selectedMeetingId} />
        </Tabs>

        {tabValue === 0 && (
          <>
            <Table
              columns={columns}
              rows={rows}
              onRowClick={handleRowClick}
              renderCell={(column, row) => {
                if (column.id === 'status') {
                  return (
                    <Chip
                      label={row.status}
                      size="small"
                      color={getStatusColor(meetings.find((m) => m.id === row.id)?.status || '') as any}
                    />
                  )
                }
                if (column.id === 'actions') {
                  const meeting = meetings.find((m) => m.id === row.id)
                  return (
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation()
                          setSelectedMeetingId(row.id)
                          setTabValue(1)
                          loadHistory(row.id)
                        }}
                        title="Histórico"
                      >
                        <History />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={(e) => handleSendEmail(row.id, e)}
                        title="Enviar E-mail"
                      >
                        <Email />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={(e) => handleGeneratePdf(row.id, e)}
                        title="Gerar PDF"
                      >
                        <PictureAsPdf />
                      </IconButton>
                    </Box>
                  )
                }
                return null
              }}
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

        {tabValue === 1 && selectedMeetingId && (
          <>
            <Box sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Histórico de Ações - Reunião ID: {selectedMeetingId}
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
                  Nenhum histórico encontrado para esta reunião.
                </Typography>
              </Box>
            )}
          </>
        )}
      </Paper>

      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  )
}

export default Reunioes
