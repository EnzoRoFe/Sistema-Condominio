export interface RoleCreate {
  name: string
  description?: string
  permission_ids?: number[]
}

export interface RoleUpdate {
  name?: string
  description?: string
  permission_ids?: number[]
}

export interface RoleHistoryResponse {
  id: number
  role_id: number
  action: string
  field_name: string | null
  old_value: string | null
  new_value: string | null
  changed_by: number | null
  changed_by_name?: string | null
  created_at: string
}

export interface RoleResponse {
  id: number
  name: string
  description: string | null
  permissions?: PermissionResponse[]
  created_at: string
  updated_at: string
}

export interface RoleList {
  items: RoleResponse[]
  total: number
  page: number
  size: number
  pages: number
}




