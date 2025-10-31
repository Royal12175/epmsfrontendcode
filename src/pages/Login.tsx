import { useEffect } from 'react'
import {
  Button,
  Container,
  TextField,
  Typography,
  Box,
  Alert,
  Paper,
  CircularProgress,
} from '@mui/material'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { useAppDispatch, useAppSelector } from '../hooks'
import { fetchMe, login } from '../features/auth/authSlice'
import { useLocation, useNavigate } from 'react-router-dom'

export default function Login() {
  const dispatch = useAppDispatch()
  const { loading, error, token } = useAppSelector((s) => s.auth)
  const navigate = useNavigate()
  const location = useLocation() as any

  const formik = useFormik({
    initialValues: { email: '', password: '' },
    validationSchema: Yup.object({
      email: Yup.string().email('Invalid email').required('Required'),
      password: Yup.string().min(6, 'Min 6 chars').required('Required'),
    }),
    onSubmit: async (values) => {
      const res: any = await dispatch(login(values))
      if (res.meta.requestStatus === 'fulfilled') {
        await dispatch(fetchMe())
        const from = location.state?.from?.pathname || '/'
        navigate(from, { replace: true })
      }
    },
  })

  useEffect(() => {
    if (token) navigate('/')
  }, [token])

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #1976d2 30%, #42a5f5 90%)',
        p: 2,
      }}
    >
      <Paper
        elevation={6}
        sx={{
          p: 4,
          width: '100%',
          maxWidth: 400,
          borderRadius: 3,
          backdropFilter: 'blur(6px)',
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          boxShadow: '0 8px 20px rgba(0,0,0,0.2)',
          textAlign: 'center',
          animation: 'fadeIn 0.8s ease',
          '@keyframes fadeIn': {
            from: { opacity: 0, transform: 'translateY(20px)' },
            to: { opacity: 1, transform: 'translateY(0)' },
          },
        }}
      >
        <Typography
          variant="h5"
          fontWeight={600}
          sx={{
            mb: 3,
            color: 'primary.main',
            letterSpacing: 0.5,
          }}
        >
          Welcome Back 👋
        </Typography>

        <Typography variant="body2" sx={{ mb: 3, color: 'text.secondary' }}>
          Sign in to access your <strong>EPMS Dashboard</strong>
        </Typography>

        <Box component="form" onSubmit={formik.handleSubmit}>
          <TextField
            fullWidth
            margin="normal"
            label="Email Address"
            name="email"
            value={formik.values.email}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.email && !!formik.errors.email}
            helperText={formik.touched.email && formik.errors.email}
          />
          <TextField
            fullWidth
            margin="normal"
            label="Password"
            type="password"
            name="password"
            value={formik.values.password}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.password && !!formik.errors.password}
            helperText={formik.touched.password && formik.errors.password}
          />

          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}

          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={loading}
            sx={{
              mt: 3,
              py: 1.2,
              fontWeight: 600,
              borderRadius: 2,
              textTransform: 'none',
              background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
              boxShadow: '0 4px 10px rgba(25, 118, 210, 0.3)',
              '&:hover': {
                background: 'linear-gradient(135deg, #1565c0 0%, #1e88e5 100%)',
                boxShadow: '0 6px 14px rgba(25, 118, 210, 0.4)',
              },
            }}
          >
            {loading ? <CircularProgress size={24} sx={{ color: 'white' }} /> : 'Sign In'}
          </Button>
        </Box>

        <Typography
          variant="body2"
          sx={{ mt: 3, color: 'text.secondary', fontSize: 13 }}
        >
          © {new Date().getFullYear()} EPMS — All Rights Reserved
        </Typography>
      </Paper>
    </Box>
  )
}
