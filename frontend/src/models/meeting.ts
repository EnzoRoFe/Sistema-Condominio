export interface MeetingCreate {
  condo_id: number
  title: string
  description?: string
  agenda?: string
  meeting_date: string
  meeting_time: string
  location?: string
  meeting_type?: string
  participants?: number[]
}

export interface MeetingUpdate {
  title?: string
  description?: string
  agenda?: string
  meeting_date?: string
  meeting_time?: string
  location?: string
  meeting_type?: string
  status?: string
  participants?: number[]
}

export interface MeetingResponse {
  id: number
  condo_id: number
  condo_name?: string | null
  title: string
  description: string | null
  agenda: string | null
  meeting_date: string
  meeting_time: string
  location: string | null
  meeting_type: string
  status: string
  has_minutes?: boolean
  pdf_path?: string | null
  participants?: number[] | null
  created_by: number
  created_at: string
  updated_at: string
}

export interface MeetingHistoryResponse {
  id: number
  meeting_id: number
  action: string
  details: string | null
  field_name: string | null
  old_value: string | null
  new_value: string | null
  changed_by: number | null
  changed_by_name?: string | null
  created_at: string
}

export interface MeetingList {
  items: MeetingResponse[]
  total: number
  page: number
  size: number
  pages: number
}




