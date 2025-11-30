export interface UnitCreate {
  condo_id: number
  block?: string
  number: string
  type?: string
  area?: number
  owner_name?: string
  owner_document?: string
  owner_phone?: string
  owner_email?: string
  user_id?: number | null
  status?: string
}

export interface UnitUpdate {
  block?: string
  number?: string
  type?: string
  area?: number
  owner_name?: string
  owner_document?: string
  owner_phone?: string
  owner_email?: string
  is_occupied?: boolean
  user_id?: number | null
  status?: string
}

export interface UnitResponse {
  id: number
  condo_id: number
  condo_name?: string | null
  block: string | null
  number: string
  type: string
  area: number | null
  owner_name: string | null
  owner_document: string | null
  owner_phone: string | null
  owner_email: string | null
  is_occupied: boolean
  user_id?: number | null
  user_name?: string | null
  status?: string
  created_at: string
  updated_at: string
}

export interface UnitHistoryResponse {
  id: number
  unit_id: number
  action: string
  field_name: string | null
  old_value: string | null
  new_value: string | null
  changed_by: number | null
  changed_by_name?: string | null
  created_at: string
}

export interface UnitList {
  items: UnitResponse[]
  total: number
  page: number
  size: number
  pages: number
}




