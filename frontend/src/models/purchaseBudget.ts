export interface PurchaseBudgetItemCreate {
  description: string
  quantity: number
  unit_price: number
}

export interface PurchaseBudgetCreate {
  condo_id: number
  title: string
  description?: string
  provider_id?: number
  request_date: string
  items: PurchaseBudgetItemCreate[]
}

export interface PurchaseBudgetResponse {
  id: number
  condo_id: number
  condo_name?: string | null
  title: string
  description: string | null
  provider_id: number | null
  provider_name?: string | null
  total_amount: number
  status: string
  request_date: string
  approval_date: string | null
  executed_date: string | null
  requested_by: number
  approved_by: number | null
  created_at: string
  updated_at: string
  items: Array<{
    id: number
    description: string
    quantity: number
    unit_price: number
    total_price: number
  }>
}

export interface PurchaseBudgetHistoryResponse {
  id: number
  purchase_budget_id: number
  action: string
  details: string | null
  changed_by: number | null
  changed_by_name?: string | null
  field_name?: string | null
  old_value?: string | null
  new_value?: string | null
  created_at: string
}

export interface PurchaseBudgetList {
  items: PurchaseBudgetResponse[]
  total: number
  page: number
  size: number
  pages: number
}

