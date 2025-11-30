import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Container, Typography, Box, Button, Paper, TablePagination, Tabs, Tab, IconButton } from '@mui/material'
import { Add, Edit } from '@mui/icons-material'
import { Table } from '../../components/common/Table'
import { loginService } from '../../services/api/loginService'
import { GroupResponse, GroupHistoryResponse } from '../../models/group'

const Grupos: React.FC = () => {
  const { id: selectedId } = useParams<{ id?: string }>()
  const [groups, setGroups] = useState<GroupResponse[]>([])
  const [history, setHistory] = useState<GroupHistoryResponse[]>([])
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [tabValue, setTabValue] = useState(0)
  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(
    selectedId ? parseInt(selectedId) : null
  )
  const navigate = useNavigate()

  useEffect(() => {
    loadGroups()
  }, [page, size])

  useEffect(() => {
    if (selectedGroupId) {
      loadHistory(selectedGroupId)
    }
  }, [selectedGroupId])

  const loadGroups = async () => {
    setLoading(true)
    try {
      const response = await loginService.getGroups({ page: page + 1, size })
      // Buscar quantidade de usuários para cada grupo
      const groupsWithCounts = await Promise.all(
        response.items.map(async (group) => {
          try {
            // Buscar todos os usuários e contar quantos pertencem ao grupo
            const usersResponse = await loginService.getUsers({ page: 1, size: 1000 })
            const userCount = usersResponse.items.filter((user) => {
              // Verificar se o usuário pertence ao grupo
              if (user.group_id === group.id) return true
              if (user.groups && user.groups.some((g) => g.id === group.id)) return true
              return false
            }).length
            return { ...group, user_count: userCount }
          } catch {
            return { ...group, user_count: 0 }
          }
        })
      )
      setGroups(groupsWithCounts)
      setTotal(response.total)
    } catch (error) {
      console.error('Erro ao carregar grupos:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadHistory = async (groupId: number) => {
    try {
      const historyData = await loginService.getGroupHistory(groupId)
      setHistory(historyData)
    } catch (error) {
      console.error('Erro ao carregar histórico:', error)
      setHistory([])
    }
  }

  const handleRowClick = (row: { id: number }) => {
    setSelectedGroupId(row.id)
    setTabValue(1) // Muda para a aba de histórico
    loadHistory(row.id)
  }

  const columns = [
    { id: 'id', label: 'ID', minWidth: 50 },
    { id: 'name', label: 'Nome do Grupo', minWidth: 250 },
    { id: 'user_count', label: 'Quantidade de Usuários', minWidth: 180 },
    { id: 'actions', label: 'Ações', minWidth: 100 },
  ]

  const rows = groups.map((group) => ({
    id: group.id,
    name: group.name,
    user_count: group.user_count ?? 0,
    actions: (
      <IconButton
        size="small"
        onClick={(e) => {
          e.stopPropagation()
          navigate(`/grupos/editar/${group.id}`)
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
    { id: 'changed_by_name', label: 'Usuário', minWidth: 200 },
    { id: 'created_at', label: 'Data', minWidth: 150 },
  ]

  const getActionLabel = (action: string, fieldName: string | null) => {
    if (fieldName === 'role_ids' || action.includes('role') || action.includes('function')) {
      return 'Funções adicionadas/removidas'
    }
    if (fieldName?.includes('permission') || action.includes('permission')) {
      return 'Permissões alteradas'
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
          Grupos
        </Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/grupos/criar')}>
          Novo Grupo
        </Button>
      </Box>

      <Paper>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab label="Tabela Principal" />
          <Tab label="Histórico" disabled={!selectedGroupId} />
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

        {tabValue === 1 && selectedGroupId && (
          <>
            <Box sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Histórico de Alterações - Grupo ID: {selectedGroupId}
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
                  Nenhum histórico encontrado para este grupo.
                </Typography>
              </Box>
            )}
          </>
        )}
      </Paper>
    </Container>
  )
}

export default Grupos
