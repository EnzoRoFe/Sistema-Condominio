import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Container, Typography, Box, Button, Paper, TablePagination, Tabs, Tab } from '@mui/material'
import { Add } from '@mui/icons-material'
import { Table } from '../../components/common/Table'
import { condoService } from '../../services/api/condoService'
import { unitService } from '../../services/api/unitService'
import { loginService } from '../../services/api/loginService'
import { VisitorResponse, VisitorHistoryResponse } from '../../models/visitor'
import { UnitResponse } from '../../models/unit'
import { UserResponse } from '../../models/user'

const Visitantes: React.FC = () => {
  const { id: selectedId } = useParams<{ id?: string }>()
  const [visitors, setVisitors] = useState<VisitorResponse[]>([])
  const [history, setHistory] = useState<VisitorHistoryResponse[]>([])
  const [units, setUnits] = useState<UnitResponse[]>([])
  const [users, setUsers] = useState<UserResponse[]>([])
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [tabValue, setTabValue] = useState(0)
  const [selectedVisitorId, setSelectedVisitorId] = useState<number | null>(
    selectedId ? parseInt(selectedId) : null
  )
  const navigate = useNavigate()

  useEffect(() => {
    loadVisitors()
    loadUnits()
    loadUsers()
  }, [page, size])

  useEffect(() => {
    if (selectedVisitorId) {
      loadHistory(selectedVisitorId)
    }
  }, [selectedVisitorId])

  const loadVisitors = async () => {
    setLoading(true)
    try {
      const response = await condoService.getVisitors({ page: page + 1, size })
      // Enriquecer com informações de unidade e morador
      const enrichedVisitors = await Promise.all(
        response.items.map(async (visitor) => {
          try {
            // Busca unidade se não estiver no cache
            let unit = units.find((u) => u.id === visitor.unit_id)
            if (!unit) {
              try {
                unit = await unitService.getUnit(visitor.unit_id)
                setUnits((prev) => [...prev, unit!])
              } catch {
                // Ignora erro
              }
            }

            // Busca morador se a unidade tiver resident_id
            let resident = null
            if (unit?.resident_id) {
              resident = users.find((u) => u.id === unit.resident_id)
              if (!resident) {
                try {
                  resident = await loginService.getUser(unit.resident_id)
                  setUsers((prev) => [...prev, resident!])
                } catch {
                  // Ignora erro
                }
              }
            }

            // Busca usuário que autorizou
            let authorizedBy = null
            if (visitor.authorized_by) {
              authorizedBy = users.find((u) => u.id === visitor.authorized_by)
              if (!authorizedBy) {
                try {
                  authorizedBy = await loginService.getUser(visitor.authorized_by)
                  setUsers((prev) => [...prev, authorizedBy!])
                } catch {
                  // Ignora erro
                }
              }
            }

            return {
              ...visitor,
              unit_number: unit ? `${unit.block || ''} - ${unit.number}`.trim() : null,
              unit_block: unit?.block || null,
              resident_name: resident?.full_name || null,
              authorized_by_name: authorizedBy?.full_name || null,
            }
          } catch {
            return visitor
          }
        })
      )
      setVisitors(enrichedVisitors)
      setTotal(response.total)
    } catch (error) {
      console.error('Erro ao carregar visitantes:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadUnits = async () => {
    try {
      const response = await unitService.getUnits({ page: 1, size: 1000 })
      setUnits(response.items)
    } catch (error) {
      console.error('Erro ao carregar unidades:', error)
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

  const loadHistory = async (visitorId: number) => {
    try {
      const historyData = await condoService.getVisitorHistory(visitorId)
      setHistory(historyData)
    } catch (error) {
      console.error('Erro ao carregar histórico:', error)
      setHistory([])
    }
  }

  const handleRowClick = (row: { id: number }) => {
    setSelectedVisitorId(row.id)
    setTabValue(1) // Muda para a aba de histórico
    loadHistory(row.id)
  }

  const columns = [
    { id: 'id', label: 'ID', minWidth: 50 },
    { id: 'visitor_name', label: 'Nome', minWidth: 200 },
    { id: 'visitor_document', label: 'Documento', minWidth: 150 },
    { id: 'unit_number', label: 'Unidade Visitada', minWidth: 150 },
    { id: 'resident_name', label: 'Morador Responsável', minWidth: 200 },
    { id: 'entry_time', label: 'Entrada', minWidth: 150 },
    { id: 'exit_time', label: 'Saída', minWidth: 150 },
  ]

  const rows = visitors.map((visitor) => ({
    id: visitor.id,
    visitor_name: visitor.visitor_name,
    visitor_document: visitor.visitor_document || '-',
    unit_number: visitor.unit_number || `ID: ${visitor.unit_id}`,
    resident_name: visitor.resident_name || '-',
    entry_time: visitor.entry_time ? new Date(visitor.entry_time).toLocaleString('pt-BR') : '-',
    exit_time: visitor.exit_time ? new Date(visitor.exit_time).toLocaleString('pt-BR') : '-',
  }))

  const historyColumns = [
    { id: 'action', label: 'Tipo de Ação', minWidth: 200 },
    { id: 'field_name', label: 'Ação Realizada', minWidth: 150 },
    { id: 'old_value', label: 'Valor Antigo', minWidth: 200 },
    { id: 'new_value', label: 'Valor Novo', minWidth: 200 },
    { id: 'changed_by_name', label: 'Responsável', minWidth: 200 },
    { id: 'created_at', label: 'Data', minWidth: 150 },
  ]

  const getActionLabel = (action: string) => {
    const actionMap: Record<string, string> = {
      'visitor_created': 'Registro criado',
      'visitor_authorized': 'Entrada autorizada',
      'visitor_exited': 'Saída registrada',
      'entry': 'Entrada',
      'exit': 'Saída',
    }
    return actionMap[action] || action
  }

  const historyRows = history.map((item: any) => {
    let fieldName = item.field_name || '-'
    let oldValue = item.old_value || '-'
    let newValue = item.new_value || '-'

    // Extrai informações dos detalhes se disponível
    if (item.details && typeof item.details === 'object') {
      if (item.action === 'visitor_authorized') {
        fieldName = 'Entrada'
        oldValue = 'Pendente'
        newValue = 'Autorizado'
      } else if (item.action === 'visitor_exited') {
        fieldName = 'Saída'
        oldValue = 'Dentro'
        newValue = 'Saiu'
      }
    }

    return {
      id: item.id,
      action: getActionLabel(item.action),
      field_name: fieldName,
      old_value: oldValue,
      new_value: newValue,
      changed_by_name: item.changed_by_name || `ID: ${item.changed_by || 'N/A'}`,
      created_at: new Date(item.created_at).toLocaleString('pt-BR'),
    }
  })

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" component="h1">
          Visitantes
        </Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/visitantes/criar')}>
          Novo Visitante
        </Button>
      </Box>

      <Paper>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab label="Tabela Principal" />
          <Tab label="Histórico" disabled={!selectedVisitorId} />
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

        {tabValue === 1 && selectedVisitorId && (
          <>
            <Box sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Histórico de Ações - Visitante ID: {selectedVisitorId}
              </Typography>
              {(() => {
                const selectedVisitor = visitors.find((v) => v.id === selectedVisitorId)
                if (selectedVisitor?.visitor_document) {
                  // Verifica se há outros visitantes com o mesmo documento
                  const recurringVisitors = visitors.filter(
                    (v) => v.visitor_document === selectedVisitor.visitor_document && v.id !== selectedVisitorId
                  )
                  if (recurringVisitors.length > 0) {
                    return (
                      <Typography variant="body2" color="primary" sx={{ mt: 1 }}>
                        Visitante recorrente: {recurringVisitors.length} visita(s) anterior(es) registrada(s)
                      </Typography>
                    )
                  }
                }
                return null
              })()}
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
                  Nenhum histórico encontrado para este visitante.
                </Typography>
              </Box>
            )}
          </>
        )}
      </Paper>
    </Container>
  )
}

export default Visitantes
