import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Container, Typography, Box, Paper, Divider, FormControlLabel, Switch } from '@mui/material'
import { useForm, Controller } from 'react-hook-form'
import { Input } from '../../components/common/Input'
import { Select } from '../../components/common/Select'
import { Button } from '../../components/common/Button'
import { condoService } from '../../services/api/condoService'
import { loginService } from '../../services/api/loginService'
import { CondoUpdate, EmailConfigResponse } from '../../models/condo'
import { UserResponse } from '../../models/user'

const CondominioEdit: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [users, setUsers] = useState<UserResponse[]>([])
  const [emailConfig, setEmailConfig] = useState<EmailConfigResponse | null>(null)
  const [hasEmailConfig, setHasEmailConfig] = useState(false)
  
  const { register, handleSubmit, control, setValue, formState: { errors } } = useForm<CondoUpdate & { email_config?: any }>()

  useEffect(() => {
    if (id) {
      loadCondo()
      loadEmailConfig()
    }
    loadUsers()
  }, [id])

  const loadCondo = async () => {
    try {
      const condo = await condoService.getCondo(parseInt(id!))
      Object.keys(condo).forEach((key) => {
        if (key !== 'email_config') {
          setValue(key as keyof CondoUpdate, condo[key as keyof typeof condo])
        }
      })
    } catch (error) {
      console.error('Erro ao carregar condomínio:', error)
    }
  }

  const loadEmailConfig = async () => {
    try {
      const config = await condoService.getEmailConfig(parseInt(id!))
      setEmailConfig(config)
      setHasEmailConfig(true)
      setValue('email_config.email', config.email)
      setValue('email_config.smtp_server', config.smtp_server)
      setValue('email_config.smtp_port', config.smtp_port)
      setValue('email_config.use_tls', config.use_tls)
      setValue('email_config.from_name', config.from_name || '')
    } catch (error) {
      // Config não existe ainda
      setHasEmailConfig(false)
    }
  }

  const loadUsers = async () => {
    try {
      const response = await loginService.getUsers({ page: 1, size: 1000 })
      setUsers(response.items)
    } catch (error) {
      console.error('Erro ao carregar usuários:', error)
    }
  }

  const onSubmit = async (data: CondoUpdate & { email_config?: any }) => {
    try {
      const condoData = { ...data }
      delete condoData.email_config

      await condoService.updateCondo(parseInt(id!), condoData)

      // Atualiza ou cria email config
      if (hasEmailConfig && data.email_config) {
        if (emailConfig) {
          await condoService.updateEmailConfig(parseInt(id!), data.email_config)
        } else {
          await condoService.createEmailConfig(parseInt(id!), data.email_config)
        }
      }

      navigate('/condominios')
    } catch (error) {
      console.error('Erro ao atualizar condomínio:', error)
    }
  }

  const userOptions = users.map((user) => ({
    value: user.id,
    label: `${user.full_name} (${user.username})`,
  }))

  return (
    <Container maxWidth="md">
      <Typography variant="h4" component="h1" gutterBottom>
        Editar Condomínio
      </Typography>
      <Paper sx={{ p: 3 }}>
        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
          <Typography variant="h6" gutterBottom>
            Dados Básicos
          </Typography>
          
          <Input {...register('name')} label="Nome do Condomínio" margin="normal" />
          <Input {...register('cnpj')} label="CNPJ" margin="normal" />
          <Input {...register('address')} label="Endereço" margin="normal" multiline rows={2} />
          <Input {...register('address_number')} label="Número" margin="normal" />
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Input {...register('city')} label="Cidade" margin="normal" sx={{ flex: 1 }} />
            <Input {...register('state')} label="Estado (UF)" margin="normal" sx={{ width: 120 }} />
          </Box>
          <Input {...register('zip_code')} label="CEP" margin="normal" />
          <Input {...register('phone')} label="Telefone / Contato" margin="normal" />
          <Input {...register('email')} label="E-mail do Condomínio" type="email" margin="normal" />
          <FormControlLabel
            control={
              <Switch
                {...register('is_active')}
              />
            }
            label="Ativo"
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
                margin="normal"
              />
              <Input
                {...register('email_config.email_password')}
                label="Senha de E-mail"
                type="password"
                margin="normal"
              />
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Input
                  {...register('email_config.smtp_server')}
                  label="SMTP Host"
                  margin="normal"
                  sx={{ flex: 2 }}
                />
                <Input
                  {...register('email_config.smtp_port', { valueAsNumber: true })}
                  label="SMTP Porta"
                  type="number"
                  margin="normal"
                  sx={{ flex: 1 }}
                />
              </Box>
              <Input
                {...register('email_config.from_name')}
                label="Remetente Padrão"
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
              Salvar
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

export default CondominioEdit
