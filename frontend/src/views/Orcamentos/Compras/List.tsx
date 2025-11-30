import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Container, Typography, Box, Button, Paper, TablePagination, Tabs, Tab, Chip } from '@mui/material'
import { Add } from '@mui/icons-material'
import { Table } from '../../../components/common/Table'
import { unitService } from '../../../services/api/unitService'
import { condoService } from '../../../services/api/condoService'
import { loginService } from '../../../services/api/loginService'
import { PurchaseBudgetResponse, PurchaseBudgetHistoryResponse } from '../../../models/purchaseBudget'
import { CondoResponse } from '../../../models/condo'

const OrcamentosCompras: React.FC = () => {
  const { id: selectedId } = useParams<{ id?: string }>()
  const navigate = useNavigate()
  const [budgets, setBudgets] = useState<PurchaseBudgetResponse[]>([])
  const [history, setHistory] = useState<PurchaseBudgetHistoryResponse[]>([])
  const [condos, setCondos] = useState<CondoResponse[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [tabValue, setTabValue] = useState(0)
  const [selectedBudgetId, setSelectedBudgetId] = useState<number | null>(
    selectedId ? parseInt(selectedId) : null
  )

  useEffect(() => {
    loadBudgets()
    loadCondos()
    loadUsers()
  }, [page, size])

  useEffect(() => {
    if (selectedBudgetId) {
      loadHistory(selectedBudgetId)
    }
  }, [selectedBudgetId])

  const loadBudgets = async () => {
    setLoading(true)
    try {
      const response = await unitService.getPurchaseBudgets({ page: page + 1, size })
      // Enriquecer com informações de condomínio
      const enrichedBudgets = await Promise.all(
        response.items.map(async (budget) => {
          try {
            // Busca condomínio se não estiver no cache
            let condo = condos.find((c) => c.id === budget.condo_id)
            if (!condo && budget.condo_id) {
              try {
                condo = await condoService.getCondo(budget.condo_id)
                setCondos((prev) => [...prev, condo!])
              } catch {
                // Ignora erro
              }
            }

            return {
              ...budget,
              condo_name: condo?.name || null,
            }
          } catch {
            return budget
          }
        })
      )
      setBudgets(enrichedBudgets)
      setTotal(response.total)
    } catch (error) {
      console.error('Erro ao carregar orçamentos:', error)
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

  const loadHistory = async (budgetId: number) => {
    try {
      const historyData = await unitService.getPurchaseBudgetHistory(budgetId)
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
    setSelectedBudgetId(row.id)
    setTabValue(1) // Muda para a aba de histórico
    loadHistory(row.id)
  }

  const getStatusLabel = (status: string) => {
    const statusMap: Record<string, string> = {
      draft: 'Rascunho',
      pending: 'Pendente',
      approved: 'Aprovado',
      rejected: 'Recusado',
      executed: 'Executado',
    }
    return statusMap[status] || status
  }

  const getStatusColor = (status: string) => {
    const colorMap: Record<string, 'default' | 'primary' | 'success' | 'error' | 'warning'> = {
      draft: 'default',
      pending: 'warning',
      approved: 'success',
      rejected: 'error',
      executed: 'primary',
    }
    return colorMap[status] || 'default'
  }

  // Extrai categoria do título ou descrição (pode ser melhorado)
  const getCategory = (budget: PurchaseBudgetResponse) => {
    // Por enquanto, retorna o primeiro item ou "Geral"
    if (budget.items && budget.items.length > 0) {
      return budget.items[0].description.substring(0, 30) + (budget.items[0].description.length > 30 ? '...' : '')
    }
    return budget.title.substring(0, 30) + (budget.title.length > 30 ? '...' : '')
  }

  const columns = [
    { id: 'id', label: 'ID', minWidth: 50 },
    { id: 'condo_name', label: 'Condomínio', minWidth: 150 },
    { id: 'title', label: 'Item', minWidth: 200 },
    { id: 'category', label: 'Categoria', minWidth: 150 },
    { id: 'total_amount', label: 'Valor Estimado', minWidth: 150 },
    { id: 'status', label: 'Status', minWidth: 120 },
  ]

  const rows = budgets.map((budget) => ({
    id: budget.id,
    condo_name: budget.condo_name || `ID: ${budget.condo_id}`,
    title: budget.title,
    category: getCategory(budget),
    total_amount: `R$ ${Number(budget.total_amount).toFixed(2)}`,
    status: getStatusLabel(budget.status),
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
      'created': 'Orçamento criado',
      'approved': 'Aprovado',
      'rejected': 'Recusado',
      'updated': 'Atualizado',
      'value_changed': 'Valor alterado',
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
          Orçamentos de Compras
        </Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/orcamentos/compras/criar')}>
          Novo Orçamento
        </Button>
      </Box>

      <Paper>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab label="Tabela Principal" />
          <Tab label="Histórico" disabled={!selectedBudgetId} />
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

        {tabValue === 1 && selectedBudgetId && (
          <>
            <Box sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Histórico de Ações - Orçamento ID: {selectedBudgetId}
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
                  Nenhum histórico encontrado para este orçamento.
                </Typography>
              </Box>
            )}
          </>
        )}
      </Paper>
    </Container>
  )
}

export default OrcamentosCompras
