import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Container, Typography, Box, Paper } from '@mui/material'
import { useForm, Controller } from 'react-hook-form'
import { Input } from '../../components/common/Input'
import { Select } from '../../components/common/Select'
import { Button } from '../../components/common/Button'
import { condoService } from '../../services/api/condoService'
import { EmployeeUpdate } from '../../models/employee'
import { CondoResponse } from '../../models/condo'

const FuncionarioEdit: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [condos, setCondos] = useState<CondoResponse[]>([])

  const { register, handleSubmit, control, setValue, formState: { errors } } = useForm<EmployeeUpdate>()

  useEffect(() => {
    if (id) {
      loadEmployee()
    }
    loadCondos()
  }, [id])

  const loadEmployee = async () => {
    try {
      const employee = await condoService.getEmployee(parseInt(id!))
      setValue('name', employee.name)
      setValue('cpf', employee.cpf || '')
      setValue('phone', employee.phone || '')
      setValue('role', employee.role)
      setValue('hire_date', employee.hire_date)
      setValue('is_active', employee.is_active)
    } catch (error) {
      console.error('Erro ao carregar funcionário:', error)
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

  const onSubmit = async (data: EmployeeUpdate) => {
    try {
      await condoService.updateEmployee(parseInt(id!), data)
      navigate('/funcionarios')
    } catch (error) {
      console.error('Erro ao atualizar funcionário:', error)
    }
  }

  const roleOptions = [
    { value: 'porteiro', label: 'Porteiro' },
    { value: 'zelador', label: 'Zelador' },
    { value: 'limpeza', label: 'Limpeza' },
    { value: 'jardineiro', label: 'Jardineiro' },
    { value: 'segurança', label: 'Segurança' },
    { value: 'administrativo', label: 'Administrativo' },
    { value: 'outro', label: 'Outro' },
  ]

  const statusOptions = [
    { value: 'true', label: 'Ativo' },
    { value: 'false', label: 'Inativo' },
  ]

  return (
    <Container maxWidth="md">
      <Typography variant="h4" component="h1" gutterBottom>
        Editar Funcionário
      </Typography>
      <Paper sx={{ p: 3 }}>
        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
          <Input {...register('name')} label="Nome" margin="normal" />
          <Input {...register('cpf')} label="CPF" margin="normal" />
          <Input {...register('phone')} label="Telefone" margin="normal" />

          <Controller
            name="role"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                label="Função"
                options={[{ value: '', label: 'Selecione uma função' }, ...roleOptions]}
                value={field.value || ''}
                onChange={(e) => field.onChange(e.target.value)}
                margin="normal"
              />
            )}
          />

          <Input
            {...register('hire_date')}
            label="Data de Admissão"
            type="date"
            InputLabelProps={{ shrink: true }}
            margin="normal"
          />

          <Controller
            name="is_active"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                label="Status"
                options={statusOptions}
                value={field.value ? 'true' : 'false'}
                onChange={(e) => field.onChange(e.target.value === 'true')}
                margin="normal"
              />
            )}
          />

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button type="submit" variant="contained">
              Salvar
            </Button>
            <Button variant="outlined" onClick={() => navigate('/funcionarios')}>
              Cancelar
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  )
}

export default FuncionarioEdit



