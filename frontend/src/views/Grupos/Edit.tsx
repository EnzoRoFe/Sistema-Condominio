import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Container, Typography, Box, Paper, Divider, Chip, Grid } from '@mui/material'
import { useForm, Controller } from 'react-hook-form'
import { Input } from '../../components/common/Input'
import { Button } from '../../components/common/Button'
import { MultiSelect } from '../../components/common/MultiSelect'
import { loginService } from '../../services/api/loginService'
import { GroupUpdate } from '../../models/group'
import { RoleResponse } from '../../models/role'
import { PermissionResponse } from '../../models/permission'

interface GroupEditForm extends GroupUpdate {
  role_ids?: number[]
}

const GrupoEdit: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [roles, setRoles] = useState<RoleResponse[]>([])
  const [permissions, setPermissions] = useState<PermissionResponse[]>([])
  const [selectedRoles, setSelectedRoles] = useState<number[]>([])
  const [rolePermissions, setRolePermissions] = useState<Record<number, PermissionResponse[]>>({})

  const { register, handleSubmit, control, setValue, watch, formState: { errors } } = useForm<GroupEditForm>()

  const selectedRoleIds = watch('role_ids') || []

  useEffect(() => {
    if (id) {
      loadGroup()
    }
    loadRoles()
    loadPermissions()
  }, [id])

  useEffect(() => {
    if (selectedRoleIds && selectedRoleIds.length > 0) {
      loadRolePermissions(selectedRoleIds)
      setSelectedRoles(selectedRoleIds)
    } else {
      setSelectedRoles([])
      setRolePermissions({})
    }
  }, [selectedRoleIds])

  const loadGroup = async () => {
    try {
      const group = await loginService.getGroupWithDetails(parseInt(id!))
      setValue('name', group.name)
      setValue('description', group.description || '')
      if (group.roles) {
        setValue('role_ids', group.roles.map((r) => r.id))
      }
    } catch (error) {
      console.error('Erro ao carregar grupo:', error)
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

  const loadRolePermissions = async (roleIds: number[]) => {
    try {
      const permissionsMap: Record<number, PermissionResponse[]> = {}
      for (const roleId of roleIds) {
        permissionsMap[roleId] = permissions
      }
      setRolePermissions(permissionsMap)
    } catch (error) {
      console.error('Erro ao carregar permissões das funções:', error)
    }
  }

  const onSubmit = async (data: GroupEditForm) => {
    try {
      await loginService.updateGroup(parseInt(id!), data)
      navigate('/grupos')
    } catch (error) {
      console.error('Erro ao atualizar grupo:', error)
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

  return (
    <Container maxWidth="md" sx={{ overflow: 'visible' }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Editar Grupo
      </Typography>
      <Paper sx={{ p: 3, overflow: 'visible', position: 'relative' }}>
        <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ overflow: 'visible' }}>
          <Input {...register('name')} label="Nome" margin="normal" />
          <Input {...register('description')} label="Descrição" margin="normal" multiline rows={3} />

          <Divider sx={{ my: 3 }} />

          <Typography variant="h6" gutterBottom>
            Funções Permitidas
          </Typography>

          <Controller
            name="role_ids"
            control={control}
            render={({ field }) => (
              <MultiSelect
                {...field}
                label="Lista de Funções Permitidas"
                options={roles.map((role) => ({ value: role.id, label: role.name }))}
                helperText="Selecione as funções que este grupo terá"
                value={field.value || []}
                onChange={(value) => field.onChange(value)}
              />
            )}
          />

          {selectedRoles.length > 0 && (
            <Box sx={{ mt: 3 }}>
              <Typography variant="h6" gutterBottom>
                Ações Permitidas por Função
              </Typography>
              {selectedRoles.map((roleId) => {
                const role = roles.find((r) => r.id === roleId)
                if (!role) return null

                const rolePerms = rolePermissions[roleId] || []
                const groupedPerms = groupPermissionsByResource(rolePerms)

                return (
                  <Box key={roleId} sx={{ mb: 3, p: 2, border: '1px solid #e0e0e0', borderRadius: 1 }}>
                    <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                      {role.name}
                    </Typography>
                    {Object.keys(groupedPerms).length > 0 ? (
                      <Grid container spacing={2}>
                        {Object.entries(groupedPerms).map(([resource, perms]) => (
                          <Grid item xs={12} sm={6} key={resource}>
                            <Typography variant="body2" fontWeight="medium" gutterBottom>
                              {resource}:
                            </Typography>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                              {perms.map((perm) => (
                                <Chip
                                  key={perm.id}
                                  label={getActionLabel(perm.action)}
                                  size="small"
                                  color="primary"
                                  variant="outlined"
                                />
                              ))}
                            </Box>
                          </Grid>
                        ))}
                      </Grid>
                    ) : (
                      <Typography variant="body2" color="text.secondary">
                        Nenhuma permissão específica encontrada para esta função.
                      </Typography>
                    )}
                  </Box>
                )
              })}
            </Box>
          )}

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button type="submit" variant="contained">
              Salvar
            </Button>
            <Button variant="outlined" onClick={() => navigate('/grupos')}>
              Cancelar
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  )
}

export default GrupoEdit



