export interface EmployeeCreate {
  condo_id: number
  name: string
  cpf?: string
  rg?: string
  role: string
  phone?: string
  email?: string
  hire_date: string
  salary?: number
}

export interface EmployeeUpdate {
  name?: string
  cpf?: string
  rg?: string
  role?: string
  phone?: string
  email?: string
  hire_date?: string
  salary?: number
  is_active?: boolean
}

export interface EmployeeResponse {
  id: number
  condo_id: number
  condo_name?: string | null
  name: string
  cpf: string | null
  rg: string | null
  role: string
  phone: string | null
  email: string | null
  hire_date: string
  salary: number | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface EmployeeList {
  items: EmployeeResponse[]
  total: number
  page: number
  size: number
  pages: number
}

export interface EmployeeHistoryResponse {
  id: number
  employee_id: number
  action: string
  details: string | null
  changed_by: number | null
  changed_by_name?: string | null
  created_at: string
}




