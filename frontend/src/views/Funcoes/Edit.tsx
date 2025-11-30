import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Container, Typography, Box, Paper, Divider, Chip, Grid, FormControlLabel, Checkbox } from '@mui/material'
import { useForm, Controller } from 'react-hook-form'
import { Input } from '../../components/common/Input'
import { Button } from '../../components/common/Button'
import { loginService } from '../../services/api/loginService'
import { RoleUpdate } from '../../models/role'
import { PermissionResponse } from '../../models/permission'

interface RoleEditForm extends RoleUpdate {
  permission_ids?: number[]
}

const FuncaoEdit: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [permissions, setPermissions] = useState<PermissionResponse[]>([])
  const [selectedPermissions, setSelectedPermissions] = useState<number[]>([])

  const { register, handleSubmit, control, setValue, watch } = useForm<RoleEditForm>()

  const selectedPermissionIds = watch('permission_ids') || []

  useEffect(() => {
    if (id) {
      loadRole()
    }
    loadPermissions()
  }, [id])

  useEffect(() => {
    if (selectedPermissionIds) {
      setSelectedPermissions(selectedPermissionIds)
    }
  }, [selectedPermissionIds])

  const loadRole = async () => {
    try {
      const role = await loginService.getRole(parseInt(id!))
      setValue('name', role.name)
      setValue('description', role.description || '')
      if (role.permissions) {
        setValue('permission_ids', role.permissions.map((p) => p.id))
      }
    } catch (error) {
      console.error('Erro ao carregar função:', error)
    }
  }

  const loadPermissions = async () => {
    try {
      const response = await loginService.getPermissions({ page: 1, size: 1000 })
      setPermissions(response.items)
    } catch (error) {
      console.error('Erro ao carregar permissões:', error)
    }
  }

  const onSubmit = async (data: RoleEditForm) => {
    try {
      await loginService.updateRole(parseInt(id!), data)
      navigate('/funcoes')
    } catch (error) {
      console.error('Erro ao atualizar função:', error)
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

  const selectedPerms = permissions.filter((p) => selectedPermissions.includes(p.id))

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
        Editar Função
      </Typography>
      <Paper sx={{ p: 3, overflow: 'visible', position: 'relative' }}>
        <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ overflow: 'visible' }}>
          <Input {...register('name')} label="Nome da Função" margin="normal" />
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
              Salvar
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

export default FuncaoEdit



