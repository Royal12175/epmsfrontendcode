import { useEffect, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
  Tooltip,
  Divider,
} from '@mui/material'
import DeleteIcon from '@mui/icons-material/Delete'
import PersonAddAltIcon from '@mui/icons-material/PersonAddAlt'
import SearchIcon from '@mui/icons-material/Search'
import axios from '../lib/axios'
import { useAppSelector } from '../hooks'

interface Employee {
  id: number
  firstName: string
  lastName: string
  email?: string
  department: string
  title: string
}

export default function Employees() {
  const role = useAppSelector((s) => s.auth.user?.role)
  const [rows, setRows] = useState<Employee[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [search, setSearch] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', department: '', title: '' })

  const load = async () => {
    try {
      if (role === 'Employee') {
        const res = await axios.get('/employees/me')
        setRows([res.data])
        setTotal(1)
      } else {
        const res = await axios.get('/employees', {
          params: { page: page + 1, pageSize: rowsPerPage, search },
        })
        setRows(res.data.items)
        setTotal(res.data.total)
      }
    } catch (e: any) {
      setError(e.response?.data?.message || 'Failed to load employees')
    }
  }

  useEffect(() => {
    load()
  }, [page, rowsPerPage, search])

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this employee?')) return
    await axios.delete(`/employees/${id}`)
    load()
  }

  const canDelete = role === 'Admin'
  const canAdd = role === 'Admin'

  const openDialog = () => setOpen(true)
  const closeDialog = () => setOpen(false)

  const saveEmployee = async () => {
    try {
      await axios.post('/employees', form)
      setForm({ firstName: '', lastName: '', email: '', department: '', title: '' })
      setOpen(false)
      load()
    } catch (e: any) {
      setError(e.response?.data?.message || 'Failed to create employee')
    }
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 6 }}>
      <Paper
        elevation={3}
        sx={{
          p: 4,
          borderRadius: 3,
          background: '#fff',
        }}
      >
        <Stack direction="row" alignItems="center" justifyContent="space-between" mb={3}>
          <Typography variant="h5" sx={{ fontWeight: 600 }}>
            Employee Directory
          </Typography>
          <Stack direction="row" spacing={2} alignItems="center">
            {role !== 'Employee' && (
              <Box sx={{ display: 'flex', alignItems: 'center', bgcolor: '#f5f5f5', px: 2, py: 0.5, borderRadius: 2 }}>
                <SearchIcon color="action" sx={{ mr: 1 }} />
                <TextField
                  variant="standard"
                  placeholder="Search employees..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  InputProps={{ disableUnderline: true }}
                  sx={{ minWidth: 200 }}
                />
              </Box>
            )}
            {canAdd && (
              <Button
                variant="contained"
                startIcon={<PersonAddAltIcon />}
                onClick={openDialog}
                sx={{
                  textTransform: 'none',
                  borderRadius: 2,
                }}
              >
                Add Employee
              </Button>
            )}
          </Stack>
        </Stack>

        <Divider sx={{ mb: 2 }} />

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <TableContainer sx={{ borderRadius: 2 }}>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: '#f9fafb' }}>
                <TableCell sx={{ fontWeight: 600 }}>Name</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Email</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Department</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Title</TableCell>
                {role !== 'Employee' && <TableCell align="right" sx={{ fontWeight: 600 }}>Actions</TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((e) => (
                <TableRow
                  key={e.id}
                  hover
                  sx={{
                    transition: 'background 0.2s',
                    '&:hover': { backgroundColor: '#f5f9ff' },
                  }}
                >
                  <TableCell>{`${e.firstName} ${e.lastName}`}</TableCell>
                  <TableCell>{e.email || '—'}</TableCell>
                  <TableCell>{e.department}</TableCell>
                  <TableCell>{e.title}</TableCell>
                  {role !== 'Employee' && (
                    <TableCell align="right">
                      {canDelete && (
                        <Tooltip title="Delete Employee">
                          <IconButton color="error" onClick={() => handleDelete(e.id)}>
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {role !== 'Employee' && (
          <TablePagination
            component="div"
            count={total}
            page={page}
            onPageChange={(_, p) => setPage(p)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(parseInt(e.target.value, 10))
              setPage(0)
            }}
            sx={{ mt: 2 }}
          />
        )}
      </Paper>

      <Dialog open={open} onClose={closeDialog} fullWidth maxWidth="sm">
        <DialogTitle sx={{ fontWeight: 600 }}>Add New Employee</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} mt={1}>
            <TextField
              fullWidth
              label="First Name"
              value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })}
            />
            <TextField
              fullWidth
              label="Last Name"
              value={form.lastName}
              onChange={(e) => setForm({ ...form, lastName: e.target.value })}
            />
            <TextField
              fullWidth
              label="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <TextField
              fullWidth
              label="Department"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
            />
            <TextField
              fullWidth
              label="Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={closeDialog}>Cancel</Button>
          <Button variant="contained" onClick={saveEmployee}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}
