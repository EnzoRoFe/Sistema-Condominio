import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Container, Typography, Box, Paper, Divider, Chip, Grid, FormControlLabel, Checkbox } from '@mui/material'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { Input } from '../../components/common/Input'
import { Button } from '../../components/common/Button'
import { MultiSelect } from '../../components/common/MultiSelect'
import { loginService } from '../../services/api/loginService'
import { RoleCreate } from '../../models/role'
import { PermissionResponse } from '../../models/permission'

const schema = yup.object({
  name: yup.string().required('Nome é obrigatório'),
})

interface RoleCreateForm extends RoleCreate {
  permission_ids?: number[]
}

const FuncaoCreate: React.FC = () => {
  const navigate = useNavigate()
  const [permissions, setPermissions] = useState<PermissionResponse[]>([])
  const [selectedPermissions, setSelectedPermissions] = useState<number[]>([])

  const { register, handleSubmit, control, watch, formState: { errors } } = useForm<RoleCreateForm>({
    resolver: yupResolver(schema),
  })

  const selectedPermissionIds = watch('permission_ids') || []

  useEffect(() => {
    loadPermissions()
  }, [])

  useEffect(() => {
    if (selectedPermissionIds) {
      setSelectedPermissions(selectedPermissionIds)
    }
  }, [selectedPermissionIds])

  const loadPermissions = async () => {
    try {
      const response = await loginService.getPermissions({ page: 1, size: 1000 })
      setPermissions(response.items)
    } catch (error) {
      console.error('Erro ao carregar permissões:', error)
    }
  }

  const onSubmit = async (data: RoleCreateForm) => {
    try {
      await loginService.createRole(data)
      navigate('/funcoes')
    } catch (error) {
      console.error('Erro ao criar função:', error)
    }
  }

  const getActionLabel = (action: string) => {
    const actionMap: Record<string, string> = {
      'create': 'Criar',
      'read': 'Visualizar',
      'update': 'Editar',
      'delete': 'Excluir',
      'view': 'Visualizar',
    }
    return actionMap[action.toLowerCase()] || action
  }

  const groupPermissionsByResource = (perms: PermissionResponse[]) => {
    const grouped: Record<string, PermissionResponse[]> = {}
    perms.forEach((perm) => {
      if (!grouped[perm.resource]) {
        grouped[perm.resource] = []
      }
      grouped[perm.resource].push(perm)
    })
    return grouped
  }

  const selectedPerms = permissions.filter((p) => selectedPermissions.includes(p.id))
  const groupedPerms = groupPermissionsByResource(selectedPerms)

  const getUniqueResources = () => {
    const resources = new Set(permissions.map((p) => p.resource))
    return Array.from(resources)
  }

  const getPermissionsForResource = (resource: string) => {
    return permissions.filter((p) => p.resource === resource)
  }

  return (
    <Container maxWidth="md" sx={{ overflow: 'visible' }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Criar Função
      </Typography>
      <Paper sx={{ p: 3, overflow: 'visible', position: 'relative' }}>
        <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ overflow: 'visible' }}>
          <Input
            {...register('name')}
            label="Nome da Função"
            error={!!errors.name}
            helperText={errors.name?.message}
            margin="normal"
            required
          />

          <Input {...register('description')} label="Descrição" margin="normal" multiline rows={3} />

          <Divider sx={{ my: 3 }} />

          <Typography variant="h6" gutterBottom>
            Tela Vinculada e Ações
          </Typography>

          <Box sx={{ mb: 3 }}>
            {getUniqueResources().map((resource) => {
              const resourcePerms = getPermissionsForResource(resource)
              const actions = ['read', 'create', 'update', 'delete']
              const actionLabels: Record<string, string> = {
                read: 'Visualizar',
                create: 'Criar',
                update: 'Editar',
                delete: 'Excluir',
              }

              return (
                <Box key={resource} sx={{ mb: 3, p: 2, border: '1px solid #e0e0e0', borderRadius: 1 }}>
                  <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                    {resource}
                  </Typography>
                  <Grid container spacing={2}>
                    {actions.map((action) => {
                      const perm = resourcePerms.find((p) => p.action === action)
                      if (!perm) return null

                      return (
                        <Grid item xs={12} sm={6} md={3} key={perm.id}>
                          <Controller
                            name="permission_ids"
                            control={control}
                            render={({ field }) => (
                              <FormControlLabel
                                control={
                                  <Checkbox
                                    checked={(field.value || []).includes(perm.id)}
                                    onChange={(e) => {
                                      const current = field.value || []
                                      if (e.target.checked) {
                                        field.onChange([...current, perm.id])
                                      } else {
                                        field.onChange(current.filter((id) => id !== perm.id))
                                      }
                                    }}
                                  />
                                }
                                label={actionLabels[action] || action}
                              />
                            )}
                          />
                        </Grid>
                      )
                    })}
                  </Grid>
                </Box>
              )
            })}
          </Box>

          {selectedPermissions.length > 0 && (
            <Box sx={{ mt: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Ações Selecionadas
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {selectedPerms.map((perm) => (
                  <Chip
                    key={perm.id}
                    label={`${perm.resource}: ${getActionLabel(perm.action)}`}
                    size="small"
                    color="primary"
                    variant="outlined"
                  />
                ))}
              </Box>
            </Box>
          )}

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button type="submit" variant="contained">
              Criar
            </Button>
            <Button variant="outlined" onClick={() => navigate('/funcoes')}>
              Cancelar
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  )
}

export default FuncaoCreate
