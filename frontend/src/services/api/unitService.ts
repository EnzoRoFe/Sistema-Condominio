import apiClient from './client'
import { UnitCreate, UnitUpdate, UnitResponse, UnitList } from '../../models/unit'
import { ProviderCreate, ProviderUpdate, ProviderResponse, ProviderList } from '../../models/provider'
import { CommonAreaCreate, CommonAreaResponse, CommonAreaList } from '../../models/commonArea'
import { ReservationCreate, ReservationUpdate, ReservationResponse, ReservationList } from '../../models/reservation'
import { PurchaseBudgetCreate, PurchaseBudgetResponse, PurchaseBudgetList } from '../../models/purchaseBudget'
import { ServiceBudgetCreate, ServiceBudgetResponse, ServiceBudgetList } from '../../models/serviceBudget'

interface QueryParams {
  page?: number
  size?: number
  [key: string]: unknown
}

export const unitService = {
  // Units
  getUnits: async (params?: QueryParams): Promise<UnitList> => {
    const response = await apiClient.get('/api/units', { params })
    return response.data
  },
  
  createUnit: async (data: UnitCreate): Promise<UnitResponse> => {
    const response = await apiClient.post('/api/units', data)
    return response.data
  },
  
  getUnit: async (id: number): Promise<UnitResponse> => {
    const response = await apiClient.get(`/api/units/${id}`)
    return response.data
  },
  
  updateUnit: async (id: number, data: UnitUpdate): Promise<UnitResponse> => {
    const response = await apiClient.put(`/api/units/${id}`, data)
    return response.data
  },
  
  getUnitsByCondo: async (condoId: number, params?: QueryParams): Promise<UnitList> => {
    const response = await apiClient.get(`/api/units/by-condo/${condoId}`, { params })
    return response.data
  },
  
  // Providers
  getProviders: async (params?: QueryParams): Promise<ProviderList> => {
    const response = await apiClient.get('/api/providers', { params })
    return response.data
  },
  
  createProvider: async (data: ProviderCreate): Promise<ProviderResponse> => {
    const response = await apiClient.post('/api/providers', data)
    return response.data
  },
  
  getProvider: async (id: number): Promise<ProviderResponse> => {
    const response = await apiClient.get(`/api/providers/${id}`)
    return response.data
  },
  
  updateProvider: async (id: number, data: ProviderUpdate): Promise<ProviderResponse> => {
    const response = await apiClient.put(`/api/providers/${id}`, data)
    return response.data
  },
  
  getProviderHistory: async (id: number): Promise<import('../../models/provider').ProviderHistoryResponse[]> => {
    try {
      const response = await apiClient.get(`/api/providers/${id}/history`)
      return response.data
    } catch (error) {
      return []
    }
  },
  
  // Common Areas
  getCommonAreas: async (params?: QueryParams): Promise<CommonAreaList> => {
    const response = await apiClient.get('/api/common-areas', { params })
    return response.data
  },
  
  createCommonArea: async (data: CommonAreaCreate): Promise<CommonAreaResponse> => {
    const response = await apiClient.post('/api/common-areas', data)
    return response.data
  },
  
  // Reservations
  getReservations: async (params?: QueryParams): Promise<ReservationList> => {
    const response = await apiClient.get('/api/reservations', { params })
    return response.data
  },
  
  createReservation: async (data: ReservationCreate): Promise<ReservationResponse> => {
    const response = await apiClient.post('/api/reservations', data)
    return response.data
  },
  
  getReservation: async (id: number): Promise<ReservationResponse> => {
    const response = await apiClient.get(`/api/reservations/${id}`)
    return response.data
  },
  
  updateReservation: async (id: number, data: ReservationUpdate): Promise<ReservationResponse> => {
    const response = await apiClient.put(`/api/reservations/${id}`, data)
    return response.data
  },
  
  approveReservation: async (id: number): Promise<ReservationResponse> => {
    const response = await apiClient.post(`/api/reservations/${id}/approve`)
    return response.data
  },
  
  rejectReservation: async (id: number): Promise<ReservationResponse> => {
    const response = await apiClient.post(`/api/reservations/${id}/reject`)
    return response.data
  },
  
  cancelReservation: async (id: number): Promise<ReservationResponse> => {
    const response = await apiClient.post(`/api/reservations/${id}/cancel`)
    return response.data
  },
  
  getReservationHistory: async (id: number): Promise<import('../../models/reservation').ReservationHistoryResponse[]> => {
    try {
      const response = await apiClient.get(`/api/reservations/${id}/history`)
      return response.data
    } catch (error) {
      return []
    }
  },
  
  getReservationsByArea: async (areaId: number, params?: QueryParams): Promise<ReservationList> => {
    const response = await apiClient.get(`/api/reservations/by-area/${areaId}`, { params })
    return response.data
  },
  
  getReservationsByDate: async (date: string, params?: QueryParams): Promise<ReservationList> => {
    const response = await apiClient.get(`/api/reservations/by-date/${date}`, { params })
    return response.data
  },
  
  // Purchase Budgets
  getPurchaseBudgets: async (params?: QueryParams): Promise<PurchaseBudgetList> => {
    const response = await apiClient.get('/api/purchase-budgets', { params })
    return response.data
  },
  
  createPurchaseBudget: async (data: PurchaseBudgetCreate): Promise<PurchaseBudgetResponse> => {
    const response = await apiClient.post('/api/purchase-budgets', data)
    return response.data
  },
  
  approvePurchaseBudget: async (id: number): Promise<PurchaseBudgetResponse> => {
    const response = await apiClient.post(`/api/purchase-budgets/${id}/approve`)
    return response.data
  },
  
  getPurchaseBudgetHistory: async (id: number): Promise<Array<Record<string, unknown>>> => {
    const response = await apiClient.get(`/api/purchase-budgets/${id}/history`)
    return response.data
  },
  
  // Service Budgets
  getServiceBudgets: async (params?: QueryParams): Promise<ServiceBudgetList> => {
    const response = await apiClient.get('/api/service-budgets', { params })
    return response.data
  },
  
  createServiceBudget: async (data: ServiceBudgetCreate): Promise<ServiceBudgetResponse> => {
    const response = await apiClient.post('/api/service-budgets', data)
    return response.data
  },
  
  approveServiceBudget: async (id: number): Promise<ServiceBudgetResponse> => {
    const response = await apiClient.post(`/api/service-budgets/${id}/approve`)
    return response.data
  },
  
  sendServiceBudgetEmail: async (id: number): Promise<{ message: string }> => {
    const response = await apiClient.post(`/api/service-budgets/${id}/send-email`)
    return response.data
  },
  
  getServiceBudgetHistory: async (id: number): Promise<Array<Record<string, unknown>>> => {
    const response = await apiClient.get(`/api/service-budgets/${id}/history`)
    return response.data
  },

  // Unit History
  getUnitHistory: async (unitId: number): Promise<import('../../models/unit').UnitHistoryResponse[]> => {
    try {
      const response = await apiClient.get(`/api/units/${unitId}/history`)
      return response.data
    } catch (error) {
      // Se o endpoint não existir ainda, retorna array vazio
      return []
    }
  },
}

