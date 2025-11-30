import apiClient from './client'
import { LoginRequest, LoginResponse, TokenResponse } from '../../models/auth'

export const authService = {
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const response = await apiClient.post('/api/auth/login', data)
    return response.data
  },
  
  logout: async (): Promise<void> => {
    await apiClient.post('/api/auth/logout')
  },
  
  refreshToken: async (refreshToken: string): Promise<TokenResponse> => {
    const response = await apiClient.post('/api/auth/refresh', { refresh_token: refreshToken })
    return response.data
  },
  
  validateToken: async (): Promise<{ valid: boolean }> => {
    const response = await apiClient.get('/api/auth/validate-token')
    return response.data
  },
  
  getMe: async (): Promise<LoginResponse['user']> => {
    const response = await apiClient.get('/api/auth/me')
    return response.data
  },
}

