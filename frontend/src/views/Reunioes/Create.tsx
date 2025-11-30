import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Container, Typography, Box, Paper } from '@mui/material'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { Input } from '../../components/common/Input'
import { Select } from '../../components/common/Select'
import { MultiSelect } from '../../components/common/MultiSelect'
import { Button } from '../../components/common/Button'
import { condoService } from '../../services/api/condoService'
import { loginService } from '../../services/api/loginService'
import { MeetingCreate } from '../../models/meeting'
import { CondoResponse } from '../../models/condo'
import { UserResponse } from '../../models/user'

const schema = yup.object({
  condo_id: yup.number().required('Condomínio é obrigatório'),
  title: yup.string().required('Título é obrigatório'),
  meeting_date: yup.string().required('Data é obrigatória'),
  meeting_time: yup.string().required('Hora é obrigatória'),
})

const ReuniaoCreate: React.FC = () => {
  const navigate = useNavigate()
  const [condos, setCondos] = useState<CondoResponse[]>([])
  const [users, setUsers] = useState<UserResponse[]>([])
  const [selectedCondoId, setSelectedCondoId] = useState<number | null>(null)

  const { register, handleSubmit, control, watch, formState: { errors } } = useForm<MeetingCreate>({
    resolver: yupResolver(schema),
  })

  const condoId = watch('condo_id')

  useEffect(() => {
    loadCondos()
    loadUsers()
  }, [])

  useEffect(() => {
    setSelectedCondoId(condoId || null)
  }, [condoId])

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

  const onSubmit = async (data: MeetingCreate) => {
    try {
      await condoService.createMeeting(data)
      navigate('/reunioes')
    } catch (error: any) {
      console.error('Erro ao criar reunião:', error)
      alert(error?.response?.data?.detail || 'Erro ao criar reunião')
    }
  }

  const condoOptions = condos.map((condo) => ({
    value: condo.id,
    label: condo.name,
  }))

  // Filtra usuários por condomínio selecionado
  const availableUsers = selectedCondoId
    ? users.filter((user) => user.condo_id === selectedCondoId)
    : users

  const userOptions = availableUsers.map((user) => ({
    value: user.id,
    label: `${user.full_name} (${user.email})`,
  }))

  return (
    <Container maxWidth="md">
      <Typography variant="h4" component="h1" gutterBottom>
        Nova Reunião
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
            label="Título"
            error={!!errors.title}
            helperText={errors.title?.message}
            margin="normal"
            required
          />

          <Input
            {...register('agenda')}
            label="Pauta"
            margin="normal"
            multiline
            rows={4}
          />

          <Input
            {...register('meeting_date')}
            label="Data"
            type="date"
            InputLabelProps={{ shrink: true }}
            error={!!errors.meeting_date}
            helperText={errors.meeting_date?.message}
            margin="normal"
            required
          />

          <Input
            {...register('meeting_time')}
            label="Hora"
            type="time"
            InputLabelProps={{ shrink: true }}
            error={!!errors.meeting_time}
            helperText={errors.meeting_time?.message}
            margin="normal"
            required
          />

          <Input
            {...register('location')}
            label="Local"
            margin="normal"
          />

          <Input
            {...register('description')}
            label="Descrição"
            margin="normal"
            multiline
            rows={3}
          />

          <Controller
            name="participants"
            control={control}
            render={({ field }) => (
              <MultiSelect
                {...field}
                label="Participantes"
                options={userOptions}
                value={field.value || []}
                onChange={(value) => field.onChange(value)}
                disabled={!selectedCondoId}
                helperText={!selectedCondoId ? 'Selecione um condomínio primeiro' : ''}
              />
            )}
          />

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button type="submit" variant="contained">
              Criar
            </Button>
            <Button variant="outlined" onClick={() => navigate('/reunioes')}>
              Cancelar
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  )
}

export default ReuniaoCreate
