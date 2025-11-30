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
import { ReservationCreate } from '../../models/reservation'
import { CondoResponse } from '../../models/condo'
import { CommonAreaResponse } from '../../models/commonArea'
import { UnitResponse } from '../../models/unit'

const schema = yup.object({
  common_area_id: yup.number().required('Área é obrigatória'),
  condo_id: yup.number().required('Condomínio é obrigatório'),
  unit_id: yup.number().required('Unidade é obrigatória'),
  reservation_date: yup.string().required('Data é obrigatória'),
  start_time: yup.string().required('Hora de início é obrigatória'),
  end_time: yup.string().required('Hora de fim é obrigatória'),
})

const ReservaCreate: React.FC = () => {
  const navigate = useNavigate()
  const [condos, setCondos] = useState<CondoResponse[]>([])
  const [commonAreas, setCommonAreas] = useState<CommonAreaResponse[]>([])
  const [units, setUnits] = useState<UnitResponse[]>([])
  const [selectedCondoId, setSelectedCondoId] = useState<number | null>(null)

  const { register, handleSubmit, control, watch, formState: { errors } } = useForm<ReservationCreate & { condo_id: number }>({
    resolver: yupResolver(schema),
  })

  const condoId = watch('condo_id')

  useEffect(() => {
    loadCondos()
  }, [])

  useEffect(() => {
    if (condoId) {
      setSelectedCondoId(condoId)
      loadCommonAreas(condoId)
      loadUnits(condoId)
    } else {
      setCommonAreas([])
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

  const loadCommonAreas = async (condoId: number) => {
    try {
      const response = await unitService.getCommonAreas({ page: 1, size: 1000, condo_id: condoId })
      setCommonAreas(response.items)
    } catch (error) {
      console.error('Erro ao carregar áreas comuns:', error)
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

  const onSubmit = async (data: ReservationCreate & { condo_id: number }) => {
    try {
      const { condo_id, ...reservationData } = data
      await unitService.createReservation(reservationData as ReservationCreate)
      navigate('/reservas')
    } catch (error: any) {
      console.error('Erro ao criar reserva:', error)
      alert(error?.response?.data?.detail || 'Erro ao criar reserva')
    }
  }

  const condoOptions = condos.map((condo) => ({
    value: condo.id,
    label: condo.name,
  }))

  const commonAreaOptions = commonAreas.map((area) => ({
    value: area.id,
    label: area.name,
  }))

  const unitOptions = units.map((unit) => ({
    value: unit.id,
    label: `${unit.block || ''} - ${unit.number}`.trim(),
  }))

  return (
    <Container maxWidth="md">
      <Typography variant="h4" component="h1" gutterBottom>
        Nova Reserva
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

          <Controller
            name="common_area_id"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                label="Área"
                options={[
                  { value: '', label: selectedCondoId ? 'Selecione uma área' : 'Selecione primeiro o condomínio' },
                  ...commonAreaOptions,
                ]}
                value={field.value || ''}
                onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value as string) : null)}
                error={!!errors.common_area_id}
                helperText={errors.common_area_id?.message}
                disabled={!selectedCondoId}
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
                label="Unidade"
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

          <Input
            {...register('reservation_date')}
            label="Data"
            type="date"
            InputLabelProps={{ shrink: true }}
            error={!!errors.reservation_date}
            helperText={errors.reservation_date?.message}
            margin="normal"
            required
          />

          <Box sx={{ display: 'flex', gap: 2 }}>
            <Input
              {...register('start_time')}
              label="Hora de Início"
              type="time"
              InputLabelProps={{ shrink: true }}
              error={!!errors.start_time}
              helperText={errors.start_time?.message}
              margin="normal"
              required
              fullWidth
            />
            <Input
              {...register('end_time')}
              label="Hora de Fim"
              type="time"
              InputLabelProps={{ shrink: true }}
              error={!!errors.end_time}
              helperText={errors.end_time?.message}
              margin="normal"
              required
              fullWidth
            />
          </Box>

          <Input {...register('notes')} label="Observações" margin="normal" multiline rows={3} />

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button type="submit" variant="contained">
              Criar
            </Button>
            <Button variant="outlined" onClick={() => navigate('/reservas')}>
              Cancelar
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  )
}

export default ReservaCreate
