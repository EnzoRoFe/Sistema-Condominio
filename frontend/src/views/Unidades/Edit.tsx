import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Container, Typography, Box, Paper } from '@mui/material'
import { useForm, Controller } from 'react-hook-form'
import { Input } from '../../components/common/Input'
import { Select } from '../../components/common/Select'
import { Button } from '../../components/common/Button'
import { unitService } from '../../services/api/unitService'
import { condoService } from '../../services/api/condoService'
import { loginService } from '../../services/api/loginService'
import { UnitUpdate } from '../../models/unit'
import { CondoResponse } from '../../models/condo'
import { UserResponse } from '../../models/user'

const UnidadeEdit: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [condos, setCondos] = useState<CondoResponse[]>([])
  const [users, setUsers] = useState<UserResponse[]>([])
  
  const { register, handleSubmit, control, setValue, watch, formState: { errors } } = useForm<UnitUpdate & { condo_id?: number }>()

  const selectedCondoId = watch('condo_id')

  useEffect(() => {
    if (id) {
      loadUnit()
    }
    loadCondos()
    loadUsers()
  }, [id])

  const loadUnit = async () => {
    try {
      const unit = await unitService.getUnit(parseInt(id!))
      Object.keys(unit).forEach((key) => {
        if (key !== 'condo_name' && key !== 'user_name') {
          setValue(key as keyof UnitUpdate, unit[key as keyof typeof unit])
        }
      })
      setValue('condo_id', unit.condo_id)
      
      // Define status baseado em is_occupied se não tiver status
      if (!unit.status) {
        setValue('status', unit.is_occupied ? 'ocupada' : 'vazia')
      }
    } catch (error) {
      console.error('Erro ao carregar unidade:', error)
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

  const loadUsers = async () => {
    try {
      const response = await loginService.getUsers({ page: 1, size: 1000 })
      setUsers(response.items)
    } catch (error) {
      console.error('Erro ao carregar usuários:', error)
    }
  }

  const onSubmit = async (data: UnitUpdate & { condo_id?: number }) => {
    try {
      const unitData = { ...data }
      delete unitData.condo_id
      
      // Se status foi alterado, atualiza is_occupied
      if (data.status) {
        unitData.is_occupied = data.status === 'ocupada'
      }

      await unitService.updateUnit(parseInt(id!), unitData)
      navigate('/unidades')
    } catch (error) {
      console.error('Erro ao atualizar unidade:', error)
    }
  }

  const condoOptions = condos.map((condo) => ({
    value: condo.id,
    label: condo.name,
  }))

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
        Editar Unidade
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
                disabled
              />
            )}
          />

          <Input {...register('block')} label="Bloco" margin="normal" />
          <Input {...register('number')} label="Número/APT" margin="normal" />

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
                disabled={!selectedCondoId}
              />
            )}
          />

          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                label="Status"
                options={statusOptions}
                value={field.value || 'ocupada'}
                onChange={(e) => field.onChange(e.target.value)}
              />
            )}
          />

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button type="submit" variant="contained">
              Salvar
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

export default UnidadeEdit



