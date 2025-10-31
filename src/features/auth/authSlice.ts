import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit'
import axios from '../../lib/axios'

export type Role = 'Admin' | 'Manager' | 'Employee'

interface UserInfo {
  id: number
  email: string
  role: Role
}

interface AuthState {
  token: string | null
  user: UserInfo | null
  loading: boolean
  error: string | null
}

const initialState: AuthState = {
  token: localStorage.getItem('token'),
  user: null,
  loading: false,
  error: null,
}

export const login = createAsyncThunk(
  'auth/login',
  async (payload: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const res = await axios.post('/auth/login', payload)
      return res.data as { access_token: string; user: UserInfo }
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Login failed')
    }
  }
)

export const fetchMe = createAsyncThunk('auth/me', async (_, { getState, rejectWithValue }) => {
  try {
    const res = await axios.get('/auth/me')
    return res.data as UserInfo
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch user')
  }
})

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.token = null
      state.user = null
      localStorage.removeItem('token')
    },
    setToken(state, action: PayloadAction<string | null>) {
      state.token = action.payload
      if (action.payload) localStorage.setItem('token', action.payload)
      else localStorage.removeItem('token')
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false
        state.token = action.payload.access_token
        state.user = action.payload.user
        localStorage.setItem('token', action.payload.access_token)
      })
      .addCase(login.rejected, (state, action: any) => {
        state.loading = false
        state.error = action.payload || 'Login failed'
      })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.user = action.payload
      })
  },
})

export const { logout, setToken } = authSlice.actions
export default authSlice.reducer
