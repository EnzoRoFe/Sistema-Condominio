import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Container, Typography, Box, Paper, FormControlLabel, Switch } from '@mui/material'
import { useForm, Controller } from 'react-hook-form'
import { Input } from '../../components/common/Input'
import { Select } from '../../components/common/Select'
import { Button } from '../../components/common/Button'
import { loginService } from '../../services/api/loginService'
import { condoService } from '../../services/api/condoService'
import { unitService } from '../../services/api/unitService'
import { UserUpdate } from '../../models/user'
import { GroupResponse } from '../../models/group'
import { CondoResponse } from '../../models/condo'
import { UnitResponse } from '../../models/unit'

const UsuarioEdit: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [groups, setGroups] = useState<GroupResponse[]>([])
  const [condos, setCondos] = useState<CondoResponse[]>([])
  const [units, setUnits] = useState<UnitResponse[]>([])
  
  const { register, handleSubmit, control, setValue, watch, formState: { errors } } = useForm<UserUpdate & { condo_id?: number }>()

  const condoId = watch('condo_id')

  useEffect(() => {
    if (id) {
      loadUser()
    }
    loadGroups()
    loadCondos()
  }, [id])

  useEffect(() => {
    if (condoId) {
      loadUnits(condoId)
    } else {
      setUnits([])
    }
  }, [condoId])

  const loadUser = async () => {
    try {
      const user = await loginService.getUser(parseInt(id!))
      Object.keys(user).forEach((key) => {
        if (key !== 'condo_name' && key !== 'unit_number' && key !== 'unit_block' && key !== 'group_name') {
          setValue(key as keyof UserUpdate, user[key as keyof typeof user])
        }
      })
      setValue('condo_id', user.condo_id)
    } catch (error) {
      console.error('Erro ao carregar usuário:', error)
    }
  }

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

  const onSubmit = async (data: UserUpdate & { condo_id?: number }) => {
    try {
      const userData = { ...data }
      delete userData.condo_id

      await loginService.updateUser(parseInt(id!), userData)
      navigate('/usuarios')
    } catch (error) {
      console.error('Erro ao atualizar usuário:', error)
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
        Editar Usuário / Morador
      </Typography>
      <Paper sx={{ p: 3 }}>
        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
          <Input {...register('full_name')} label="Nome Completo" margin="normal" />
          <Input {...register('email')} label="Email" type="email" margin="normal" />
          <Input {...register('phone')} label="Telefone" margin="normal" />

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
                  control._formValues.unit_id = null
                }}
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
                disabled={!condoId || units.length === 0}
              />
            )}
          />

          <Input {...register('password')} label="Nova Senha (deixe em branco para não alterar)" type="password" margin="normal" />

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
              Salvar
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

export default UsuarioEdit



