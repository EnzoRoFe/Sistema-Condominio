import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Container, Typography, Box, Paper } from '@mui/material'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { Input } from '../../components/common/Input'
import { Select } from '../../components/common/Select'
import { Button } from '../../components/common/Button'
import { unitService } from '../../services/api/unitService'
import { condoService } from '../../services/api/condoService'
import { loginService } from '../../services/api/loginService'
import { UnitCreate } from '../../models/unit'
import { CondoResponse } from '../../models/condo'
import { UserResponse } from '../../models/user'

const schema = yup.object({
  condo_id: yup.number().required('Condomínio é obrigatório'),
  number: yup.string().required('Número/APT é obrigatório'),
})

const UnidadeCreate: React.FC = () => {
  const navigate = useNavigate()
  const [condos, setCondos] = useState<CondoResponse[]>([])
  const [users, setUsers] = useState<UserResponse[]>([])

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm<UnitCreate>({
    resolver: yupResolver(schema),
  })

  const selectedCondoId = watch('condo_id')

  useEffect(() => {
    loadCondos()
    loadUsers()
  }, [])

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

  const onSubmit = async (data: UnitCreate) => {
    try {
      await unitService.createUnit(data)
      navigate('/unidades')
    } catch (error) {
      console.error('Erro ao criar unidade:', error)
    }
  }

  const condoOptions = condos.map((condo) => ({
    value: condo.id,
    label: condo.name,
  }))

  // Filtra usuários do condomínio selecionado
  const filteredUsers = selectedCondoId
    ? users.filter((user) => user.condo_id === selectedCondoId)
    : users

  const userOptions = filteredUsers.map((user) => ({
    value: user.id,
    label: `${user.full_name} (${user.username})`,
  }))

  const statusOptions = [
    { value: 'ocupada', label: 'Ocupada' },
    { value: 'vazia', label: 'Vazia' },
    { value: 'manutencao', label: 'Manutenção' },
  ]

  return (
    <Container maxWidth="md">
      <Typography variant="h4" component="h1" gutterBottom>
        Criar Unidade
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
            {...register('block')}
            label="Bloco"
            error={!!errors.block}
            helperText={errors.block?.message}
            margin="normal"
          />

          <Input
            {...register('number')}
            label="Número/APT"
            error={!!errors.number}
            helperText={errors.number?.message}
            margin="normal"
            required
          />

          <Controller
            name="user_id"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                label="Morador Vinculado"
                options={[{ value: '', label: 'Nenhum morador' }, ...userOptions]}
                value={field.value || ''}
                onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value as string) : null)}
                error={!!errors.user_id}
                helperText={errors.user_id?.message}
                disabled={!selectedCondoId}
              />
            )}
          />

          <Controller
            name="status"
            control={control}
            defaultValue="ocupada"
            render={({ field }) => (
              <Select
                {...field}
                label="Status"
                options={statusOptions}
                value={field.value || 'ocupada'}
                onChange={(e) => field.onChange(e.target.value)}
                error={!!errors.status}
                helperText={errors.status?.message}
              />
            )}
          />

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button type="submit" variant="contained">
              Criar
            </Button>
            <Button variant="outlined" onClick={() => navigate('/unidades')}>
              Cancelar
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  )
}

export default UnidadeCreate
