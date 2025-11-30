import apiClient from './client'
import { CondoCreate, CondoUpdate, CondoResponse, CondoList } from '../../models/condo'
import { EmployeeCreate, EmployeeUpdate, EmployeeResponse, EmployeeList } from '../../models/employee'
import { VisitorCreate, VisitorResponse, VisitorList } from '../../models/visitor'
import { PatrimonyCreate, PatrimonyUpdate, PatrimonyResponse, PatrimonyList } from '../../models/patrimony'
import { AnnouncementCreate, AnnouncementUpdate, AnnouncementResponse, AnnouncementList } from '../../models/announcement'
import { EventCreate, EventUpdate, EventResponse, EventList } from '../../models/event'
import { MeetingCreate, MeetingUpdate, MeetingResponse, MeetingList } from '../../models/meeting'
import { MinutesCreate, MinutesUpdate, MinutesResponse } from '../../models/minutes'
import { DocumentResponse, DocumentList } from '../../models/document'

interface QueryParams {
  page?: number
  size?: number
  [key: string]: unknown
}

export const condoService = {
  // Condos
  getCondos: async (params?: QueryParams): Promise<CondoList> => {
    const response = await apiClient.get('/api/condos', { params })
    return response.data
  },
  
  createCondo: async (data: CondoCreate): Promise<CondoResponse> => {
    const response = await apiClient.post('/api/condos', data)
    return response.data
  },
  
  getCondo: async (id: number): Promise<CondoResponse> => {
    const response = await apiClient.get(`/api/condos/${id}`)
    return response.data
  },
  
  updateCondo: async (id: number, data: CondoUpdate): Promise<CondoResponse> => {
    const response = await apiClient.put(`/api/condos/${id}`, data)
    return response.data
  },
  
  // Employees
  getEmployees: async (params?: QueryParams): Promise<EmployeeList> => {
    const response = await apiClient.get('/api/employees', { params })
    return response.data
  },
  
  createEmployee: async (data: EmployeeCreate): Promise<EmployeeResponse> => {
    const response = await apiClient.post('/api/employees', data)
    return response.data
  },
  
  getEmployee: async (id: number): Promise<EmployeeResponse> => {
    const response = await apiClient.get(`/api/employees/${id}`)
    return response.data
  },

  updateEmployee: async (id: number, data: EmployeeUpdate): Promise<EmployeeResponse> => {
    const response = await apiClient.put(`/api/employees/${id}`, data)
    return response.data
  },

  getEmployeeHistory: async (id: number): Promise<Array<Record<string, unknown>>> => {
    const response = await apiClient.get(`/api/employees/${id}/history`)
    return response.data
  },
  
  // Visitors
  getVisitors: async (params?: QueryParams): Promise<VisitorList> => {
    const response = await apiClient.get('/api/visitors', { params })
    return response.data
  },
  
  createVisitor: async (data: VisitorCreate): Promise<VisitorResponse> => {
    const response = await apiClient.post('/api/visitors', data)
    return response.data
  },
  
  getVisitor: async (id: number): Promise<VisitorResponse> => {
    const response = await apiClient.get(`/api/visitors/${id}`)
    return response.data
  },
  
  authorizeVisitor: async (id: number): Promise<VisitorResponse> => {
    const response = await apiClient.post(`/api/visitors/${id}/authorize`)
    return response.data
  },
  
  registerExit: async (id: number): Promise<VisitorResponse> => {
    const response = await apiClient.post(`/api/visitors/${id}/exit`)
    return response.data
  },

  getVisitorHistory: async (id: number): Promise<import('../../models/visitor').VisitorHistoryResponse[]> => {
    try {
      const response = await apiClient.get(`/api/visitors/${id}/history`)
      return response.data
    } catch (error) {
      return []
    }
  },
  
  // Patrimony
  getPatrimony: async (params?: QueryParams): Promise<PatrimonyList> => {
    const response = await apiClient.get('/api/patrimony', { params })
    return response.data
  },
  
  getPatrimonyById: async (id: number): Promise<PatrimonyResponse> => {
    const response = await apiClient.get(`/api/patrimony/${id}`)
    return response.data
  },
  
  createPatrimony: async (data: PatrimonyCreate): Promise<PatrimonyResponse> => {
    const response = await apiClient.post('/api/patrimony', data)
    return response.data
  },
  
  updatePatrimony: async (id: number, data: PatrimonyUpdate): Promise<PatrimonyResponse> => {
    const response = await apiClient.put(`/api/patrimony/${id}`, data)
    return response.data
  },
  
  getPatrimonyHistory: async (id: number): Promise<import('../../models/patrimony').PatrimonyHistoryResponse[]> => {
    try {
      const response = await apiClient.get(`/api/patrimony/${id}/history`)
      return response.data
    } catch (error) {
      return []
    }
  },
  
  // Announcements
  getAnnouncements: async (params?: QueryParams): Promise<AnnouncementList> => {
    const response = await apiClient.get('/api/announcements', { params })
    return response.data
  },
  
  getAnnouncement: async (id: number): Promise<AnnouncementResponse> => {
    const response = await apiClient.get(`/api/announcements/${id}`)
    return response.data
  },
  
  createAnnouncement: async (data: AnnouncementCreate): Promise<AnnouncementResponse> => {
    const response = await apiClient.post('/api/announcements', data)
    return response.data
  },
  
  updateAnnouncement: async (id: number, data: AnnouncementUpdate): Promise<AnnouncementResponse> => {
    const response = await apiClient.put(`/api/announcements/${id}`, data)
    return response.data
  },
  
  publishAnnouncement: async (id: number): Promise<AnnouncementResponse> => {
    const response = await apiClient.post(`/api/announcements/${id}/publish`)
    return response.data
  },
  
  getAnnouncementBoard: async (condoId: number): Promise<import('../../models/announcement').AnnouncementBoardResponse[]> => {
    const response = await apiClient.get(`/api/announcements/board/${condoId}`)
    return response.data
  },
  
  getAnnouncementHistory: async (id: number): Promise<import('../../models/announcement').AnnouncementHistoryResponse[]> => {
    try {
      const response = await apiClient.get(`/api/announcements/${id}/history`)
      return response.data
    } catch (error) {
      return []
    }
  },
  
  // Events
  getEvents: async (params?: QueryParams): Promise<EventList> => {
    const response = await apiClient.get('/api/events', { params })
    return response.data
  },
  
  createEvent: async (data: EventCreate): Promise<EventResponse> => {
    const response = await apiClient.post('/api/events', data)
    return response.data
  },
  
  getEvent: async (id: number): Promise<EventResponse> => {
    const response = await apiClient.get(`/api/events/${id}`)
    return response.data
  },
  
  updateEvent: async (id: number, data: EventUpdate): Promise<EventResponse> => {
    const response = await apiClient.put(`/api/events/${id}`, data)
    return response.data
  },
  
  getEventHistory: async (id: number): Promise<import('../../models/event').EventHistoryResponse[]> => {
    try {
      const response = await apiClient.get(`/api/events/${id}/history`)
      return response.data
    } catch (error) {
      return []
    }
  },
  
  // Meetings
  getMeetings: async (params?: QueryParams): Promise<MeetingList> => {
    const response = await apiClient.get('/api/meetings', { params })
    return response.data
  },
  
  createMeeting: async (data: MeetingCreate): Promise<MeetingResponse> => {
    const response = await apiClient.post('/api/meetings', data)
    return response.data
  },
  
  getMeeting: async (id: number): Promise<MeetingResponse> => {
    const response = await apiClient.get(`/api/meetings/${id}`)
    return response.data
  },
  
  updateMeeting: async (id: number, data: MeetingUpdate): Promise<MeetingResponse> => {
    const response = await apiClient.put(`/api/meetings/${id}`, data)
    return response.data
  },
  
  getMeetingHistory: async (id: number): Promise<import('../../models/meeting').MeetingHistoryResponse[]> => {
    try {
      const response = await apiClient.get(`/api/meetings/${id}/history`)
      return response.data
    } catch (error) {
      return []
    }
  },
  
  sendMeetingEmail: async (id: number): Promise<{ success: boolean; message?: string }> => {
    const response = await apiClient.post(`/api/meetings/${id}/send-email`)
    return response.data
  },
  
  generateMeetingPdf: async (id: number): Promise<{ success: boolean; pdf_path?: string }> => {
    const response = await apiClient.post(`/api/meetings/${id}/generate-pdf`)
    return response.data
  },
  
  // Minutes
  getMinutes: async (params?: QueryParams): Promise<{ items: MinutesResponse[]; total: number; page: number; size: number; pages: number }> => {
    const response = await apiClient.get('/api/minutes', { params })
    return response.data
  },
  
  getMinutesById: async (id: number): Promise<MinutesResponse> => {
    const response = await apiClient.get(`/api/minutes/${id}`)
    return response.data
  },
  
  createMinutes: async (data: MinutesCreate): Promise<MinutesResponse> => {
    const response = await apiClient.post('/api/minutes', data)
    return response.data
  },
  
  updateMinutes: async (id: number, data: MinutesUpdate): Promise<MinutesResponse> => {
    const response = await apiClient.put(`/api/minutes/${id}`, data)
    return response.data
  },
  
  generatePDF: async (id: number): Promise<{ success: boolean; pdf_path?: string }> => {
    const response = await apiClient.post(`/api/minutes/${id}/generate-pdf`)
    return response.data
  },
  
  sendEmail: async (id: number): Promise<{ success: boolean; message?: string }> => {
    const response = await apiClient.post(`/api/minutes/${id}/send-email`)
    return response.data
  },
  
  getMinutesHistory: async (id: number): Promise<import('../../models/minutes').MinutesHistoryResponse[]> => {
    try {
      const response = await apiClient.get(`/api/minutes/${id}/history`)
      return response.data
    } catch (error) {
      return []
    }
  },
  
  // Documents
  getDocuments: async (params?: QueryParams): Promise<DocumentList> => {
    const response = await apiClient.get('/api/documents', { params })
    return response.data
  },
  
  getDocument: async (id: number): Promise<DocumentResponse> => {
    const response = await apiClient.get(`/api/documents/${id}`)
    return response.data
  },
  
  uploadDocument: async (formData: FormData): Promise<DocumentResponse> => {
    const response = await apiClient.post('/api/documents', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return response.data
  },
  
  downloadDocument: async (id: number): Promise<Blob> => {
    const response = await apiClient.get(`/api/documents/${id}/download`, {
      responseType: 'blob',
    })
    return response.data
  },
  
  replaceDocument: async (id: number, formData: FormData): Promise<DocumentResponse> => {
    const response = await apiClient.post(`/api/documents/${id}/replace`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return response.data
  },
  
  updateDocument: async (id: number, data: Partial<import('../../models/document').DocumentUpdate>): Promise<DocumentResponse> => {
    const formData = new FormData()
    if (data.title) formData.append('title', data.title)
    if (data.description !== undefined) formData.append('description', data.description || '')
    if (data.category) formData.append('category', data.category)
    if (data.is_public !== undefined) formData.append('is_public', String(data.is_public))
    
    const response = await apiClient.put(`/api/documents/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return response.data
  },
  
  getDocumentHistory: async (id: number): Promise<import('../../models/document').DocumentHistoryResponse[]> => {
    try {
      const response = await apiClient.get(`/api/documents/${id}/history`)
      return response.data
    } catch (error) {
      return []
    }
  },

  // Email Config
  getEmailConfig: async (condoId: number): Promise<import('../../models/condo').EmailConfigResponse> => {
    const response = await apiClient.get(`/api/email-configs/condo/${condoId}`)
    return response.data
  },

  createEmailConfig: async (condoId: number, data: import('../../models/condo').EmailConfigCreate): Promise<import('../../models/condo').EmailConfigResponse> => {
    const response = await apiClient.post('/api/email-configs', { ...data, condo_id: condoId })
    return response.data
  },

  updateEmailConfig: async (condoId: number, data: import('../../models/condo').EmailConfigUpdate): Promise<import('../../models/condo').EmailConfigResponse> => {
    const response = await apiClient.put(`/api/email-configs/condo/${condoId}`, data)
    return response.data
  },

  // Condo History
  getCondoHistory: async (condoId: number): Promise<import('../../models/condo').CondoHistoryResponse[]> => {
    try {
      const response = await apiClient.get(`/api/condos/${condoId}/history`)
      return response.data
    } catch (error) {
      // Se o endpoint não existir ainda, retorna array vazio
      return []
    }
  },
}

