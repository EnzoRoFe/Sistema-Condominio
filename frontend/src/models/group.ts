export interface GroupCreate {
  name: string
  description?: string
  condo_id: number
  role_ids?: number[]
}

export interface GroupUpdate {
  name?: string
  description?: string
}

export interface GroupResponse {
  id: number
  name: string
  description: string | null
  condo_id: number
  user_count?: number
  roles?: RoleResponse[]
  created_at: string
  updated_at: string
}

export interface GroupHistoryResponse {
  id: number
  group_id: number
  action: string
  field_name: string | null
  old_value: string | null
  new_value: string | null
  changed_by: number | null
  changed_by_name?: string | null
  created_at: string
}

export interface GroupList {
  items: GroupResponse[]
  total: number
  page: number
  size: number
  pages: number
}



