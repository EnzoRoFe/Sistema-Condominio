import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Container, Typography, Box, Button, Paper, TablePagination, Tabs, Tab, IconButton, Chip } from '@mui/material'
import { Add, Edit } from '@mui/icons-material'
import { Table } from '../../components/common/Table'
import { loginService } from '../../services/api/loginService'
import { RoleResponse, RoleHistoryResponse } from '../../models/role'

const Funcoes: React.FC = () => {
  const { id: selectedId } = useParams<{ id?: string }>()
  const [roles, setRoles] = useState<RoleResponse[]>([])
  const [history, setHistory] = useState<RoleHistoryResponse[]>([])
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [tabValue, setTabValue] = useState(0)
  const [selectedRoleId, setSelectedRoleId] = useState<number | null>(
    selectedId ? parseInt(selectedId) : null
  )
  const navigate = useNavigate()

  useEffect(() => {
    loadRoles()
  }, [page, size])

  useEffect(() => {
    if (selectedRoleId) {
      loadHistory(selectedRoleId)
    }
  }, [selectedRoleId])

  const loadRoles = async () => {
    setLoading(true)
    try {
      const response = await loginService.getRoles({ page: page + 1, size })
      setRoles(response.items)
      setTotal(response.total)
    } catch (error) {
      console.error('Erro ao carregar funções:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadHistory = async (roleId: number) => {
    try {
      const historyData = await loginService.getRoleHistory(roleId)
      setHistory(historyData)
    } catch (error) {
      console.error('Erro ao carregar histórico:', error)
      setHistory([])
    }
  }

  const handleRowClick = (row: { id: number }) => {
    setSelectedRoleId(row.id)
    setTabValue(1) // Muda para a aba de histórico
    loadHistory(row.id)
  }

  const getActionLabel = (action: string) => {
    const actionMap: Record<string, string> = {
      'create': 'Criar',
      'read': 'Visualizar',
      'update': 'Editar',
      'delete': 'Excluir',
      'view': 'Visualizar',
    }
    return actionMap[action.toLowerCase()] || action
  }

  const getUniqueResources = (permissions: any[]) => {
    if (!permissions || permissions.length === 0) return []
    const resources = new Set(permissions.map((p) => p.resource))
    return Array.from(resources)
  }

  const getActionsForResource = (permissions: any[], resource: string) => {
    if (!permissions) return []
    return permissions
      .filter((p) => p.resource === resource)
      .map((p) => getActionLabel(p.action))
  }

  const columns = [
    { id: 'id', label: 'ID', minWidth: 50 },
    { id: 'name', label: 'Nome', minWidth: 200 },
    { id: 'screen', label: 'Tela Associada', minWidth: 200 },
    { id: 'actions', label: 'Ações Liberadas', minWidth: 300 },
    { id: 'edit', label: 'Ações', minWidth: 100 },
  ]

  const rows = roles.map((role) => {
    const resources = getUniqueResources(role.permissions || [])
    const firstResource = resources[0] || '-'
    const actions = role.permissions
      ? getActionsForResource(role.permissions, firstResource).join(', ')
      : '-'

    return {
      id: role.id,
      name: role.name,
      screen: firstResource,
      actions: actions || '-',
      edit: (
        <IconButton
          size="small"
          onClick={(e) => {
            e.stopPropagation()
            navigate(`/funcoes/editar/${role.id}`)
          }}
        >
          <Edit fontSize="small" />
        </IconButton>
      ),
    }
  })

  const historyColumns = [
    { id: 'action', label: 'Tipo de Alteração', minWidth: 200 },
    { id: 'field_name', label: 'Campo Alterado', minWidth: 150 },
    { id: 'old_value', label: 'Valor Antigo', minWidth: 200 },
    { id: 'new_value', label: 'Valor Novo', minWidth: 200 },
    { id: 'changed_by_name', label: 'Responsável', minWidth: 200 },
    { id: 'created_at', label: 'Data', minWidth: 150 },
  ]

  const getActionLabelHistory = (action: string, fieldName: string | null) => {
    if (fieldName === 'permission_ids' || action.includes('permission')) {
      return 'Alterações de permissões'
    }
    return action || 'Alteração'
  }

  const historyRows = history.map((item) => ({
    id: item.id,
    action: getActionLabelHistory(item.action, item.field_name),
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
          Funções
        </Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/funcoes/criar')}>
          Nova Função
        </Button>
      </Box>

      <Paper>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab label="Tabela Principal" />
          <Tab label="Histórico" disabled={!selectedRoleId} />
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

        {tabValue === 1 && selectedRoleId && (
          <>
            <Box sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Histórico de Alterações - Função ID: {selectedRoleId}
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
                  Nenhum histórico encontrado para esta função.
                </Typography>
              </Box>
            )}
          </>
        )}
      </Paper>
    </Container>
  )
}

export default Funcoes
