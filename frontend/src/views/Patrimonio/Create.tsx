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
import { PatrimonyCreate } from '../../models/patrimony'
import { CondoResponse } from '../../models/condo'

const schema = yup.object({
  condo_id: yup.number().required('Condomínio é obrigatório'),
  name: yup.string().required('Nome é obrigatório'),
  category: yup.string().required('Categoria é obrigatória'),
})

const PatrimonioCreate: React.FC = () => {
  const navigate = useNavigate()
  const [condos, setCondos] = useState<CondoResponse[]>([])

  const { register, handleSubmit, control, formState: { errors } } = useForm<PatrimonyCreate>({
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

  const onSubmit = async (data: PatrimonyCreate) => {
    try {
      await condoService.createPatrimony(data)
      navigate('/patrimonio')
    } catch (error: any) {
      console.error('Erro ao criar item:', error)
      alert(error?.response?.data?.detail || 'Erro ao criar item de patrimônio')
    }
  }

  const condoOptions = condos.map((condo) => ({
    value: condo.id,
    label: condo.name,
  }))

  const categoryOptions = [
    { value: 'mobiliario', label: 'Mobiliário' },
    { value: 'equipamento', label: 'Equipamento' },
    { value: 'eletronico', label: 'Eletrônico' },
    { value: 'veiculo', label: 'Veículo' },
    { value: 'ferramenta', label: 'Ferramenta' },
    { value: 'outro', label: 'Outro' },
  ]

  const statusOptions = [
    { value: 'active', label: 'Ativo' },
    { value: 'maintenance', label: 'Manutenção' },
    { value: 'disposed', label: 'Descartado' },
  ]

  return (
    <Container maxWidth="md">
      <Typography variant="h4" component="h1" gutterBottom>
        Novo Item de Patrimônio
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
            {...register('name')}
            label="Nome"
            error={!!errors.name}
            helperText={errors.name?.message}
            margin="normal"
            required
          />

          <Controller
            name="category"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                label="Categoria"
                options={[{ value: '', label: 'Selecione uma categoria' }, ...categoryOptions]}
                value={field.value || ''}
                onChange={(e) => field.onChange(e.target.value)}
                error={!!errors.category}
                helperText={errors.category?.message}
                required
              />
            )}
          />

          <Input
            {...register('acquisition_date')}
            label="Data de compra"
            type="date"
            InputLabelProps={{ shrink: true }}
            margin="normal"
          />

          <Input
            {...register('acquisition_value', { valueAsNumber: true })}
            label="Valor"
            type="number"
            margin="normal"
            inputProps={{ step: '0.01', min: 0 }}
            helperText="Valor de aquisição"
          />

          <Input
            {...register('location')}
            label="Localização"
            margin="normal"
          />

          <Input
            {...register('serial_number')}
            label="Número de série"
            margin="normal"
          />

          <Input
            {...register('brand')}
            label="Marca (opcional)"
            margin="normal"
          />

          <Input
            {...register('model')}
            label="Modelo (opcional)"
            margin="normal"
          />

          <Input
            {...register('description')}
            label="Descrição (opcional)"
            margin="normal"
            multiline
            rows={3}
          />

          <Controller
            name="status"
            control={control}
            defaultValue="active"
            render={({ field }) => (
              <Select
                {...field}
                label="Status"
                options={statusOptions}
                value={field.value || 'active'}
                onChange={(e) => field.onChange(e.target.value)}
                margin="normal"
              />
            )}
          />

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button type="submit" variant="contained">
              Criar
            </Button>
            <Button variant="outlined" onClick={() => navigate('/patrimonio')}>
              Cancelar
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  )
}

export default PatrimonioCreate
