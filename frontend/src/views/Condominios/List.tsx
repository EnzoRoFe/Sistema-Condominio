import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Container, Typography, Box, Button, Paper, TablePagination, Tabs, Tab } from '@mui/material'
import { Add } from '@mui/icons-material'
import { Table } from '../../components/common/Table'
import { condoService } from '../../services/api/condoService'
import { CondoResponse, CondoHistoryResponse } from '../../models/condo'

const Condominios: React.FC = () => {
  const { id: selectedId } = useParams<{ id?: string }>()
  const [condos, setCondos] = useState<CondoResponse[]>([])
  const [history, setHistory] = useState<CondoHistoryResponse[]>([])
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [tabValue, setTabValue] = useState(0)
  const [selectedCondoId, setSelectedCondoId] = useState<number | null>(
    selectedId ? parseInt(selectedId) : null
  )
  const navigate = useNavigate()

  useEffect(() => {
    loadCondos()
  }, [page, size])

  useEffect(() => {
    if (selectedCondoId) {
      loadHistory(selectedCondoId)
    }
  }, [selectedCondoId])

  const loadCondos = async () => {
    setLoading(true)
    try {
      const response = await condoService.getCondos({ page: page + 1, size })
      setCondos(response.items)
      setTotal(response.total)
    } catch (error) {
      console.error('Erro ao carregar condomínios:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadHistory = async (condoId: number) => {
    try {
      const historyData = await condoService.getCondoHistory(condoId)
      setHistory(historyData)
    } catch (error) {
      console.error('Erro ao carregar histórico:', error)
      setHistory([])
    }
  }

  const handleRowClick = (row: { id: number }) => {
    setSelectedCondoId(row.id)
    setTabValue(1) // Muda para a aba de histórico
    loadHistory(row.id)
  }

  const columns = [
    { id: 'id', label: 'ID', minWidth: 50 },
    { id: 'name', label: 'Nome', minWidth: 200 },
    { id: 'cnpj', label: 'CNPJ', minWidth: 150 },
    { id: 'address', label: 'Endereço', minWidth: 250 },
    { id: 'city', label: 'Cidade', minWidth: 150 },
    { id: 'state', label: 'Estado', minWidth: 80 },
    { id: 'zip_code', label: 'CEP', minWidth: 100 },
    { id: 'phone', label: 'Telefone', minWidth: 150 },
    { id: 'syndicate', label: 'Síndico', minWidth: 200 },
    { id: 'email', label: 'Email do Condomínio', minWidth: 200 },
  ]

  const rows = condos.map((condo) => ({
    id: condo.id,
    name: condo.name,
    cnpj: condo.cnpj || '-',
    address: condo.address,
    city: condo.city,
    state: condo.state,
    zip_code: condo.zip_code || '-',
    phone: condo.phone || '-',
    syndicate: condo.syndicate_name || '-',
    email: condo.email || '-',
  }))

  const historyColumns = [
    { id: 'id', label: 'ID Alteração', minWidth: 100 },
    { id: 'created_at', label: 'Data da Alteração', minWidth: 150 },
    { id: 'changed_by_name', label: 'Usuário Responsável', minWidth: 200 },
    { id: 'field_name', label: 'Campo Alterado', minWidth: 150 },
    { id: 'old_value', label: 'Valor Antigo', minWidth: 200 },
    { id: 'new_value', label: 'Valor Novo', minWidth: 200 },
  ]

  const historyRows = history.map((item) => ({
    id: item.id,
    id_alteracao: item.id,
    created_at: new Date(item.created_at).toLocaleString('pt-BR'),
    changed_by_name: item.changed_by_name || `ID: ${item.changed_by || 'N/A'}`,
    field_name: item.field_name || '-',
    old_value: item.old_value || '-',
    new_value: item.new_value || '-',
  }))

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" component="h1">
          Condomínios
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => navigate('/condominios/criar')}
        >
          Novo Condomínio
        </Button>
      </Box>

      <Paper>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab label="Tabela Principal" />
          <Tab label="Histórico" disabled={!selectedCondoId} />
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

        {tabValue === 1 && selectedCondoId && (
          <>
            <Box sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Histórico de Alterações - Condomínio ID: {selectedCondoId}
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
                  Nenhum histórico encontrado para este condomínio.
                </Typography>
              </Box>
            )}
          </>
        )}
      </Paper>
    </Container>
  )
}

export default Condominios
