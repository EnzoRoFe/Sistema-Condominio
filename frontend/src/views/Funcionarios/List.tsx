import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Container, Typography, Box, Button, Paper, TablePagination, Tabs, Tab, IconButton } from '@mui/material'
import { Add, Edit } from '@mui/icons-material'
import { Table } from '../../components/common/Table'
import { condoService } from '../../services/api/condoService'
import { EmployeeResponse, EmployeeHistoryResponse } from '../../models/employee'

const Funcionarios: React.FC = () => {
  const { id: selectedId } = useParams<{ id?: string }>()
  const [employees, setEmployees] = useState<EmployeeResponse[]>([])
  const [history, setHistory] = useState<EmployeeHistoryResponse[]>([])
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [tabValue, setTabValue] = useState(0)
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | null>(
    selectedId ? parseInt(selectedId) : null
  )
  const navigate = useNavigate()

  useEffect(() => {
    loadEmployees()
  }, [page, size])

  useEffect(() => {
    if (selectedEmployeeId) {
      loadHistory(selectedEmployeeId)
    }
  }, [selectedEmployeeId])

  const loadEmployees = async () => {
    setLoading(true)
    try {
      const response = await condoService.getEmployees({ page: page + 1, size })
      setEmployees(response.items)
      setTotal(response.total)
    } catch (error) {
      console.error('Erro ao carregar funcionários:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadHistory = async (employeeId: number) => {
    try {
      const historyData = await condoService.getEmployeeHistory(employeeId)
      setHistory(historyData as EmployeeHistoryResponse[])
    } catch (error) {
      console.error('Erro ao carregar histórico:', error)
      setHistory([])
    }
  }

  const handleRowClick = (row: { id: number }) => {
    setSelectedEmployeeId(row.id)
    setTabValue(1) // Muda para a aba de histórico
    loadHistory(row.id)
  }

  const columns = [
    { id: 'id', label: 'ID', minWidth: 50 },
    { id: 'name', label: 'Nome', minWidth: 200 },
    { id: 'cpf', label: 'CPF', minWidth: 120 },
    { id: 'phone', label: 'Telefone', minWidth: 150 },
    { id: 'role', label: 'Função', minWidth: 150 },
    { id: 'condo_name', label: 'Condomínio', minWidth: 200 },
    { id: 'status', label: 'Status', minWidth: 100 },
    { id: 'actions', label: 'Ações', minWidth: 100 },
  ]

  const rows = employees.map((emp) => ({
    id: emp.id,
    name: emp.name,
    cpf: emp.cpf || '-',
    phone: emp.phone || '-',
    role: emp.role,
    condo_name: emp.condo_name || `ID: ${emp.condo_id}`,
    status: emp.is_active ? 'Ativo' : 'Inativo',
    actions: (
      <IconButton
        size="small"
        onClick={(e) => {
          e.stopPropagation()
          navigate(`/funcionarios/editar/${emp.id}`)
        }}
      >
        <Edit fontSize="small" />
      </IconButton>
    ),
  }))

  const historyColumns = [
    { id: 'action', label: 'Tipo de Alteração', minWidth: 200 },
    { id: 'field_name', label: 'Campo Alterado', minWidth: 150 },
    { id: 'old_value', label: 'Valor Antigo', minWidth: 200 },
    { id: 'new_value', label: 'Valor Novo', minWidth: 200 },
    { id: 'changed_by_name', label: 'Responsável', minWidth: 200 },
    { id: 'created_at', label: 'Data', minWidth: 150 },
  ]

  const getActionLabel = (action: string, fieldName: string | null) => {
    if (fieldName === 'role' || action === 'promoted') {
      return 'Mudança de função'
    }
    if (fieldName === 'is_active' || action === 'terminated' || action === 'activated' || action === 'deactivated') {
      return 'Ativação/desativação'
    }
    if (action === 'hired') {
      return 'Contratação'
    }
    return 'Atualizações cadastrais'
  }

  const historyRows = history.map((item: any) => ({
    id: item.id,
    action: getActionLabel(item.action, item.field_name),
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
          Funcionários
        </Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/funcionarios/criar')}>
          Novo Funcionário
        </Button>
      </Box>

      <Paper>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab label="Tabela Principal" />
          <Tab label="Histórico" disabled={!selectedEmployeeId} />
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

        {tabValue === 1 && selectedEmployeeId && (
          <>
            <Box sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Histórico de Alterações - Funcionário ID: {selectedEmployeeId}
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
                  Nenhum histórico encontrado para este funcionário.
                </Typography>
              </Box>
            )}
          </>
        )}
      </Paper>
    </Container>
  )
}

export default Funcionarios
