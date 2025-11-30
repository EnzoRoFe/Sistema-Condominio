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
import { AnnouncementCreate } from '../../models/announcement'
import { CondoResponse } from '../../models/condo'

const schema = yup.object({
  condo_id: yup.number().required('Condomínio é obrigatório'),
  title: yup.string().required('Título é obrigatório'),
  content: yup.string().required('Corpo é obrigatório'),
})

const AvisoCreate: React.FC = () => {
  const navigate = useNavigate()
  const [condos, setCondos] = useState<CondoResponse[]>([])
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const { register, handleSubmit, control, formState: { errors } } = useForm<AnnouncementCreate>({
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

  const onSubmit = async (data: AnnouncementCreate) => {
    try {
      // Por enquanto, o upload será implementado separadamente
      // O backend precisa de um endpoint para upload de arquivo
      await condoService.createAnnouncement(data)
      navigate('/avisos')
    } catch (error: any) {
      console.error('Erro ao criar aviso:', error)
      alert(error?.response?.data?.detail || 'Erro ao criar aviso')
    }
  }

  const condoOptions = condos.map((condo) => ({
    value: condo.id,
    label: condo.name,
  }))

  const priorityOptions = [
    { value: 'low', label: 'Baixa' },
    { value: 'medium', label: 'Média' },
    { value: 'high', label: 'Alta' },
  ]

  const targetAudienceOptions = [
    { value: 'all', label: 'Todos' },
    { value: 'owners', label: 'Proprietários' },
    { value: 'residents', label: 'Moradores' },
  ]

  return (
    <Container maxWidth="md">
      <Typography variant="h4" component="h1" gutterBottom>
        Novo Aviso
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
            label="Título"
            error={!!errors.title}
            helperText={errors.title?.message}
            margin="normal"
            required
          />

          <Input
            {...register('content')}
            label="Corpo"
            error={!!errors.content}
            helperText={errors.content?.message}
            margin="normal"
            multiline
            rows={8}
            required
          />

          <Controller
            name="priority"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                label="Prioridade"
                options={priorityOptions}
                value={field.value || 'medium'}
                onChange={(e) => field.onChange(e.target.value)}
                margin="normal"
              />
            )}
          />

          <Controller
            name="target_audience"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                label="Público-alvo"
                options={targetAudienceOptions}
                value={field.value || 'all'}
                onChange={(e) => field.onChange(e.target.value)}
                margin="normal"
              />
            )}
          />

          <Input
            {...register('expiry_date')}
            label="Data de expiração (opcional)"
            type="date"
            InputLabelProps={{ shrink: true }}
            margin="normal"
          />

          <Box sx={{ mt: 2, mb: 2 }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Upload (opcional)
            </Typography>
            <Input
              type="file"
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                if (e.target.files && e.target.files[0]) {
                  setSelectedFile(e.target.files[0])
                }
              }}
              margin="normal"
            />
            {selectedFile && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Arquivo selecionado: {selectedFile.name}
              </Typography>
            )}
            <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
              O upload de arquivo será implementado em uma versão futura.
            </Typography>
          </Box>

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button type="submit" variant="contained">
              Criar
            </Button>
            <Button variant="outlined" onClick={() => navigate('/avisos')}>
              Cancelar
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  )
}

export default AvisoCreate
