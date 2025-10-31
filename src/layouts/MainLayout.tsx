import {
  AppBar,
  Box,
  CssBaseline,
  IconButton,
  Toolbar,
  Typography,
  Button,
  Menu,
  MenuItem,
  Divider,
  Container,
} from '@mui/material'
import MenuIcon from '@mui/icons-material/Menu'
import { useState } from 'react'
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../hooks'
import { logout } from '../features/auth/authSlice'

function buildMenu(role?: 'Admin' | 'Manager' | 'Employee') {
  if (role === 'Admin')
    return [
      { label: 'Dashboard', to: '/' },
      { label: 'Employees', to: '/employees' },
      { label: 'Reviews', to: '/reviews' },
      { label: 'Reports', to: '/reports' },
    ]
  if (role === 'Manager')
    return [
      { label: 'Dashboard', to: '/' },
      { label: 'Employees', to: '/employees' },
      { label: 'Reviews', to: '/reviews' },
    ]
  return [
    { label: 'Employees', to: '/employees' },
    { label: 'Reviews', to: '/reviews' },
  ]
}

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const { user } = useAppSelector((s) => s.auth)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
  }

  const handleLogout = () => {
    dispatch(logout())
    navigate('/login')
  }

  const menuItems = buildMenu(user?.role)

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', bgcolor: '#f7f9fc' }}>
      <CssBaseline />
      <AppBar
        position="fixed"
        sx={{
          background: 'linear-gradient(90deg, #1565C0 0%, #1976D2 50%, #1E88E5 100%)',
          boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
        }}
      >
        <Container maxWidth="xl">
          <Toolbar sx={{ justifyContent: 'space-between', minHeight: 70 }}>
            {/* Left Section: Logo / Title */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 700,
                  letterSpacing: 0.7,
                  color: '#fff',
                  cursor: 'pointer',
                  textShadow: '0px 1px 2px rgba(0,0,0,0.2)',
                }}
                component={RouterLink}
                to="/"
              >
                EPMS
              </Typography>
              {user && (
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.85)' }}>
                  — {user.email} ({user.role})
                </Typography>
              )}
            </Box>

            {/* Middle Section: Navigation Links (Desktop) */}
            <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 3 }}>
              {menuItems.map((m) => (
                <Button
                  key={m.to}
                  component={RouterLink}
                  to={m.to}
                  disableRipple
                  sx={{
                    color: location.pathname === m.to ? '#fff' : 'rgba(255,255,255,0.9)',
                    textTransform: 'none',
                    fontWeight: location.pathname === m.to ? 700 : 500,
                    borderBottom: location.pathname === m.to ? '2px solid #fff' : '2px solid transparent',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      color: '#fff',
                      borderBottom: '2px solid #fff',
                      transform: 'translateY(-1px)',
                    },
                  }}
                >
                  {m.label}
                </Button>
              ))}
            </Box>

            {/* Right Section: Logout + Mobile Menu */}
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Button
                onClick={handleLogout}
                sx={{
                  color: '#fff',
                  textTransform: 'none',
                  fontWeight: 500,
                  '&:hover': {
                    color: '#E3F2FD',
                    backgroundColor: 'rgba(255,255,255,0.1)',
                  },
                }}
              >
                Logout
              </Button>
              <IconButton
                color="inherit"
                sx={{ display: { xs: 'flex', md: 'none' }, ml: 1 }}
                onClick={handleMenuOpen}
              >
                <MenuIcon />
              </IconButton>
            </Box>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Mobile Menu Drawer */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        keepMounted
        PaperProps={{
          sx: { mt: 1.5, minWidth: 180, boxShadow: 3, borderRadius: 1.5 },
        }}
      >
        {menuItems.map((m) => (
          <MenuItem
            key={m.to}
            component={RouterLink}
            to={m.to}
            onClick={handleMenuClose}
            selected={location.pathname === m.to}
          >
            {m.label}
          </MenuItem>
        ))}
        <Divider />
        <MenuItem onClick={handleLogout}>Logout</MenuItem>
      </Menu>

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          mt: 10,
          p: { xs: 2, md: 4 },
          background: 'linear-gradient(180deg, #f7f9fc 0%, #ffffff 100%)',
        }}
      >
        <Container maxWidth="lg">
          {children}
        </Container>
      </Box>
    </Box>
  )
}
