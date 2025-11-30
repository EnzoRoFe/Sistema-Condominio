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
import { EmployeeCreate } from '../../models/employee'
import { CondoResponse } from '../../models/condo'

const schema = yup.object({
  condo_id: yup.number().required('Condomínio é obrigatório'),
  name: yup.string().required('Nome é obrigatório'),
  role: yup.string().required('Função é obrigatória'),
  hire_date: yup.string().required('Data de admissão é obrigatória'),
})

const FuncionarioCreate: React.FC = () => {
  const navigate = useNavigate()
  const [condos, setCondos] = useState<CondoResponse[]>([])

  const { register, handleSubmit, control, formState: { errors } } = useForm<EmployeeCreate>({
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

  const onSubmit = async (data: EmployeeCreate) => {
    try {
      await condoService.createEmployee(data)
      navigate('/funcionarios')
    } catch (error) {
      console.error('Erro ao criar funcionário:', error)
    }
  }

  const condoOptions = condos.map((condo) => ({
    value: condo.id,
    label: condo.name,
  }))

  const roleOptions = [
    { value: 'porteiro', label: 'Porteiro' },
    { value: 'zelador', label: 'Zelador' },
    { value: 'limpeza', label: 'Limpeza' },
    { value: 'jardineiro', label: 'Jardineiro' },
    { value: 'segurança', label: 'Segurança' },
    { value: 'administrativo', label: 'Administrativo' },
    { value: 'outro', label: 'Outro' },
  ]

  return (
    <Container maxWidth="md">
      <Typography variant="h4" component="h1" gutterBottom>
        Criar Funcionário
      </Typography>
      <Paper sx={{ p: 3 }}>
        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
          <Input
            {...register('name')}
            label="Nome"
            error={!!errors.name}
            helperText={errors.name?.message}
            margin="normal"
            required
          />

          <Input
            {...register('cpf')}
            label="CPF"
            margin="normal"
          />

          <Input
            {...register('rg')}
            label="RG"
            margin="normal"
          />

          <Input
            {...register('phone')}
            label="Telefone"
            margin="normal"
          />

          <Input
            {...register('email')}
            label="Email"
            type="email"
            margin="normal"
          />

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
                error={!!errors.role}
                helperText={errors.role?.message}
                required
              />
            )}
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
                onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value as string) : null)}
                error={!!errors.condo_id}
                helperText={errors.condo_id?.message}
                required
              />
            )}
          />

          <Input
            {...register('hire_date')}
            label="Data de Admissão"
            type="date"
            InputLabelProps={{ shrink: true }}
            error={!!errors.hire_date}
            helperText={errors.hire_date?.message}
            margin="normal"
            required
          />

          <Input
            {...register('salary', { valueAsNumber: true })}
            label="Salário"
            type="number"
            margin="normal"
            inputProps={{ step: '0.01', min: 0 }}
            helperText="Valor do salário (opcional)"
          />

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button type="submit" variant="contained">
              Criar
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

export default FuncionarioCreate
