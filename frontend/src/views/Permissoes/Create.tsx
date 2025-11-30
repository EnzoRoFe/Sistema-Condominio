import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Container, Typography, Box, Paper, Divider, FormControlLabel, Checkbox, Grid } from '@mui/material'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { Select } from '../../components/common/Select'
import { Button } from '../../components/common/Button'
import { loginService } from '../../services/api/loginService'
import { GroupResponse } from '../../models/group'
import { RoleResponse } from '../../models/role'
import { PermissionResponse } from '../../models/permission'

const schema = yup.object({
  group_id: yup.number().required('Grupo é obrigatório'),
  role_id: yup.number().required('Função é obrigatório'),
})

interface PermissionCreateForm {
  group_id: number | null
  role_id: number | null
  permission_ids: number[]
}

const PermissaoCreate: React.FC = () => {
  const navigate = useNavigate()
  const [groups, setGroups] = useState<GroupResponse[]>([])
  const [roles, setRoles] = useState<RoleResponse[]>([])
  const [permissions, setPermissions] = useState<PermissionResponse[]>([])
  const [selectedRole, setSelectedRole] = useState<RoleResponse | null>(null)

  const { register, handleSubmit, control, watch, formState: { errors } } = useForm<PermissionCreateForm>({
    resolver: yupResolver(schema),
    defaultValues: {
      group_id: null,
      role_id: null,
      permission_ids: [],
    },
  })

  const selectedGroupId = watch('group_id')
  const selectedRoleId = watch('role_id')
  const selectedPermissionIds = watch('permission_ids') || []

  useEffect(() => {
    loadGroups()
    loadRoles()
    loadPermissions()
  }, [])

  useEffect(() => {
    if (selectedRoleId) {
      const role = roles.find((r) => r.id === selectedRoleId)
      setSelectedRole(role || null)
      // Carrega permissões já associadas à função
      if (role?.permissions) {
        const existingPermissionIds = role.permissions.map((p) => p.id)
        // Não sobrescreve se já houver seleção
        if (selectedPermissionIds.length === 0) {
          // Poderia preencher automaticamente, mas vamos deixar o usuário escolher
        }
      }
    } else {
      setSelectedRole(null)
    }
  }, [selectedRoleId, roles])

  const loadGroups = async () => {
    try {
      const response = await loginService.getGroups({ page: 1, size: 1000 })
      setGroups(response.items)
    } catch (error) {
      console.error('Erro ao carregar grupos:', error)
    }
  }

  const loadRoles = async () => {
    try {
      const response = await loginService.getRoles({ page: 1, size: 1000 })
      setRoles(response.items)
    } catch (error) {
      console.error('Erro ao carregar funções:', error)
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

  const onSubmit = async (data: PermissionCreateForm) => {
    try {
      // Atualiza a função com as permissões selecionadas
      if (data.role_id) {
        await loginService.updateRole(data.role_id, {
          permission_ids: data.permission_ids,
        })
      }
      navigate('/permissoes')
    } catch (error) {
      console.error('Erro ao criar permissão:', error)
    }
  }

  const groupOptions = groups.map((group) => ({
    value: group.id,
    label: group.name,
  }))

  const roleOptions = roles.map((role) => ({
    value: role.id,
    label: role.name,
  }))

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
        Criar Permissão
      </Typography>
      <Paper sx={{ p: 3, overflow: 'visible', position: 'relative' }}>
        <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ overflow: 'visible' }}>
          <Controller
            name="group_id"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                label="Selecionar Grupo"
                options={[{ value: '', label: 'Selecione um grupo' }, ...groupOptions]}
                value={field.value || ''}
                onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value as string) : null)}
                error={!!errors.group_id}
                helperText={errors.group_id?.message}
                required
              />
            )}
          />

          <Controller
            name="role_id"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                label="Selecionar Função"
                options={[{ value: '', label: 'Selecione uma função' }, ...roleOptions]}
                value={field.value || ''}
                onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value as string) : null)}
                error={!!errors.role_id}
                helperText={errors.role_id?.message}
                required
              />
            )}
          />

          <Divider sx={{ my: 3 }} />

          <Typography variant="h6" gutterBottom>
            Selecionar Ações Permitidas
          </Typography>

          {selectedRoleId && (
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
          )}

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button type="submit" variant="contained">
              Criar
            </Button>
            <Button variant="outlined" onClick={() => navigate('/permissoes')}>
              Cancelar
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  )
}

export default PermissaoCreate



