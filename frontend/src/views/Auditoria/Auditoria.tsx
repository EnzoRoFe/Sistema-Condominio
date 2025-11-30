import { useState, useEffect } from 'react'
import { Container, Typography, Paper, TablePagination, Box, Chip, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography as MuiTypography } from '@mui/material'
import { Info } from '@mui/icons-material'
import { Table } from '../../components/common/Table'
import { auditService } from '../../services/api/auditService'
import { AuditLogResponse } from '../../models/audit'

const Auditoria: React.FC = () => {
  const [logs, setLogs] = useState<AuditLogResponse[]>([])
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [selectedLog, setSelectedLog] = useState<AuditLogResponse | null>(null)
  const [detailsOpen, setDetailsOpen] = useState(false)

  useEffect(() => {
    loadLogs()
  }, [page, size])

  const loadLogs = async () => {
    try {
      const response = await auditService.getAuditLogs({ page: page + 1, size })
      setLogs(response.items)
      setTotal(response.total)
    } catch (error) {
      console.error('Erro ao carregar logs:', error)
    }
  }

  const getResourceTypeLabel = (resourceType: string | null) => {
    if (!resourceType) return '-'
    const labels: Record<string, string> = {
      'condo': 'Condomínio',
      'unit': 'Unidade',
      'user': 'Usuário',
      'group': 'Grupo',
      'role': 'Função',
      'permission': 'Permissão',
      'employee': 'Funcionário',
      'visitor': 'Visitante',
      'reservation': 'Reserva',
      'provider': 'Prestador',
      'purchase_budget': 'Orçamento de Compra',
      'service_budget': 'Orçamento de Serviço',
      'event': 'Evento',
      'meeting': 'Reunião',
      'minutes': 'Ata',
      'announcement': 'Aviso',
      'patrimony': 'Patrimônio',
      'document': 'Documento',
    }
    return labels[resourceType] || resourceType
  }

  const getActionLabel = (action: string) => {
    const labels: Record<string, string> = {
      'created': 'Criado',
      'updated': 'Atualizado',
      'deleted': 'Excluído',
      'login': 'Login',
      'logout': 'Logout',
      'published': 'Publicado',
      'approved': 'Aprovado',
      'rejected': 'Rejeitado',
      'downloaded': 'Baixado',
      'replaced': 'Substituído',
    }
    return labels[action] || action
  }

  const formatDetails = (details: Record<string, any> | null) => {
    if (!details) return 'Nenhum detalhe disponível'
    
    try {
      return JSON.stringify(details, null, 2)
    } catch {
      return String(details)
    }
  }

  const columns = [
    { id: 'id', label: 'ID', minWidth: 50 },
    { id: 'user_name', label: 'Usuário', minWidth: 150 },
    { id: 'resource_type', label: 'Tela', minWidth: 150 },
    { id: 'action', label: 'Ação', minWidth: 120 },
    { id: 'created_at', label: 'Data/Hora', minWidth: 180 },
    { id: 'ip_address', label: 'IP', minWidth: 120 },
    { id: 'details', label: 'Detalhes', minWidth: 80 },
  ]

  const rows = logs.map((log) => ({
    id: log.id,
    user_name: log.user_name || `ID: ${log.user_id || 'N/A'}`,
    resource_type: getResourceTypeLabel(log.resource_type),
    action: getActionLabel(log.action),
    created_at: new Date(log.created_at).toLocaleString('pt-BR'),
    ip_address: log.ip_address || '-',
    details: log.id,
  }))

  return (
    <Container maxWidth="xl">
      <Typography variant="h4" component="h1" gutterBottom>
        Auditoria (Logs)
      </Typography>
      <Paper>
        <Table
          columns={columns}
          rows={rows}
          renderCell={(column, row) => {
            if (column.id === 'details') {
              const log = logs.find((l) => l.id === row.id)
              return (
                <IconButton
                  size="small"
                  onClick={() => {
                    setSelectedLog(log || null)
                    setDetailsOpen(true)
                  }}
                  title="Ver detalhes"
                >
                  <Info fontSize="small" />
                </IconButton>
              )
            }
            return null
          }}
        />
        <TablePagination
          component="div"
          count={total}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          rowsPerPage={size}
          onRowsPerPageChange={(e) => setSize(parseInt(e.target.value, 10))}
          rowsPerPageOptions={[10, 25, 50, 100]}
        />
      </Paper>

      <Dialog open={detailsOpen} onClose={() => setDetailsOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Detalhes do Log de Auditoria</DialogTitle>
        <DialogContent>
          {selectedLog && (
            <Box sx={{ mt: 2 }}>
              <MuiTypography variant="body2" gutterBottom>
                <strong>ID:</strong> {selectedLog.id}
              </MuiTypography>
              <MuiTypography variant="body2" gutterBottom>
                <strong>Usuário:</strong> {selectedLog.user_name || `ID: ${selectedLog.user_id || 'N/A'}`}
              </MuiTypography>
              <MuiTypography variant="body2" gutterBottom>
                <strong>Tela:</strong> {getResourceTypeLabel(selectedLog.resource_type)}
              </MuiTypography>
              <MuiTypography variant="body2" gutterBottom>
                <strong>Ação:</strong> {getActionLabel(selectedLog.action)}
              </MuiTypography>
              <MuiTypography variant="body2" gutterBottom>
                <strong>Data/Hora:</strong> {new Date(selectedLog.created_at).toLocaleString('pt-BR')}
              </MuiTypography>
              <MuiTypography variant="body2" gutterBottom>
                <strong>IP:</strong> {selectedLog.ip_address || '-'}
              </MuiTypography>
              {selectedLog.resource_id && (
                <MuiTypography variant="body2" gutterBottom>
                  <strong>ID do Recurso:</strong> {selectedLog.resource_id}
                </MuiTypography>
              )}
              {selectedLog.user_agent && (
                <MuiTypography variant="body2" gutterBottom>
                  <strong>User Agent:</strong> {selectedLog.user_agent}
                </MuiTypography>
              )}
              <Box sx={{ mt: 2 }}>
                <MuiTypography variant="body2" gutterBottom>
                  <strong>Detalhes:</strong>
                </MuiTypography>
                <Paper sx={{ p: 2, bgcolor: 'grey.100', maxHeight: 400, overflow: 'auto' }}>
                  <MuiTypography
                    variant="body2"
                    component="pre"
                    sx={{ fontFamily: 'monospace', fontSize: '0.875rem', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
                  >
                    {formatDetails(selectedLog.details)}
                  </MuiTypography>
                </Paper>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailsOpen(false)}>Fechar</Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}

export default Auditoria
