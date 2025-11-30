export interface VisitorCreate {
  condo_id: number
  unit_id: number
  visitor_name: string
  visitor_document?: string
  visitor_phone?: string
  notes?: string
}

export interface VisitorUpdate {
  visitor_name?: string
  visitor_document?: string
  visitor_phone?: string
  notes?: string
  status?: string
}

export interface VisitorResponse {
  id: number
  condo_id: number
  unit_id: number
  unit_number?: string | null
  unit_block?: string | null
  resident_name?: string | null
  authorized_by_name?: string | null
  visitor_name: string
  visitor_document: string | null
  visitor_phone: string | null
  entry_time: string | null
  exit_time: string | null
  authorized_by: number | null
  status: string
  notes: string | null
  created_at: string
  updated_at: string
}

export interface VisitorHistoryResponse {
  id: number
  action: string
  field_name: string | null
  old_value: string | null
  new_value: string | null
  changed_by: number | null
  changed_by_name?: string | null
  created_at: string
}

export interface VisitorList {
  items: VisitorResponse[]
  total: number
  page: number
  size: number
  pages: number
}




