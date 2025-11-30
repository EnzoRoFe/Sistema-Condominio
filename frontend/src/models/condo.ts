export interface CondoCreate {
  name: string
  cnpj?: string
  address: string
  address_number?: string
  city: string
  state: string
  zip_code?: string
  phone?: string
  email?: string
  syndicate_id?: number | null
  email_config?: EmailConfigCreate
}

export interface CondoUpdate {
  name?: string
  cnpj?: string
  address?: string
  address_number?: string
  city?: string
  state?: string
  zip_code?: string
  phone?: string
  email?: string
  is_active?: boolean
  syndicate_id?: number | null
  email_config?: EmailConfigUpdate
}

export interface CondoResponse {
  id: number
  name: string
  cnpj: string | null
  address: string
  address_number: string | null
  city: string
  state: string
  zip_code: string | null
  phone: string | null
  email: string | null
  syndicate_id: number | null
  syndicate_name?: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface EmailConfigCreate {
  email: string
  email_password: string
  smtp_server: string
  smtp_port: number
  use_tls: boolean
  from_name?: string
}

export interface EmailConfigUpdate {
  email?: string
  email_password?: string
  smtp_server?: string
  smtp_port?: number
  use_tls?: boolean
  from_name?: string
}

export interface EmailConfigResponse {
  id: number
  condo_id: number
  email: string
  smtp_server: string
  smtp_port: number
  use_tls: boolean
  from_name: string | null
  created_at: string
  updated_at: string
}

export interface CondoHistoryResponse {
  id: number
  condo_id: number
  action: string
  field_name: string | null
  old_value: string | null
  new_value: string | null
  changed_by: number | null
  changed_by_name?: string | null
  created_at: string
}

export interface CondoList {
  items: CondoResponse[]
  total: number
  page: number
  size: number
  pages: number
}




