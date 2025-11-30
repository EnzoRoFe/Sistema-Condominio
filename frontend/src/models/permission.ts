export interface PermissionResponse {
  id: number
  name: string
  resource: string
  action: string
  description: string | null
  created_at: string
}

export interface PermissionList {
  items: PermissionResponse[]
  total: number
  page: number
  size: number
  pages: number
}

export interface GroupRolePermissionResponse {
  id: number
  group_id: number
  group_name: string
  role_id: number
  role_name: string
  can_read: boolean
  can_create: boolean
  can_update: boolean
  can_delete: boolean
}

export interface GroupRolePermissionList {
  items: GroupRolePermissionResponse[]
  total: number
  page: number
  size: number
  pages: number
}

export interface PermissionHistoryResponse {
  id: number
  action: string
  field_name: string | null
  old_value: string | null
  new_value: string | null
  changed_by: number | null
  changed_by_name?: string | null
  created_at: string
}




