import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Container, Paper, Typography, Box, Alert } from '@mui/material'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { Input } from '../../components/common/Input'
import { Button } from '../../components/common/Button'
import { authService } from '../../services/api/authService'
import { tokenStorage } from '../../services/storage/tokenStorage'
import { useAppDispatch } from '../../store/hooks'
import { setAuth } from '../../store/slices/authSlice'

const schema = yup.object({
  username: yup
    .string()
    .required('Usuário é obrigatório')
    .trim(),
  password: yup
    .string()
    .required('Senha é obrigatória'),
})

interface LoginFormData {
  username: string
  password: string
}

const Login: React.FC = () => {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const dispatch = useAppDispatch()

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: yupResolver(schema),
    mode: 'onSubmit',
    defaultValues: {
      username: '',
      password: '',
    },
  })

  const onSubmit = async (data: LoginFormData) => {
    setError(null)
    setLoading(true)
    try {
      const response = await authService.login(data)
      tokenStorage.setToken(response.token)
      dispatch(setAuth({
        user: response.user,
        permissions: response.permissions,
        token: response.token,
      }))
      navigate('/dashboard')
    } catch (err) {
      const error = err as { response?: { status?: number; data?: { detail?: string } } }
      
      // Validação básica com mensagens específicas
      if (error.response?.status === 401) {
        const detail = error.response?.data?.detail || ''
        if (detail.toLowerCase().includes('password') || detail.toLowerCase().includes('senha')) {
          setError('Senha incorreta')
        } else if (detail.toLowerCase().includes('user') || detail.toLowerCase().includes('usuário')) {
          setError('Usuário não encontrado')
        } else {
          setError('Usuário ou senha incorretos')
        }
      } else if (error.response?.status === 404) {
        setError('Usuário não encontrado')
      } else {
        setError(error.response?.data?.detail || 'Erro ao fazer login. Verifique suas credenciais.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          marginTop: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Paper sx={{ p: 4, width: '100%' }}>
          <Typography component="h1" variant="h5" align="center" gutterBottom>
            Login
          </Typography>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ mt: 1 }}>
            <Controller
              name="username"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  label="Usuário (email ou username)"
                  error={!!errors.username}
                  helperText={errors.username?.message}
                  margin="normal"
                  autoComplete="username"
                  autoFocus
                  required
                />
              )}
            />
            <Controller
              name="password"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  label="Senha"
                  type="password"
                  error={!!errors.password}
                  helperText={errors.password?.message}
                  margin="normal"
                  autoComplete="current-password"
                  required
                />
              )}
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2 }}
              disabled={loading}
            >
              {loading ? 'Entrando...' : 'Entrar'}
            </Button>
          </Box>
        </Paper>
      </Box>
    </Container>
  )
}

export default Login

