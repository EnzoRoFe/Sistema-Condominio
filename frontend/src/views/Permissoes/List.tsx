import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Container, Typography, Box, Button, Paper, TablePagination, Tabs, Tab, IconButton, Checkbox } from '@mui/material'
import { Add, Edit } from '@mui/icons-material'
import { Table } from '../../components/common/Table'
import { loginService } from '../../services/api/loginService'
import { GroupRolePermissionResponse, PermissionHistoryResponse } from '../../models/permission'

const Permissoes: React.FC = () => {
  const { id: selectedId } = useParams<{ id?: string }>()
  const [permissions, setPermissions] = useState<GroupRolePermissionResponse[]>([])
  const [history, setHistory] = useState<PermissionHistoryResponse[]>([])
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [tabValue, setTabValue] = useState(0)
  const [selectedPermissionId, setSelectedPermissionId] = useState<number | null>(
    selectedId ? parseInt(selectedId) : null
  )
  const navigate = useNavigate()

  useEffect(() => {
    loadPermissions()
  }, [page, size])

  useEffect(() => {
    if (selectedPermissionId) {
      loadHistory()
    }
  }, [selectedPermissionId])

  const loadPermissions = async () => {
    setLoading(true)
    try {
      const response = await loginService.getGroupRolePermissions({ page: page + 1, size })
      setPermissions(response.items)
      setTotal(response.total)
    } catch (error) {
      console.error('Erro ao carregar permissões:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadHistory = async () => {
    try {
      const historyData = await loginService.getPermissionsHistory()
      setHistory(historyData)
    } catch (error) {
      console.error('Erro ao carregar histórico:', error)
      setHistory([])
    }
  }

  const handleRowClick = (row: { id: number; group_id: number; role_id: number }) => {
    setSelectedPermissionId(row.id)
    setTabValue(1) // Muda para a aba de histórico
    loadHistory()
  }

  const columns = [
    { id: 'id', label: 'ID', minWidth: 50 },
    { id: 'group_name', label: 'Grupo', minWidth: 200 },
    { id: 'role_name', label: 'Função', minWidth: 200 },
    { id: 'can_read', label: 'Pode Visualizar', minWidth: 150 },
    { id: 'can_create', label: 'Pode Criar', minWidth: 150 },
    { id: 'can_update', label: 'Pode Editar', minWidth: 150 },
    { id: 'can_delete', label: 'Pode Excluir', minWidth: 150 },
    { id: 'actions', label: 'Ações', minWidth: 100 },
  ]

  const rows = permissions.map((perm) => ({
    id: perm.id,
    group_name: perm.group_name,
    role_name: perm.role_name,
    can_read: (
      <Checkbox
        checked={perm.can_read}
        disabled
        size="small"
      />
    ),
    can_create: (
      <Checkbox
        checked={perm.can_create}
        disabled
        size="small"
      />
    ),
    can_update: (
      <Checkbox
        checked={perm.can_update}
        disabled
        size="small"
      />
    ),
    can_delete: (
      <Checkbox
        checked={perm.can_delete}
        disabled
        size="small"
      />
    ),
    actions: (
      <IconButton
        size="small"
        onClick={(e) => {
          e.stopPropagation()
          navigate(`/permissoes/editar/${perm.group_id}/${perm.role_id}`)
        }}
      >
        <Edit fontSize="small" />
      </IconButton>
    ),
    group_id: perm.group_id,
    role_id: perm.role_id,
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
    if (fieldName === 'permission_ids' || action.includes('permission')) {
      return 'Alterações nas permissões'
    }
    if (action.includes('role') || action.includes('function')) {
      return 'Ações adicionadas/removidas'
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
          Permissões
        </Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/permissoes/criar')}>
          Nova Permissão
        </Button>
      </Box>

      <Paper>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab label="Tabela Principal" />
          <Tab label="Histórico" />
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

        {tabValue === 1 && (
          <>
            <Box sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Histórico de Alterações de Permissões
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
                  Nenhum histórico encontrado.
                </Typography>
              </Box>
            )}
          </>
        )}
      </Paper>
    </Container>
  )
}

export default Permissoes
