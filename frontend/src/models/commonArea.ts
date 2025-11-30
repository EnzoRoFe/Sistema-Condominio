export interface CommonAreaCreate {
  condo_id: number
  name: string
  description?: string
  capacity?: number
  has_equipment?: boolean
  equipment_description?: string
}

export interface CommonAreaUpdate {
  name?: string
  description?: string
  capacity?: number
  has_equipment?: boolean
  equipment_description?: string
  is_active?: boolean
}

export interface CommonAreaResponse {
  id: number
  condo_id: number
  name: string
  description: string | null
  capacity: number | null
  has_equipment: boolean
  equipment_description: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface CommonAreaList {
  items: CommonAreaResponse[]
  total: number
  page: number
  size: number
  pages: number
}






