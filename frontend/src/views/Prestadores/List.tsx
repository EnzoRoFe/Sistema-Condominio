import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Container, Typography, Box, Button, Paper, TablePagination, Tabs, Tab } from '@mui/material'
import { Add } from '@mui/icons-material'
import { Table } from '../../components/common/Table'
import { unitService } from '../../services/api/unitService'
import { condoService } from '../../services/api/condoService'
import { loginService } from '../../services/api/loginService'
import { ProviderResponse, ProviderHistoryResponse } from '../../models/provider'
import { CondoResponse } from '../../models/condo'

const Prestadores: React.FC = () => {
  const { id: selectedId } = useParams<{ id?: string }>()
  const navigate = useNavigate()
  const [providers, setProviders] = useState<ProviderResponse[]>([])
  const [history, setHistory] = useState<ProviderHistoryResponse[]>([])
  const [condos, setCondos] = useState<CondoResponse[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [tabValue, setTabValue] = useState(0)
  const [selectedProviderId, setSelectedProviderId] = useState<number | null>(
    selectedId ? parseInt(selectedId) : null
  )

  useEffect(() => {
    loadProviders()
    loadCondos()
    loadUsers()
  }, [page, size])

  useEffect(() => {
    if (selectedProviderId) {
      loadHistory(selectedProviderId)
    }
  }, [selectedProviderId])

  const loadProviders = async () => {
    setLoading(true)
    try {
      const response = await unitService.getProviders({ page: page + 1, size })
      // Enriquecer com informações de condomínio
      const enrichedProviders = await Promise.all(
        response.items.map(async (provider) => {
          try {
            // Busca condomínio se não estiver no cache
            let condo = condos.find((c) => c.id === provider.condo_id)
            if (!condo && provider.condo_id) {
              try {
                condo = await condoService.getCondo(provider.condo_id)
                setCondos((prev) => [...prev, condo!])
              } catch {
                // Ignora erro
              }
            }

            return {
              ...provider,
              condo_name: condo?.name || null,
            }
          } catch {
            return provider
          }
        })
      )
      setProviders(enrichedProviders)
      setTotal(response.total)
    } catch (error) {
      console.error('Erro ao carregar prestadores:', error)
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

  const loadHistory = async (providerId: number) => {
    try {
      const historyData = await unitService.getProviderHistory(providerId)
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
    setSelectedProviderId(row.id)
    setTabValue(1) // Muda para a aba de histórico
    loadHistory(row.id)
  }

  const getStatusLabel = (isActive: boolean) => {
    return isActive ? 'Ativo' : 'Inativo'
  }

  const columns = [
    { id: 'id', label: 'ID', minWidth: 50 },
    { id: 'name', label: 'Nome', minWidth: 200 },
    { id: 'cnpj_cpf', label: 'CPF/CNPJ', minWidth: 150 },
    { id: 'phone', label: 'Telefone', minWidth: 150 },
    { id: 'service_type', label: 'Área de Atuação', minWidth: 150 },
    { id: 'status', label: 'Status', minWidth: 100 },
  ]

  const rows = providers.map((provider) => ({
    id: provider.id,
    name: provider.name,
    cnpj_cpf: provider.cnpj_cpf || '-',
    phone: provider.phone || '-',
    service_type: provider.service_type,
    status: getStatusLabel(provider.is_active),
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
      'provider_created': 'Prestador criado',
      'provider_updated': 'Cadastro atualizado',
      'document_uploaded': 'Documento atualizado',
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
          Prestadores
        </Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/prestadores/criar')}>
          Novo Prestador
        </Button>
      </Box>

      <Paper>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab label="Tabela Principal" />
          <Tab label="Histórico" disabled={!selectedProviderId} />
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

        {tabValue === 1 && selectedProviderId && (
          <>
            <Box sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Histórico de Ações - Prestador ID: {selectedProviderId}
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
                  Nenhum histórico encontrado para este prestador.
                </Typography>
              </Box>
            )}
          </>
        )}
      </Paper>
    </Container>
  )
}

export default Prestadores
