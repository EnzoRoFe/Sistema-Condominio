import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Container, Typography, Box, Paper, Divider, Chip, Grid, FormControlLabel, Checkbox } from '@mui/material'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { Input } from '../../components/common/Input'
import { Button } from '../../components/common/Button'
import { Select } from '../../components/common/Select'
import { MultiSelect } from '../../components/common/MultiSelect'
import { loginService } from '../../services/api/loginService'
import { condoService } from '../../services/api/condoService'
import { GroupCreate } from '../../models/group'
import { RoleResponse } from '../../models/role'
import { PermissionResponse } from '../../models/permission'
import { CondoResponse } from '../../models/condo'

const schema = yup.object({
  name: yup.string().required('Nome é obrigatório'),
  condo_id: yup.number().required('Condomínio é obrigatório'),
})

interface GroupCreateForm extends GroupCreate {
  role_ids?: number[]
}

const GrupoCreate: React.FC = () => {
  const navigate = useNavigate()
  const [roles, setRoles] = useState<RoleResponse[]>([])
  const [permissions, setPermissions] = useState<PermissionResponse[]>([])
  const [condos, setCondos] = useState<CondoResponse[]>([])
  const [selectedRoles, setSelectedRoles] = useState<number[]>([])
  const [rolePermissions, setRolePermissions] = useState<Record<number, PermissionResponse[]>>({})

  const { register, handleSubmit, control, watch, formState: { errors } } = useForm<GroupCreateForm>({
    resolver: yupResolver(schema),
  })

  const selectedRoleIds = watch('role_ids') || []

  useEffect(() => {
    loadRoles()
    loadPermissions()
    loadCondos()
  }, [])

  useEffect(() => {
    if (selectedRoleIds && selectedRoleIds.length > 0) {
      loadRolePermissions(selectedRoleIds)
      setSelectedRoles(selectedRoleIds)
    } else {
      setSelectedRoles([])
      setRolePermissions({})
    }
  }, [selectedRoleIds])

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

  const loadCondos = async () => {
    try {
      const response = await condoService.getCondos({ page: 1, size: 1000 })
      setCondos(response.items)
    } catch (error) {
      console.error('Erro ao carregar condomínios:', error)
    }
  }

  const loadRolePermissions = async (roleIds: number[]) => {
    try {
      const permissionsMap: Record<number, PermissionResponse[]> = {}
      
      // Buscar permissões de cada role
      // Por enquanto, vamos mostrar todas as permissões disponíveis
      // O ideal seria ter um endpoint /api/roles/{id}/permissions
      for (const roleId of roleIds) {
        // Placeholder: quando houver endpoint, buscar aqui
        permissionsMap[roleId] = permissions
      }
      
      setRolePermissions(permissionsMap)
    } catch (error) {
      console.error('Erro ao carregar permissões das funções:', error)
    }
  }

  const onSubmit = async (data: GroupCreateForm) => {
    try {
      await loginService.createGroup(data)
      navigate('/grupos')
    } catch (error) {
      console.error('Erro ao criar grupo:', error)
    }
  }

  const condoOptions = condos.map((condo) => ({
    value: condo.id,
    label: condo.name,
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
        Criar Grupo
      </Typography>
      <Paper sx={{ p: 3, overflow: 'visible', position: 'relative' }}>
        <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ overflow: 'visible' }}>
          <Input
            {...register('name')}
            label="Nome"
            error={!!errors.name}
            helperText={errors.name?.message}
            margin="normal"
            required
          />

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

                // Agrupar permissões por resource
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
              Criar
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

export default GrupoCreate
