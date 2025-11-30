export interface DocumentResponse {
  id: number
  condo_id: number
  condo_name?: string | null
  title: string
  description: string | null
  file_path: string
  file_name: string
  file_type: string | null
  file_size: number | null
  category: string | null
  is_public: boolean
  upload_date: string
  uploaded_by: number
  uploaded_by_name?: string | null
  created_at: string
  updated_at: string
}

export interface DocumentCreate {
  condo_id: number
  title: string
  description?: string
  category?: string
  is_public?: boolean
}

export interface DocumentUpdate {
  title?: string
  description?: string
  category?: string
  is_public?: boolean
}

export interface DocumentList {
  items: DocumentResponse[]
  total: number
  page: number
  size: number
  pages: number
}

export interface DocumentHistoryResponse {
  id: number
  document_id: number
  action: string
  details: string | null
  field_name: string | null
  old_value: string | null
  new_value: string | null
  changed_by: number | null
  changed_by_name?: string | null
  created_at: string
}




