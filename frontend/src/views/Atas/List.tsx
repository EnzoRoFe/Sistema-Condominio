import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Container, Typography, Box, Button, Paper, TablePagination, Tabs, Tab, Chip, IconButton, Snackbar, Alert } from '@mui/material'
import { Add, History, Email, PictureAsPdf } from '@mui/icons-material'
import { Table } from '../../components/common/Table'
import { condoService } from '../../services/api/condoService'
import { loginService } from '../../services/api/loginService'
import { MinutesResponse, MinutesHistoryResponse } from '../../models/minutes'

const Atas: React.FC = () => {
  const navigate = useNavigate()
  const [minutes, setMinutes] = useState<MinutesResponse[]>([])
  const [history, setHistory] = useState<MinutesHistoryResponse[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [tabValue, setTabValue] = useState(0)
  const [selectedMinutesId, setSelectedMinutesId] = useState<number | null>(null)
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({ open: false, message: '', severity: 'success' })

  useEffect(() => {
    loadMinutes()
    loadUsers()
  }, [page, size])

  useEffect(() => {
    if (selectedMinutesId) {
      loadHistory(selectedMinutesId)
    }
  }, [selectedMinutesId])

  const loadMinutes = async () => {
    setLoading(true)
    try {
      const response = await condoService.getMinutes({ page: page + 1, size })
      setMinutes(response.items)
      setTotal(response.total)
    } catch (error) {
      console.error('Erro ao carregar atas:', error)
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

  const loadHistory = async (minutesId: number) => {
    try {
      const historyData = await condoService.getMinutesHistory(minutesId)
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
    setSelectedMinutesId(row.id)
    setTabValue(1) // Muda para a aba de histórico
    loadHistory(row.id)
  }

  const handleGeneratePDF = async (minutesId: number, e: React.MouseEvent) => {
    e.stopPropagation()
    try {
      const result = await condoService.generatePDF(minutesId)
      if (result.success) {
        setSnackbar({ open: true, message: 'PDF gerado com sucesso!', severity: 'success' })
        loadMinutes()
      } else {
        setSnackbar({ open: true, message: 'Erro ao gerar PDF', severity: 'error' })
      }
    } catch (error: any) {
      setSnackbar({ open: true, message: error?.response?.data?.message || 'Erro ao gerar PDF', severity: 'error' })
    }
  }

  const handleSendEmail = async (minutesId: number, e: React.MouseEvent) => {
    e.stopPropagation()
    try {
      const result = await condoService.sendEmail(minutesId)
      if (result.success) {
        setSnackbar({ open: true, message: 'E-mail enviado com sucesso!', severity: 'success' })
        loadMinutes()
      } else {
        setSnackbar({ open: true, message: result.message || 'Erro ao enviar e-mail', severity: 'error' })
      }
    } catch (error: any) {
      setSnackbar({ open: true, message: error?.response?.data?.message || 'Erro ao enviar e-mail', severity: 'error' })
    }
  }

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'draft':
        return 'default'
      case 'approved':
        return 'success'
      case 'final':
        return 'info'
      default:
        return 'default'
    }
  }

  const getStatusLabel = (status: string) => {
    const statusMap: Record<string, string> = {
      'draft': 'Rascunho',
      'approved': 'Aprovada',
      'final': 'Final',
    }
    return statusMap[status?.toLowerCase()] || status
  }

  const columns = [
    { id: 'id', label: 'ID', minWidth: 50 },
    { id: 'title', label: 'Título', minWidth: 200 },
    { id: 'meeting_title', label: 'Reunião vinculada', minWidth: 200 },
    { id: 'meeting_date', label: 'Data', minWidth: 120 },
    { id: 'status', label: 'Status', minWidth: 120 },
    { id: 'email_sent', label: 'Foi enviada por email?', minWidth: 150 },
    { id: 'actions', label: 'Ações', minWidth: 200 },
  ]

  const rows = minutes.map((minute) => ({
    id: minute.id,
    title: minute.title || minute.meeting_title || `Ata #${minute.id}`,
    meeting_title: minute.meeting_title || `Reunião #${minute.meeting_id}`,
    meeting_date: minute.meeting_date ? new Date(minute.meeting_date).toLocaleDateString('pt-BR') : '-',
    status: getStatusLabel(minute.status),
    email_sent: minute.email_sent ? 'Sim' : 'Não',
    actions: minute.id, // Para renderizar botões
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
      'created': 'Ata criada',
      'updated': 'Ata atualizada',
      'content_updated': 'Texto da ata alterado',
      'pdf_generated': 'PDF gerado',
      'email_sent': 'E-mail enviado',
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
          Atas
        </Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/atas/criar')}>
          Nova Ata
        </Button>
      </Box>

      <Paper>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab label="Tabela Principal" />
          <Tab label="Histórico" disabled={!selectedMinutesId} />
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
                      color={getStatusColor(minutes.find((m) => m.id === row.id)?.status || '') as any}
                    />
                  )
                }
                if (column.id === 'email_sent') {
                  const minute = minutes.find((m) => m.id === row.id)
                  return (
                    <Chip
                      label={row.email_sent}
                      size="small"
                      color={minute?.email_sent ? 'success' : 'default'}
                    />
                  )
                }
                if (column.id === 'actions') {
                  return (
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation()
                          setSelectedMinutesId(row.id)
                          setTabValue(1)
                          loadHistory(row.id)
                        }}
                        title="Histórico"
                      >
                        <History />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={(e) => handleGeneratePDF(row.id, e)}
                        title="Gerar PDF"
                      >
                        <PictureAsPdf />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={(e) => handleSendEmail(row.id, e)}
                        title="Enviar E-mail"
                      >
                        <Email />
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

        {tabValue === 1 && selectedMinutesId && (
          <>
            <Box sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Histórico de Ações - Ata ID: {selectedMinutesId}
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
                  Nenhum histórico encontrado para esta ata.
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

export default Atas
