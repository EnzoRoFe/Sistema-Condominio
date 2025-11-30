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
import { unitService } from '../../services/api/unitService'
import { VisitorCreate } from '../../models/visitor'
import { CondoResponse } from '../../models/condo'
import { UnitResponse } from '../../models/unit'

const schema = yup.object({
  condo_id: yup.number().required('Condomínio é obrigatório'),
  unit_id: yup.number().required('Unidade visitada é obrigatória'),
  visitor_name: yup.string().required('Nome é obrigatório'),
})

const VisitanteCreate: React.FC = () => {
  const navigate = useNavigate()
  const [condos, setCondos] = useState<CondoResponse[]>([])
  const [units, setUnits] = useState<UnitResponse[]>([])
  const [selectedCondoId, setSelectedCondoId] = useState<number | null>(null)

  const { register, handleSubmit, control, watch, formState: { errors } } = useForm<VisitorCreate>({
    resolver: yupResolver(schema),
  })

  const condoId = watch('condo_id')

  useEffect(() => {
    loadCondos()
  }, [])

  useEffect(() => {
    if (condoId) {
      setSelectedCondoId(condoId)
      loadUnits(condoId)
    } else {
      setUnits([])
    }
  }, [condoId])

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
      const response = await unitService.getUnits({ page: 1, size: 1000, condo_id: condoId })
      setUnits(response.items)
    } catch (error) {
      console.error('Erro ao carregar unidades:', error)
    }
  }

  const onSubmit = async (data: VisitorCreate) => {
    try {
      await condoService.createVisitor(data)
      navigate('/visitantes')
    } catch (error) {
      console.error('Erro ao criar visitante:', error)
    }
  }

  const condoOptions = condos.map((condo) => ({
    value: condo.id,
    label: condo.name,
  }))

  const unitOptions = units.map((unit) => ({
    value: unit.id,
    label: `${unit.block || ''} - ${unit.number}`.trim(),
  }))

  return (
    <Container maxWidth="md">
      <Typography variant="h4" component="h1" gutterBottom>
        Registrar Visitante
      </Typography>
      <Paper sx={{ p: 3 }}>
        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
          <Input
            {...register('visitor_name')}
            label="Nome"
            error={!!errors.visitor_name}
            helperText={errors.visitor_name?.message}
            margin="normal"
            required
          />

          <Input
            {...register('visitor_document')}
            label="CPF (opcional)"
            margin="normal"
          />

          <Input
            {...register('visitor_phone')}
            label="Telefone do Visitante (opcional)"
            margin="normal"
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

          <Controller
            name="unit_id"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                label="Unidade Visitada"
                options={[
                  { value: '', label: selectedCondoId ? 'Selecione uma unidade' : 'Selecione primeiro o condomínio' },
                  ...unitOptions,
                ]}
                value={field.value || ''}
                onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value as string) : null)}
                error={!!errors.unit_id}
                helperText={errors.unit_id?.message}
                disabled={!selectedCondoId}
                required
              />
            )}
          />

          <Input {...register('notes')} label="Observações" margin="normal" multiline rows={3} />

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button type="submit" variant="contained">
              Registrar
            </Button>
            <Button variant="outlined" onClick={() => navigate('/visitantes')}>
              Cancelar
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  )
}

export default VisitanteCreate
