import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface Notification {
  id?: number
  message: string
  type?: 'success' | 'error' | 'warning' | 'info'
}

interface UiState {
  loading: boolean
  sidebarOpen: boolean
  notifications: Notification[]
}

const initialState: UiState = {
  loading: false,
  sidebarOpen: true,
  notifications: [],
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload
    },
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen
    },
    addNotification: (state, action: PayloadAction<Notification>) => {
      state.notifications.push(action.payload)
    },
    removeNotification: (state, action: PayloadAction<number>) => {
      state.notifications = state.notifications.filter((n, i) => i !== action.payload)
    },
  },
})

export const { setLoading, toggleSidebar, addNotification, removeNotification } = uiSlice.actions
export default uiSlice.reducer

