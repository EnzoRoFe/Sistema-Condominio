import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Container, Typography, Box, Button, Paper, TablePagination, Tabs, Tab, Chip } from '@mui/material'
import { Add } from '@mui/icons-material'
import { Table } from '../../components/common/Table'
import { condoService } from '../../services/api/condoService'
import { loginService } from '../../services/api/loginService'
import { AnnouncementResponse, AnnouncementHistoryResponse } from '../../models/announcement'

const Avisos: React.FC = () => {
  const navigate = useNavigate()
  const [announcements, setAnnouncements] = useState<AnnouncementResponse[]>([])
  const [history, setHistory] = useState<AnnouncementHistoryResponse[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [tabValue, setTabValue] = useState(0)
  const [selectedAnnouncementId, setSelectedAnnouncementId] = useState<number | null>(null)

  useEffect(() => {
    loadAnnouncements()
    loadUsers()
  }, [page, size])

  useEffect(() => {
    if (selectedAnnouncementId) {
      loadHistory(selectedAnnouncementId)
    }
  }, [selectedAnnouncementId])

  const loadAnnouncements = async () => {
    setLoading(true)
    try {
      const response = await condoService.getAnnouncements({ page: page + 1, size })
      setAnnouncements(response.items)
      setTotal(response.total)
    } catch (error) {
      console.error('Erro ao carregar avisos:', error)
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

  const loadHistory = async (announcementId: number) => {
    try {
      const historyData = await condoService.getAnnouncementHistory(announcementId)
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
    setSelectedAnnouncementId(row.id)
    setTabValue(1) // Muda para a aba de histórico
    loadHistory(row.id)
  }

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'draft':
        return 'default'
      case 'published':
        return 'success'
      case 'expired':
        return 'error'
      default:
        return 'default'
    }
  }

  const getStatusLabel = (status: string) => {
    const statusMap: Record<string, string> = {
      'draft': 'Rascunho',
      'published': 'Publicado',
      'expired': 'Expirado',
    }
    return statusMap[status?.toLowerCase()] || status
  }

  const columns = [
    { id: 'id', label: 'ID', minWidth: 50 },
    { id: 'title', label: 'Título', minWidth: 200 },
    { id: 'condo_name', label: 'Condomínio', minWidth: 150 },
    { id: 'publish_date', label: 'Publicado em', minWidth: 150 },
    { id: 'expiry_date', label: 'Expira em', minWidth: 150 },
    { id: 'status', label: 'Status', minWidth: 120 },
  ]

  const rows = announcements.map((ann) => ({
    id: ann.id,
    title: ann.title,
    condo_name: ann.condo_name || `ID: ${ann.condo_id}`,
    publish_date: ann.publish_date ? new Date(ann.publish_date).toLocaleDateString('pt-BR') : '-',
    expiry_date: ann.expiry_date ? new Date(ann.expiry_date).toLocaleDateString('pt-BR') : '-',
    status: getStatusLabel(ann.status || 'draft'),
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
      'created': 'Aviso criado',
      'updated': 'Aviso atualizado',
      'published': 'Aviso publicado',
      'unpublished': 'Aviso despublicado',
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
          Avisos
        </Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/avisos/criar')}>
          Novo Aviso
        </Button>
      </Box>

      <Paper>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab label="Tabela Principal" />
          <Tab label="Histórico" disabled={!selectedAnnouncementId} />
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
                      color={getStatusColor(announcements.find((a) => a.id === row.id)?.status || '') as any}
                    />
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

        {tabValue === 1 && selectedAnnouncementId && (
          <>
            <Box sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Histórico de Ações - Aviso ID: {selectedAnnouncementId}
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
                  Nenhum histórico encontrado para este aviso.
                </Typography>
              </Box>
            )}
          </>
        )}
      </Paper>
    </Container>
  )
}

export default Avisos
