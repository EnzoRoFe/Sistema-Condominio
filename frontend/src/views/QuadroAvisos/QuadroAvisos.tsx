import { useState, useEffect } from 'react'
import { Container, Typography, Box, Card, CardContent, Paper, Chip, Link, Divider } from '@mui/material'
import { AttachFile, CalendarToday } from '@mui/icons-material'
import { condoService } from '../../services/api/condoService'
import { useAppSelector } from '../../store/hooks'
import { AnnouncementBoardResponse } from '../../models/announcement'

const QuadroAvisos: React.FC = () => {
  const [boardItems, setBoardItems] = useState<AnnouncementBoardResponse[]>([])
  const [loading, setLoading] = useState(false)
  const user = useAppSelector((state) => state.auth.user)

  useEffect(() => {
    if (user?.condo_id) {
      loadAnnouncements()
    }
  }, [user])

  const loadAnnouncements = async () => {
    if (!user?.condo_id) return
    
    setLoading(true)
    try {
      const response = await condoService.getAnnouncementBoard(user.condo_id)
      setBoardItems(response)
    } catch (error) {
      console.error('Erro ao carregar avisos:', error)
    } finally {
      setLoading(false)
    }
  }

  const getShortDescription = (content: string, maxLength: number = 150) => {
    if (content.length <= maxLength) {
      return content
    }
    return content.substring(0, maxLength) + '...'
  }

  const getPriorityColor = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case 'high':
        return 'error'
      case 'medium':
        return 'warning'
      case 'low':
        return 'info'
      default:
        return 'default'
    }
  }

  const getPriorityLabel = (priority: string) => {
    const priorityMap: Record<string, string> = {
      'high': 'Alta',
      'medium': 'Média',
      'low': 'Baixa',
    }
    return priorityMap[priority?.toLowerCase()] || priority
  }

  if (!user?.condo_id) {
    return (
      <Container maxWidth="lg">
        <Paper sx={{ p: 3, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary">
            Você precisa estar associado a um condomínio para visualizar o quadro de avisos.
          </Typography>
        </Paper>
      </Container>
    )
  }

  if (loading) {
    return (
      <Container maxWidth="lg">
        <Typography variant="h4" component="h1" gutterBottom>
          Quadro de Avisos
        </Typography>
        <Paper sx={{ p: 3, textAlign: 'center' }}>
          <Typography variant="body1" color="text.secondary">
            Carregando avisos...
          </Typography>
        </Paper>
      </Container>
    )
  }

  return (
    <Container maxWidth="lg">
      <Typography variant="h4" component="h1" gutterBottom>
        Quadro de Avisos
      </Typography>
      
      {boardItems.length === 0 ? (
        <Paper sx={{ p: 3, textAlign: 'center' }}>
          <Typography variant="body1" color="text.secondary">
            Nenhum aviso publicado no momento.
          </Typography>
        </Paper>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {boardItems.map((item) => {
            const announcement = item.announcement
            if (!announcement) return null

            return (
              <Card key={item.id} elevation={2}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Typography variant="h5" component="h2" sx={{ fontWeight: 'bold' }}>
                      {announcement.title}
                    </Typography>
                    {announcement.priority && (
                      <Chip
                        label={getPriorityLabel(announcement.priority)}
                        size="small"
                        color={getPriorityColor(announcement.priority) as any}
                      />
                    )}
                  </Box>

                  <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}>
                    <CalendarToday fontSize="small" />
                    <Typography variant="body2">
                      Publicado em: {announcement.publish_date 
                        ? new Date(announcement.publish_date).toLocaleDateString('pt-BR', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })
                        : '-'}
                    </Typography>
                  </Box>

                  <Divider sx={{ my: 2 }} />

                  <Typography variant="body1" sx={{ mb: 2, lineHeight: 1.8 }}>
                    {getShortDescription(announcement.content)}
                  </Typography>

                  {announcement.attachment_path && announcement.attachment_name && (
                    <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                      <AttachFile fontSize="small" color="action" />
                      <Link
                        href={announcement.attachment_path}
                        target="_blank"
                        rel="noopener noreferrer"
                        underline="hover"
                      >
                        <Typography variant="body2" color="primary">
                          {announcement.attachment_name}
                        </Typography>
                      </Link>
                    </Box>
                  )}

                  {announcement.expiry_date && (
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="caption" color="text.secondary">
                        Expira em: {new Date(announcement.expiry_date).toLocaleDateString('pt-BR')}
                      </Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </Box>
      )}
    </Container>
  )
}

export default QuadroAvisos
