export interface LoginRequest {
  username: string
  password: string
}

export interface LoginResponse {
  token: string
  refresh_token: string
  token_type: string
  user: {
    id: number
    username: string
    email: string
    full_name: string
    condo_id: number | null
    unit_id: number | null
  }
  permissions: string[]
}

export interface TokenResponse {
  token: string
  token_type: string
  expires_in: number
}






