export interface MinutesCreate {
  meeting_id: number
  title?: string
  content: string
  status?: string
  attachments?: Array<{ name: string; path: string }>
}

export interface MinutesUpdate {
  title?: string
  content?: string
  status?: string
  is_final?: boolean
  attachments?: Array<{ name: string; path: string }>
}

export interface MinutesResponse {
  id: number
  meeting_id: number
  meeting_title?: string | null
  meeting_date?: string | null
  title: string | null
  content: string
  status: string
  approved_by: number | null
  approval_date: string | null
  version: number
  is_final: boolean
  pdf_path: string | null
  email_sent: boolean
  email_sent_at: string | null
  attachments?: Array<{ name: string; path: string }>
  created_by: number
  created_at: string
  updated_at: string
}

export interface MinutesHistoryResponse {
  id: number
  minutes_id: number
  action: string
  details: string | null
  field_name: string | null
  old_value: string | null
  new_value: string | null
  changed_by: number | null
  changed_by_name?: string | null
  created_at: string
}




