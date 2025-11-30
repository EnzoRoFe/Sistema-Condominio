import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Container, Typography, Box, Paper, IconButton, Divider } from '@mui/material'
import { Add, Delete } from '@mui/icons-material'
import { useForm, useFieldArray, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { Input } from '../../../components/common/Input'
import { Select } from '../../../components/common/Select'
import { Button } from '../../../components/common/Button'
import { unitService } from '../../../services/api/unitService'
import { condoService } from '../../../services/api/condoService'
import { ServiceBudgetCreate, ServiceBudgetItemCreate } from '../../../models/serviceBudget'
import { CondoResponse } from '../../../models/condo'
import { ProviderResponse } from '../../../models/provider'

interface ServiceBudgetFormData extends Omit<ServiceBudgetCreate, 'items'> {
  items: ServiceBudgetItemCreate[]
}

const schema = yup.object({
  condo_id: yup.number().required('Condomínio é obrigatório'),
  title: yup.string().required('Tipo de serviço é obrigatório'),
  request_date: yup.string().required('Data é obrigatória'),
  items: yup.array().of(
    yup.object({
      description: yup.string().required('Descrição é obrigatória'),
      quantity: yup.number().required('Quantidade é obrigatória').min(0.01),
      unit_price: yup.number().required('Valor unitário é obrigatório').min(0),
    })
  ).min(1, 'Adicione pelo menos um item'),
})

const serviceTypeOptions = [
  { value: 'limpeza', label: 'Limpeza' },
  { value: 'jardinagem', label: 'Jardinagem' },
  { value: 'manutencao', label: 'Manutenção' },
  { value: 'seguranca', label: 'Segurança' },
  { value: 'piscina', label: 'Piscina' },
  { value: 'eletrica', label: 'Elétrica' },
  { value: 'hidraulica', label: 'Hidráulica' },
  { value: 'pintura', label: 'Pintura' },
  { value: 'outros', label: 'Outros' },
]

const OrcamentoServicoCreate: React.FC = () => {
  const navigate = useNavigate()
  const [condos, setCondos] = useState<CondoResponse[]>([])
  const [providers, setProviders] = useState<ProviderResponse[]>([])
  const [selectedCondoId, setSelectedCondoId] = useState<number | null>(null)

  const { register, handleSubmit, control, watch, formState: { errors } } = useForm<ServiceBudgetFormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      items: [{ description: '', quantity: 1, unit_price: 0 }],
    },
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  })

  const condoId = watch('condo_id')
  const items = watch('items')

  useEffect(() => {
    loadCondos()
  }, [])

  useEffect(() => {
    if (condoId) {
      setSelectedCondoId(condoId)
      loadProviders(condoId)
    } else {
      setProviders([])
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

  const loadProviders = async (condoId: number) => {
    try {
      const response = await unitService.getProviders({ page: 1, size: 1000, condo_id: condoId })
      setProviders(response.items)
    } catch (error) {
      console.error('Erro ao carregar prestadores:', error)
    }
  }

  const totalAmount = items.reduce((sum, item) => {
    const qty = Number(item.quantity) || 0
    const price = Number(item.unit_price) || 0
    return sum + (qty * price)
  }, 0)

  const onSubmit = async (data: ServiceBudgetFormData) => {
    try {
      await unitService.createServiceBudget(data)
      navigate('/orcamentos/servicos')
    } catch (error: any) {
      console.error('Erro ao criar orçamento:', error)
      alert(error?.response?.data?.detail || 'Erro ao criar orçamento')
    }
  }

  const condoOptions = condos.map((condo) => ({
    value: condo.id,
    label: condo.name,
  }))

  const providerOptions = providers.map((provider) => ({
    value: provider.id,
    label: provider.name,
  }))

  return (
    <Container maxWidth="md">
      <Typography variant="h4" component="h1" gutterBottom>
        Novo Orçamento de Serviço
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
            label="Tipo de Serviço"
            error={!!errors.title}
            helperText={errors.title?.message}
            margin="normal"
            required
          />

          <Controller
            name="provider_id"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                label="Prestador"
                options={[
                  { value: '', label: 'Nenhum' },
                  ...(selectedCondoId ? providerOptions : []),
                ]}
                value={field.value || ''}
                onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value as string) : null)}
                disabled={!selectedCondoId}
              />
            )}
          />

          <Input
            {...register('description')}
            label="Descrição"
            margin="normal"
            multiline
            rows={3}
          />

          <Input
            {...register('request_date')}
            label="Data"
            type="date"
            InputLabelProps={{ shrink: true }}
            error={!!errors.request_date}
            helperText={errors.request_date?.message}
            margin="normal"
            required
          />

          <Box sx={{ display: 'flex', gap: 2 }}>
            <Input
              {...register('service_start_date')}
              label="Data de Início do Serviço (opcional)"
              type="date"
              InputLabelProps={{ shrink: true }}
              margin="normal"
              fullWidth
            />
            <Input
              {...register('service_end_date')}
              label="Data de Fim do Serviço (opcional)"
              type="date"
              InputLabelProps={{ shrink: true }}
              margin="normal"
              fullWidth
            />
          </Box>

          <Box sx={{ mt: 2, mb: 2 }}>
            <Typography variant="body2" color="text.secondary">
              Upload de documentos será implementado em uma versão futura.
            </Typography>
          </Box>

          <Divider sx={{ my: 3 }} />

          <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6">Itens do Orçamento</Typography>
            <Button
              type="button"
              variant="outlined"
              size="small"
              startIcon={<Add />}
              onClick={() => append({ description: '', quantity: 1, unit_price: 0 })}
            >
              Adicionar Item
            </Button>
          </Box>

          {fields.map((field, index) => (
            <Box key={field.id} sx={{ mb: 2, p: 2, border: '1px solid #e0e0e0', borderRadius: 1 }}>
              <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
                <Input
                  {...register(`items.${index}.description`)}
                  label="Descrição do Item"
                  margin="normal"
                  required
                  fullWidth
                  error={!!errors.items?.[index]?.description}
                  helperText={errors.items?.[index]?.description?.message}
                />
                <Input
                  {...register(`items.${index}.quantity`, { valueAsNumber: true })}
                  label="Quantidade"
                  type="number"
                  margin="normal"
                  required
                  sx={{ width: 150 }}
                  inputProps={{ min: 0.01, step: 0.01 }}
                  error={!!errors.items?.[index]?.quantity}
                  helperText={errors.items?.[index]?.quantity?.message}
                />
                <Input
                  {...register(`items.${index}.unit_price`, { valueAsNumber: true })}
                  label="Valor Unitário"
                  type="number"
                  margin="normal"
                  required
                  sx={{ width: 150 }}
                  inputProps={{ min: 0, step: 0.01 }}
                  error={!!errors.items?.[index]?.unit_price}
                  helperText={errors.items?.[index]?.unit_price?.message}
                />
                <IconButton
                  color="error"
                  onClick={() => remove(index)}
                  disabled={fields.length === 1}
                  sx={{ mt: 1 }}
                >
                  <Delete />
                </IconButton>
              </Box>
              <Typography variant="body2" sx={{ mt: 1, ml: 2, color: 'text.secondary' }}>
                Subtotal: R$ {((Number(items[index]?.quantity) || 0) * (Number(items[index]?.unit_price) || 0)).toFixed(2)}
              </Typography>
            </Box>
          ))}

          {errors.items && typeof errors.items === 'object' && 'message' in errors.items && (
            <Typography variant="body2" color="error" sx={{ mb: 2 }}>
              {errors.items.message as string}
            </Typography>
          )}

          <Box sx={{ mt: 3, p: 2, bgcolor: 'primary.light', borderRadius: 1 }}>
            <Typography variant="h6" sx={{ color: 'white' }}>
              Valor Total Estimado: R$ {totalAmount.toFixed(2)}
            </Typography>
          </Box>

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button type="submit" variant="contained">
              Criar
            </Button>
            <Button variant="outlined" onClick={() => navigate('/orcamentos/servicos')}>
              Cancelar
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  )
}

export default OrcamentoServicoCreate
