export interface ProviderCreate {
  condo_id: number
  name: string
  cnpj_cpf?: string
  contact_name?: string
  phone?: string
  email?: string
  address?: string
  service_type: string
}

export interface ProviderUpdate {
  name?: string
  cnpj_cpf?: string
  contact_name?: string
  phone?: string
  email?: string
  address?: string
  service_type?: string
  is_active?: boolean
}

export interface ProviderResponse {
  id: number
  condo_id: number
  condo_name?: string | null
  name: string
  cnpj_cpf: string | null
  contact_name: string | null
  phone: string | null
  email: string | null
  address: string | null
  service_type: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface ProviderHistoryResponse {
  id: number
  action: string
  field_name: string | null
  old_value: string | null
  new_value: string | null
  changed_by: number | null
  changed_by_name?: string | null
  created_at: string
}

export interface ProviderList {
  items: ProviderResponse[]
  total: number
  page: number
  size: number
  pages: number
}




