import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { CssBaseline, LinearProgress, ThemeProvider, createTheme } from '@mui/material'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Employees from './pages/Employees'
import Reviews from './pages/Reviews'
import Reports from './pages/Reports'
import { useAppDispatch, useAppSelector } from './hooks'
import MainLayout from './layouts/MainLayout'
import { useEffect } from 'react'
import { fetchMe } from './features/auth/authSlice'

const theme = createTheme()

function RequireAuth({ children }: { children: JSX.Element }) {
  const token = useAppSelector((s) => s.auth.token)
  const user = useAppSelector((s) => s.auth.user)
  const loading = useAppSelector((s) => s.auth.loading)
  const location = useLocation()
  const dispatch = useAppDispatch()
  useEffect(() => {
    if (token && !user && !loading) {
      dispatch(fetchMe())
    }
  }, [token, user, loading])
  if (!token) return <Navigate to="/login" state={{ from: location }} replace />
  if (loading && token && !user) return <LinearProgress />
  return children
}

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <RequireAuth>
              <MainLayout>
                <Dashboard />
              </MainLayout>
            </RequireAuth>
          }
        />
        <Route
          path="/employees"
          element={
            <RequireAuth>
              <MainLayout>
                <Employees />
              </MainLayout>
            </RequireAuth>
          }
        />
        <Route
          path="/reviews"
          element={
            <RequireAuth>
              <MainLayout>
                <Reviews />
              </MainLayout>
            </RequireAuth>
          }
        />
        <Route
          path="/reports"
          element={
            <RequireAuth>
              <MainLayout>
                <Reports />
              </MainLayout>
            </RequireAuth>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ThemeProvider>
  )
}
