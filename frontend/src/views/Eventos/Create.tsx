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
import { EventCreate } from '../../models/event'
import { CondoResponse } from '../../models/condo'

const schema = yup.object({
  condo_id: yup.number().required('Condomínio é obrigatório'),
  title: yup.string().required('Nome é obrigatório'),
  event_date: yup.string().required('Data é obrigatória'),
})

const EventoCreate: React.FC = () => {
  const navigate = useNavigate()
  const [condos, setCondos] = useState<CondoResponse[]>([])

  const { register, handleSubmit, control, formState: { errors } } = useForm<EventCreate>({
    resolver: yupResolver(schema),
  })

  useEffect(() => {
    loadCondos()
  }, [])

  const loadCondos = async () => {
    try {
      const response = await condoService.getCondos({ page: 1, size: 1000 })
      setCondos(response.items)
    } catch (error) {
      console.error('Erro ao carregar condomínios:', error)
    }
  }

  const onSubmit = async (data: EventCreate) => {
    try {
      await condoService.createEvent(data)
      navigate('/eventos')
    } catch (error: any) {
      console.error('Erro ao criar evento:', error)
      alert(error?.response?.data?.detail || 'Erro ao criar evento')
    }
  }

  const condoOptions = condos.map((condo) => ({
    value: condo.id,
    label: condo.name,
  }))

  return (
    <Container maxWidth="md">
      <Typography variant="h4" component="h1" gutterBottom>
        Novo Evento
      </Typography>
      <Paper sx={{ p: 3 }}>
        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
          <Controller
            name="condo_id"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                label="Condomínio"
                options={[{ value: '', label: 'Selecione um condomínio' }, ...condoOptions]}
                value={field.value || ''}
                onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value as string) : null)}
                error={!!errors.condo_id}
                helperText={errors.condo_id?.message}
                required
              />
            )}
          />

          <Input
            {...register('title')}
            label="Nome"
            error={!!errors.title}
            helperText={errors.title?.message}
            margin="normal"
            required
          />

          <Input
            {...register('description')}
            label="Descrição"
            margin="normal"
            multiline
            rows={3}
          />

          <Input
            {...register('event_date')}
            label="Data"
            type="date"
            InputLabelProps={{ shrink: true }}
            error={!!errors.event_date}
            helperText={errors.event_date?.message}
            margin="normal"
            required
          />

          <Input
            {...register('event_time')}
            label="Hora (opcional)"
            type="time"
            InputLabelProps={{ shrink: true }}
            margin="normal"
          />

          <Input
            {...register('location')}
            label="Local"
            margin="normal"
          />

          <Input
            {...register('max_participants', { valueAsNumber: true })}
            label="Máximo de Participantes (opcional)"
            type="number"
            margin="normal"
            inputProps={{ min: 1 }}
          />

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button type="submit" variant="contained">
              Criar
            </Button>
            <Button variant="outlined" onClick={() => navigate('/eventos')}>
              Cancelar
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  )
}

export default EventoCreate
