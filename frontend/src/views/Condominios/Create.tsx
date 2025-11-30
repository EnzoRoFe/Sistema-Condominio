import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Container, Typography, Box, Paper, Divider, FormControlLabel, Switch } from '@mui/material'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { Input } from '../../components/common/Input'
import { Select } from '../../components/common/Select'
import { Button } from '../../components/common/Button'
import { condoService } from '../../services/api/condoService'
import { loginService } from '../../services/api/loginService'
import { CondoCreate } from '../../models/condo'
import { UserResponse } from '../../models/user'

const schema = yup.object({
  name: yup.string().required('Nome é obrigatório'),
  address: yup.string().required('Endereço é obrigatório'),
  city: yup.string().required('Cidade é obrigatória'),
  state: yup.string().required('Estado é obrigatório').length(2, 'Estado deve ter 2 caracteres'),
  email_config: yup.object().when('$hasEmailConfig', {
    is: true,
    then: (schema) => schema.shape({
      email: yup.string().email('E-mail inválido').required('E-mail é obrigatório'),
      email_password: yup.string().required('Senha de e-mail é obrigatória'),
      smtp_server: yup.string().required('SMTP Host é obrigatório'),
      smtp_port: yup.number().required('SMTP Porta é obrigatória').min(1).max(65535),
      from_name: yup.string(),
    }),
  }),
})

const CondominioCreate: React.FC = () => {
  const navigate = useNavigate()
  const [users, setUsers] = useState<UserResponse[]>([])
  const [hasEmailConfig, setHasEmailConfig] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<CondoCreate>({
    resolver: yupResolver(schema),
    context: { hasEmailConfig },
  })

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = async () => {
    try {
      const response = await loginService.getUsers({ page: 1, size: 1000 })
      setUsers(response.items)
    } catch (error) {
      console.error('Erro ao carregar usuários:', error)
    }
  }

  const onSubmit = async (data: CondoCreate) => {
    try {
      const condoData = { ...data }
      
      // Se não tiver email config, remove do payload
      if (!hasEmailConfig) {
        delete condoData.email_config
      }

      const createdCondo = await condoService.createCondo(condoData)

      // Se tiver email config, cria separadamente
      if (hasEmailConfig && data.email_config) {
        await condoService.createEmailConfig(createdCondo.id, data.email_config)
      }

      navigate('/condominios')
    } catch (error) {
      console.error('Erro ao criar condomínio:', error)
    }
  }

  const userOptions = users.map((user) => ({
    value: user.id,
    label: `${user.full_name} (${user.username})`,
  }))

  return (
    <Container maxWidth="md">
      <Typography variant="h4" component="h1" gutterBottom>
        Criar Condomínio
      </Typography>
      <Paper sx={{ p: 3 }}>
        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
          <Typography variant="h6" gutterBottom>
            Dados Básicos
          </Typography>
          
          <Input
            {...register('name')}
            label="Nome do Condomínio"
            error={!!errors.name}
            helperText={errors.name?.message}
            margin="normal"
            required
          />
          <Input
            {...register('cnpj')}
            label="CNPJ"
            error={!!errors.cnpj}
            helperText={errors.cnpj?.message}
            margin="normal"
          />
          <Input
            {...register('address')}
            label="Endereço"
            error={!!errors.address}
            helperText={errors.address?.message}
            margin="normal"
            multiline
            rows={2}
            required
          />
          <Input
            {...register('address_number')}
            label="Número"
            error={!!errors.address_number}
            helperText={errors.address_number?.message}
            margin="normal"
          />
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Input
              {...register('city')}
              label="Cidade"
              error={!!errors.city}
              helperText={errors.city?.message}
              margin="normal"
              required
              sx={{ flex: 1 }}
            />
            <Input
              {...register('state')}
              label="Estado (UF)"
              error={!!errors.state}
              helperText={errors.state?.message}
              margin="normal"
              required
              sx={{ width: 120 }}
            />
          </Box>
          <Input
            {...register('zip_code')}
            label="CEP"
            error={!!errors.zip_code}
            helperText={errors.zip_code?.message}
            margin="normal"
          />
          <Input
            {...register('phone')}
            label="Telefone / Contato"
            error={!!errors.phone}
            helperText={errors.phone?.message}
            margin="normal"
          />
          <Input
            {...register('email')}
            label="E-mail do Condomínio"
            type="email"
            error={!!errors.email}
            helperText={errors.email?.message}
            margin="normal"
          />

          <Divider sx={{ my: 3 }} />

          <Typography variant="h6" gutterBottom>
            Síndico Responsável
          </Typography>
          <Controller
            name="syndicate_id"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                label="Síndico Responsável"
                options={[{ value: '', label: 'Selecione um síndico' }, ...userOptions]}
                value={field.value || ''}
                onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value as string) : null)}
              />
            )}
          />

          <Divider sx={{ my: 3 }} />

          <Typography variant="h6" gutterBottom>
            Configurações de E-mail do Condomínio
          </Typography>
          <FormControlLabel
            control={
              <Switch
                checked={hasEmailConfig}
                onChange={(e) => setHasEmailConfig(e.target.checked)}
              />
            }
            label="Configurar e-mail do condomínio"
          />

          {hasEmailConfig && (
            <Box sx={{ mt: 2 }}>
              <Input
                {...register('email_config.email')}
                label="Usuário de E-mail"
                type="email"
                error={!!errors.email_config?.email}
                helperText={errors.email_config?.email?.message}
                margin="normal"
                required
              />
              <Input
                {...register('email_config.email_password')}
                label="Senha de E-mail"
                type="password"
                error={!!errors.email_config?.email_password}
                helperText={errors.email_config?.email_password?.message}
                margin="normal"
                required
              />
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Input
                  {...register('email_config.smtp_server')}
                  label="SMTP Host"
                  error={!!errors.email_config?.smtp_server}
                  helperText={errors.email_config?.smtp_server?.message}
                  margin="normal"
                  required
                  sx={{ flex: 2 }}
                />
                <Input
                  {...register('email_config.smtp_port', { valueAsNumber: true })}
                  label="SMTP Porta"
                  type="number"
                  error={!!errors.email_config?.smtp_port}
                  helperText={errors.email_config?.smtp_port?.message}
                  margin="normal"
                  required
                  sx={{ flex: 1 }}
                />
              </Box>
              <Input
                {...register('email_config.from_name')}
                label="Remetente Padrão"
                error={!!errors.email_config?.from_name}
                helperText={errors.email_config?.from_name?.message}
                margin="normal"
              />
              <Controller
                name="email_config.use_tls"
                control={control}
                defaultValue={true}
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Switch
                        checked={field.value}
                        onChange={field.onChange}
                      />
                    }
                    label="SSL/TLS"
                  />
                )}
              />
            </Box>
          )}

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button type="submit" variant="contained">
              Criar
            </Button>
            <Button variant="outlined" onClick={() => navigate('/condominios')}>
              Cancelar
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  )
}

export default CondominioCreate
