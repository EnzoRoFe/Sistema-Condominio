export interface EventCreate {
  condo_id: number
  title: string
  description?: string
  event_date: string
  event_time?: string
  location?: string
  max_participants?: number
}

export interface EventUpdate {
  title?: string
  description?: string
  event_date?: string
  event_time?: string
  location?: string
  max_participants?: number
  is_active?: boolean
}

export interface EventResponse {
  id: number
  condo_id: number
  condo_name?: string | null
  title: string
  description: string | null
  event_date: string
  event_time: string | null
  location: string | null
  max_participants: number | null
  is_active: boolean
  created_by: number
  created_at: string
  updated_at: string
}

export interface EventHistoryResponse {
  id: number
  action: string
  field_name: string | null
  old_value: string | null
  new_value: string | null
  changed_by: number | null
  changed_by_name?: string | null
  created_at: string
}

export interface EventList {
  items: EventResponse[]
  total: number
  page: number
  size: number
  pages: number
}




