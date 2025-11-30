import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Container, Typography, Box, Paper } from '@mui/material'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { Input } from '../../components/common/Input'
import { Select } from '../../components/common/Select'
import { Button } from '../../components/common/Button'
import { condoService } from '../../services/api/condoService'
import { MinutesCreate } from '../../models/minutes'
import { MeetingResponse } from '../../models/meeting'

const schema = yup.object({
  meeting_id: yup.number().required('Reunião é obrigatória'),
  content: yup.string().required('Texto da ata é obrigatório'),
})

const AtaCreate: React.FC = () => {
  const navigate = useNavigate()
  const [meetings, setMeetings] = useState<MeetingResponse[]>([])

  const { register, handleSubmit, control, watch, formState: { errors } } = useForm<MinutesCreate>({
    resolver: yupResolver(schema),
  })

  const selectedMeetingId = watch('meeting_id')

  useEffect(() => {
    loadMeetings()
  }, [])

  const loadMeetings = async () => {
    try {
      const response = await condoService.getMeetings({ page: 1, size: 1000 })
      setMeetings(response.items)
    } catch (error) {
      console.error('Erro ao carregar reuniões:', error)
    }
  }

  const onSubmit = async (data: MinutesCreate) => {
    try {
      await condoService.createMinutes(data)
      navigate('/atas')
    } catch (error: any) {
      console.error('Erro ao criar ata:', error)
      alert(error?.response?.data?.detail || 'Erro ao criar ata')
    }
  }

  const meetingOptions = meetings.map((meeting) => ({
    value: meeting.id,
    label: `${meeting.title} - ${new Date(meeting.meeting_date).toLocaleDateString('pt-BR')}`,
  }))

  const statusOptions = [
    { value: 'draft', label: 'Rascunho' },
    { value: 'approved', label: 'Aprovada' },
    { value: 'final', label: 'Final' },
  ]

  return (
    <Container maxWidth="md">
      <Typography variant="h4" component="h1" gutterBottom>
        Nova Ata
      </Typography>
      <Paper sx={{ p: 3 }}>
        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
          <Controller
            name="meeting_id"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                label="Reunião associada"
                options={[{ value: '', label: 'Selecione uma reunião' }, ...meetingOptions]}
                value={field.value || ''}
                onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value as string) : null)}
                error={!!errors.meeting_id}
                helperText={errors.meeting_id?.message}
                required
              />
            )}
          />

          <Input
            {...register('title')}
            label="Título (opcional)"
            margin="normal"
            helperText="Se não informado, será usado o título da reunião"
          />

          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                label="Status"
                options={statusOptions}
                value={field.value || 'draft'}
                onChange={(e) => field.onChange(e.target.value)}
                margin="normal"
              />
            )}
          />

          <Input
            {...register('content')}
            label="Texto da Ata"
            error={!!errors.content}
            helperText={errors.content?.message}
            margin="normal"
            multiline
            rows={10}
            required
          />

          <Box sx={{ mt: 2, mb: 2 }}>
            <Typography variant="body2" color="text.secondary">
              Documentos anexos podem ser adicionados após a criação da ata.
            </Typography>
          </Box>

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button type="submit" variant="contained">
              Criar
            </Button>
            <Button variant="outlined" onClick={() => navigate('/atas')}>
              Cancelar
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  )
}

export default AtaCreate
