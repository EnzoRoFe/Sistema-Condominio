export interface UserCreate {
  username: string
  email: string
  password: string
  full_name: string
  phone?: string
  condo_id?: number | null
  unit_id?: number | null
  group_id?: number | null
  is_active?: boolean
}

export interface UserUpdate {
  email?: string
  full_name?: string
  phone?: string
  condo_id?: number | null
  unit_id?: number | null
  is_active?: boolean
  password?: string
  group_id?: number | null
}

export interface UserResponse {
  id: number
  username: string
  email: string
  full_name: string
  phone?: string | null
  condo_id: number | null
  condo_name?: string | null
  unit_id: number | null
  unit_number?: string | null
  unit_block?: string | null
  group_id?: number | null
  group_name?: string | null
  groups?: Array<{ id: number; name: string }>
  is_active: boolean
  last_login: string | null
  created_at: string
  updated_at: string
}

export interface UserHistoryResponse {
  id: number
  user_id: number
  action: string
  field_name: string | null
  old_value: string | null
  new_value: string | null
  changed_by: number | null
  changed_by_name?: string | null
  created_at: string
}

export interface UserList {
  items: UserResponse[]
  total: number
  page: number
  size: number
  pages: number
}



