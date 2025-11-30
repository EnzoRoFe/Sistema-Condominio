import apiClient from './client'
import { AuditLogResponse, AuditLogList } from '../../models/audit'

interface QueryParams {
  page?: number
  size?: number
  [key: string]: unknown
}

export const auditService = {
  getAuditLogs: async (params?: QueryParams): Promise<AuditLogList> => {
    const response = await apiClient.get('/api/audit-logs', { params })
    return response.data
  },
  
  getAuditLog: async (id: number): Promise<AuditLogResponse> => {
    const response = await apiClient.get(`/api/audit-logs/${id}`)
    return response.data
  },
}

