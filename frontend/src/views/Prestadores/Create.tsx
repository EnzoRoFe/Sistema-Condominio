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
import { ProviderCreate } from '../../models/provider'
import { CondoResponse } from '../../models/condo'

const schema = yup.object({
  condo_id: yup.number().required('Condomínio é obrigatório'),
  name: yup.string().required('Nome completo / Razão Social é obrigatório'),
  service_type: yup.string().required('Área de atuação é obrigatória'),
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

const PrestadorCreate: React.FC = () => {
  const navigate = useNavigate()
  const [condos, setCondos] = useState<CondoResponse[]>([])

  const { register, handleSubmit, control, formState: { errors } } = useForm<ProviderCreate>({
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

  const onSubmit = async (data: ProviderCreate) => {
    try {
      await unitService.createProvider(data)
      navigate('/prestadores')
    } catch (error: any) {
      console.error('Erro ao criar prestador:', error)
      alert(error?.response?.data?.detail || 'Erro ao criar prestador')
    }
  }

  const condoOptions = condos.map((condo) => ({
    value: condo.id,
    label: condo.name,
  }))

  return (
    <Container maxWidth="md">
      <Typography variant="h4" component="h1" gutterBottom>
        Novo Prestador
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
            label="Nome completo / Razão Social"
            error={!!errors.name}
            helperText={errors.name?.message}
            margin="normal"
            required
          />

          <Input
            {...register('cnpj_cpf')}
            label="CPF/CNPJ"
            margin="normal"
          />

          <Input
            {...register('phone')}
            label="Telefone"
            margin="normal"
          />

          <Controller
            name="service_type"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                label="Área de Atuação"
                options={[{ value: '', label: 'Selecione uma área' }, ...serviceTypeOptions]}
                value={field.value || ''}
                onChange={(e) => field.onChange(e.target.value)}
                error={!!errors.service_type}
                helperText={errors.service_type?.message}
                required
              />
            )}
          />

          <Input
            {...register('contact_name')}
            label="Nome do Contato"
            margin="normal"
          />

          <Input
            {...register('email')}
            label="Email"
            type="email"
            margin="normal"
          />

          <Input
            {...register('address')}
            label="Endereço"
            margin="normal"
            multiline
            rows={2}
          />

          <Box sx={{ mt: 2, mb: 2 }}>
            <Typography variant="body2" color="text.secondary">
              Upload de documentos será implementado em uma versão futura.
            </Typography>
          </Box>

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button type="submit" variant="contained">
              Criar
            </Button>
            <Button variant="outlined" onClick={() => navigate('/prestadores')}>
              Cancelar
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  )
}

export default PrestadorCreate
