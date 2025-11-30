export interface AuditLogResponse {
  id: number
  user_id: number | null
  user_name?: string | null
  action: string
  resource_type: string | null
  resource_id: number | null
  ip_address: string | null
  user_agent: string | null
  details: Record<string, any> | null
  created_at: string
}

export interface AuditLogList {
  items: AuditLogResponse[]
  total: number
  page: number
  size: number
  pages: number
}




