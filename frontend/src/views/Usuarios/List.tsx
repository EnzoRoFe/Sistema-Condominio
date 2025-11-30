import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Container, Typography, Box, Button, Paper, TablePagination, Tabs, Tab } from '@mui/material'
import { Add } from '@mui/icons-material'
import { Table } from '../../components/common/Table'
import { loginService } from '../../services/api/loginService'
import { UserResponse, UserHistoryResponse } from '../../models/user'

const Usuarios: React.FC = () => {
  const { id: selectedId } = useParams<{ id?: string }>()
  const [users, setUsers] = useState<UserResponse[]>([])
  const [history, setHistory] = useState<UserHistoryResponse[]>([])
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [tabValue, setTabValue] = useState(0)
  const [selectedUserId, setSelectedUserId] = useState<number | null>(
    selectedId ? parseInt(selectedId) : null
  )
  const navigate = useNavigate()

  useEffect(() => {
    loadUsers()
  }, [page, size])

  useEffect(() => {
    if (selectedUserId) {
      loadHistory(selectedUserId)
    }
  }, [selectedUserId])

  const loadUsers = async () => {
    setLoading(true)
    try {
      const response = await loginService.getUsers({ page: page + 1, size })
      setUsers(response.items)
      setTotal(response.total)
    } catch (error) {
      console.error('Erro ao carregar usuários:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadHistory = async (userId: number) => {
    try {
      const historyData = await loginService.getUserHistory(userId)
      setHistory(historyData)
    } catch (error) {
      console.error('Erro ao carregar histórico:', error)
      setHistory([])
    }
  }

  const handleRowClick = (row: { id: number }) => {
    setSelectedUserId(row.id)
    setTabValue(1) // Muda para a aba de histórico
    loadHistory(row.id)
  }

  const columns = [
    { id: 'id', label: 'ID', minWidth: 50 },
    { id: 'full_name', label: 'Nome', minWidth: 200 },
    { id: 'email', label: 'Email', minWidth: 200 },
    { id: 'username', label: 'Usuário', minWidth: 150 },
    { id: 'phone', label: 'Telefone', minWidth: 150 },
    { id: 'group', label: 'Grupo', minWidth: 150 },
    { id: 'condo', label: 'Condomínio', minWidth: 150 },
    { id: 'unit', label: 'Unidade', minWidth: 150 },
  ]

  const rows = users.map((user) => ({
    id: user.id,
    full_name: user.full_name,
    email: user.email,
    username: user.username,
    phone: user.phone || '-',
    group: user.group_name || '-',
    condo: user.condo_name || (user.condo_id ? `ID: ${user.condo_id}` : '-'),
    unit: user.unit_block && user.unit_number 
      ? `${user.unit_block} - ${user.unit_number}` 
      : user.unit_number || (user.unit_id ? `ID: ${user.unit_id}` : '-'),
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
    if (fieldName === 'group_id' || action.includes('group')) {
      return 'Alteração de grupo'
    }
    if (fieldName === 'unit_id' || action.includes('unit')) {
      return 'Mudança de unidade'
    }
    if (fieldName === 'is_active' || action.includes('active')) {
      return 'Ativação/desativação'
    }
    if (action.includes('create') || action.includes('update')) {
      return 'Alterações cadastrais'
    }
    return action || 'Alteração'
  }

  const historyRows = history.map((item) => ({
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
          Usuários / Moradores
        </Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/usuarios/criar')}>
          Novo Usuário
        </Button>
      </Box>

      <Paper>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab label="Tabela Principal" />
          <Tab label="Histórico" disabled={!selectedUserId} />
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

        {tabValue === 1 && selectedUserId && (
          <>
            <Box sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Histórico de Alterações - Usuário ID: {selectedUserId}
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
                  Nenhum histórico encontrado para este usuário.
                </Typography>
              </Box>
            )}
          </>
        )}
      </Paper>
    </Container>
  )
}

export default Usuarios
