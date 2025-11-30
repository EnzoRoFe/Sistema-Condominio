import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface User {
  id: number
  username: string
  email: string
  full_name: string
  condo_id: number | null
  unit_id: number | null
}

interface AuthState {
  isAuthenticated: boolean
  user: User | null
  permissions: string[]
  token: string | null
}

const initialState: AuthState = {
  isAuthenticated: false,
  user: null,
  permissions: [],
  token: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuth: (state, action: PayloadAction<{ user: User; permissions: string[]; token: string }>) => {
      state.isAuthenticated = true
      state.user = action.payload.user
      state.permissions = action.payload.permissions
      state.token = action.payload.token
    },
    clearAuth: (state) => {
      state.isAuthenticated = false
      state.user = null
      state.permissions = []
      state.token = null
    },
  },
})

export const { setAuth, clearAuth } = authSlice.actions
export default authSlice.reducer

