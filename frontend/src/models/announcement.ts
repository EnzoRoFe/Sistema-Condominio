export interface AnnouncementCreate {
  condo_id: number
  title: string
  content: string
  priority?: string
  target_audience?: string
  publish_date?: string
  expiry_date?: string
}

export interface AnnouncementUpdate {
  title?: string
  content?: string
  priority?: string
  target_audience?: string
  publish_date?: string
  expiry_date?: string
  is_published?: boolean
}

export interface AnnouncementResponse {
  id: number
  condo_id: number
  condo_name?: string | null
  title: string
  content: string
  priority: string
  target_audience: string
  publish_date: string | null
  expiry_date: string | null
  is_published: boolean
  status?: string | null
  attachment_path?: string | null
  attachment_name?: string | null
  created_by: number
  created_at: string
  updated_at: string
}

export interface AnnouncementHistoryResponse {
  id: number
  announcement_id: number
  action: string
  details: string | null
  field_name: string | null
  old_value: string | null
  new_value: string | null
  changed_by: number | null
  changed_by_name?: string | null
  created_at: string
}

export interface AnnouncementList {
  items: AnnouncementResponse[]
  total: number
  page: number
  size: number
  pages: number
}

export interface AnnouncementBoardResponse {
  id: number
  announcement_id: number
  display_order: number
  views_count: number
  created_at: string
  announcement?: AnnouncementResponse | null
}




