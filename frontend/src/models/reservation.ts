export interface ReservationCreate {
  common_area_id: number
  unit_id: number
  reservation_date: string
  start_time: string
  end_time: string
  notes?: string
}

export interface ReservationUpdate {
  reservation_date?: string
  start_time?: string
  end_time?: string
  notes?: string
  status?: string
}

export interface ReservationResponse {
  id: number
  common_area_id: number
  common_area_name?: string | null
  condo_id?: number | null
  condo_name?: string | null
  unit_id: number
  unit_number?: string | null
  unit_block?: string | null
  reservation_date: string
  start_time: string
  end_time: string
  status: string
  notes: string | null
  created_by: number
  created_by_name?: string | null
  created_at: string
  updated_at: string
}

export interface ReservationHistoryResponse {
  id: number
  action: string
  field_name: string | null
  old_value: string | null
  new_value: string | null
  changed_by: number | null
  changed_by_name?: string | null
  created_at: string
}

export interface ReservationList {
  items: ReservationResponse[]
  total: number
  page: number
  size: number
  pages: number
}




