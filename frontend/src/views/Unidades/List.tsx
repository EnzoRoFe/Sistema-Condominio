import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Container, Typography, Box, Button, Paper, TablePagination, Tabs, Tab } from '@mui/material'
import { Add } from '@mui/icons-material'
import { Table } from '../../components/common/Table'
import { unitService } from '../../services/api/unitService'
import { UnitResponse, UnitHistoryResponse } from '../../models/unit'

const Unidades: React.FC = () => {
  const { id: selectedId } = useParams<{ id?: string }>()
  const [units, setUnits] = useState<UnitResponse[]>([])
  const [history, setHistory] = useState<UnitHistoryResponse[]>([])
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [tabValue, setTabValue] = useState(0)
  const [selectedUnitId, setSelectedUnitId] = useState<number | null>(
    selectedId ? parseInt(selectedId) : null
  )
  const navigate = useNavigate()

  useEffect(() => {
    loadUnits()
  }, [page, size])

  useEffect(() => {
    if (selectedUnitId) {
      loadHistory(selectedUnitId)
    }
  }, [selectedUnitId])

  const loadUnits = async () => {
    setLoading(true)
    try {
      const response = await unitService.getUnits({ page: page + 1, size })
      setUnits(response.items)
      setTotal(response.total)
    } catch (error) {
      console.error('Erro ao carregar unidades:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadHistory = async (unitId: number) => {
    try {
      const historyData = await unitService.getUnitHistory(unitId)
      setHistory(historyData)
    } catch (error) {
      console.error('Erro ao carregar histórico:', error)
      setHistory([])
    }
  }

  const handleRowClick = (row: { id: number }) => {
    setSelectedUnitId(row.id)
    setTabValue(1) // Muda para a aba de histórico
    loadHistory(row.id)
  }

  const getStatusLabel = (unit: UnitResponse) => {
    if (unit.status) {
      return unit.status
    }
    if (unit.is_occupied) {
      return 'Ocupada'
    }
    return 'Vazia'
  }

  const columns = [
    { id: 'id', label: 'ID', minWidth: 50 },
    { id: 'condo', label: 'Condomínio', minWidth: 150 },
    { id: 'block', label: 'Bloco', minWidth: 100 },
    { id: 'number', label: 'Unidade / Apto', minWidth: 120 },
    { id: 'owner', label: 'Proprietário', minWidth: 200 },
    { id: 'status', label: 'Status', minWidth: 120 },
  ]

  const rows = units.map((unit) => ({
    id: unit.id,
    condo: unit.condo_name || `ID: ${unit.condo_id}`,
    block: unit.block || '-',
    number: unit.number,
    owner: unit.owner_name || '-',
    status: getStatusLabel(unit),
  }))

  const historyColumns = [
    { id: 'id', label: 'ID Alteração', minWidth: 100 },
    { id: 'created_at', label: 'Data', minWidth: 150 },
    { id: 'changed_by_name', label: 'Usuário', minWidth: 200 },
    { id: 'action', label: 'Tipo de Alteração', minWidth: 150 },
    { id: 'field_name', label: 'Campo Alterado', minWidth: 150 },
    { id: 'old_value', label: 'Valor Antigo', minWidth: 200 },
    { id: 'new_value', label: 'Valor Novo', minWidth: 200 },
  ]

  const historyRows = history.map((item) => ({
    id: item.id,
    id_alteracao: item.id,
    created_at: new Date(item.created_at).toLocaleString('pt-BR'),
    changed_by_name: item.changed_by_name || `ID: ${item.changed_by || 'N/A'}`,
    action: item.action || '-',
    field_name: item.field_name || '-',
    old_value: item.old_value || '-',
    new_value: item.new_value || '-',
  }))

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" component="h1">
          Unidades
        </Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/unidades/criar')}>
          Nova Unidade
        </Button>
      </Box>

      <Paper>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab label="Tabela Principal" />
          <Tab label="Histórico" disabled={!selectedUnitId} />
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

        {tabValue === 1 && selectedUnitId && (
          <>
            <Box sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Histórico de Alterações - Unidade ID: {selectedUnitId}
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
                  Nenhum histórico encontrado para esta unidade.
                </Typography>
              </Box>
            )}
          </>
        )}
      </Paper>
    </Container>
  )
}

export default Unidades
