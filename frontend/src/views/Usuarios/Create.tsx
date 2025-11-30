import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Container, Typography, Box, Paper, FormControlLabel, Switch } from '@mui/material'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { Input } from '../../components/common/Input'
import { Button } from '../../components/common/Button'
import { Select } from '../../components/common/Select'
import { loginService } from '../../services/api/loginService'
import { condoService } from '../../services/api/condoService'
import { unitService } from '../../services/api/unitService'
import { UserCreate } from '../../models/user'
import { GroupResponse } from '../../models/group'
import { CondoResponse } from '../../models/condo'
import { UnitResponse } from '../../models/unit'

const schema = yup.object({
  username: yup.string().required('Usuário é obrigatório'),
  email: yup.string().email('E-mail inválido').required('E-mail é obrigatório'),
  password: yup.string().min(6, 'Senha deve ter no mínimo 6 caracteres').required('Senha é obrigatória'),
  full_name: yup.string().required('Nome completo é obrigatório'),
})

const UsuarioCreate: React.FC = () => {
  const navigate = useNavigate()
  const [groups, setGroups] = useState<GroupResponse[]>([])
  const [condos, setCondos] = useState<CondoResponse[]>([])
  const [units, setUnits] = useState<UnitResponse[]>([])

  const { 
    register, 
    handleSubmit, 
    control, 
    watch, 
    formState: { errors } 
  } = useForm<UserCreate>({
    resolver: yupResolver(schema),
    defaultValues: {
      is_active: true,
    },
  })

  const condoId = watch('condo_id')

  useEffect(() => {
    loadGroups()
    loadCondos()
  }, [])

  useEffect(() => {
    if (condoId) {
      loadUnits(condoId)
    } else {
      setUnits([])
    }
  }, [condoId])

  const loadGroups = async () => {
    try {
      const response = await loginService.getGroups({ page: 1, size: 1000 })
      setGroups(response.items)
    } catch (error) {
      console.error('Erro ao carregar grupos:', error)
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

  const loadUnits = async (condoId: number) => {
    try {
      const response = await unitService.getUnitsByCondo(condoId, { page: 1, size: 1000 })
      setUnits(response.items)
    } catch (error) {
      console.error('Erro ao carregar unidades:', error)
    }
  }

  const onSubmit = async (data: UserCreate) => {
    try {
      await loginService.createUser(data)
      navigate('/usuarios')
    } catch (error) {
      console.error('Erro ao criar usuário:', error)
    }
  }

  const condoOptions = condos.map((condo) => ({
    value: condo.id,
    label: condo.name,
  }))

  const groupOptions = groups
    .filter((group) => !condoId || group.condo_id === condoId)
    .map((group) => ({
      value: group.id,
      label: group.name,
    }))

  const unitOptions = units.map((unit) => ({
    value: unit.id,
    label: unit.block 
      ? `Bloco ${unit.block} - ${unit.number}` 
      : unit.number,
  }))

  return (
    <Container maxWidth="md">
      <Typography variant="h4" component="h1" gutterBottom>
        Criar Usuário / Morador
      </Typography>
      <Paper sx={{ p: 3 }}>
        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
          <Input
            {...register('full_name')}
            label="Nome Completo"
            error={!!errors.full_name}
            helperText={errors.full_name?.message}
            margin="normal"
            required
          />

          <Input
            {...register('email')}
            label="Email"
            type="email"
            error={!!errors.email}
            helperText={errors.email?.message}
            margin="normal"
            required
          />

          <Input
            {...register('phone')}
            label="Telefone"
            error={!!errors.phone}
            helperText={errors.phone?.message}
            margin="normal"
          />

          <Input
            {...register('username')}
            label="Usuário"
            error={!!errors.username}
            helperText={errors.username?.message}
            margin="normal"
            required
          />

          <Input
            {...register('password')}
            label="Senha"
            type="password"
            error={!!errors.password}
            helperText={errors.password?.message}
            margin="normal"
            required
          />

          <Controller
            name="condo_id"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                label="Condomínio"
                options={[{ value: '', label: 'Selecione um condomínio' }, ...condoOptions]}
                value={field.value || ''}
                onChange={(e) => {
                  const value = e.target.value ? parseInt(e.target.value as string) : null
                  field.onChange(value)
                  // Limpa unidade quando muda condomínio
                  control._formValues.unit_id = null
                }}
                error={!!errors.condo_id}
                helperText={errors.condo_id?.message}
              />
            )}
          />

          <Controller
            name="group_id"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                label="Grupo"
                options={[{ value: '', label: 'Selecione um grupo' }, ...groupOptions]}
                value={field.value || ''}
                onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value as string) : null)}
                error={!!errors.group_id}
                helperText={errors.group_id?.message}
                disabled={!condoId}
              />
            )}
          />

          <Controller
            name="unit_id"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                label="Unidade/Apto"
                options={[{ value: '', label: 'Selecione uma unidade' }, ...unitOptions]}
                value={field.value || ''}
                onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value as string) : null)}
                error={!!errors.unit_id}
                helperText={errors.unit_id?.message}
                disabled={!condoId || units.length === 0}
              />
            )}
          />

          <Controller
            name="is_active"
            control={control}
            render={({ field }) => (
              <FormControlLabel
                control={
                  <Switch
                    checked={field.value ?? true}
                    onChange={field.onChange}
                  />
                }
                label="Status (Ativo/Inativo)"
              />
            )}
          />

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button type="submit" variant="contained">
              Criar
            </Button>
            <Button variant="outlined" onClick={() => navigate('/usuarios')}>
              Cancelar
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  )
}

export default UsuarioCreate
