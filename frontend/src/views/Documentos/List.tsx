import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Container, Typography, Box, Button, Paper, TablePagination, Tabs, Tab, IconButton, Link } from '@mui/material'
import { Add, Download, History } from '@mui/icons-material'
import { Table } from '../../components/common/Table'
import { condoService } from '../../services/api/condoService'
import { loginService } from '../../services/api/loginService'
import { DocumentResponse, DocumentHistoryResponse } from '../../models/document'

const Documentos: React.FC = () => {
  const navigate = useNavigate()
  const [documents, setDocuments] = useState<DocumentResponse[]>([])
  const [history, setHistory] = useState<DocumentHistoryResponse[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [tabValue, setTabValue] = useState(0)
  const [selectedDocumentId, setSelectedDocumentId] = useState<number | null>(null)

  useEffect(() => {
    loadDocuments()
    loadUsers()
  }, [page, size])

  useEffect(() => {
    if (selectedDocumentId) {
      loadHistory(selectedDocumentId)
    }
  }, [selectedDocumentId])

  const loadDocuments = async () => {
    setLoading(true)
    try {
      const response = await condoService.getDocuments({ page: page + 1, size })
      setDocuments(response.items)
      setTotal(response.total)
    } catch (error) {
      console.error('Erro ao carregar documentos:', error)
    } finally {
      setLoading(false)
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

  const loadHistory = async (documentId: number) => {
    try {
      const historyData = await condoService.getDocumentHistory(documentId)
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

  const handleDownload = async (documentId: number, fileName: string) => {
    try {
      const blob = await condoService.downloadDocument(documentId)
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = fileName
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Erro ao fazer download:', error)
      alert('Erro ao fazer download do documento')
    }
  }

  const handleRowClick = (row: { id: number }) => {
    setSelectedDocumentId(row.id)
    setTabValue(1) // Muda para a aba de histórico
    loadHistory(row.id)
  }

  const getActionLabel = (action: string) => {
    const actionMap: Record<string, string> = {
      'created': 'Documento criado',
      'download': 'Download',
      'replacement': 'Substituição',
      'update': 'Alteração',
    }
    return actionMap[action] || action
  }

  const columns = [
    { id: 'id', label: 'ID', minWidth: 50 },
    { id: 'category', label: 'Tipo', minWidth: 150 },
    { id: 'title', label: 'Título', minWidth: 200 },
    { id: 'condo_name', label: 'Condomínio', minWidth: 150 },
    { id: 'upload_date', label: 'Data', minWidth: 150 },
    { id: 'file_name', label: 'Arquivo', minWidth: 200 },
    { id: 'actions', label: 'Ações', minWidth: 120 },
  ]

  const rows = documents.map((doc) => ({
    id: doc.id,
    category: doc.category || '-',
    title: doc.title,
    condo_name: doc.condo_name || `ID: ${doc.condo_id}`,
    upload_date: new Date(doc.upload_date).toLocaleDateString('pt-BR'),
    file_name: doc.file_name,
    actions: doc.id,
  }))

  const historyColumns = [
    { id: 'action', label: 'Tipo de Ação', minWidth: 150 },
    { id: 'field_name', label: 'Campo Alterado', minWidth: 150 },
    { id: 'old_value', label: 'Valor Antigo', minWidth: 200 },
    { id: 'new_value', label: 'Valor Novo', minWidth: 200 },
    { id: 'changed_by_name', label: 'Responsável', minWidth: 200 },
    { id: 'created_at', label: 'Data', minWidth: 150 },
  ]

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
          Documentos
        </Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/documentos/upload')}>
          Upload Documento
        </Button>
      </Box>

      <Paper>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab label="Tabela Principal" />
          <Tab label="Histórico" disabled={!selectedDocumentId} />
        </Tabs>

        {tabValue === 0 && (
          <>
            <Table
              columns={columns}
              rows={rows}
              onRowClick={handleRowClick}
              renderCell={(column, row) => {
                if (column.id === 'actions') {
                  const doc = documents.find((d) => d.id === row.id)
                  return (
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation()
                          if (doc) handleDownload(doc.id, doc.file_name)
                        }}
                        title="Download"
                      >
                        <Download fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation()
                          setSelectedDocumentId(row.id)
                          setTabValue(1)
                          loadHistory(row.id)
                        }}
                        title="Histórico"
                      >
                        <History fontSize="small" />
                      </IconButton>
                    </Box>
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
              rowsPerPageOptions={[10, 25, 50]}
            />
          </>
        )}

        {tabValue === 1 && selectedDocumentId && (
          <>
            <Box sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Histórico de Ações - Documento ID: {selectedDocumentId}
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
                  Nenhum histórico encontrado para este documento.
                </Typography>
              </Box>
            )}
          </>
        )}
      </Paper>
    </Container>
  )
}

export default Documentos
