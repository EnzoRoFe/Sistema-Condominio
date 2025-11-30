export interface PatrimonyCreate {
  condo_id: number
  name: string
  description?: string
  category: string
  brand?: string
  model?: string
  serial_number?: string
  acquisition_date?: string
  acquisition_value?: number
  current_value?: number
  location?: string
}

export interface PatrimonyUpdate {
  name?: string
  description?: string
  category?: string
  brand?: string
  model?: string
  serial_number?: string
  acquisition_date?: string
  acquisition_value?: number
  current_value?: number
  location?: string
  status?: string
}

export interface PatrimonyResponse {
  id: number
  condo_id: number
  condo_name?: string | null
  name: string
  description: string | null
  category: string
  brand: string | null
  model: string | null
  serial_number: string | null
  acquisition_date: string | null
  acquisition_value: number | null
  current_value: number | null
  location: string | null
  status: string
  created_at: string
  updated_at: string
}

export interface PatrimonyHistoryResponse {
  id: number
  patrimony_id: number
  action: string
  details: string | null
  field_name: string | null
  old_value: string | null
  new_value: string | null
  changed_by: number | null
  changed_by_name?: string | null
  created_at: string
}

export interface PatrimonyList {
  items: PatrimonyResponse[]
  total: number
  page: number
  size: number
  pages: number
}




