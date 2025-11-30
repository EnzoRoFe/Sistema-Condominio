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
import { CondoResponse } from '../../models/condo'

const schema = yup.object({
  condo_id: yup.number().required('Condomínio é obrigatório'),
  title: yup.string().required('Título é obrigatório'),
  category: yup.string().required('Tipo é obrigatório'),
})

const DocumentoUpload: React.FC = () => {
  const navigate = useNavigate()
  const [file, setFile] = useState<File | null>(null)
  const [condos, setCondos] = useState<CondoResponse[]>([])

  const { register, handleSubmit, control, formState: { errors } } = useForm({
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

  const onSubmit = async (data: any) => {
    if (!file) {
      alert('Por favor, selecione um arquivo')
      return
    }
    
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('title', data.title)
      formData.append('condo_id', String(data.condo_id))
      formData.append('category', data.category)
      if (data.description) formData.append('description', data.description)
      formData.append('is_public', String(data.is_public || false))
      
      await condoService.uploadDocument(formData)
      navigate('/documentos')
    } catch (error: any) {
      console.error('Erro ao fazer upload:', error)
      alert(error?.response?.data?.detail || 'Erro ao fazer upload do documento')
    }
  }

  const condoOptions = condos.map((condo) => ({
    value: condo.id,
    label: condo.name,
  }))

  const categoryOptions = [
    { value: 'ata', label: 'Ata' },
    { value: 'regulamento', label: 'Regulamento' },
    { value: 'contrato', label: 'Contrato' },
    { value: 'nota_fiscal', label: 'Nota Fiscal' },
    { value: 'recibo', label: 'Recibo' },
    { value: 'outro', label: 'Outro' },
  ]

  return (
    <Container maxWidth="md">
      <Typography variant="h4" component="h1" gutterBottom>
        Upload de Documento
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
                margin="normal"
              />
            )}
          />

          <Controller
            name="category"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                label="Tipo"
                options={[{ value: '', label: 'Selecione um tipo' }, ...categoryOptions]}
                value={field.value || ''}
                onChange={(e) => field.onChange(e.target.value)}
                error={!!errors.category}
                helperText={errors.category?.message}
                required
                margin="normal"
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
            {...register('description')}
            label="Descrição"
            margin="normal"
            multiline
            rows={3}
          />

          <Box sx={{ mt: 2, mb: 2 }}>
            <Input
              type="file"
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFile(e.target.files?.[0] || null)}
              label="Upload"
              InputLabelProps={{ shrink: true }}
            />
            {file && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Arquivo selecionado: {file.name} ({(file.size / 1024).toFixed(2)} KB)
              </Typography>
            )}
          </Box>

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button type="submit" variant="contained">
              Upload
            </Button>
            <Button variant="outlined" onClick={() => navigate('/documentos')}>
              Cancelar
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  )
}

export default DocumentoUpload
