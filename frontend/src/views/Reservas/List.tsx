import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Container, Typography, Box, Button, Paper, TablePagination, Tabs, Tab } from '@mui/material'
import { Add } from '@mui/icons-material'
import { Table } from '../../components/common/Table'
import { unitService } from '../../services/api/unitService'
import { condoService } from '../../services/api/condoService'
import { loginService } from '../../services/api/loginService'
import { ReservationResponse, ReservationHistoryResponse } from '../../models/reservation'
import { CondoResponse } from '../../models/condo'

const Reservas: React.FC = () => {
  const { id: selectedId } = useParams<{ id?: string }>()
  const navigate = useNavigate()
  const [reservations, setReservations] = useState<ReservationResponse[]>([])
  const [history, setHistory] = useState<ReservationHistoryResponse[]>([])
  const [condos, setCondos] = useState<CondoResponse[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [tabValue, setTabValue] = useState(0)
  const [selectedReservationId, setSelectedReservationId] = useState<number | null>(
    selectedId ? parseInt(selectedId) : null
  )

  useEffect(() => {
    loadReservations()
    loadCondos()
    loadUsers()
  }, [page, size])

  useEffect(() => {
    if (selectedReservationId) {
      loadHistory(selectedReservationId)
    }
  }, [selectedReservationId])

  const loadReservations = async () => {
    setLoading(true)
    try {
      const response = await unitService.getReservations({ page: page + 1, size })
      // Enriquecer com informações de condomínio e usuário
      const enrichedReservations = await Promise.all(
        response.items.map(async (reservation) => {
          try {
            // Busca condomínio se não estiver no cache
            let condo = condos.find((c) => c.id === reservation.condo_id)
            if (!condo && reservation.condo_id) {
              try {
                condo = await condoService.getCondo(reservation.condo_id)
                setCondos((prev) => [...prev, condo!])
              } catch {
                // Ignora erro
              }
            }

            // Busca usuário que criou
            let createdBy = null
            if (reservation.created_by) {
              createdBy = users.find((u) => u.id === reservation.created_by)
              if (!createdBy) {
                try {
                  createdBy = await loginService.getUser(reservation.created_by)
                  setUsers((prev) => [...prev, createdBy!])
                } catch {
                  // Ignora erro
                }
              }
            }

            return {
              ...reservation,
              condo_name: condo?.name || null,
              created_by_name: createdBy?.full_name || null,
            }
          } catch {
            return reservation
          }
        })
      )
      setReservations(enrichedReservations)
      setTotal(response.total)
    } catch (error) {
      console.error('Erro ao carregar reservas:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadCondos = async () => {
    try {
      const response = await condoService.getCondos({ page: 1, size: 1000 })
      setCondos(response.items)
    } catch (error) {
      console.error('Erro ao carregar condomínios:', error)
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

  const loadHistory = async (reservationId: number) => {
    try {
      const historyData = await unitService.getReservationHistory(reservationId)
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
    setSelectedReservationId(row.id)
    setTabValue(1) // Muda para a aba de histórico
    loadHistory(row.id)
  }

  const getStatusLabel = (status: string) => {
    const statusMap: Record<string, string> = {
      pending: 'Pendente',
      confirmed: 'Aprovado',
      rejected: 'Reprovado',
      cancelled: 'Cancelado',
    }
    return statusMap[status] || status
  }

  const getStatusColor = (status: string) => {
    const colorMap: Record<string, string> = {
      pending: '#ff9800',
      confirmed: '#4caf50',
      rejected: '#f44336',
      cancelled: '#9e9e9e',
    }
    return colorMap[status] || '#000'
  }

  const columns = [
    { id: 'id', label: 'ID', minWidth: 50 },
    { id: 'common_area_name', label: 'Área', minWidth: 150 },
    { id: 'condo_name', label: 'Condomínio', minWidth: 150 },
    { id: 'unit_number', label: 'Unidade Solicitante', minWidth: 150 },
    { id: 'reservation_date', label: 'Data', minWidth: 120 },
    { id: 'start_time', label: 'Hora Início', minWidth: 100 },
    { id: 'end_time', label: 'Hora Fim', minWidth: 100 },
    { id: 'status', label: 'Status', minWidth: 120 },
  ]

  const rows = reservations.map((res) => ({
    id: res.id,
    common_area_name: res.common_area_name || `ID: ${res.common_area_id}`,
    condo_name: res.condo_name || '-',
    unit_number: res.unit_block && res.unit_number ? `${res.unit_block} - ${res.unit_number}` : res.unit_number || `ID: ${res.unit_id}`,
    reservation_date: new Date(res.reservation_date).toLocaleDateString('pt-BR'),
    start_time: res.start_time,
    end_time: res.end_time,
    status: getStatusLabel(res.status),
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
      'reservation_created': 'Reserva criada',
      'reservation_updated': 'Reserva atualizada',
      'reservation_approved': 'Reserva aprovada',
      'reservation_rejected': 'Reserva reprovada',
      'reservation_cancelled': 'Reserva cancelada',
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
          Reservas de Áreas Comuns
        </Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/reservas/criar')}>
          Nova Reserva
        </Button>
      </Box>

      <Paper>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab label="Tabela Principal" />
          <Tab label="Histórico" disabled={!selectedReservationId} />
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

        {tabValue === 1 && selectedReservationId && (
          <>
            <Box sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Histórico de Ações - Reserva ID: {selectedReservationId}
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
                  Nenhum histórico encontrado para esta reserva.
                </Typography>
              </Box>
            )}
          </>
        )}
      </Paper>
    </Container>
  )
}

export default Reservas
