import apiClient from './client'
import { UserCreate, UserUpdate, UserResponse, UserList } from '../../models/user'
import { GroupCreate, GroupUpdate, GroupResponse, GroupList } from '../../models/group'
import { RoleCreate, RoleUpdate, RoleResponse, RoleList } from '../../models/role'
import { PermissionResponse, PermissionList } from '../../models/permission'

interface QueryParams {
  page?: number
  size?: number
  [key: string]: unknown
}

export const loginService = {
  // Users
  getUsers: async (params?: QueryParams): Promise<UserList> => {
    const response = await apiClient.get('/api/users', { params })
    return response.data
  },
  
  createUser: async (data: UserCreate): Promise<UserResponse> => {
    const response = await apiClient.post('/api/users', data)
    return response.data
  },
  
  getUser: async (id: number): Promise<UserResponse> => {
    const response = await apiClient.get(`/api/users/${id}`)
    return response.data
  },
  
  updateUser: async (id: number, data: UserUpdate): Promise<UserResponse> => {
    const response = await apiClient.put(`/api/users/${id}`, data)
    return response.data
  },
  
  deleteUser: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/users/${id}`)
  },
  
  getUserPermissions: async (id: number): Promise<string[]> => {
    const response = await apiClient.get(`/api/users/${id}/permissions`)
    return response.data.permissions
  },
  
  // Groups
  getGroups: async (params?: QueryParams): Promise<GroupList> => {
    const response = await apiClient.get('/api/groups', { params })
    return response.data
  },
  
  createGroup: async (data: GroupCreate): Promise<GroupResponse> => {
    const response = await apiClient.post('/api/groups', data)
    return response.data
  },
  
  getGroup: async (id: number): Promise<GroupResponse> => {
    const response = await apiClient.get(`/api/groups/${id}`)
    return response.data
  },
  
  updateGroup: async (id: number, data: GroupUpdate): Promise<GroupResponse> => {
    const response = await apiClient.put(`/api/groups/${id}`, data)
    return response.data
  },
  
  deleteGroup: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/groups/${id}`)
  },
  
  // Roles
  getRoles: async (params?: QueryParams): Promise<RoleList> => {
    const response = await apiClient.get('/api/roles', { params })
    return response.data
  },
  
  createRole: async (data: RoleCreate): Promise<RoleResponse> => {
    const response = await apiClient.post('/api/roles', data)
    return response.data
  },
  
  getRole: async (id: number): Promise<RoleResponse> => {
    const response = await apiClient.get(`/api/roles/${id}`)
    return response.data
  },
  
  updateRole: async (id: number, data: RoleUpdate): Promise<RoleResponse> => {
    const response = await apiClient.put(`/api/roles/${id}`, data)
    return response.data
  },
  
  deleteRole: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/roles/${id}`)
  },
  
  // Permissions
  getPermissions: async (params?: QueryParams): Promise<PermissionList> => {
    const response = await apiClient.get('/api/permissions', { params })
    return response.data
  },
  
  getPermission: async (id: number): Promise<PermissionResponse> => {
    const response = await apiClient.get(`/api/permissions/${id}`)
    return response.data
  },

  // User History
  getUserHistory: async (userId: number): Promise<import('../../models/user').UserHistoryResponse[]> => {
    try {
      const response = await apiClient.get(`/api/users/${userId}/history`)
      return response.data
    } catch (error) {
      // Se o endpoint não existir ainda, retorna array vazio
      return []
    }
  },

  // Group History
  getGroupHistory: async (groupId: number): Promise<import('../../models/group').GroupHistoryResponse[]> => {
    try {
      const response = await apiClient.get(`/api/groups/${groupId}/history`)
      return response.data
    } catch (error) {
      // Se o endpoint não existir ainda, retorna array vazio
      return []
    }
  },

  // Get Group with roles and permissions
  getGroupWithDetails: async (groupId: number): Promise<import('../../models/group').GroupResponse> => {
    const response = await apiClient.get(`/api/groups/${groupId}`)
    return response.data
  },

  // Get Role with permissions
  getRoleWithPermissions: async (roleId: number): Promise<import('../../models/role').RoleResponse> => {
    const response = await apiClient.get(`/api/roles/${roleId}`)
    return response.data
  },

  // Role History
  getRoleHistory: async (roleId: number): Promise<import('../../models/role').RoleHistoryResponse[]> => {
    try {
      const response = await apiClient.get(`/api/roles/${roleId}/history`)
      return response.data
    } catch (error) {
      // Se o endpoint não existir ainda, retorna array vazio
      return []
    }
  },

  // Group-Role Permissions
  getGroupRolePermissions: async (params?: QueryParams): Promise<import('../../models/permission').GroupRolePermissionList> => {
    const response = await apiClient.get('/api/permissions/group-role', { params })
    return response.data
  },

  // Permissions History
  getPermissionsHistory: async (groupId?: number, roleId?: number): Promise<import('../../models/permission').PermissionHistoryResponse[]> => {
    try {
      const params: any = {}
      if (groupId) params.group_id = groupId
      if (roleId) params.role_id = roleId
      const response = await apiClient.get('/api/permissions/group-role/history', { params })
      return response.data
    } catch (error) {
      return []
    }
  },
}

